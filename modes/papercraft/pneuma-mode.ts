/**
 * Papercraft Mode — ModeDefinition binding manifest + viewer.
 *
 * Loaded by the frontend via dynamic import; the Bun backend reads `manifest.ts` directly, which is why React only
 * appears here and below. One project = one content set directory = one world (a static page on the fixed harness).
 */

import type { ModeDefinition } from "../../core/types/mode-definition.js";
import type { ContentSet, ViewerFileContent, ViewerSelectionContext } from "../../core/types/viewer-contract.js";

import { loadProjects, projectDirOf, type Project } from "./domain.js";
import papercraftManifest from "./manifest.js";
import { captureStage } from "./viewer/capture-seam.js";
import PapercraftPreview, { selectProject } from "./viewer/PapercraftPreview.js";

/**
 * A project is a top-level directory holding a `papercraft.json`. The generic directory resolver would offer every
 * stray folder and hide a lone directory; the manifest is the membership test, and a single project still has to be
 * surfaced so every `/content/<dir>/…` URL the stage builds resolves.
 */
export function resolvePapercraftContentSets(files: ViewerFileContent[]): ContentSet[] {
  const sets: ContentSet[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    const dir = projectDirOf(file.path);
    if (dir === null || !dir || seen.has(dir)) continue;
    seen.add(dir);
    let label = dir;
    try {
      const parsed = JSON.parse(file.content) as { title?: unknown };
      if (typeof parsed.title === "string" && parsed.title.trim()) label = parsed.title.trim();
    } catch {
      /* a half-written manifest keeps the directory name */
    }
    sets.push({ prefix: dir, label, traits: {} });
  }
  return sets;
}

const str = (a: Record<string, unknown> | undefined, k: string) => (typeof a?.[k] === "string" && (a[k] as string) ? (a[k] as string) : undefined);

function describePoint(raw: unknown): string | null {
  if (typeof raw !== "object" || raw === null) return null;
  const p = raw as Record<string, unknown>;
  const parts: string[] = [];
  if (Array.isArray(p.world)) parts.push(`world x ${p.world[0]}, z ${p.world[1]}`);
  if (typeof p.y === "number" && p.y > 0.05) parts.push(`${p.y} above the page (on a card)`);
  else if (p.onGround === true) parts.push("on the page");
  if (typeof p.object === "string") parts.push(`object "${p.object}"`);
  if (Array.isArray(p.screen)) parts.push(`frame ${Math.round(Number(p.screen[0]) * 100)}% across, ${Math.round(Number(p.screen[1]) * 100)}% down`);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * What the user is looking at, written for the agent. Rides in front of every message, so it stays short: the
 * project's deliverables, the stage, and the point or frame the user picked; the spec itself is one Read away.
 */
export function extractPapercraftContext(selection: ViewerSelectionContext | null, files: ViewerFileContent[]): string {
  const projects = loadProjects(files);
  const address = selection?.address as Record<string, unknown> | undefined;
  const project: Project | null = selectProject(projects, str(address, "contentSet"));
  if (!project) return "";
  const lines: string[] = [];
  lines.push(`Project: "${project.title}" (${project.kind === "2d" ? "Canvas 2D" : "three.js"}) · formats ${project.formats.join(", ")}${project.film ? ` · film ${project.film.duration}s at ${project.film.fps} fps` : ""}`);
  if (!project.spec) lines.push("Spec: spec.md is missing — write the paper spec before building.");
  if (address) {
    const stage: string[] = [];
    if (typeof address.aspect === "string") stage.push(address.aspect);
    if (typeof address.light === "string") stage.push(`light ${address.light}`);
    if (typeof address.diag === "string") stage.push(`diag ${address.diag}`);
    if (typeof address.still === "string") stage.push(`saved frame ${address.still}`);
    else if (address.clock === "live") stage.push("clock running");
    else if (typeof address.clock === "number") stage.push(`clock frozen at ${address.clock}s`);
    if (stage.length) lines.push(`Stage: ${stage.join(" · ")}`);
    const point = describePoint(address.point);
    if (point) lines.push(`Pointed at: ${point}`);
  }
  if (project.warnings.length) lines.push(`papercraft.json: ${project.warnings.join("; ")}`);
  if (selection?.address) lines.push(`Address: ${JSON.stringify(selection.address)}`);
  const attrs = [`mode="papercraft"`];
  if (project.dir) attrs.push(`content-set="${project.dir}"`);
  return `<viewer-context ${attrs.join(" ")}>\n${lines.join("\n")}\n</viewer-context>`;
}

const workspace = papercraftManifest.viewerApi!.workspace!;

const papercraftMode: ModeDefinition = {
  manifest: papercraftManifest,
  viewer: {
    PreviewComponent: PapercraftPreview,
    workspace: {
      type: workspace.type,
      multiFile: workspace.multiFile,
      ordered: workspace.ordered,
      hasActiveFile: workspace.hasActiveFile,
      manifestFile: workspace.manifestFile,
      topBarNavigation: workspace.topBarNavigation,
      resolveContentSets: resolvePapercraftContentSets,
      resolveItems: () => [],
      // A project is scaffolded by `papercraft.mjs new`, which installs the harness, the kit and the bridge; an empty
      // skeleton written from here would be a page with none of them.
      createEmpty: () => null,
    },
    extractContext: extractPapercraftContext,
    actions: papercraftManifest.viewerApi?.actions,
    captureViewport: captureStage,
    updateStrategy: "incremental",
  },
};

export default papercraftMode;
