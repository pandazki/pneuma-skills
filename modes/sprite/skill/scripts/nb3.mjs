#!/usr/bin/env node
/** One character per directory. Keep paid takes even if cutting or staging fails. */
import { parseArgs } from "node:util";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, constants } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { NB3_MIRROR_OF as mirror } from "./nb3-row.mjs";
import { plan, catalog, archetypes, root, MODEL, designShot } from "./nb3-plan.mjs";

const scripts = dirname(fileURLToPath(import.meta.url));
const shared = existsSync(join(scripts, "craft-project-io.mjs")) ? scripts : resolve(scripts, "../../../_shared/scripts");
const { runRegistered, loadProject, toProjectUri } = await import(pathToFileURL(join(shared, "craft-project-io.mjs")));
const { loadEnvKeys, imageReference, sendImageRequest } = await import(pathToFileURL(join(shared, "generate_image.mjs")));
const usage = `nb3.mjs catalog | plan | design | pilot | finish | redraw
  design --dir NAME --name NAME --arch studio_64 --starter jp_urban --brief TEXT
  plan | pilot | finish --arch studio_64 --action walk --perspective iso8
  pilot | finish --dir NAME [--ref nb3] [--take 1] [--note TEXT]
  redraw --dir NAME --action walk --perspective iso8 --direction E --take 2
  finish requires --approved after viewing the pilot. Use --relay for paths
  and prompts, --import-dir PATH for local results. No automatic paid retries.`;

function run(cmd, args, input) {
  const r = spawnSync(cmd, args, { encoding: "utf8", input, maxBuffer: 8 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.status !== 0) throw Error(cmd + " failed (" + (r.signal ?? r.status) + ")");
  return r.stdout;
}
const print = (data) => console.log(JSON.stringify(data, null, 2));
const slug = (s) => s.toLowerCase().replaceAll("_", "-");

const positive = (n) => /^[1-9][0-9]{0,3}$/.test(n);

async function main() {
  const { values: v, positionals: [command, ...extra] } = parseArgs({
    allowPositionals: true,
    options: {
      ...Object.fromEntries(["dir", "name", "arch", "brief", "starter", "take", "action", "perspective", "ref", "note", "import-dir", "direction"].map((k) => [k, { type: "string" }])),
      approved: { type: "boolean" }, relay: { type: "boolean" }, help: { type: "boolean" },
    },
  });
  if (v.help) return console.log(usage);
  if (command === "catalog") return print(catalog);
  if (command === "plan") return print(plan(v));
  if (extra.length || !["design", "pilot", "finish", "redraw"].includes(command) || !v.dir?.trim()) throw Error(usage);
  if (command === "finish" && !v.approved) throw Error("Review the pilot first. Pass --approved only after approval.");
  if (v.relay && v["import-dir"]) throw Error("Choose --relay or --import-dir");
  if (command !== "redraw" && v.direction) throw Error("--direction is only for redraw");
  const take = v.take ?? "1";
  if (!positive(take)) throw Error("--take must be a positive integer up to 9999");
  const dir = resolve(v.dir);
  const path = join(dir, "project.json");
  const project = (cmd, args, input) => run(process.execPath, [join(scripts, "sprite-project.mjs"), cmd, "--dir", dir, ...args], input);
  const read = () => loadProject(path, { sidecarKey: "sprite" });
  const asset = (id) => read().assets.find((a) => a.id === id);
  function fileOf(a) {
    if (!a || a.type !== "image" || (a.status && a.status !== "ready") || !a.uri) throw Error("Expected a ready image asset");
    const file = resolve(dir, a.uri);
    toProjectUri(path, file);
    if (!existsSync(file)) throw Error("Missing registered image " + a.uri);
    return file;
  }

  const handoffs = [];
  const showHandoffs = () => print(handoffs.length === 1 ? handoffs[0] : handoffs);
  // Prepare every reference before reserving. A missing card never spends credit.
  async function land(shot, id, folder, parentId, arch) {
    const refs = parentId ? [fileOf(asset(parentId)), shot.card] : [shot.card];
    const prefix = shot.name;
    const receipt = { id, model: MODEL, aspect_ratio: shot.aspect, resolution: shot.resolution, references: refs, prompt: shot.prompt, saveAs: prefix + ".png" };
    if (v.relay) { handoffs.push(receipt); return; }
    const imported = v["import-dir"];
    const apiKey = imported ? undefined : loadEnvKeys().OPENROUTER_API_KEY;
    if (!imported && !apiKey) throw Error("Missing OPENROUTER_API_KEY. Use --relay for the Nano Banana 3 web workflow.");
    if (asset(id)) throw Error(id + " already exists. Inspect its receipt and use a fresh --take for a new drawing.");
    const imageDir = join(dir, folder);
    toProjectUri(path, imageDir);
    mkdirSync(imageDir, { recursive: true });
    if (readdirSync(imageDir).some((f) => f.startsWith(prefix + "."))) throw Error("Existing unregistered file for " + prefix);
    const local = imported && readdirSync(imported).filter((n) => n.startsWith(prefix + ".") && /\.(png|jpe?g|webp)$/i.test(n));
    // A split HD card needs the downloaded first half as a reference.
    if (imported && (shot.part === "h1" || shot.part === "h0") && !local.length) {
      print({ ...receipt, status: "awaiting-download" });
      return;
    }
    if (imported && local.length !== 1) throw Error("Expected exactly one downloaded " + prefix + " image in " + imported);
    for (const tool of ["ffmpeg", "ffprobe"]) run(tool, ["-version"]);
    const body = {
      model: MODEL, n: 1, prompt: shot.prompt, resolution: shot.resolution, aspect_ratio: shot.aspect,
      input_references: refs.map((src) => ({ type: "image_url", image_url: { url: imageReference(src) } })),
    };
    const isDesign = !parentId;
    const outcome = await runRegistered({
      path, sidecarKey: "sprite",
      reserve: {
        id, type: "image", name: isDesign ? "Character design" : prefix,
        op: imported ? "upload" : "generate", model: imported ? undefined : MODEL, provider: imported ? undefined : "openrouter",
        prompt: shot.prompt, from: parentId ? [parentId] : [], tags: isDesign ? ["ref"] : ["nb3"],
        params: { arch, card: shot.card.slice(root.length), aspect: shot.aspect, resolution: shot.resolution },
      },
      updateSidecar(doc, phase) {
        if (isDesign && phase === "land") doc.sprite.refs.push({ id: id.slice(4), asset: id, role: "custom", label: "Character design" });
      },
      async call({ signal }) {
        if (imported) {
          const out = join(imageDir, prefix + extname(local[0]).toLowerCase());
          copyFileSync(join(imported, local[0]), out, constants.COPYFILE_EXCL);
          return { file: out };
        }
        const res = await sendImageRequest(body, { apiKey, outputDir: imageDir, filenamePrefix: prefix, signal });
        return { file: res.files[0], requestId: res.requestId,
          cost: Number.isFinite(res.usage?.cost) ? { usd: res.usage.cost, basis: "reported" } : undefined };
      },
    });
    if (!outcome.ok || outcome.sidecarError) throw Error(id + " — " + (outcome.reason ?? outcome.sidecarError) + ". Check project.json before another take.");
    console.error(JSON.stringify({ id, file: outcome.asset.uri, cost: outcome.result.cost, requestId: outcome.result.requestId }));
    return outcome.asset;
  }

  if (command === "design") {
    const arch = v.arch ?? "studio_64";
    const shot = designShot(arch, v.starter, v.brief);
    const cell = archetypes[arch].cell;
    const ref = take === "1" ? "nb3" : "nb3-" + take;
    if (!v.relay && !existsSync(path)) {
      if (!v.name?.trim()) throw Error("--name is required for a new character");
      project("init", ["--name", v.name, "--purpose", "game", "--cell", cell + "x" + cell, "--style", "Pixel art", "--description", v.brief]);
    }
    const result = await land(shot, "ref-" + ref, "refs/" + ref, null, arch);
    if (v.relay) return showHandoffs();
    if (result) print({ ref, file: result.uri, review: "Review the full-body design before the first pose card." });
    return;
  }
  {
    const doc = read();
    if (doc.sprite.set === "props" || doc.sprite.character.asymmetric) throw Error("This character requires individually drawn facings. Use the custom sheet route.");
    const ref = doc.sprite.refs.find((r) => r.id === (v.ref ?? "nb3"));
    if (!ref) throw Error("Run design or pass a registered --ref id");
    const refArch = doc.provenance.find((e) => e.toAssetId === ref.asset)?.operation.params?.arch;
    if (refArch && v.arch && refArch !== v.arch) throw Error("Character design belongs to " + refArch);
    const p = plan({ ...v, arch: v.arch ?? refArch });
    const pilot = command === "pilot";
    const redraw = command === "redraw";
    const target = mirror[v.direction] ?? v.direction;
    if (redraw && (!v.take || !p.directions.includes(target))) throw Error("Use --direction with a facing from this set and a new --take");
    const key = [p.perspective, slug(p.action), "t" + take].join("-");
    const folder = "nb3/" + key;
    const work = join(dir, folder);
    const rowId = (code) => slug(p.action) + "-" + code.toLowerCase();
    const rawId = (name) => "nb3-" + key + "-" + slug(name);
    const old = (id) => doc.sprite.motions.find((m) => m.id === id);
    const edgeOf = (id) => doc.provenance.find((e) => e.toAssetId === id);
    const firstCard = (code) => edgeOf(old(rowId(code))?.frames[0])?.fromAssetId;
    if (command === "finish" && (old(rowId(p.pilot))?.status !== "ready" || firstCard(p.pilot) !== rawId(p.shots[0].name))) {
      throw Error("First stage and review the pilot for this view and --take");
    }
    for (const code of [...p.directions, ...Object.keys(mirror).filter(d => p.directions.includes(mirror[d]))]) {
      const m = old(rowId(code));
      if (m && !(m.status === "planned" && !m.frames.length && !m.kind) && (m.nb3?.perspective !== p.perspective || m.nb3?.archetype !== p.arch)) throw Error("Incompatible existing motion " + m.id);
    }
    const shots = p.shots.filter((s) => !pilot || s.direction === p.pilot);
    // Re-use unchanged rows by their registered parents, even after earlier
    // redraws. Never mirror a different phase or pay to re-create a good row.
    const inputs = new Map(shots.map((s) => [s.name, rawId(s.name)]));
    if (redraw) {
      for (const code of p.directions) {
        const frame = old(rowId(code))?.frames[0];
        const edge = edgeOf(frame);
        const ids = edge?.operation.params?.inputs ?? [edge?.fromAssetId];
        if (!edge || edgeOf(ids[0])?.fromAssetId !== ref.asset) throw Error("Redraw needs a complete set with the same reference");
        if (code === target) {
          if (ids[0] === rawId(shots.find((s) => s.direction === code).name)) throw Error("Choose a new --take to redraw");
          continue;
        }
        for (const [i, shot] of shots.filter((s) => s.direction === code).entries()) {
          const src = fileOf(asset(ids[i]));
          inputs.set(shot.name, ids[i]);
          if (v.relay) continue;
          const dst = join(work, "raw", shot.name + extname(src));
          toProjectUri(path, dst);
          mkdirSync(dirname(dst), { recursive: true });
          if (!existsSync(dst)) copyFileSync(src, dst, constants.COPYFILE_EXCL);
          else if (!readFileSync(src).equals(readFileSync(dst))) throw Error("Raw inputs differ. Choose a fresh --take.");
        }
      }
    }
    if (!v.relay) run("uv", ["run", "--no-project", "--with", "pillow", "--with", "numpy", "python", "-B", "-c", "import PIL, numpy"]);
    for (const shot of shots) {
      if (redraw && shot.direction !== target) continue;
      const id = rawId(shot.name);
      const previous = shot.previous ? rawId(shot.previous) : ref.asset;
      const ready = asset(id);
      if (ready) {
        const edge = read().provenance.find((e) => e.toAssetId === id);
        if (ready.status !== "ready" || edge?.fromAssetId !== previous || edge?.operation.params?.prompt !== shot.prompt || edge?.operation.params?.arch !== p.arch) {
          throw Error("Different, missing or incomplete " + id + ". Check project.json and choose another --take for new drawings.");
        }
        fileOf(ready);
        continue;
      }
      if (command === "finish" && shot.direction === p.pilot) throw Error("Missing approved pilot for this --take");
      const landed = await land(shot, id, folder + "/raw", previous, p.arch);
      if (!landed && !v.relay) return;
      if (v.relay && shot.part === "h0") break;
    }
    if (v.relay) return showHandoffs();
    const summary = JSON.parse(run("uv", ["run", "--no-project", "--with", "pillow", "--with", "numpy", "python", "-B",
      join(root, "tools/process.py"), "--archetype", p.arch, "--perspective", p.perspective, "--action", p.action,
      "--dir", work, ...(pilot ? ["--pilot"] : [])]));
    const notices = new Set(summary.warnings);
    // A redraw regenerates the combined sheet for handoff, but leave the
    // registration, timing and previews of untouched directions alone.
    const changed = summary.rows.filter(code => !redraw || (mirror[code] ?? code) === target);
    for (const code of changed) {
      const id = rowId(code);
      const from = mirror[code];
      const parents = shots.filter((s) => s.direction === code).map((s) => inputs.get(s.name));
      const out = join(dir, "motions", id);
      const args = [join(scripts, "sprite-sheet.mjs"), "from-nb3", join(work, "strips", code + ".png"),
        "--out", out, "--name", id, "--fps", String(p.fps), "--action", p.action, "--direction", code,
        "--perspective", p.perspective, "--archetype", p.arch, "--json",
        ...(from ? ["--mirrored-from", rowId(from)] : ["--inputs", parents.join(",")])];
      const label = p.action.replace(/^uni_/, "").replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
      if (!old(id)) project("add-motion", ["--id", id, "--label", label + " · " + code, "--rows", "1", "--cols", String(summary.cols), "--fps", String(p.fps), "--loop"]);
      const report = run(process.execPath, args);
      for (const warning of JSON.parse(report).warnings ?? []) notices.add(warning);
      project("register-run", ["--motion", id, "--run", "-"], report);
    }
    print({ folder, motions: changed.map(rowId), qc: summary.qc, warnings: [...notices], review: pilot ? "Review this pilot in motion before finish --approved." : "Inspect every direction and export." });
  }
}
main().catch((e) => { console.error("ERROR: " + e.message); process.exitCode = 1; });
