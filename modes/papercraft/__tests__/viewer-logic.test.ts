/**
 * The viewer's pure halves: the domain read of a project, the stage algebra an address moves through, and the parent
 * side of the bridge. One algebra serves the toolbar and `navigate-to`, so the address semantics the skill documents
 * are pinned here rather than by a click.
 */

import { describe, expect, test } from "bun:test";

import { FORMAT_RE as SCRIPT_FORMAT_RE, validateProjectJson } from "../skill/scripts/papercraft.mjs";
import { FORMAT_RE, formatAspect, formatQuery, loadProjects, paletteOf, parseSpec, projectDirOf } from "../domain.js";
import { SceneChannel, capturePayload, parseInbound, parseSceneState } from "../viewer/bridge.js";
import {
  formatChoices,
  initialStage,
  letterbox,
  needsReload,
  nextStage,
  pageQuery,
  parseAddress,
  sceneSignature,
  sceneUrl,
  stageAddress,
} from "../viewer/stage.js";

const file = (path: string, content: string) => ({ path, content });

const SPEC = [
  "# Paper spec",
  "",
  "```text",
  "BRIEF      a harbour at dusk",
  "           with lanterns",
  "PALETTE    water #2f5d6b / deep #1E3F4A, lantern #f2a541, wall #EFE3C8, dup #2f5d6b, short #abc",
  "QA",
  "```",
].join("\n");

describe("domain", () => {
  test("a project is a top-level directory with papercraft.json", () => {
    expect(projectDirOf("harbour/papercraft.json")).toBe("harbour");
    expect(projectDirOf("papercraft.json")).toBe("");
    expect(projectDirOf("a/b/papercraft.json")).toBeNull();
    expect(projectDirOf(".hidden/papercraft.json")).toBeNull();
    expect(projectDirOf("harbour/spec.md")).toBeNull();
  });

  test("the domain and the script validate formats by one rule", () => {
    expect(FORMAT_RE.source).toBe(SCRIPT_FORMAT_RE.source);
    for (const f of ["16:9", "9:16", "21:9", "2.39:1", "1080x1920", "3840x2160"]) expect(FORMAT_RE.test(f)).toBe(true);
    for (const f of ["16/9", "wide", "10x1920", "16:9 "]) expect(FORMAT_RE.test(f)).toBe(false);
  });

  test("the spec's labelled lines, continuations folded in, and the PALETTE hexes", () => {
    const spec = parseSpec(SPEC);
    expect(spec.map((f) => f.key)).toEqual(["BRIEF", "PALETTE", "QA"]);
    expect(spec[0].value).toBe("a harbour at dusk with lanterns");
    expect(paletteOf(spec)).toEqual(["#2f5d6b", "#1e3f4a", "#f2a541", "#efe3c8", "#abc"]);
    expect(paletteOf(null)).toEqual([]);
  });

  test("loads projects defensively: a broken manifest stays on the roster with warnings and safe values", () => {
    const projects = loadProjects([
      file("harbour/papercraft.json", JSON.stringify({ title: "Lantern Harbour", kind: "3d", formats: ["16:9", "9:16"], film: { duration: 12, fps: 30 } })),
      file("harbour/spec.md", SPEC),
      file("harbour/frames/02-quay.png", ""),
      file("harbour/frames/01-rise.png", ""),
      file("harbour/frames/notes.txt", ""),
      file("broken/papercraft.json", "{ \"title\": "),
      file("odd/papercraft.json", JSON.stringify({ kind: "4d", formats: ["wide"], film: { duration: 0 } })),
    ])!;
    const h = projects.projects.harbour;
    expect(h).toMatchObject({ title: "Lantern Harbour", kind: "3d", formats: ["16:9", "9:16"], film: { duration: 12, fps: 30 }, warnings: [] });
    expect(h.frames).toEqual(["frames/01-rise.png", "frames/02-quay.png"]);
    expect(h.palette[0]).toBe("#2f5d6b");
    const broken = projects.projects.broken;
    expect(broken.title).toBe("Broken");
    expect(broken.formats).toEqual(["16:9"]);
    expect(broken.warnings[0]).toContain("does not parse");
    const odd = projects.projects.odd;
    expect(odd.kind).toBe("3d");
    expect(odd.film).toBeNull();
    expect(odd.warnings).toHaveLength(3);
    expect(odd.spec).toBeNull();
  });

  test("a film without fps exports at 30; the script accepts what the domain accepts", () => {
    const json = { title: "T", kind: "3d", formats: ["16:9"], film: { duration: 8 } };
    expect(validateProjectJson(json)).toEqual([]);
    expect(loadProjects([file("t/papercraft.json", JSON.stringify(json))])!.projects.t.film).toEqual({ duration: 8, fps: 30 });
  });

  test("format shapes and their harness query", () => {
    expect(formatAspect("9:16")).toBeCloseTo(0.5625);
    expect(formatAspect("1080x1350")).toBeCloseTo(0.8);
    expect(formatQuery("1080x1920")).toBe("aspect=1080:1920");
    expect(formatQuery("16:9")).toBe("aspect=16:9");
  });
});

describe("stage algebra", () => {
  const project = loadProjects([file("h/papercraft.json", JSON.stringify({ title: "H", kind: "3d", formats: ["9:16", "1080x1350"] }))])!.projects.h;
  const start = initialStage(project);

  test("a project opens in its authored frame, running, under its own light", () => {
    expect(start).toEqual({ aspect: "9:16", light: "scene", diag: "none", still: null, clock: null });
    expect(formatChoices(project)).toEqual(["9:16", "1080x1350", "16:9", "1:1", "4:5"]);
  });

  test("addresses parse strictly: wrong values are reported, never coerced", () => {
    expect(parseAddress({ contentSet: "h", clock: "6.5", aspect: "16:9", light: "dusk", diag: "key", still: "./frames/a.png" })).toEqual({
      address: { contentSet: "h", clock: 6.5, aspect: "16:9", light: "dusk", diag: "key", still: "frames/a.png" },
      problems: [],
    });
    expect(parseAddress({ clock: "live" }).address.clock).toBe("live");
    const bad = parseAddress({ clock: -1, aspect: "wide", light: "noon", diag: "x", still: 3 });
    expect(bad.address).toEqual({});
    expect(bad.problems).toHaveLength(5);
    expect(parseAddress("nope").problems).toEqual(["address must be an object"]);
  });

  test("keys left out keep their value; a page or clock move takes a still away", () => {
    const withStill = nextStage(start, { still: "frames/a.png" });
    expect(withStill.still).toBe("frames/a.png");
    expect(nextStage(withStill, { clock: 2 })).toMatchObject({ still: null, clock: 2, aspect: "9:16" });
    expect(nextStage(withStill, { contentSet: "h" }).still).toBe("frames/a.png");
    expect(nextStage({ ...start, clock: 3 }, { clock: "live" }).clock).toBeNull();
  });

  test("only the page half reloads", () => {
    expect(needsReload(start, nextStage(start, { clock: 4 }))).toBe(false);
    expect(needsReload(start, nextStage(start, { still: "frames/a.png" }))).toBe(false);
    expect(needsReload(start, nextStage(start, { aspect: "16:9" }))).toBe(true);
    expect(needsReload(start, nextStage(start, { light: "night" }))).toBe(true);
    expect(needsReload(start, nextStage(start, { diag: "test" }))).toBe(true);
  });

  test("the page URL carries the harness's own switches", () => {
    expect(pageQuery({ aspect: "16:9", light: "scene", diag: "none" })).toBe("aspect=16:9");
    expect(pageQuery({ aspect: "1080x1920", light: "golden", diag: "test" })).toBe("aspect=1080:1920&mood=golden&test");
    expect(pageQuery({ aspect: "4:5", light: "night", diag: "key" })).toBe("aspect=4:5&mood=night&diag=key");
    const resolve = (p: string) => `/content/${p}`;
    expect(sceneUrl(resolve, "h", start, 3)).toBe("/content/h/index.html?aspect=9:16&r=3");
    expect(sceneUrl(resolve, "", start, 1)).toBe("/content/index.html?aspect=9:16&r=1");
  });

  test("the stage's address names the project, the frame and either the still or the clock", () => {
    expect(stageAddress("h", start)).toEqual({ contentSet: "h", aspect: "9:16", clock: "live" });
    expect(stageAddress("h", { ...start, clock: 2.5, light: "dusk", diag: "key" })).toEqual({ contentSet: "h", aspect: "9:16", light: "dusk", diag: "key", clock: 2.5 });
    expect(stageAddress("", { ...start, still: "frames/a.png" })).toEqual({ aspect: "9:16", still: "frames/a.png" });
  });

  test("letterbox fits the frame shape inside the stage", () => {
    expect(letterbox({ width: 1000, height: 1000 }, 16 / 9)).toEqual({ width: 1000, height: 562, left: 0, top: 218 });
    expect(letterbox({ width: 1000, height: 400 }, 9 / 16)).toEqual({ width: 225, height: 400, left: 387, top: 0 });
    expect(letterbox({ width: 0, height: 400 }, 1)).toBeNull();
  });

  test("the scene signature follows one project's files and ignores order", () => {
    const a = [file("h/scene.js", "a"), file("h/index.html", "b"), file("other/scene.js", "c")];
    const b = [a[1], a[0], file("other/scene.js", "changed")];
    expect(sceneSignature(a, "h")).toBe(sceneSignature(b, "h"));
    expect(sceneSignature(a, "h")).not.toBe(sceneSignature([file("h/scene.js", "b"), a[1]], "h"));
  });
});

describe("parent bridge", () => {
  test("parses the scene's messages and ignores everyone else's", () => {
    expect(parseInbound({ type: "pneuma:papercraft:hello", bridgeVersion: 1 })).toEqual({ kind: "hello", bridgeVersion: 1 });
    expect(parseInbound({ type: "pneuma:papercraft:ready", kind: "2d" })).toEqual({ kind: "ready", sceneKind: "2d", timedOut: false });
    expect(parseInbound({ type: "pneuma:papercraft:point", point: { screen: [0.5, 0.25], world: [3, -2], y: 0, onGround: true } })).toEqual({
      kind: "point",
      point: { screen: [0.5, 0.25], world: [3, -2], y: 0, onGround: true },
    });
    expect(parseInbound({ type: "pneuma:papercraft:point", point: { world: [1, 2] } })).toBeNull();
    expect(parseInbound({ type: "pneuma:lucid:hello" })).toBeNull();
    expect(parseInbound("hello")).toBeNull();
    const reply = parseInbound({ type: "pneuma:papercraft:seek:result", id: "x", ok: false, error: "no harness", time: 2 });
    expect(reply).toEqual({ kind: "reply", requestType: "seek", id: "x", ok: false, error: "no harness", body: { time: 2 } });
  });

  test("state is read field by field; the scene's time arrives as the clock", () => {
    const s = parseSceneState({ kind: "3d", ready: true, running: false, time: 3.2, pieces: 12, errors: ["a", 3], canvas: { width: 10, height: 5 } });
    expect(s).toMatchObject({ kind: "3d", ready: true, running: false, clock: 3.2, pieces: 12, errors: ["a"], canvas: { width: 10, height: 5 } });
    expect(parseSceneState(null).clock).toBeNull();
  });

  test("a request resolves with its own answer, times out to null, and a reload aborts it", async () => {
    const sent: Array<Record<string, unknown>> = [];
    const channel = new SceneChannel((m) => sent.push(m), 30);
    const answered = channel.request("seek", { time: 2, fps: 30 });
    expect(sent[0]).toMatchObject({ type: "pneuma:papercraft:seek", time: 2, fps: 30 });
    const id = sent[0].id as string;
    expect(channel.accept(parseInbound({ type: "pneuma:papercraft:state:result", id, state: {} }))).toBe(false);   // the wrong shape for this request
    expect(channel.accept(parseInbound({ type: "pneuma:papercraft:seek:result", id, ok: true, time: 2 }))).toBe(true);
    expect((await answered)?.kind).toBe("reply");
    expect(await channel.request("state")).toBeNull();
    const aborted = channel.request("capture");
    channel.abort();
    expect(await aborted).toBeNull();
    expect(channel.pendingCount).toBe(0);
  });

  test("a capture reply becomes the framework's image payload only when it is a base64 PNG", () => {
    const ok = parseInbound({ type: "pneuma:papercraft:capture:result", id: "1", ok: true, dataUrl: "data:image/png;base64,QUJD" });
    expect(capturePayload(ok as never)).toEqual({ data: "QUJD", media_type: "image/png" });
    expect(capturePayload(parseInbound({ type: "pneuma:papercraft:capture:result", id: "1", ok: false, error: "no canvas" }) as never)).toBeNull();
    expect(capturePayload(null)).toBeNull();
  });
});

describe("clock rate", () => {
  test("the stage steps at the film's fps, else the export page's default of 30", async () => {
    const { clockFps } = await import("../domain.js");
    expect(clockFps(null)).toBe(30);
    expect(clockFps({ film: null })).toBe(30);
    expect(clockFps({ film: { duration: 8, fps: 24 } })).toBe(24);
  });
});
