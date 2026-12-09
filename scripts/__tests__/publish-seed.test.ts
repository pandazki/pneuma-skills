/**
 * publish-seed packs a seed directory deterministically, with its files at
 * the archive root — the layout `server/remote-seed.ts` copies from — and
 * names the upload key after the archive's SHA-256.
 */

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { main, packSeed, seedArchiveKey } from "../publish-seed.js";

let base: string;
let seedDir: string;

beforeAll(() => {
  base = mkdtempSync(join(tmpdir(), "pneuma-publish-seed-"));
  seedDir = join(base, "pip");
  mkdirSync(join(seedDir, "motions", "walk"), { recursive: true });
  writeFileSync(join(seedDir, "project.json"), '{"name":"pip"}\n');
  writeFileSync(join(seedDir, "motions", "walk", "f0.png"), new Uint8Array([0x89, 0x50, 0, 1]));
  // Never part of a seed archive.
  writeFileSync(join(seedDir, ".DS_Store"), "junk");
  symlinkSync(join(base, "elsewhere"), join(seedDir, "link"));
});

afterAll(() => rmSync(base, { recursive: true, force: true }));

describe("packSeed", () => {
  test("lists the seed's own files at the archive root, nothing else", async () => {
    const packed = await packSeed(seedDir, join(base, "a.tar.gz"));
    const listing = Bun.spawnSync(["tar", "tzf", packed.archivePath]).stdout.toString();
    const files = listing
      .split("\n")
      .map((l) => l.trim().replace(/^\.\//, ""))
      .filter((l) => l && !l.endsWith("/"));
    expect(files.sort()).toEqual(["motions/walk/f0.png", "project.json"]);
    expect(packed.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  test("the same tree packs to the same bytes, whatever its mtimes", async () => {
    const first = await packSeed(seedDir, join(base, "b.tar.gz"));
    utimesSync(join(seedDir, "project.json"), new Date(), new Date(Date.now() - 86_400_000));
    const second = await packSeed(seedDir, join(base, "c.tar.gz"));
    expect(second.sha256).toBe(first.sha256);
    expect(second.size).toBe(first.size);
  });

  test("the key is content-addressed under official/seeds/<mode>/", () => {
    expect(seedArchiveKey("sprite", "pip", "ab".repeat(32))).toBe(`official/seeds/sprite/pip-${"ab".repeat(32)}.tar.gz`);
  });

  test("--dry-run packs and prints a pin without credentials", async () => {
    const lines: string[] = [];
    const log = console.log;
    const err = console.error;
    console.log = (s: string) => lines.push(s);
    console.error = () => {};
    try {
      expect(await main([seedDir, "--mode", "sprite", "--dry-run", "--out", base])).toBe(0);
    } finally {
      console.log = log;
      console.error = err;
    }
    const pin = JSON.parse(lines.join("\n")) as { url: string; size: number; sha256: string };
    expect(pin.url).toBe(`https://pneuma-storage.vibecoding.icu/official/seeds/sprite/pip-${pin.sha256}.tar.gz`);
    expect(pin.size).toBeGreaterThan(0);
  });
});
