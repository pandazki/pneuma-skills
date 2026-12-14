import { describe, expect, test } from "bun:test";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { announceMediaTierSkip, mediaTierEnabled } from "../../../core/__tests__/test-tier.js";

const cli = join(import.meta.dir, "../skill/scripts/nb3.mjs");

function plan(...args: string[]) {
  const out = Bun.spawnSync([process.execPath, cli, "plan", ...args], { cwd: tmpdir(), env: { PATH: process.env.PATH } });
  if (out.exitCode) throw Error(out.stderr.toString());
  return JSON.parse(out.stdout.toString());
}

describe("Nano Banana 3 character planning", () => {
  test("32/48/64 use one 2K card for 8 frames per facing, with a single pilot", () => {
    for (const arch of ["chibi_32", "cozy_48", "studio_64"]) {
      for (const perspective of ["iso8", "topdown4"]) {
        const p = plan("--arch", arch, "--perspective", perspective, "--action", "walk");
        expect(p.model).toBe("google/gemini-nano-banana-3");
        expect(p.pilot).toBe(perspective === "iso8" ? "SE" : "S");
        expect(p.shots).toHaveLength(perspective === "iso8" ? 5 : 3);
        for (const shot of p.shots) {
          expect(existsSync(shot.card)).toBe(true);
          expect(shot.aspect).toBe("4:3");
          expect(shot.resolution).toBe("2K");
          expect(shot.part).toBe("2x4");
          expect(shot.prompt.includes("ZERO eyes")).toBe(shot.direction.startsWith("N"));
        }
      }
    }
  });
  test("HD preserves opposite stride with the verified first half", () => {
    const p = plan("--arch", "heroic_128", "--perspective", "iso8", "--action", "run");
    expect(p.shots).toHaveLength(10);
    expect(p.shots[1].previous).toBe("SE_h0");
    expect(p.shots[1].aspect).toBe("16:9");
    expect(p.shots[1].prompt).toContain("256x144");
    for (const shot of p.shots) expect(existsSync(shot.card)).toBe(true);
  });
  test("actions honor handheld-only props and their own grid", () => {
    const p = plan("--arch", "studio_64", "--action", "uni_toast_tea");
    expect(p.shots.map((s: {direction: string}) => s.direction)).toEqual(["SE", "NE"]);
    expect(p.shots[0].prompt).toContain("128x72");
    expect(p.shots[0].prompt).toContain("cup");
    expect(p.shots[1].prompt).toContain("ZERO eyes");
    expect(() => plan("--arch", "cozy_48", "--action", "uni_chat")).toThrow(/studio_64/);
    expect(() => plan("--action", "../walk")).toThrow(/action/);
  });
  test("finishing a new project cannot send a batch ahead of a pilot", () => {
    const dir = mkdtempSync(join(tmpdir(), "nb3-"));
    try {
      const result = Bun.spawnSync([process.execPath, cli, "finish", "--dir", dir], { cwd: dir, env: { PATH: process.env.PATH } });
      expect(result.exitCode).not.toBe(0);
      expect(result.stderr.toString()).toContain("--approved");
      expect(existsSync(join(dir, "project.json"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
});

const media = mediaTierEnabled("sprite");
announceMediaTierSkip("sprite", "Nano Banana 3 project flow");
const enabled = media && ["uv", "ffmpeg", "ffprobe"].every((bin) => !!Bun.which(bin));
if (media && !enabled) console.warn("(skip) NB3 flow needs uv, ffmpeg and ffprobe");

test.skipIf(!enabled)("manual relay reaches a staged pilot, four facings, and a one-card westward correction without API access", () => {
  const cwd = mkdtempSync(join(tmpdir(), "nb3-relay-"));
  try {
    const dir = join(cwd, "mina");
    const src = join(import.meta.dir, "../skill/nb3");
    const downloads = join(cwd, "downloads");
    mkdirSync(downloads);
    function invoke(cmd: string, ...args: string[]) {
      return Bun.spawnSync([process.execPath, cli, cmd, "--dir", dir, ...args], { cwd, env: { ...process.env, OPENROUTER_API_KEY: "" } });
    }
    function imported(cmd: string, ...args: string[]) {
      const r = invoke(cmd, "--import-dir", downloads, ...args);
      if (r.exitCode) throw Error(r.stderr.toString());
      return JSON.parse(r.stdout.toString());
    }
    copyFileSync(join(src, "starters/chibi_32/jp_urban_nb3_card.png"), join(downloads, "design.png"));
    imported("design", "--name", "Mina", "--arch", "chibi_32", "--starter", "jp_urban", "--brief", "a rain scout");
    const get = () => JSON.parse(readFileSync(join(dir, "project.json"), "utf8"));
    const move = ["--perspective", "topdown4", "--action", "run"];
    expect(invoke("finish", ...move, "--approved").stderr.toString()).toContain("pilot");
    for (const code of ["S", "E", "N"]) {
      const name = code + "_2x4.png";
      copyFileSync(join(src, "mannequins/chibi_32/topdown4/cards/ref2_run_" + name), join(downloads, name));
    }
    expect(imported("pilot", ...move).motions).toEqual(["run-s"]);
    expect(invoke("finish", ...move, "--approved", "--take", "2").exitCode).not.toBe(0);
    const pending = JSON.parse(invoke("finish", ...move, "--approved", "--relay").stdout.toString());
    expect(pending.map((item: { saveAs: string }) => item.saveAs)).toEqual(["E_2x4.png", "N_2x4.png"]);
    const summary = imported("finish", ...move, "--approved");
    expect(summary.motions).toEqual(["run-s", "run-e", "run-n", "run-w"]);
    const original = get();
    expect(original.sprite.motions[3].nb3.mirroredFrom).toBe("run-e");
    expect(original.sprite.motions.every((m: { status: string }) => m.status === "ready")).toBe(true);
    const uploaded = (doc: typeof original) => doc.provenance.filter((e: {operation: {type: string}}) => e.operation.type === "upload").length;
    expect(uploaded(original)).toBe(4);
    const redo = [...move, "--direction", "W", "--take", "2", "--note", "cream rain boots"];
    const relay = JSON.parse(invoke("redraw", ...redo, "--relay").stdout.toString());
    expect(relay.references[1]).toEndWith("ref2_run_E_2x4.png");
    expect(relay.prompt).toContain("cream rain boots");
    expect(imported("redraw", ...redo).motions).toEqual(["run-e", "run-w"]);
    const south = (doc: typeof original) => doc.assets.filter((a: { id: string }) => a.id.startsWith("run-s-"));
    expect(south(get())).toEqual(south(original));
    expect(uploaded(get())).toBe(5);
    expect(get().sprite.motions.length).toBe(4);
    expect(invoke("redraw", ...redo).exitCode).not.toBe(0);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 60000);

test.skipIf(!enabled)("paid calls are reserved before send, chained for HD, and never silently retried", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "nb3-receipts-"));
  try {
    const stub = join(cwd, "stub.mjs");
    // Respond with the last input card. The provider's format and receipt
    // are real adapter inputs, but this test never contacts a provider.
    await Bun.write(stub, `
      import { appendFileSync, readFileSync } from "node:fs";
      globalThis.fetch = async (_, options) => {
        const { model, resolution, aspect_ratio, input_references } = JSON.parse(options.body);
        const bytes = input_references.map(r => r.image_url.url.split(",")[1]);
        const project = JSON.parse(readFileSync("nova/project.json", "utf8"));
        const reserved = project.assets.filter(a => a.status === "generating").map(a => a.id);
        appendFileSync("log", JSON.stringify({ model, resolution, aspect_ratio, reserved, bytes }) + "\\n");
        if (process.env.REJECT_CALL) return new Response("upstream", { status: 503 });
        return Response.json({ id: "receipt", usage: { cost: 0.07 }, data: [{ b64_json: bytes.at(-1) }] });
      };
    `);
    function invoke(reject: boolean, ...args: string[]) {
      return Bun.spawnSync([process.execPath, "--preload", stub, cli, ...args, "--dir", "nova"], {
        cwd, env: { ...process.env, OPENROUTER_API_KEY: "test-only", REJECT_CALL: reject ? "true" : "" },
      });
    }
    const design = ["design", "--name", "Nova", "--arch", "heroic_128", "--starter", "jp_urban", "--brief", "a painter"];
    const r = invoke(false, ...design);
    if (r.exitCode) throw Error(r.stderr.toString());
    const pilot = ["pilot", "--perspective", "topdown4", "--action", "walk"];
    const p = invoke(false, ...pilot);
    if (p.exitCode) throw Error(p.stderr.toString());
    const fresh = [...design, "--take", "2"];
    expect(invoke(true, ...fresh).exitCode).not.toBe(0);
    expect(invoke(true, ...fresh).exitCode).not.toBe(0);
    const log = readFileSync(join(cwd, "log"), "utf8").trim().split("\n").map(line => JSON.parse(line));
    expect(log).toHaveLength(4);
    expect(log.map(a => a.reserved)).toEqual([
      ["ref-nb3"], ["nb3-topdown4-walk-t1-s-h0"], ["nb3-topdown4-walk-t1-s-h1"], ["ref-nb3-2"],
    ]);
    expect(log[1]).toMatchObject({ model: "google/gemini-nano-banana-3", resolution: "2K", aspect_ratio: "16:9" });
    expect(log[1].bytes[0]).toBe(log[0].bytes[0]);
    expect(log[2].bytes[0]).toBe(log[1].bytes[1]);
    const doc = JSON.parse(readFileSync(join(cwd, "nova/project.json"), "utf8"));
    expect(doc.provenance[0].operation.params).toMatchObject({ requestId: "receipt", cost: { usd: 0.07, basis: "reported" } });
    expect(doc.provenance.at(-1).operation.params.failure.billing).toBe("unknown");
    expect(doc.sprite.refs).toHaveLength(1);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 60000);
