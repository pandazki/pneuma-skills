import type { Hono } from "hono";
import { extname, join } from "node:path";
import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { isContained } from "../utils.js";

/**
 * Serve a mode's declared export page (`ModeManifest.exportPage`) at `/export/<mode>`.
 *
 * The page is the mode's: it ships in the mode package and is read from there on every request (a catalog mode runs
 * from its install root, so nothing is imported from it). The runtime adds no behaviour; this route exists so the
 * shared export window, which only opens `/export/*`, can open it.
 */
export function registerModeExportPage(app: Hono, manifest: ModeManifest, modeDir: string): void {
  const file = manifest.exportPage?.file;
  if (
    !file || !/^[a-z0-9-]+$/.test(manifest.name) || extname(file) !== ".html" || file.startsWith("/") ||
    /[\\\x00-\x1f?#:%]/.test(file) || file.split("/").some((s) => !s || s === "." || s === "..")
  ) {
    throw new Error("Invalid exportPage: expected a relative .html file inside the mode package and a kebab-case mode name");
  }
  if (manifest.artifactExport) {
    throw new Error("A mode declares exportPage or artifactExport, not both: each owns /export/<mode>");
  }
  const path = join(modeDir, file);
  app.get(`/export/${manifest.name}`, async (c) => {
    if (!isContained(path, modeDir)) return c.text("The export page escapes its mode package", 403);
    const page = Bun.file(path);
    if (!(await page.exists())) {
      return c.text(`The ${manifest.name} mode package has no ${file}; reinstall the mode and export again.`, 404);
    }
    return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  });
}
