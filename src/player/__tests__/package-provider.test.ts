/**
 * What a checkpoint of a static play package hands the viewer's source layer.
 *
 * A live session's `/api/files` lists every file the mode's `watchPatterns` match; a binary arrives as
 * `{ path, content: "" }` and its bytes come from `/content/*` (server/workspace-text.ts). The player must hand over
 * the same listing, or a viewer that finds images by path (papercraft's saved review frames) shows "none" in a
 * shared package that carries them.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";

import { StaticPackageProvider } from "../../replay/provider.js";

const BASE = "https://pkg.example/plays/p1";
const CHECKPOINT = {
  files: [
    { path: "harbour/papercraft.json", blob: "b-json", size: 40 },
    { path: "harbour/scene.js", blob: "b-js", size: 20 },
    { path: "harbour/frames/01-rise.png", blob: "b-png1", size: 500_000 },
    { path: "harbour/frames/notes.webp", blob: "b-webp", size: 10 },
    { path: "harbour/kit/paper.png", blob: "b-kit", size: 900 },
    { path: "harbour/exports/film.mp4", blob: "b-mp4", size: 9_000_000 },
  ],
};
const BLOBS: Record<string, string> = { "b-json": '{"title":"Harbour"}', "b-js": "export {};" };

let fetched: string[] = [];
const realFetch = globalThis.fetch;
beforeEach(() => {
  fetched = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    fetched.push(url);
    if (url === `${BASE}/checkpoints/h1.json`) return new Response(JSON.stringify(CHECKPOINT));
    const blob = /\/blobs\/(.+)$/.exec(url)?.[1];
    if (blob && blob in BLOBS) return new Response(BLOBS[blob]);
    return new Response("not found", { status: 404 });
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const byPath = (files: Array<{ path: string; content: string }>) => Object.fromEntries(files.map((f) => [f.path, f.content]));

describe("StaticPackageProvider checkout", () => {
  test("lists the binaries the mode watches as empty content, without fetching their bytes", async () => {
    const provider = new StaticPackageProvider(`${BASE}/`, {
      patterns: ["**/papercraft.json", "**/frames/*.png", "**/*.js"],
      ignore: ["**/kit/**", "**/exports/**"],
    });
    const { files } = await provider.checkout("h1");
    expect(byPath(files)).toEqual({
      "harbour/papercraft.json": '{"title":"Harbour"}',
      "harbour/scene.js": "export {};",
      "harbour/frames/01-rise.png": "",
    });
    expect(fetched.some((u) => u.includes("b-png1"))).toBe(false);
  });

  test("text files are handed over whether or not the patterns name them", async () => {
    const provider = new StaticPackageProvider(BASE, { patterns: ["**/frames/*.png"] });
    const paths = (await provider.checkout("h1")).files.map((f) => f.path).sort();
    expect(paths).toEqual(["harbour/frames/01-rise.png", "harbour/papercraft.json", "harbour/scene.js"]);
  });

  test("without the mode's patterns no binary is listed", async () => {
    const provider = new StaticPackageProvider(BASE);
    const paths = (await provider.checkout("h1")).files.map((f) => f.path).sort();
    expect(paths).toEqual(["harbour/papercraft.json", "harbour/scene.js"]);
  });
});
