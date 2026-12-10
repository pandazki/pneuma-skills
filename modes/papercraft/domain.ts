/**
 * Papercraft domain: the workspace as a set of PROJECTS, read through an aggregate-file Source.
 *
 * One project = one top-level directory holding a `papercraft.json` = one content set. It is a self-contained static
 * page (index.html + scene.js + the fixed harness + kit/) that the viewer plays live; this module only reads what the
 * viewer shows AROUND the page: the project's declared deliverables (papercraft.json), its paper spec (spec.md) and the
 * review frames the agent saved (frames/*.png). The page itself never passes through here: the stage iframe loads it
 * from `/content/<dir>/index.html`, and its bytes are the agent's.
 *
 * Writers: the agent (scene.js, spec.md, papercraft.json, frames/) and `skill/scripts/papercraft.mjs` (scaffold, kit).
 * The viewer writes nothing, so `saveProjects` refuses.
 *
 * `papercraft.json` is validated by the same rules as `papercraft.mjs check` (FORMAT_RE, the film bounds). Parsing is
 * defensive: the file is rewritten while the viewer watches, so a half-written or invalid manifest keeps the project
 * on the roster with a warning and safe values instead of dropping it or throwing.
 */

import type { ViewerFileContent } from "../../core/types/viewer-contract.js";

export const PROJECT_MANIFEST = "papercraft.json" as const;
export const SPEC_FILE = "spec.md" as const;

export type ProjectKind = "3d" | "2d";

export interface Film {
  /** Seconds on the harness clock. */
  duration: number;
  /** Frames per second of the exported video. */
  fps: number;
}

export interface SpecField {
  /** The spec's line label: BRIEF, PALETTE, LIGHT, ... */
  key: string;
  value: string;
}

export interface Project {
  /** Content-set directory ("" for a project at the workspace root). */
  dir: string;
  title: string;
  kind: ProjectKind;
  /** Deliverable frames, the authored one first: "16:9", "9:16", "1080x1920". Never empty. */
  formats: string[];
  film: Film | null;
  /** The paper spec's labelled lines, in order; null when spec.md is absent. */
  spec: SpecField[] | null;
  /** Hex colours named on the PALETTE line, in order, deduplicated. */
  palette: string[];
  /** Project-relative paths of saved review frames, sorted by name. */
  frames: string[];
  warnings: string[];
}

export interface Projects {
  projects: Record<string, Project>;
}

/** "16:9", "9:16", "1:1", "4:5", "21:9" or an exact size "1080x1920" (same rule as papercraft.mjs). */
export const FORMAT_RE = /^(\d{1,2}(?:\.\d+)?:\d{1,2}(?:\.\d+)?|\d{3,4}x\d{3,4})$/;

export const DEFAULT_FILM_FPS = 30;

/**
 * The rate the stage's clock steps at: the film's fps, else the export page's default. Seeks, frame-by-frame arrow
 * steps and the export default all read it, so a frame scrubbed on the stage is the frame the export encodes.
 */
export function clockFps(project: Pick<Project, "film"> | null | undefined): number {
  return project?.film?.fps ?? DEFAULT_FILM_FPS;
}

/** The content-set directory a manifest path belongs to, or null when it is not a project manifest. */
export function projectDirOf(path: string): string | null {
  if (path === PROJECT_MANIFEST) return "";
  const suffix = `/${PROJECT_MANIFEST}`;
  if (!path.endsWith(suffix)) return null;
  const dir = path.slice(0, -suffix.length);
  // Only a direct top-level directory is a content set; a deeper manifest is invisible to the resolver.
  if (dir.includes("/") || dir.startsWith(".")) return null;
  return dir;
}

function within(dir: string, path: string): string | null {
  if (!dir) return path.includes("/") && !path.startsWith("frames/") ? null : path;
  return path.startsWith(`${dir}/`) ? path.slice(dir.length + 1) : null;
}

/** Width / height of a format string, or null for a malformed one. */
export function formatAspect(format: string): number | null {
  const m = /^([\d.]+)\s*[:x]\s*([\d.]+)$/.exec(format);
  if (!m) return null;
  const w = Number(m[1]);
  const h = Number(m[2]);
  return w > 0 && h > 0 ? w / h : null;
}

/** The harness query for a format: `aspect=W:H` (an exact size keeps only its shape on the live stage). */
export function formatQuery(format: string): string | null {
  const m = /^([\d.]+)\s*[:x]\s*([\d.]+)$/.exec(format);
  return m ? `aspect=${m[1]}:${m[2]}` : null;
}

/**
 * Parse the paper spec. Labels are the upper-case words that start a line followed by at least two spaces (the
 * upstream block: `PALETTE    8-12 hex ...`); indented lines continue the field above. Anything before the first label
 * (headings, prose, the code fence) is ignored. Returns [] for a spec with no labelled lines.
 */
export function parseSpec(text: string): SpecField[] {
  const fields: SpecField[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+$/, "");
    if (/^```/.test(line)) continue;
    const head = /^([A-Z][A-Z-]{1,15})(?:\s{2,}|\t+)(.*)$/.exec(line) ?? /^([A-Z][A-Z-]{1,15})$/.exec(line);
    if (head) {
      fields.push({ key: head[1], value: (head[2] ?? "").trim() });
      continue;
    }
    const last = fields[fields.length - 1];
    if (last && /^\s+\S/.test(line)) last.value = last.value ? `${last.value} ${line.trim()}` : line.trim();
  }
  return fields;
}

/** Hex colours on the PALETTE line (#rgb or #rrggbb), lower-cased, in order, deduplicated, at most 16. */
export function paletteOf(spec: SpecField[] | null): string[] {
  const field = spec?.find((f) => f.key === "PALETTE");
  if (!field) return [];
  const seen = new Set<string>();
  for (const m of field.value.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    seen.add(m[0].toLowerCase());
    if (seen.size >= 16) break;
  }
  return [...seen];
}

function parseProject(dir: string, content: string, warnings: string[]): Omit<Project, "spec" | "palette" | "frames"> {
  const fallbackTitle = dir ? dir.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Papercraft";
  let json: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(content);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) json = parsed as Record<string, unknown>;
    else warnings.push("papercraft.json is not an object");
  } catch (error) {
    warnings.push(`papercraft.json does not parse: ${error instanceof Error ? error.message : String(error)}`);
  }
  const title = typeof json.title === "string" && json.title.trim() ? json.title.trim() : fallbackTitle;
  let kind: ProjectKind = "3d";
  if (json.kind === "3d" || json.kind === "2d") kind = json.kind;
  else if (json.kind !== undefined) warnings.push(`kind ${JSON.stringify(json.kind)} is not "3d" or "2d"; played as 3d`);
  const formats: string[] = [];
  if (Array.isArray(json.formats)) {
    for (const f of json.formats) {
      if (typeof f === "string" && FORMAT_RE.test(f)) {
        if (!formats.includes(f)) formats.push(f);
      } else warnings.push(`format ${JSON.stringify(f)} is not "W:H" or "WxH"`);
    }
  }
  if (formats.length === 0) formats.push("16:9");
  let film: Film | null = null;
  if (json.film && typeof json.film === "object") {
    const { duration, fps } = json.film as Record<string, unknown>;
    if (typeof duration === "number" && duration > 0 && duration <= 600) {
      film = { duration, fps: typeof fps === "number" && Number.isInteger(fps) && fps >= 12 && fps <= 60 ? fps : DEFAULT_FILM_FPS };
    } else warnings.push("film.duration must be seconds, 0 < duration <= 600");
  }
  return { dir, title, kind, formats, film, warnings };
}

export function loadProjects(files: ReadonlyArray<ViewerFileContent>): Projects | null {
  const projects: Record<string, Project> = {};
  for (const file of files) {
    const dir = projectDirOf(file.path);
    if (dir === null) continue;
    const warnings: string[] = [];
    projects[dir] = { ...parseProject(dir, file.content, warnings), spec: null, palette: [], frames: [] };
  }
  for (const project of Object.values(projects)) {
    const frames: string[] = [];
    for (const file of files) {
      const rel = within(project.dir, file.path);
      if (rel === null) continue;
      if (rel === SPEC_FILE) {
        project.spec = parseSpec(file.content);
        project.palette = paletteOf(project.spec);
      } else if (/^frames\/[^/]+\.(png|jpe?g|webp)$/i.test(rel)) frames.push(rel);
    }
    project.frames = frames.sort();
  }
  return { projects };
}

export function saveProjects(
  _next: Projects,
  _current: ReadonlyArray<ViewerFileContent>,
): { writes: Array<{ path: string; content: string }>; deletes: string[] } {
  throw new Error("the papercraft viewer is read-only; projects are written by the agent and scripts/papercraft.mjs");
}
