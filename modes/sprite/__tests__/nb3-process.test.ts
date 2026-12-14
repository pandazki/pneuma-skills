// Run the same extractor an installed skill uses. The bundled mannequin cards
// make deterministic inputs with known grid coordinates and no paid request.
import { afterEach, describe, expect, test } from "bun:test";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { announceMediaTierSkip, mediaTierEnabled } from "../../../core/__tests__/test-tier.js";

const media = mediaTierEnabled("sprite");
announceMediaTierSkip("sprite", "Nano Banana 3 pixel extraction and assembly");
const enabled = media && !!Bun.which("uv");
if (media && !enabled) console.warn("(skip) sprite NB3 extraction needs uv with Pillow and NumPy");

const root = join(import.meta.dir, "..", "skill", "nb3");
const mannequins = join(root, "mannequins");
const script = join(root, "tools", "process.py");
const python = ["uv", "run", "--no-project", "--with", "pillow", "--with", "numpy", "python", "-B"];
const workspaces: string[] = [];
afterEach(() => {
  for (const dir of workspaces.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fixture(archetype: string, perspective: string, action = "walk") {
  const dir = mkdtempSync(join(tmpdir(), "sprite-nb3-"));
  workspaces.push(dir);
  const raw = join(dir, "raw");
  mkdirSync(raw);
  const opts = ["--dir", dir, "--archetype", archetype, "--perspective", perspective, "--action", action];
  function invoke(...args: string[]) {
    return Bun.spawnSync([...python, script, ...opts, ...args], { cwd: dir, stdout: "pipe", stderr: "pipe" });
  }
  return {
    dir,
    add(direction: string, part = "2x4", as = direction + "_" + part + ".png") {
      const card = part === "action"
        ? join(mannequins, "actions", "cards", `ref2_${action}${direction === "NE" ? "_NE" : ""}.png`)
        : join(mannequins, archetype, perspective, "cards", `ref2_${action}_${direction}_${part}.png`);
      copyFileSync(card, join(raw, as));
    },
    run(...args: string[]) {
      const r = invoke(...args);
      if (r.exitCode !== 0) throw new Error(r.stderr.toString());
      return JSON.parse(r.stdout.toString());
    },
    fails(reason: RegExp, ...args: string[]) {
      const r = invoke(...args);
      expect(r.exitCode).not.toBe(0);
      expect(r.stderr.toString()).toMatch(reason);
    },
  };
}

describe.skipIf(!enabled)("Sprite NB3 virtual grid [media tier]", () => {
  test("pilot extracts just SE, then a full 8-way sheet mirrors each frame without reversing the stride", () => {
    const f = fixture("studio_64", "iso8");
    f.add("SE");
    const pilot = f.run("--pilot");
    expect(pilot.rows).toEqual(["SE"]);
    expect(pilot.cols).toBe(8);
    expect(pilot.footY).toBe(58);
    expect(pilot.qc.perRow[0].y1PerFrame).toHaveLength(8);
    expect(existsSync(join(f.dir, "sheet.png"))).toBe(false);
    const pilotBytes = readFileSync(join(f.dir, "strips", "SE.png"));
    f.fails(/S_2x4/);
    expect(readFileSync(join(f.dir, "strips", "SE.png"))).toEqual(pilotBytes);
    for (const d of ["S", "E", "NE", "N"]) f.add(d);
    const full = f.run();
    expect(full.rows).toEqual(["S", "SE", "E", "NE", "N", "NW", "W", "SW"]);
    expect(full.autoMirroredDirs).toEqual(["NW", "W", "SW"]);
    expect(full.sheetSize).toEqual([512, 512]);
    expect(full.qc.totalClipFrames).toBe(0);
    expect(full.qc.totalEmptyFrames).toBe(0);
    expect(JSON.parse(readFileSync(join(f.dir, "meta.json"), "utf8"))).toEqual(full);
    const check = Bun.spawnSync([...python, "-c", `
from PIL import Image, ImageOps
import sys
sheet = Image.open("sheet.png")
assert sheet.mode == "RGBA" and sheet.size == (512, 512)
assert set(sheet.getchannel("A").tobytes()) == {0, 255}
# Each of the five canonical rows must recover the original 1:1 grid,
# including the exact phase of each foot and natural head motion.
canonical = (0, 0, 512, 5 * 64)
assert sheet.crop(canonical).getchannel("A").tobytes() == Image.open(sys.argv[1]).crop(canonical).getchannel("A").tobytes()
for original, mirror in [(1,7),(2,6),(3,5)]:
    for x in range(0,512,64):
        def cell(row): return sheet.crop((x,row*64,x+64,row*64+64))
        assert cell(original).getbbox()
        assert ImageOps.mirror(cell(original)).tobytes() == cell(mirror).tobytes()
`, join(mannequins, "studio_64", "iso8", "walk.png")], { cwd: f.dir, stderr: "pipe" });
    if (check.exitCode !== 0) throw new Error(check.stderr.toString());
  }, 60_000);

  test("top-down uses S for pilot and only 3 canonical cards", () => {
    const f = fixture("chibi_32", "topdown4", "idle");
    f.add("S");
    expect(f.run("--pilot").rows).toEqual(["S"]);
    f.add("E");
    f.add("N");
    const report = f.run();
    expect(report.rows).toEqual(["S", "E", "N", "W"]);
    expect(report.sheetSize).toEqual([256, 128]);
    expect(report.qc.perRow[0].footPlantF4toF5Px).toBeNull();
  });

  test("rejects the wrong aspect, ambiguous sources and incomplete split cards before writing", () => {
    const f = fixture("cozy_48", "iso8");
    f.add("SE", "h0", "SE_2x4.png");
    f.fails(/4:3/, "--pilot");
    f.add("SE", "2x4");
    expect(f.run("--pilot").cellSize).toEqual([48, 48]);
    f.add("SE", "2x4", "SE_2x4.jpg");
    f.fails(/ambiguous/i, "--pilot");
    const big = fixture("heroic_128", "topdown4");
    big.add("S", "h0");
    big.fails(/S_h1/, "--pilot");
    expect(existsSync(join(big.dir, "strips", "S.png"))).toBe(false);
    big.add("S", "h1");
    const pilot = big.run("--pilot");
    expect(pilot.cols).toBe(8);
    expect(pilot.footY).toBe(110);
    expect(pilot.qc.perRow[0].y0PerFrame).toHaveLength(8);
  }, 60_000);

  test("an empty pose and a white background both fail without publishing strips", () => {
    const f = fixture("studio_64", "iso8");
    const make = Bun.spawnSync([...python, "-c", `
from PIL import Image
Image.new("RGB", (1800, 1350), "#ff00ff").save("raw/SE_2x4.png")
Image.new("RGB", (1800, 1350), "white").save("white.png")
`], { cwd: f.dir, stderr: "pipe" });
    if (make.exitCode !== 0) throw new Error(make.stderr.toString());
    f.fails(/SE_2x4.png: pose 1: empty/, "--pilot");
    copyFileSync(join(f.dir, "white.png"), join(f.dir, "raw", "SE_2x4.png"));
    f.fails(/#FF00FF/, "--pilot");
    expect(existsSync(join(f.dir, "strips"))).toBe(false);
  });

  test("actions use their own 128×72 grid, with two or four rows from the catalog", () => {
    const f = fixture("studio_64", "action", "uni_wave_beckon");
    f.add("SE", "action");
    const wave = f.run();
    expect(wave.rows).toEqual(["SE", "SW"]);
    expect(wave.sheetSize).toEqual([256, 128]);
    expect(wave.grid).toEqual([128, 72]);
    expect(wave.qc.perRow[0].maxH).toBe(46);
    const argument = fixture("studio_64", "action", "uni_argue");
    argument.add("SE", "action");
    argument.fails(/NE_action/);
    argument.add("NE", "action");
    expect(argument.run().rows).toEqual(["SE", "SW", "NE", "NW"]);
    // The NE hand in pose 3 extends two pixels across the regular slot boundary.
    // Compare all four silhouettes against the original 1:1 mannequin sheet.
    const check = Bun.spawnSync([...python, "-c", `
from PIL import Image
import sys
def mask(sheet, x):
    frame = sheet.crop((x, 128, x + 64, 192)).getchannel("A")
    return frame.crop(frame.getbbox()).tobytes()
for x in range(0,256,64):
    assert mask(Image.open("sheet.png"), x) == mask(Image.open(sys.argv[1]), x)
`, join(mannequins, "actions", "uni_argue_skeleton.png")], { cwd: argument.dir, stderr: "pipe" });
    if (check.exitCode !== 0) throw new Error(check.stderr.toString());
    fixture("cozy_48", "action", "uni_chat").fails(/studio_64/);
    fixture("studio_64", "action", "missing").fails(/missing/);
  }, 60_000);
});
