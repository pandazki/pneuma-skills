#!/usr/bin/env bun
/**
 * Build the seed content sets from the showcase workspace — the same
 * characters the launcher videos show — for publishing as remote seeds.
 *
 *   bun modes/sprite/showcase/build-seeds.mjs <artwork dir> --out <dir> [--dry-run]
 *   bun scripts/publish-seed.ts <dir>/<set> --mode sprite      # per set, prints its pin
 *
 * The sets are too large for the mode package (about 100 MB together), so
 * they live on the CDN and the manifest pins each one under
 * `init.remoteSeeds`; a user downloads a set only when picking its card.
 *
 * Per content set: `project.json` and exactly the files its assets name
 * (scratch, failed takes and run reports stay behind), then the motions in
 * `drop` removed through `sprite-project.mjs remove-motion`, then every file
 * recompressed without changing what the project records about it — PNGs
 * quantized (pngquant, same size), GIFs re-optimized (gifsicle), MP4 clips
 * re-encoded at the same size, rate and length, GLBs with a 1024 texture and
 * meshopt-compressed geometry (gltf-transform), re-registered so `metadata.size` is
 * the shipped file's. Each recompression is checked and refused if it moved
 * a dimension, a frame count or a duration.
 *
 * Needs pngquant, gifsicle, ffmpeg/ffprobe and `npx @gltf-transform/cli`.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const PROJECT = resolve(here, "../skill/scripts/sprite-project.mjs");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : fallback;
};
const outFlag = flag("--out", undefined);
if (!outFlag) {
  console.error("--out <dir> is required: seeds are published to the CDN, not written into the mode");
  process.exit(2);
}
const out = resolve(outFlag);
const dryAt = args.indexOf("--dry-run");
const dryRun = dryAt >= 0 && Boolean(args.splice(dryAt, 1));
const artwork = resolve(args.shift() ?? ".tmp-sprite-showcase");

/** What ships, per content set. `drop`: motions to leave out of a seed. */
const SEEDS = [
  { set: "pip" },
  { set: "pip-witch" },
  { set: "pip-frost" },
  { set: "pip-pirate" },
  { set: "relics" },
  { set: "kael" },
  { set: "mira" },
];

const run = (cmd, argv, opts = {}) => {
  const r = spawnSync(cmd, argv, { encoding: "utf-8", maxBuffer: 64 << 20, ...opts });
  if (r.status !== 0 && !opts.allowFail) throw new Error(`${cmd} ${argv.join(" ")} failed (${r.status}):\n${r.stderr}`);
  return r;
};
const size = (p) => statSync(p).size;
const probe = (file) => {
  const r = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
    "stream=width,height,r_frame_rate,nb_read_frames:format=duration", "-of", "json", file]);
  const j = JSON.parse(r.stdout);
  const s = j.streams[0];
  return { width: s.width, height: s.height, rate: s.r_frame_rate, frames: Number(s.nb_read_frames), duration: Number(j.format.duration) };
};
const hasAudio = (file) => run("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", file]).stdout.trim() !== "";
const pngSize = (file) => {
  const b = readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
};

function compress(file) {
  const before = size(file);
  const tmp = join(tmpdir(), `seed-${process.pid}-${Math.random().toString(36).slice(2)}`);
  if (file.endsWith(".png")) {
    const dims = pngSize(file);
    // 99: the result would be larger than the original — keep the original.
    const r = run("pngquant", ["256", "--speed", "1", "--strip", "--skip-if-larger", "--output", tmp + ".png", "--force", file], { allowFail: true });
    if (r.status === 0) {
      if (JSON.stringify(pngSize(tmp + ".png")) !== JSON.stringify(dims)) throw new Error(`${file}: pngquant changed the size`);
      copyFileSync(tmp + ".png", file);
      rmSync(tmp + ".png");
    } else if (r.status !== 98 && r.status !== 99) throw new Error(`${file}: pngquant failed (${r.status}) ${r.stderr}`);
  } else if (file.endsWith(".gif")) {
    run("gifsicle", ["-O3", "--lossy=80", file, "-o", tmp + ".gif"]);
    if (size(tmp + ".gif") < before) copyFileSync(tmp + ".gif", file);
    rmSync(tmp + ".gif");
  } else if (file.endsWith(".mp4")) {
    const was = probe(file);
    const audio = hasAudio(file) ? ["-c:a", "aac", "-b:a", "96k"] : ["-an"];
    run("ffmpeg", ["-v", "error", "-y", "-i", file, "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", "-crf", "30",
      "-pix_fmt", "yuv420p", "-r", was.rate, ...audio, "-movflags", "+faststart", tmp + ".mp4"]);
    const now = probe(tmp + ".mp4");
    if (now.width !== was.width || now.height !== was.height || now.frames !== was.frames || Math.abs(now.duration - was.duration) > 0.05) {
      throw new Error(`${file}: re-encode moved the clip (${JSON.stringify(was)} → ${JSON.stringify(now)})`);
    }
    if (size(tmp + ".mp4") < before) copyFileSync(tmp + ".mp4", file);
    rmSync(tmp + ".mp4");
  } else if (file.endsWith(".glb")) {
    const gt = (...a) => run("npx", ["--yes", "@gltf-transform/cli@4", ...a], { cwd: tmpdir() });
    gt("resize", file, tmp + "-a.glb", "--width", "1024", "--height", "1024");
    // EXT_meshopt_compression: the viewer's GLTFLoader carries the decoder.
    gt("meshopt", tmp + "-a.glb", tmp + "-b.glb");
    if (size(tmp + "-b.glb") < before) copyFileSync(tmp + "-b.glb", file);
    rmSync(tmp + "-a.glb");
    rmSync(tmp + "-b.glb");
  }
  return { before, after: size(file) };
}

const report = [];
for (const { set, drop = [] } of SEEDS) {
  const src = join(artwork, set);
  const dst = join(out, set);
  const doc = JSON.parse(readFileSync(join(src, "project.json"), "utf-8"));
  const files = [...new Set(doc.assets.map((a) => a.uri))];
  for (const uri of files) if (!existsSync(join(src, uri))) throw new Error(`${set}: ${uri} is registered but not on disk`);
  if (dryRun) {
    report.push({ set, files: files.length, mb: files.reduce((n, u) => n + size(join(src, u)), 0) / 1e6 });
    continue;
  }
  rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  copyFileSync(join(src, "project.json"), join(dst, "project.json"));
  for (const uri of files) {
    mkdirSync(dirname(join(dst, uri)), { recursive: true });
    copyFileSync(join(src, uri), join(dst, uri));
  }
  for (const motion of drop) {
    run(process.execPath, [PROJECT, "remove-motion", "--dir", dst, "--motion", motion]);
    // remove-motion keeps files on disk; a seed ships only what is registered.
    rmSync(join(dst, "motions", motion), { recursive: true, force: true });
  }
  const kept = new Set(JSON.parse(readFileSync(join(dst, "project.json"), "utf-8")).assets.map((a) => a.uri));
  let before = 0;
  let after = 0;
  for (const uri of kept) {
    const r = compress(join(dst, uri));
    before += r.before;
    after += r.after;
  }
  // The model's recorded byte sizes follow the shipped GLBs: register the
  // rig-3d reports again, their paths rewritten to the seed.
  if (doc.sprite.model) {
    for (const step of ["model", "animate"]) {
      const reportFile = join(src, "model", `${step}.json`);
      const r = JSON.parse(readFileSync(reportFile, "utf-8"));
      const relocate = (p) => (typeof p === "string" && p.startsWith(`${set}/`) ? join(dst, p.slice(set.length + 1)) : p);
      r.image = relocate(r.image);
      r.model = relocate(r.model);
      for (const k of Object.keys(r.files)) if (typeof r.files[k] === "string") r.files[k] = relocate(r.files[k]);
      r.files.animations = (r.files.animations ?? []).map((a) => ({ ...a, file: relocate(a.file) }));
      run(process.execPath, [PROJECT, "register-model", "--dir", dst, "--report", "-"], { input: JSON.stringify(r) });
    }
  }
  report.push({ set, files: kept.size, mb: after / 1e6, from: before / 1e6 });
}
for (const r of report) console.log(`${r.set.padEnd(12)} ${String(r.files).padStart(4)} files  ${r.mb.toFixed(1)} MB${r.from ? `  (from ${r.from.toFixed(1)} MB)` : ""}`);
console.log(`total ${report.reduce((n, r) => n + r.mb, 0).toFixed(1)} MB`);
writeFileSync(join(tmpdir(), "sprite-seed-report.json"), JSON.stringify(report, null, 2));
