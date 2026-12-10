/**
 * The mode is registered where each consumer looks, its skill text names only things that exist, its seeds are real
 * projects the script accepts, and its scaffold is what the viewer can drive.
 *
 * Each of these fails quietly when missed: a catalog mode missing from the resolver is "Unknown mode", a seed whose
 * source key is wrong is a gallery card that copies nothing, a showcase file that is not on disk is a 404 on a card, a
 * reference the skill cites that does not exist sends the agent to nothing.
 */

import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { listBuiltinModes } from "../../../core/mode-loader.js";
import { isCatalogMode, resolveCatalogMode } from "../../../core/mode-catalog.js";
import manifest from "../manifest.js";
import { extractPapercraftContext, resolvePapercraftContentSets } from "../pneuma-mode.js";

const MODE_DIR = join(import.meta.dir, "..");
const REPO_ROOT = join(MODE_DIR, "..", "..");
const SCRIPT = join(MODE_DIR, "skill", "scripts", "papercraft.mjs");
const skillText = readFileSync(join(MODE_DIR, "skill", "SKILL.md"), "utf-8");

function runScript(args: string[], cwd: string): { code: number; json: Record<string, unknown> | null; stderr: string } {
  const proc = Bun.spawnSync(["bun", SCRIPT, ...args], { cwd, stdout: "pipe", stderr: "pipe" });
  const out = proc.stdout.toString();
  let json: Record<string, unknown> | null = null;
  try { json = JSON.parse(out); } catch { /* reported below */ }
  return { code: proc.exitCode ?? -1, json, stderr: proc.stderr.toString() };
}

describe("registration", () => {
  test("a catalog mode the resolver finds in-tree, not a builtin", () => {
    expect(listBuiltinModes()).not.toContain("papercraft");
    expect(isCatalogMode("papercraft")).toBe(true);
    expect(resolveCatalogMode("papercraft")?.modeDir).toBe(MODE_DIR);
  });

  test("both READMEs list it", () => {
    for (const readme of ["README.md", "README.zh.md"]) {
      const text = readFileSync(join(REPO_ROOT, readme), "utf-8");
      expect(text).toContain("| **papercraft** |");
      expect(text).toMatch(/\n {2}papercraft {2,}\S/);
    }
  });

  test("the export page it declares ships in the package and pins its encoder", () => {
    const page = join(MODE_DIR, manifest.exportPage!.file);
    expect(existsSync(page)).toBe(true);
    const html = readFileSync(page, "utf-8");
    expect(html).toContain("mediabunny@1.66.6");
    expect(html).toContain("P.step(1 / fps, fps)");
  });

  test("showcase media named in showcase.json are on disk", () => {
    const path = join(MODE_DIR, "showcase", "showcase.json");
    if (!existsSync(path)) return;
    const showcase = JSON.parse(readFileSync(path, "utf-8")) as { hero?: string; highlights?: Array<{ media?: string }> };
    const files = [showcase.hero, ...(showcase.highlights ?? []).map((h) => h.media)].filter(Boolean) as string[];
    for (const f of files) expect(existsSync(join(MODE_DIR, "showcase", f))).toBe(true);
  });
});

describe("skill text", () => {
  test("its YAML name is the install name, with a use condition", () => {
    expect(skillText).toMatch(new RegExp(`^---\\nname: ${manifest.skill.installName}\\n`));
    expect(skillText).toMatch(/description: >-[\s\S]*Use in the Pneuma papercraft workspace/);
    expect(skillText.split("\n").length).toBeLessThan(500);
  });

  test("every reference it cites exists", () => {
    const refs = new Set([...skillText.matchAll(/`([a-z0-9-]+\.md)`/g)].map((m) => m[1]).filter((n) => n !== "spec.md"));
    expect(refs.size).toBeGreaterThan(10);
    for (const name of refs) expect(existsSync(join(MODE_DIR, "skill", "references", name))).toBe(true);
  });

  test("its template conditions name params the manifest derives", () => {
    const derived = manifest.init!.deriveParams!({ openrouterApiKey: "k" });
    for (const [, key] of skillText.matchAll(/\{\{#(\w+)\}\}/g)) expect(key in derived).toBe(true);
  });

  test("it documents every action, command and address key the viewer answers", () => {
    for (const action of manifest.viewerApi!.actions!) expect(skillText).toContain(`\`${action.id}`);
    for (const command of manifest.viewerApi!.commands!) expect(skillText).toContain(`\`${command.id}\``);
    for (const key of ["contentSet", "clock", "aspect", "light", "diag", "still", "point"]) expect(skillText).toContain(`| \`${key}\` |`);
  });
});

describe("seeds", () => {
  const seedDirs = Object.keys(manifest.init!.seedFiles!).map((k) => join(REPO_ROOT, k));

  test("every seed is a directory with a gallery thumbnail", () => {
    for (const dir of seedDirs) expect(statSync(dir).isDirectory()).toBe(true);
    for (const seed of manifest.init!.seeds!) {
      expect(Object.keys(manifest.init!.seedFiles!)).toContain(seed.sourceKey as string);
      expect(existsSync(join(MODE_DIR, "seed-gallery", seed.thumbnail!))).toBe(true);
    }
  });

  test("every seed passes papercraft.mjs check with no drift", () => {
    for (const dir of seedDirs) {
      const r = runScript(["check", dir], REPO_ROOT);
      expect(r.stderr).toBe("");
      const projects = (r.json?.projects ?? []) as Array<{ ok: boolean; problems: string[]; warnings: string[] }>;
      expect(projects).toHaveLength(1);
      expect(projects[0].problems).toEqual([]);
      expect(projects[0].warnings).toEqual([]);
    }
  });

  test("the first seed is the original world, a film with saved frames", () => {
    const first = join(REPO_ROOT, manifest.init!.seeds![0].sourceKey as string);
    const json = JSON.parse(readFileSync(join(first, "papercraft.json"), "utf-8"));
    expect(json.film?.duration).toBeGreaterThan(0);
    expect(readdirSync(join(first, "frames")).filter((f) => f.endsWith(".png")).length).toBeGreaterThanOrEqual(1);
  });
});

describe("papercraft.mjs new", () => {
  for (const kind of ["3d", "2d"] as const) {
    test(`scaffolds a ${kind} project the check accepts, with the skill's own kit`, () => {
      const root = mkdtempSync(join(tmpdir(), "papercraft-new-"));
      try {
        const made = runScript(["new", "paper-world", "--kind", kind, "--title", "Paper World"], root);
        expect(made.code).toBe(0);
        const checked = runScript(["check"], root);
        expect(checked.code).toBe(0);
        const project = (checked.json!.projects as Array<Record<string, unknown>>)[0];
        expect(project).toMatchObject({ dir: "paper-world", kind, ok: true, problems: [], warnings: [] });
        const bridge = readFileSync(join(root, "paper-world", "kit", "pneuma-bridge.js"), "utf-8");
        expect(bridge).toBe(readFileSync(join(MODE_DIR, "skill", "assets", "pneuma", "pneuma-bridge.js"), "utf-8"));
        const html = readFileSync(join(root, "paper-world", "index.html"), "utf-8");
        expect(html.indexOf("pneuma-bridge.js")).toBeLessThan(html.indexOf("importmap"));
        expect(runScript(["new", "paper-world"], root).code).toBe(1);   // never over an existing project
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
});

describe("mode definition", () => {
  const files = [
    { path: "harbour/papercraft.json", content: JSON.stringify({ title: "Lantern Harbour", kind: "3d", formats: ["16:9", "9:16"], film: { duration: 12, fps: 30 } }) },
    { path: "harbour/spec.md", content: "BRIEF      a harbour\n" },
    { path: "stray/readme.md", content: "" },
  ];

  test("content sets are the directories with a papercraft.json, titled by it", () => {
    expect(resolvePapercraftContentSets(files)).toEqual([{ prefix: "harbour", label: "Lantern Harbour", traits: {} }]);
  });

  test("the context names the project, the stage and the point, with the address verbatim", () => {
    const address = { contentSet: "harbour", aspect: "9:16", clock: 6.5, point: { screen: [0.4, 0.6], world: [2.5, -3], y: 1.2, object: "lighthouse" } };
    const text = extractPapercraftContext({ type: "point", content: "", address }, files);
    expect(text).toContain('<viewer-context mode="papercraft" content-set="harbour">');
    expect(text).toContain("formats 16:9, 9:16 · film 12s at 30 fps");
    expect(text).toContain("Stage: 9:16 · clock frozen at 6.5s");
    expect(text).toContain('world x 2.5, z -3 · 1.2 above the page (on a card) · object "lighthouse"');
    expect(text).toContain(`Address: ${JSON.stringify(address)}`);
  });

  test("no project, no context", () => {
    expect(extractPapercraftContext(null, [])).toBe("");
  });
});
