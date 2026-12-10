/**
 * The stage model: what the viewer shows for a project, how a ViewerAddress moves it, and the page URL that renders
 * it. Pure functions only, so the address semantics the skill documents are pinned by tests rather than by a click.
 *
 * The stage has two halves with different costs:
 *  - the PAGE (aspect, light, diag): the harness builds the world for the frame and light the page opens with, so
 *    changing any of them reloads the page;
 *  - the CLOCK (clock): moved in place through the bridge, `restart(); step(T)`; null means it runs in real time.
 * A `still` (a saved review frame) covers the page with an image; any address that moves the page or the clock
 * without naming a still takes it away again.
 */

import { FORMAT_RE, formatAspect, formatQuery, type Project } from "../domain.js";

export const LIGHTS = ["scene", "day", "golden", "dusk", "night"] as const;
export type Light = (typeof LIGHTS)[number];

export const DIAGS = ["none", "test", "key"] as const;
export type Diag = (typeof DIAGS)[number];

/** The frame shapes always offered, after the project's own formats. */
export const COMMON_FORMATS = ["16:9", "9:16", "1:1", "4:5"] as const;

/** The clock's scrub range when the project declares no film: a rise and its settle fit comfortably. */
export const DEFAULT_SCRUB_SECONDS = 8;

export interface StagePosition {
  aspect: string;
  light: Light;
  diag: Diag;
  /** Project-relative path of a saved frame covering the page, or null for the live page. */
  still: string | null;
  /** Frozen clock in seconds, or null while it runs. */
  clock: number | null;
}

export interface PapercraftAddress {
  contentSet?: string;
  clock?: number | "live";
  aspect?: string;
  light?: Light;
  diag?: Diag;
  /** A path, or null / "" to take the still away. */
  still?: string | null;
}

export function initialStage(project: Project | null): StagePosition {
  return { aspect: project?.formats[0] ?? "16:9", light: "scene", diag: "none", still: null, clock: null };
}

/** Formats to offer: the project's (authored first), then the common shapes it lacks. */
export function formatChoices(project: Project | null): string[] {
  const out: string[] = [...(project?.formats ?? [])];
  for (const f of COMMON_FORMATS) if (!out.some((o) => sameShape(o, f))) out.push(f);
  return out;
}

function sameShape(a: string, b: string): boolean {
  const x = formatAspect(a);
  const y = formatAspect(b);
  return x !== null && y !== null && Math.abs(x - y) < 0.002 && a.includes(":") === b.includes(":");
}

export function scrubSeconds(project: Project | null): number {
  return project?.film?.duration ?? DEFAULT_SCRUB_SECONDS;
}

/**
 * Read an agent- or user-supplied address. Lenient at this boundary for spelling (a numeric string clock) but never
 * coerces a value into a different meaning: an unknown light or a malformed aspect is reported, not mapped.
 */
export function parseAddress(raw: unknown): { address: PapercraftAddress; problems: string[] } {
  const address: PapercraftAddress = {};
  const problems: string[] = [];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { address, problems: ["address must be an object"] };
  const r = raw as Record<string, unknown>;
  if (typeof r.contentSet === "string") address.contentSet = r.contentSet;
  if ("clock" in r) {
    const c = typeof r.clock === "string" && r.clock !== "live" && r.clock.trim() !== "" ? Number(r.clock) : r.clock;
    if (c === "live") address.clock = "live";
    else if (typeof c === "number" && Number.isFinite(c) && c >= 0 && c <= 600) address.clock = Math.round(c * 1000) / 1000;
    else problems.push(`clock ${JSON.stringify(r.clock)} is not seconds (0-600) or "live"`);
  }
  if ("aspect" in r) {
    if (typeof r.aspect === "string" && FORMAT_RE.test(r.aspect.trim())) address.aspect = r.aspect.trim();
    else problems.push(`aspect ${JSON.stringify(r.aspect)} is not "W:H" (16:9, 9:16, 1:1, 4:5) or an exact "WxH"`);
  }
  if ("light" in r) {
    if (typeof r.light === "string" && (LIGHTS as readonly string[]).includes(r.light)) address.light = r.light as Light;
    else problems.push(`light ${JSON.stringify(r.light)} is not one of ${LIGHTS.join(", ")}`);
  }
  if ("diag" in r) {
    if (typeof r.diag === "string" && (DIAGS as readonly string[]).includes(r.diag)) address.diag = r.diag as Diag;
    else problems.push(`diag ${JSON.stringify(r.diag)} is not one of ${DIAGS.join(", ")}`);
  }
  if ("still" in r) {
    if (r.still === null || r.still === "") address.still = null;
    else if (typeof r.still === "string") address.still = r.still.replace(/^\.?\//, "");
    else problems.push("still must be a project-relative image path such as frames/02-quay.png");
  }
  return { address, problems };
}

/** Where an address takes the stage. Keys left out keep their value; a page or clock move without `still` drops it. */
export function nextStage(current: StagePosition, address: PapercraftAddress): StagePosition {
  const next: StagePosition = { ...current };
  if (address.aspect !== undefined) next.aspect = address.aspect;
  if (address.light !== undefined) next.light = address.light;
  if (address.diag !== undefined) next.diag = address.diag;
  if (address.clock !== undefined) next.clock = address.clock === "live" ? null : address.clock;
  if (address.still !== undefined) next.still = address.still;
  else if (address.aspect !== undefined || address.light !== undefined || address.diag !== undefined || address.clock !== undefined) next.still = null;
  return next;
}

/** Whether moving between two stages needs a new page (the world is built for its frame and light). */
export function needsReload(a: StagePosition, b: StagePosition): boolean {
  return pageQuery(a) !== pageQuery(b);
}

/** The harness query for a stage's page half: `aspect=W:H`, `mood=…`, `test`, `diag=key`. */
export function pageQuery(stage: Pick<StagePosition, "aspect" | "light" | "diag">): string {
  const parts: string[] = [];
  const aspect = formatQuery(stage.aspect);
  if (aspect) parts.push(aspect);
  if (stage.light !== "scene") parts.push(`mood=${stage.light}`);
  if (stage.diag === "test") parts.push("test");
  if (stage.diag === "key") parts.push("diag=key");
  return parts.join("&");
}

/** Turns a workspace-relative path into a URL (the runtime's `resolveResourceUrl`; `/content/<path>` locally). */
export type ResolveUrl = (path: string) => string;

export const defaultResolveUrl: ResolveUrl = (path) => `/content/${path.split("/").map(encodeURIComponent).join("/")}`;

/** The project's page for the stage, with a nonce so a reload is a new document. */
export function sceneUrl(resolve: ResolveUrl, dir: string, stage: StagePosition, nonce: number): string {
  const query = pageQuery(stage);
  return `${resolve(projectPath(dir, "index.html"))}?${query ? `${query}&` : ""}r=${nonce}`;
}

/** A project-relative path as a workspace-relative one. */
export function projectPath(dir: string, rel: string): string {
  return dir ? `${dir}/${rel}` : rel;
}

/** The largest box of `aspect` inside `box`, centred; null for a box with no area. */
export function letterbox(box: { width: number; height: number }, aspect: number): { width: number; height: number; left: number; top: number } | null {
  if (!(box.width > 0 && box.height > 0 && aspect > 0)) return null;
  const width = Math.min(box.width, box.height * aspect);
  const height = width / aspect;
  return { width: Math.floor(width), height: Math.floor(height), left: Math.floor((box.width - width) / 2), top: Math.floor((box.height - height) / 2) };
}

/** A content signature of the scene files of one project: changes when any of them changes, ignores order. */
export function sceneSignature(files: readonly { path: string; content: string }[] | null | undefined, dir: string): string {
  if (!files) return "";
  const prefix = dir ? `${dir}/` : "";
  return files
    .filter((f) => (dir ? f.path.startsWith(prefix) : !f.path.includes("/")))
    .map((f) => `${f.path}:${f.content.length}:${hash32(f.content)}`)
    .sort()
    .join("|");
}

function hash32(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function formatClock(seconds: number | null): string {
  if (seconds === null) return "live";
  return `${seconds.toFixed(seconds < 10 ? 2 : 1)}s`;
}

/** The address of what the stage shows, for selection and context: always the project, then what differs. */
export function stageAddress(dir: string, stage: StagePosition): Record<string, unknown> {
  const address: Record<string, unknown> = {};
  if (dir) address.contentSet = dir;
  address.aspect = stage.aspect;
  if (stage.light !== "scene") address.light = stage.light;
  if (stage.diag !== "none") address.diag = stage.diag;
  if (stage.still) address.still = stage.still;
  else address.clock = stage.clock ?? "live";
  return address;
}
