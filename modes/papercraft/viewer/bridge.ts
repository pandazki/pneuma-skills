/**
 * The PARENT side of the papercraft scene bridge (`skill/assets/pneuma/pneuma-bridge.js` is the scene side; its header
 * documents the protocol). Pure message plumbing: no DOM, no React.
 *
 * Two invariants:
 *  1. A request that is not answered RESOLVES (null), it never hangs: a scene that threw while it built never replies,
 *     and `navigate-to` / `capture` must still answer the agent.
 *  2. A reload invalidates every request in flight: `abort()` settles them as null before the new document loads, so an
 *     answer about the torn-down page cannot be read as one about the new page.
 */

export const PAPERCRAFT_PREFIX = "pneuma:papercraft:";

/** How long a request waits for its answer. A seek re-simulates the clock up to T at the film rate, which a heavy world can
 *  take a moment over; the ordinary requests answer in milliseconds. */
export const BRIDGE_TIMEOUT_MS = 8000;

/** No hello from the page within this long after it loaded means it does not include the bridge. */
export const HELLO_TIMEOUT_MS = 4000;

export type SceneKind = "3d" | "2d" | "page";

export interface ScenePoint {
  /** Where on the frame, 0..1 from the top left. */
  screen: [number, number];
  /** World x, z of what the click hit (3D only). */
  world?: [number, number];
  /** Height of the hit above the page (0 = on the ground). */
  y?: number;
  /** The nearest named object above the hit, when the scene names its groups. */
  object?: string;
  onGround?: boolean;
}

/** What the scene reports about itself (`state:result.state`). Every field is nullable: the page may be mid-build. */
export interface SceneState {
  bridgeVersion: number | null;
  harness: boolean;
  kind: SceneKind | null;
  ready: boolean;
  running: boolean;
  /** The harness clock in seconds; null while a 2D clock runs (it has no getter). */
  clock: number | null;
  pieces: number | null;
  hasHero: boolean | null;
  buildMs: number | null;
  cards: unknown;
  heroClips: unknown;
  prints: unknown;
  frame: unknown;
  canvas: { width: number; height: number } | null;
  fps: number | null;
  errors: string[];
  errorSources: Record<string, string>;
  notes: string[];
}

export type Inbound =
  | { kind: "hello"; bridgeVersion: number | null }
  | { kind: "ready"; sceneKind: SceneKind; timedOut: boolean }
  | { kind: "error"; message: string; source: string | null }
  | { kind: "point"; point: ScenePoint }
  | { kind: "reply"; requestType: string; id: string; ok: boolean; error: string | null; body: Record<string, unknown> }
  | { kind: "unsupported"; id: string; requestType: string };

export type RequestType = "state" | "clock" | "capture" | "seek" | "play" | "pause" | "replay" | "fold" | "point-mode";

export type Reply = Extract<Inbound, { kind: "reply" | "unsupported" }>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((e): e is string => typeof e === "string") : []);

function pair(v: unknown): [number, number] | undefined {
  return Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" ? [v[0], v[1]] : undefined;
}

export function parsePoint(raw: unknown): ScenePoint | null {
  if (!isRecord(raw)) return null;
  const screen = pair(raw.screen);
  if (!screen) return null;
  const point: ScenePoint = { screen };
  const world = pair(raw.world);
  if (world) point.world = world;
  if (typeof raw.y === "number") point.y = raw.y;
  if (typeof raw.object === "string" && raw.object) point.object = raw.object;
  if (typeof raw.onGround === "boolean") point.onGround = raw.onGround;
  return point;
}

export function parseSceneState(raw: unknown): SceneState {
  const r = isRecord(raw) ? raw : {};
  const canvas = isRecord(r.canvas) && num(r.canvas.width) !== null && num(r.canvas.height) !== null
    ? { width: r.canvas.width as number, height: r.canvas.height as number }
    : null;
  const sources: Record<string, string> = {};
  if (isRecord(r.errorSources)) for (const [k, v] of Object.entries(r.errorSources)) if (typeof v === "string") sources[k] = v;
  const kind = r.kind === "3d" || r.kind === "2d" || r.kind === "page" ? r.kind : null;
  return {
    bridgeVersion: num(r.bridgeVersion),
    harness: r.harness === true,
    kind,
    ready: r.ready === true,
    running: r.running === true,
    clock: num(r.time),
    pieces: num(r.pieces),
    hasHero: typeof r.hasHero === "boolean" ? r.hasHero : null,
    buildMs: num(r.buildMs),
    cards: r.cards ?? null,
    heroClips: r.heroClips ?? null,
    prints: r.prints ?? null,
    frame: r.frame ?? null,
    canvas,
    fps: num(r.fps),
    errors: strings(r.errors),
    errorSources: sources,
    notes: strings(r.notes),
  };
}

export function parseInbound(data: unknown): Inbound | null {
  if (!isRecord(data) || typeof data.type !== "string" || !data.type.startsWith(PAPERCRAFT_PREFIX)) return null;
  const type = data.type.slice(PAPERCRAFT_PREFIX.length);
  if (type === "hello") return { kind: "hello", bridgeVersion: num(data.bridgeVersion) };
  if (type === "ready") {
    const k = data.kind === "3d" || data.kind === "2d" ? data.kind : "page";
    return { kind: "ready", sceneKind: k, timedOut: data.timedOut === true };
  }
  if (type === "error") {
    return { kind: "error", message: typeof data.message === "string" ? data.message : "unknown scene error", source: typeof data.source === "string" ? data.source : null };
  }
  if (type === "point") {
    const point = parsePoint(data.point);
    return point ? { kind: "point", point } : null;
  }
  if (type === "unsupported") {
    if (typeof data.id !== "string") return null;
    return { kind: "unsupported", id: data.id, requestType: typeof data.requestType === "string" ? data.requestType : "" };
  }
  if (type.endsWith(":result")) {
    if (typeof data.id !== "string") return null;
    const { type: _type, id, ok, error, ...body } = data;
    return {
      kind: "reply",
      requestType: type.slice(0, -":result".length),
      id: id as string,
      ok: ok !== false,
      error: typeof error === "string" ? error : null,
      body,
    };
  }
  return null;
}

/** A `capture` reply's PNG as the `{ data, media_type }` the framework's capture wants, or null. */
export function capturePayload(reply: Reply | null): { data: string; media_type: string } | null {
  if (!reply || reply.kind !== "reply" || !reply.ok) return null;
  const url = reply.body.dataUrl;
  if (typeof url !== "string") return null;
  const m = /^data:([^;,]+);base64,(.+)$/s.exec(url);
  return m ? { data: m[2], media_type: m[1] } : null;
}

interface Pending {
  type: RequestType;
  settle: (reply: Reply | null) => void;
}

export class SceneChannel {
  private readonly pending = new Map<string, Pending>();
  private seq = 0;

  constructor(
    private readonly send: (message: Record<string, unknown>) => void,
    private readonly timeoutMs: number = BRIDGE_TIMEOUT_MS,
  ) {}

  get pendingCount(): number {
    return this.pending.size;
  }

  request(type: RequestType, params: Record<string, unknown> = {}): Promise<Reply | null> {
    const id = `papercraft-${type}-${++this.seq}`;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        resolve(null);
      }, this.timeoutMs);
      this.pending.set(id, {
        type,
        settle: (reply) => {
          clearTimeout(timer);
          this.pending.delete(id);
          resolve(reply);
        },
      });
      try {
        this.send({ ...params, type: `${PAPERCRAFT_PREFIX}${type}`, id });
      } catch {
        this.pending.get(id)?.settle(null);   // a torn-down iframe throws on postMessage
      }
    });
  }

  /** Route a reply to its request. Returns true when the message was one. */
  accept(message: Inbound | null): boolean {
    if (!message || (message.kind !== "reply" && message.kind !== "unsupported")) return false;
    const entry = this.pending.get(message.id);
    if (!entry) return false;
    if (message.kind === "reply" && message.requestType !== entry.type) return false;
    entry.settle(message);
    return true;
  }

  /** Settle everything in flight as unanswered: the page they asked is going away. */
  abort(): void {
    for (const entry of [...this.pending.values()]) entry.settle(null);
  }
}
