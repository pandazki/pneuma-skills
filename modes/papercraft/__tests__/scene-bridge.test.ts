/**
 * The SCENE side of the bridge (`skill/assets/pneuma/pneuma-bridge.js`), run in a VM against a stub harness.
 *
 * The clock rules are what the stage, the agent's review frames and the export all lean on, and each one has a
 * failure that looks like success:
 *  - `seek` must be `restart(); step(0); step(T, fps)` at the fps it is given (a film's own), or a scrubbed frame
 *    differs from the exported one;
 *  - `play` resumes only a clock the bridge froze: the 2D harness's `resume()` schedules a new animation loop, so a
 *    second call runs the world at double speed;
 *  - the 2D harness has no `time` getter, so the frozen clock comes from what `step()` returned.
 */

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const SOURCE = readFileSync(join(import.meta.dir, "..", "skill", "assets", "pneuma", "pneuma-bridge.js"), "utf-8");
const PREFIX = "pneuma:papercraft:";

interface StubHarness {
  ready: boolean;
  calls: Array<[string, ...unknown[]]>;
  restart(): void;
  step(sec: number, fps?: number): number;
  resume(): void;
  setOpen?(open: boolean): void;
  toggle?(): void;
  scene?: unknown;
  camera?: unknown;
  readonly time?: number;
}

/** A 2D-shaped harness: step() returns the clock, there is no `time` getter, no scene or camera. */
function harness2d(): StubHarness & { t: number } {
  return {
    ready: true,
    t: 0,
    calls: [],
    restart() { this.t = 0; this.calls.push(["restart"]); },
    step(sec: number, fps = 60) { this.calls.push(["step", sec, fps]); this.t += Math.round(sec * fps) / fps; return this.t; },
    resume() { this.calls.push(["resume"]); },
    setOpen(open: boolean) { this.calls.push(["setOpen", open]); },
    toggle() { this.calls.push(["toggle"]); },
  };
}

function load(P: StubHarness | null) {
  const posted: Array<Record<string, unknown>> = [];
  const listeners: Record<string, Array<(e: unknown) => void>> = {};
  const parent = { postMessage: (m: Record<string, unknown>) => posted.push(m) };
  const canvas = { width: 800, height: 450, toDataURL: () => "data:image/png;base64,QUJD" };
  const contextCalls: Array<{ type: string; attrs: unknown }> = [];
  class FakeCanvas {
    getContext(type: string, attrs?: unknown) { contextCalls.push({ type, attrs }); return {}; }
  }
  const sandbox: Record<string, unknown> = {
    parent,
    __papercraft: P,
    addEventListener: (type: string, fn: (e: unknown) => void) => { (listeners[type] ??= []).push(fn); },
    document: { readyState: "complete", visibilityState: "visible", querySelector: () => canvas, querySelectorAll: () => [canvas], addEventListener() {} },
    HTMLCanvasElement: FakeCanvas,
    console: { error() {}, warn() {}, log() {} },
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 0,
    setTimeout,
    innerWidth: 800,
    innerHeight: 450,
    devicePixelRatio: 1,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(SOURCE, sandbox);
  const send = (type: string, params: Record<string, unknown> = {}) => {
    for (const fn of listeners.message ?? []) fn({ source: parent, data: { ...params, type: PREFIX + type, id: `${type}-1` } });
    return posted.filter((m) => m.type === `${PREFIX}${type}:result` || m.type === `${PREFIX}unsupported`).at(-1);
  };
  const fire = (type: string, event: unknown) => { for (const fn of listeners[type] ?? []) fn(event); };
  return { posted, send, fire, canvas: new FakeCanvas(), contextCalls };
}

describe("scene bridge — announcements", () => {
  test("says hello at once and ready with the harness kind", () => {
    const { posted } = load(harness2d());
    expect(posted[0]).toEqual({ type: `${PREFIX}hello`, bridgeVersion: 1 });
    expect(posted.find((m) => m.type === `${PREFIX}ready`)).toEqual({ type: `${PREFIX}ready`, kind: "2d" });
  });

  test("forces a readable drawing buffer on every WebGL context the page creates", () => {
    const { canvas, contextCalls } = load(harness2d());
    canvas.getContext("webgl2", { antialias: true });
    canvas.getContext("2d", { willReadFrequently: true });
    expect(contextCalls[0]).toEqual({ type: "webgl2", attrs: { antialias: true, preserveDrawingBuffer: true } });
    expect(contextCalls[1]).toEqual({ type: "2d", attrs: { willReadFrequently: true } });
  });

  test("reports a page error once, by name, and keeps it for state", () => {
    const { posted, fire, send } = load(harness2d());
    const error = { target: {}, message: "scene.js: x is not defined", error: null };
    fire("error", error);
    fire("error", error);
    expect(posted.filter((m) => m.type === `${PREFIX}error`)).toHaveLength(1);
    const state = send("state")!.state as { errors: string[] };
    expect(state.errors).toEqual(["scene.js: x is not defined"]);
  });
});

describe("scene bridge — the clock", () => {
  test("seek is restart(); step(0); step(T, fps) at the fps asked for, and the 2D clock comes from step()", () => {
    const P = harness2d();
    const { send } = load(P);
    const reply = send("seek", { time: 2.5, fps: 30 })!;
    expect(reply.ok).toBe(true);
    expect(reply.time).toBe(2.5);
    expect(P.calls).toEqual([["restart"], ["step", 0, 60], ["step", 2.5, 30]]);
    const state = send("state")!.state as { running: boolean; time: number };
    expect(state.running).toBe(false);
    expect(state.time).toBe(2.5);
  });

  test("a seek without fps steps at 60 Hz", () => {
    const P = harness2d();
    const { send } = load(P);
    send("seek", { time: 1 });
    expect(P.calls.at(-1)).toEqual(["step", 1, 60]);
  });

  test("play resumes only a clock the bridge froze: never a second loop", () => {
    const P = harness2d();
    const { send } = load(P);
    send("play");
    expect(P.calls.filter((c) => c[0] === "resume")).toHaveLength(0);
    send("seek", { time: 1 });
    send("play");
    send("play");
    expect(P.calls.filter((c) => c[0] === "resume")).toHaveLength(1);
    expect((send("clock") as { time: unknown }).time).toBeNull();   // a running 2D clock has no readable time
  });

  test("pause freezes a running clock where it is", () => {
    const P = harness2d();
    P.t = 4;
    const { send } = load(P);
    const reply = send("pause")!;
    expect(P.calls).toEqual([["step", 0, 60]]);
    expect(reply.time).toBe(4);
  });

  test("a 3D harness's own time getter wins", () => {
    let t = 0;
    const P: StubHarness = {
      ready: true, calls: [], scene: {}, camera: {},
      restart() { t = 0; }, step(sec: number) { t += sec; return t; }, resume() {},
      get time() { return t; },
    };
    const { send, posted } = load(P);
    expect(posted.find((m) => m.type === `${PREFIX}ready`)?.kind).toBe("3d");
    t = 7.25;
    expect((send("clock") as { time: number }).time).toBe(7.25);
  });

  test("fold sets the page and lets the clock run so the fold is seen", () => {
    const P = harness2d();
    const { send } = load(P);
    send("seek", { time: 3 });
    const reply = send("fold", { open: false })!;
    expect(reply.running).toBe(true);
    expect(P.calls.slice(-2)).toEqual([["setOpen", false], ["resume"]]);
  });
});

describe("scene bridge — capture and refusals", () => {
  test("capture hands back the canvas as a PNG data URL with the clock", () => {
    const { send } = load(harness2d());
    send("seek", { time: 0.8, fps: 30 });
    const reply = send("capture")!;
    expect(reply.ok).toBe(true);
    expect(reply.dataUrl).toBe("data:image/png;base64,QUJD");
    expect(reply.time).toBe(0.8);
  });

  test("an unknown request is answered as unsupported, not ignored", () => {
    const { send } = load(harness2d());
    expect(send("teleport")).toEqual({ type: `${PREFIX}unsupported`, id: "teleport-1", requestType: "teleport", bridgeVersion: 1 });
  });

  test("a page with no harness refuses a seek by name", () => {
    const { send } = load(null);
    const reply = send("seek", { time: 1 })!;
    expect(reply.ok).toBe(false);
    expect(String(reply.error)).toContain("no harness");
  });
});
