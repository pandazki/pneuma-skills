import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { announceMediaTierSkip, mediaTierEnabled } from "../../../core/__tests__/test-tier.js";
import { NB3_ARCHETYPES, NB3_FACING, validateNb3Row } from "../skill/scripts/nb3-row.mjs";
import { DIRECTIONS } from "../skill/scripts/sheet-prompt.mjs";

const scripts = join(import.meta.dir, "..", "skill", "scripts");
const walk = { action: "walk", archetype: "studio_64", perspective: "iso8", direction: "SE" } as const;
test("the compass maps every Sprite facing, and a row matches its perspective and size", () => {
  expect(Object.values(NB3_FACING).sort()).toEqual([...DIRECTIONS].sort());
  expect(Object.values(NB3_ARCHETYPES).map(a => [a.cell, a.footY])).toEqual([[32, 27], [48, 40], [64, 58], [128, 110]]);
  expect(validateNb3Row({ ...walk, extra: 1 })).toEqual(walk);
  expect(() => validateNb3Row({ ...walk, perspective: "topdown4" })).toThrow();
  expect(() => validateNb3Row({ ...walk, archetype: "constructor" })).toThrow();
  expect(() => validateNb3Row({ ...walk, direction: "N", mirroredFrom: "walk-s" })).toThrow();
  const greet = { ...walk, perspective: "action", action: "uni_wave_beckon" } as const;
  expect(validateNb3Row(greet)).toEqual(greet);
  expect(() => validateNb3Row({ ...greet, archetype: "cozy_48" })).toThrow();
});

const media = mediaTierEnabled("sprite");
announceMediaTierSkip("sprite", "Nano Banana 3 row import");
const binaries = media && Bun.which("ffmpeg") && Bun.which("ffprobe");
if (media && !binaries) console.warn("(skip) Sprite NB3 row import requires ffmpeg and ffprobe");
let dir = "";
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = "";
});

function run(args: string[], input?: Buffer | string, failure?: RegExp) {
  const result = Bun.spawnSync(args, {
    cwd: dir, stdin: !input ? "ignore" : typeof input === "string" ? Buffer.from(input) : input, stdout: "pipe", stderr: "pipe",
  });
  if (failure) {
    expect(result.exitCode).not.toBe(0);
    expect(result.stderr.toString()).toMatch(failure);
  } else if (result.exitCode !== 0) throw new Error(result.stderr.toString());
  return result.stdout;
}
const sheet = [process.execPath, join(scripts, "sprite-sheet.mjs")];
const project = [process.execPath, join(scripts, "sprite-project.mjs")];
const file = (path: string) => JSON.parse(readFileSync(join(dir, path), "utf8"));
const decode = (path: string) => run(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgba", "-"]);

describe.skipIf(!binaries)("NB3 native strip → frames → game export", () => {
  test("preserves the native canvas, matches mirrored cells in time, and registers every parent", () => {
    dir = mkdtempSync(join(tmpdir(), "sprite-nb3-"));
    run([...project, "init", "--dir", ".", "--name", "Fern", "--cell", "64x64", "--pixel", "56"]);
    const raw = Buffer.alloc(512 * 64 * 4);
    // A different off-centre drawing in each slot with a one-pixel bob.
    for (let i = 0; i < 8; i++) {
      for (let y = 8; y < 58 - i % 2; y++) for (let x = 20; x < 38; x++) {
        raw.set([24 * i, 38, 166, 255], ((y * 512) + i * 64 + x) * 4);
      }
    }
    const draw = (data: Buffer) => run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "512x64", "-i", "-", "-frames:v", "1", "row.png"], data);
    draw(raw);
    for (const id of ["a", "b"]) run([...project, "add-ref", "--dir", ".", "--role", "custom", "--id", id, "--file", "row.png", "--uploaded"]);
    for (const id of ["walk-se", "walk-sw"]) {
      run([...project, "add-motion", "--dir", ".", "--id", id, "--fps", "8", "--rows", "1", "--cols", "8"]);
    }
    const make = (direction: string, ...extra: string[]) => {
      const id = "walk-" + direction.toLowerCase();
      return [...sheet, "from-nb3", "row.png", "--out", "motions/" + id, "--name", id, "--fps", "10", "--action", "walk",
        "--perspective", "iso8", "--archetype", "studio_64", "--direction", direction, "--json", ...extra];
    };
    const register = (id: string) => [...project, "register-run", "--dir", ".", "--motion", id, "--run", "-", "--json"];
    const row = make("SE", "--inputs", "ref-a,ref-b");
    const first = run(row);
    const ready = JSON.parse(run(register("walk-se"), first).toString());
    expect(ready).toMatchObject({
      status: "ready", fps: 10, loop: true, direction: "front-right", nb3: walk, grid: { rows: 1, cols: 8 },
      inspect: { anchorPoint: { x: 32, y: 58 }, pixel: { held: true, scale: 1, paletteChecked: false } },
    });
    const atlas = file("motions/walk-se/atlas.json");
    expect(atlas.frames["walk-se_00"].pivot).toEqual({ x: 0.5, y: 0.9063 });
    expect(decode("motions/walk-se/sheet.png").equals(raw)).toBe(true);
    expect(file("project.json").provenance.find((e: { toAssetId: string }) => e.toAssetId === ready.frames[7]))
      .toMatchObject({ fromAssetId: "ref-a", operation: { params: { step: "from-nb3", inputs: ["ref-a", "ref-b"] } } });
    const mirror = make("SW", "--mirrored-from", "walk-se");
    run(mirror, undefined, /mirror/i);
    const flipped = Buffer.alloc(raw.length);
    for (let i = 0; i < raw.length; i += 4) raw.copy(flipped, i ^ (63 * 4), i, i + 4);
    draw(flipped);
    const report = run(mirror);
    const second = JSON.parse(run(register("walk-sw"), report).toString());
    expect(second).toMatchObject({ nb3: { ...walk, direction: "SW", mirroredFrom: "walk-se" }, source: "mirror", mirrorOf: "walk-se", direction: "front-left" });
    expect(file("project.json").provenance.find((e: { toAssetId: string }) => e.toAssetId === second.frames[6]))
      .toMatchObject({ fromAssetId: ready.frames[6], operation: { params: { step: "mirror", frameIndex: 6 } } });
    const result = JSON.parse(run([...sheet, "export", ".", "--format", "aseprite", "--json"]).toString());
    expect(result.frameCount).toBe(16);
    const bad = JSON.parse(first.toString());
    bad.inputs = ["missing"];
    run(register("walk-se"), JSON.stringify(bad), /missing/);
    expect(JSON.parse(run([...project, "show", "--dir", ".", "--json"]).toString()).staleMirrors).toBeUndefined();
    run(register("walk-se"), first);
    expect(JSON.parse(run([...project, "show", "--dir", ".", "--json"]).toString()).staleMirrors[0].id).toBe("walk-sw");
    run(register("walk-sw"), report, /source changed/);
    const soft = Buffer.from(raw);
    soft[3] = 127;
    draw(soft);
    run(row, undefined, /alpha/);
    expect(decode("motions/walk-se/sheet.png").equals(raw)).toBe(true);
    const generic = JSON.parse(first.toString());
    delete generic.nb3;
    expect(JSON.parse(run(register("walk-se"), JSON.stringify(generic)).toString()).nb3).toBeUndefined();
  });
});
