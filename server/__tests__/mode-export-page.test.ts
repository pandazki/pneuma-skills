import { afterEach, expect, it } from "bun:test";
import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Hono } from "hono";
import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { registerModeExportPage } from "../routes/mode-export-page.js";
import { registerExportRoutes } from "../routes/export.js";

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });

const manifest = {
  name: "paper-test",
  version: "0.0.1",
  displayName: "Paper test",
  description: "",
  skill: { sourceDir: "skill", installName: "x", mdScene: "" },
  viewer: { watchPatterns: [], ignorePatterns: [] },
  exportPage: { file: "export/index.html" },
} as unknown as ModeManifest;

async function setup() {
  const root = await mkdtemp(join(tmpdir(), "mode-export-page-")); roots.push(root);
  const modeDir = join(root, "mode");
  await mkdir(join(modeDir, "export"), { recursive: true });
  return { root, modeDir };
}

it("serves the declared page from the mode package, query untouched, never cached", async () => {
  const { modeDir } = await setup();
  const app = new Hono(); registerModeExportPage(app, manifest, modeDir);
  expect((await app.request("/export/paper-test?contentSet=a")).status).toBe(404);
  await writeFile(join(modeDir, "export/index.html"), "<!doctype html><h1>Render</h1>");
  const res = await app.request("/export/paper-test?contentSet=a&file=../../etc/hosts");
  expect(res.status).toBe(200);
  expect(res.headers.get("Content-Type")).toContain("text/html");
  expect(res.headers.get("Cache-Control")).toBe("no-store");
  expect(await res.text()).toContain("Render");
});

it("refuses a page that links out of the mode package", async () => {
  const { modeDir } = await setup();
  await symlink("/etc/hosts", join(modeDir, "export/index.html"));
  const app = new Hono(); registerModeExportPage(app, manifest, modeDir);
  expect((await app.request("/export/paper-test")).status).toBe(403);
});

it("rejects malformed declarations and a mode that claims /export/<mode> twice", async () => {
  const { modeDir } = await setup();
  for (const file of ["../x.html", "/abs.html", "export/index.js", "a/../b.html", "a?b.html"]) {
    expect(() => registerModeExportPage(new Hono(), { ...manifest, exportPage: { file } }, modeDir)).toThrow();
  }
  expect(() => registerModeExportPage(new Hono(), { ...manifest, artifactExport: { file: "a.html" } }, modeDir)).toThrow();
});

it("is registered by the export routes when the server knows the mode package", async () => {
  const { root, modeDir } = await setup();
  await writeFile(join(modeDir, "export/index.html"), "<!doctype html><p>page</p>");
  const app = new Hono(); registerExportRoutes(app, { workspace: root, modeManifest: manifest, modeSourceDir: modeDir });
  expect(await (await app.request("/export/paper-test")).text()).toContain("page");
  const bare = new Hono(); registerExportRoutes(bare, { workspace: root, modeManifest: manifest });
  const refused = await bare.request("/export/paper-test");
  expect(refused.status).toBe(500);
  expect(await refused.text()).toContain("mode package directory");
});
