/**
 * `init.remoteSeeds` pins: what a well-formed pin is, and that every
 * first-party manifest's pins are well-formed (a bad pin would otherwise
 * surface only when a user picks the seed card).
 */

import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { remoteSeedProblem, remoteSeedProblems } from "../remote-seeds.js";
import type { ModeManifest, RemoteSeedArchive } from "../types/mode-manifest.js";

const SHA = "a".repeat(64);
const PIN: RemoteSeedArchive = { url: "https://cdn.example/seeds/pip.tar.gz", size: 1234, sha256: SHA };
const FILES = { "modes/x/seed/pip/": "pip/", "modes/x/seed/one.json": "one.json", "modes/x/_ds/": "_ds/" };

describe("remoteSeedProblem", () => {
  test("a directory seedFiles key with an https pin is usable", () => {
    expect(remoteSeedProblem("modes/x/seed/pip/", PIN, FILES)).toBeNull();
  });

  test("loopback http is accepted, any other http is not", () => {
    expect(remoteSeedProblem("modes/x/seed/pip/", { ...PIN, url: "http://127.0.0.1:9/p.tar.gz" }, FILES)).toBeNull();
    expect(remoteSeedProblem("modes/x/seed/pip/", { ...PIN, url: "http://cdn.example/p.tar.gz" }, FILES)).toContain("https");
  });

  test("each malformed pin names its problem", () => {
    expect(remoteSeedProblem("modes/x/seed/other/", PIN, FILES)).toContain("not a seedFiles key");
    expect(remoteSeedProblem("modes/x/seed/one.json", PIN, FILES)).toContain("directory key");
    expect(remoteSeedProblem("modes/x/_ds/", PIN, FILES)).toContain("framework-managed");
    expect(remoteSeedProblem("modes/x/seed/pip/", { ...PIN, url: "not a url" }, FILES)).toContain("invalid url");
    expect(remoteSeedProblem("modes/x/seed/pip/", { ...PIN, size: 0 }, FILES)).toContain("positive byte size");
    expect(remoteSeedProblem("modes/x/seed/pip/", { ...PIN, sha256: SHA.toUpperCase() }, FILES)).toContain("sha256");
    expect(
      remoteSeedProblem("modes/x/seed/{{_locale}}/", PIN, { "modes/x/seed/{{_locale}}/": "pip/" }),
    ).toContain("tokens");
  });

  test("remoteSeedProblems collects every bad pin of a manifest", () => {
    expect(remoteSeedProblems(undefined)).toEqual([]);
    expect(
      remoteSeedProblems({ seedFiles: FILES, remoteSeeds: { "modes/x/seed/pip/": PIN, "nope/": PIN } }),
    ).toHaveLength(1);
  });
});

describe("first-party manifests", () => {
  const modesDir = resolve(import.meta.dir, "../../modes");
  const withPins = readdirSync(modesDir).filter((name) => {
    const path = join(modesDir, name, "manifest.ts");
    return existsSync(path) && readFileSync(path, "utf-8").includes("remoteSeeds");
  });

  test.each(withPins)("%s pins only well-formed remote seeds", async (name) => {
    const manifest = ((await import(join(modesDir, name, "manifest.ts"))) as { default: ModeManifest }).default;
    expect(remoteSeedProblems(manifest.init)).toEqual([]);
    // Shipped pins are on the CDN, never a loopback test server.
    for (const archive of Object.values(manifest.init?.remoteSeeds ?? {})) {
      expect(new URL(archive.url).protocol).toBe("https:");
    }
  });
});
