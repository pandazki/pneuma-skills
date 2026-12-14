/**
 * The seed cards the gallery offers, and Pipit, the character shipped in the
 * package. The showcase characters are remote seeds (`init.remoteSeeds`): their
 * files are pinned archives on the CDN, checked by `core/__tests__/remote-seeds`
 * and by the release gate, not here.
 *
 * Three failure modes this pins, all of which look fine in a diff:
 *
 *  - **`seedFiles` written backwards.** The key is the SOURCE (repo-relative
 *    for a builtin), the value the destination inside the workspace.
 *    `resolveSeedCatalog` silently drops any descriptor whose `sourceKey` is
 *    not a key of `seedFiles`, so an inverted pair produces an empty gallery
 *    with no error anywhere.
 *  - **A seed that references files it does not ship.** `project.json` is a
 *    craft project file: every asset carries a uri, and the viewer renders
 *    from those uris. One pruned-but-still-registered file is a broken image
 *    on the user's very first screen.
 *  - **A seed that outgrows the package.** npm publish is the last step of the
 *    release and it fails at ~250 MB with the tag already pushed; the design
 *    budget for this seed is 8 MB.
 */

import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { resolveSeedCatalog } from "../../../server/seed-installer.js";
import spriteManifest from "../manifest.js";

const REPO_ROOT = join(import.meta.dir, "..", "..", "..");
const PACKAGED = join(REPO_ROOT, "modes/sprite/seed/pipit");

const init = spriteManifest.init!;

/** Total bytes under a directory, following the tree. */
function treeBytes(dir: string): number {
  const glob = new Bun.Glob("**/*");
  let total = 0;
  for (const rel of glob.scanSync({ cwd: dir, absolute: false })) {
    const stat = statSync(join(dir, rel));
    if (stat.isFile()) total += stat.size;
  }
  return total;
}

describe("the gallery cards", () => {
  const catalog = resolveSeedCatalog(init.seedFiles, init.seeds);
  const remote = init.remoteSeeds ?? {};

  test("every declared card resolves — each sourceKey matches a seedFiles key", () => {
    expect(catalog.map((s) => s.id)).toEqual(["kiri", "pipit", "suzu", "lumen", "brio", "vesper"]);
    expect(catalog.length).toBe(init.seeds!.length);
  });

  test("a key is either shipped in the package or pinned as a remote seed, never neither", () => {
    // Directory-shaped (trailing slash on both sides) is what makes the entry
    // a user-pickable content set rather than framework setup.
    for (const [src, dst] of Object.entries(init.seedFiles!)) {
      expect(src.endsWith("/")).toBe(true);
      expect(dst.endsWith("/")).toBe(true);
      const where = src in remote ? "remote" : existsSync(join(REPO_ROOT, src)) ? "package" : "missing";
      expect({ src, where }).not.toEqual({ src, where: "missing" });
      // A remote key must not also have files in the package: they would
      // ship in the mode archive and never be read.
      if (src in remote) expect({ src, inPackage: existsSync(join(REPO_ROOT, src)) }).toEqual({ src, inPackage: false });
    }
    expect(Object.keys(remote).length).toBeGreaterThan(0);
  });

  test("each key copies to one top-level character directory of the same name", () => {
    // The mode's content sets ARE character directories; a seed that landed
    // at the workspace root would put project.json where no content set owns
    // it and `createDirectoryContentSetResolver` would find nothing.
    for (const [src, dst] of Object.entries(init.seedFiles!)) {
      const name = src.match(/^modes\/sprite\/seed\/([a-z0-9-]+)\/$/)?.[1];
      expect({ src, dst }).toEqual({ src, dst: `${name}/` });
    }
  });

  test("the offline seed and five pinned characters each open independently", () => {
    expect(Object.keys(remote)).toHaveLength(5);
    for (const seed of init.seeds!) {
      const key = "modes/sprite/seed/" + seed.id + "/";
      expect(seed.sourceKey).toBe(key);
      expect(key in remote).toBe(seed.id !== "pipit");
    }
  });

  test("every card's thumbnail exists", () => {
    for (const card of catalog) {
      expect({ id: card.id, thumb: card.thumbnail ? existsSync(join(REPO_ROOT, "modes/sprite/seed-gallery", card.thumbnail)) : false }).toEqual({
        id: card.id,
        thumb: true,
      });
    }
  });

  test("every card is localized in all three launcher languages", () => {
    // `LocalizedString` also admits a bare string — a card that took that
    // shape would show English to every launcher locale.
    for (const seed of init.seeds!) {
      const displayName = seed.displayName as Record<string, string>;
      const description = seed.description as Record<string, string>;
      expect({ id: seed.id, keys: Object.keys(displayName).sort() }).toEqual({ id: seed.id, keys: ["en", "ja", "zh-CN"] });
      expect({ id: seed.id, keys: Object.keys(description).sort() }).toEqual({ id: seed.id, keys: ["en", "ja", "zh-CN"] });
      expect(description.en.length).toBeGreaterThan(60);
    }
  });
});

describe("the packaged Tidepost runner", () => {
  const project = JSON.parse(readFileSync(join(PACKAGED, "project.json"), "utf8"));
  test("32 native frames, four directions, a shared pivot and an Aseprite export", () => {
    expect(project.sprite.character.name).toBe("Pipit");
    expect(project.sprite.motions.map((m: { id: string }) => m.id)).toEqual(["run-s", "run-e", "run-n", "run-w"]);
    for (const row of project.sprite.motions) {
      expect(row.frames).toHaveLength(8);
      expect(row.inspect.anchorPoint).toEqual({ x: 16, y: 27 });
      expect(row.nb3.archetype).toBe("chibi_32");
      expect(row.inspect.emptyFrames).toEqual([]);
      expect(row.status).toBe("ready");
    }
    expect(project.sprite.motions[3].nb3.mirroredFrom).toBe("run-e");
    expect(project.sprite.exports.aseprite).toBe("pipit-export-aseprite");
  });
  test("every registered file ships, including the three paid cards for redraw", () => {
    expect(project.assets.filter((a: { uri: string }) => a.uri.includes("/raw/"))).toHaveLength(3);
    for (const a of project.assets) {
      expect(a.status).toBe("ready");
      expect(statSync(join(PACKAGED, a.uri)).size).toBeGreaterThan(0);
    }
    expect(treeBytes(join(REPO_ROOT, "modes/sprite/seed"))).toBeLessThan(8_000_000);
  });
});

describe("legacy sheet and clip compatibility", () => {
  const SEED_DIR = join(import.meta.dir, "fixtures/lumi");
  const project = JSON.parse(readFileSync(join(SEED_DIR, "project.json"), "utf-8"));

  test("it is a craft project file with the sprite sidecar", () => {
    expect(project.$schema).toBe("pneuma-craft/project/v1");
    expect(project.sprite.version).toBe(1);
    expect(project.sprite.character.name).toBe("Lumi");
    expect(project.composition.tracks).toEqual([]);
  });

  test("every registered asset's file is actually shipped", () => {
    const missing = project.assets
      .map((a: { uri: string }) => a.uri)
      .filter((uri: string) => !existsSync(join(SEED_DIR, uri)));
    expect(missing).toEqual([]);
  });

  test("both motions are ready, 16 frames each, with an atlas and previews", () => {
    const motions = project.sprite.motions as Array<Record<string, unknown>>;
    expect(motions.map((m) => m.id)).toEqual(["idle", "attack"]);
    for (const motion of motions) {
      expect({ id: motion.id, status: motion.status }).toEqual({
        id: motion.id,
        status: "ready",
      });
      expect((motion.frames as string[]).length).toBe(16);
      for (const key of ["sheet", "atlas", "gif", "webp"]) {
        expect({ id: motion.id, key, set: Boolean(motion[key]) }).toEqual({
          id: motion.id,
          key,
          set: true,
        });
      }
      // The report the viewer surfaces as warnings — a seed that ships
      // warnings teaches the user that drift is normal.
      const inspect = motion.inspect as { frameCount: number; warnings: string[] };
      expect(inspect.frameCount).toBe(16);
      expect(inspect.warnings).toEqual([]);
    }
  });

  test("each motion's sidecar carries the body drift its own inspect.json measured", () => {
    // `register-run` copies the inspect report into the sidecar field by
    // field, and the viewer reads project.json and nothing else — so a number
    // the pipeline measures reaches the user only if the picker was taught to
    // carry it. `bodyDrift` spent a round measured, written to inspect.json,
    // and missing from the sidecar, which showed up as a blank row on a seed
    // whose alignment is in fact excellent. The seed is the one place both
    // halves sit on disk together, so it is where they can be held to agree.
    for (const motion of project.sprite.motions as Array<{
      id: string;
      inspect: { bodyDrift?: number; cell: { width: number } };
    }>) {
      const report = JSON.parse(
        readFileSync(join(SEED_DIR, "motions", motion.id, "inspect.json"), "utf-8"),
      );
      expect({ id: motion.id, drift: motion.inspect.bodyDrift }).toEqual({
        id: motion.id,
        drift: report.bodyDrift,
      });
      // Sub-pixel on both motions, against a 5%-of-cell-width warning line —
      // a seed that shipped a drifting body would teach sliding as normal.
      expect({ id: motion.id, finite: Number.isFinite(motion.inspect.bodyDrift) }).toEqual({
        id: motion.id,
        finite: true,
      });
      expect(motion.inspect.bodyDrift!).toBeLessThan(0.05 * motion.inspect.cell.width);
    }
  });

  test("attack carries the one rendered clip, marked ready", () => {
    const attack = project.sprite.motions.find(
      (m: { id: string }) => m.id === "attack",
    );
    expect(attack.videos).toHaveLength(1);
    expect(attack.videos[0]).toMatchObject({
      model: "seedance-2.5",
      mode: "first-last",
      status: "ready",
    });
  });

  test("both references are registered and shipped", () => {
    expect(project.sprite.refs.map((r: { id: string }) => r.id).sort()).toEqual([
      "portrait",
      "turnaround",
    ]);
  });

  test("no pipeline intermediates ride along", () => {
    // `cells/` and `run.json` are what `run` leaves behind for a re-align;
    // they are not assets, they double the seed, and the pipeline recreates
    // them the first time the user regenerates anything.
    const glob = new Bun.Glob("**/*");
    const strays = [...glob.scanSync({ cwd: SEED_DIR, absolute: false })].filter(
      (rel) =>
        rel.includes("/cells/") ||
        rel.endsWith("run.json") ||
        rel.endsWith("first.png") ||
        rel.endsWith("last.png"),
    );
    expect(strays).toEqual([]);
  });
});
