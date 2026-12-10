/**
 * The papercraft stage: the project's own page, played live in a letterboxed iframe, with its clock under the user's
 * hand.
 *
 * What the user sees IS the deliverable: the page the agent wrote, on the fixed harness, in the frame shape and light
 * it will be delivered in. The viewer adds nothing to the world; it drives the harness through the scene bridge
 * (`kit/pneuma-bridge.js`): freeze the clock at T (`restart(); step(T)`, the same deterministic frame the agent
 * reviews and the exporter encodes), play, replay the rise, fold the page, and read a world coordinate under a click.
 *
 * State and its owners:
 *  - `stage` (aspect / light / diag / still / clock): this component; moved by the controls and by `navigate-to`
 *    through the same `nextStage` algebra, so a button and an address can never disagree about where they land.
 *  - the page: the agent's files. A change to any scene file reloads the page (debounced) and re-seeks a frozen clock.
 *  - what the page says (ready, errors, vitals): the bridge. Everything it said is dropped on reload.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

import type { Source } from "../../../core/types/source.js";
import type { ViewerActionResult, ViewerFileContent, ViewerPreviewProps, ViewportCapture } from "../../../core/types/viewer-contract.js";
import { useSource } from "../../../src/hooks/useSource.js";
import { useStore } from "../../../src/store.js";

import { clockFps, formatAspect, type Project, type Projects } from "../domain.js";
import { HELLO_TIMEOUT_MS, SceneChannel, capturePayload, parseInbound, parseSceneState, type SceneKind, type ScenePoint, type SceneState } from "./bridge.js";
import { setStageCapture } from "./capture-seam.js";
import { ChevronIcon, CloseIcon, ExportIcon, FoldIcon, PauseIcon, PlayIcon, PointIcon, ReplayIcon, SpecIcon } from "./icons.js";
import {
  LIGHTS,
  defaultResolveUrl,
  formatChoices,
  formatClock,
  initialStage,
  letterbox,
  needsReload,
  nextStage,
  parseAddress,
  projectPath,
  sceneSignature,
  sceneUrl,
  scrubSeconds,
  stageAddress,
  type Light,
  type PapercraftAddress,
  type StagePosition,
} from "./stage.js";

const AUTO_RELOAD_MS = 700;
const READY_TIMEOUT_MS = 30000;
const CLOCK_POLL_MS = 200;
const STATE_POLL_MS = 2000;

const LIGHT_LABEL: Record<Light, string> = { scene: "Scene light", day: "Day", golden: "Golden hour", dusk: "Dusk", night: "Night" };

type BridgeVerdict = "waiting" | "ok" | "missing";

export function selectProject(projects: Projects | null, contentSet: string | null | undefined): Project | null {
  if (!projects) return null;
  if (contentSet != null && projects.projects[contentSet]) return projects.projects[contentSet];
  const first = Object.keys(projects.projects).sort()[0];
  return first === undefined ? null : projects.projects[first];
}

interface CaptureRecord {
  at: string;
  source: "live" | "still";
  still?: string;
  clock: number | null;
  ready: boolean;
}

export default function PapercraftPreview(props: ViewerPreviewProps) {
  const { value: projects } = useSource(props.sources.projects as Source<Projects> | undefined);
  const { value: sceneFiles } = useSource(props.sources.sceneFiles as Source<ViewerFileContent[]> | undefined);
  const activeContentSet = useStore((s) => s.activeContentSet);
  const setActiveContentSet = useStore((s) => s.setActiveContentSet);
  const staticPlayer = useStore((s) => s.staticPlayer);
  const resolve = props.resolveResourceUrl ?? defaultResolveUrl;

  const project = useMemo(() => selectProject(projects, activeContentSet), [projects, activeContentSet]);
  const dir = project?.dir ?? "";
  const kind = project?.kind ?? "3d";
  /** The rate a frozen clock is stepped at (`clockFps`): the film's fps, else the export's default. */
  const clockHzRef = useRef(clockFps(null));
  clockHzRef.current = clockFps(project);

  const authoring = props.editing !== false && !props.readonly && !staticPlayer;

  // ── Stage ────────────────────────────────────────────────────────────────
  const [stage, setStageState] = useState<StagePosition>(() => initialStage(project));
  const stageRef = useRef(stage);
  const setStage = useCallback((next: StagePosition) => {
    stageRef.current = next;
    setStageState(next);
  }, []);
  const [nonce, setNonce] = useState(0);

  // A different project starts from its own authored frame (or the stage a navigate-to asked for). The page is
  // mounted only once the stage belongs to the project on screen: the render that first sees a new project still
  // holds the old stage, and loading that page would only be thrown away.
  const [shownDir, setShownDir] = useState<string | null>(null);
  useEffect(() => {
    if (!project || shownDir === project.dir) return;
    setStage(pendingStageRef.current ?? initialStage(project));
    pendingStageRef.current = null;
    if (shownDir !== null) bumpPage();
    setShownDir(project.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.dir]);
  /** The stage a `navigate-to` asked for while it switched projects; applied once that project is on screen. */
  const pendingStageRef = useRef<StagePosition | null>(null);

  // ── The page and what it says ────────────────────────────────────────────
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const channelRef = useRef<SceneChannel | null>(null);
  if (!channelRef.current) {
    channelRef.current = new SceneChannel((message) => iframeRef.current?.contentWindow?.postMessage(message, "*"));
  }
  const channel = channelRef.current;

  const [verdict, setVerdict] = useState<BridgeVerdict>("waiting");
  const [sceneKind, setSceneKind] = useState<SceneKind | null>(null);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const helloRef = useRef(false);
  const [errors, setErrors] = useState<string[]>([]);
  const errorsRef = useRef<string[]>([]);
  const [vitals, setVitals] = useState<SceneState | null>(null);
  const [clock, setClock] = useState<number | null>(null);
  const [running, setRunning] = useState(true);
  const [pointOn, setPointOn] = useState(false);
  const pointOnRef = useRef(false);
  const [point, setPoint] = useState<ScenePoint | null>(null);
  const settledRef = useRef<Promise<void> | null>(null);
  const settleWaiters = useRef<Array<() => void>>([]);
  const lastCaptureRef = useRef<CaptureRecord | null>(null);
  const loadedAtRef = useRef<number>(Date.now());

  /** Forget everything the current document said: it is going away. Synchronous, so a waiter cannot settle on it. */
  const invalidatePage = useCallback(() => {
    channel.abort();
    helloRef.current = false;
    readyRef.current = false;
    settledRef.current = null;
    errorsRef.current = [];
    loadedAtRef.current = Date.now();
  }, [channel]);

  /** Start a new document. Everything the previous one said stops being true. */
  const bumpPage = useCallback(() => {
    invalidatePage();
    setVerdict("waiting");
    setSceneKind(null);
    setReady(false);
    setErrors([]);
    setVitals(null);
    setPoint(null);
    setNonce((n) => n + 1);
  }, [invalidatePage]);

  /** Put the clock where the stage says: freeze at T, or let it run. */
  const applyClock = useCallback(async (): Promise<void> => {
    const t = stageRef.current.clock;
    if (t === null) {
      const reply = await channel.request("play");
      if (reply?.kind === "reply" && reply.ok) setRunning(true);
      return;
    }
    const reply = await channel.request("seek", { time: t, fps: clockHzRef.current });
    if (reply?.kind === "reply" && reply.ok) {
      setRunning(false);
      setClock(typeof reply.body.time === "number" ? reply.body.time : t);
    }
  }, [channel]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;   // only the page on this stage speaks for it
      const message = parseInbound(event.data);
      if (!message || channel.accept(message)) return;
      if (message.kind === "hello") {
        helloRef.current = true;
        setVerdict("ok");
      } else if (message.kind === "ready") {
        readyRef.current = true;
        setReady(true);
        setSceneKind(message.sceneKind);
        settledRef.current = (async () => {
          if (pointOnRef.current) await channel.request("point-mode", { on: true });
          if (stageRef.current.clock !== null) await applyClock();
          else setRunning(true);
        })();
        void settledRef.current.then(() => {
          const waiters = settleWaiters.current.splice(0);
          for (const w of waiters) w();
        });
      } else if (message.kind === "error") {
        if (!errorsRef.current.includes(message.message)) {
          errorsRef.current = [...errorsRef.current, message.message].slice(-20);
          setErrors(errorsRef.current);
        }
      } else if (message.kind === "point") {
        setPoint(message.point);
        reportPointRef.current(message.point);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, applyClock]);

  // A page with no bridge never says hello.
  useEffect(() => {
    if (verdict !== "waiting") return;
    const timer = setTimeout(() => {
      if (!helloRef.current) setVerdict("missing");
    }, HELLO_TIMEOUT_MS + 4000);
    return () => clearTimeout(timer);
  }, [nonce, dir, verdict]);

  /** Resolves true once the page is ready and the stage's clock applied; false on timeout or a page with no bridge. */
  const waitSettled = useCallback((timeoutMs = READY_TIMEOUT_MS): Promise<boolean> => {
    if (readyRef.current && settledRef.current) return settledRef.current.then(() => true);
    return new Promise((resolveWait) => {
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        clearInterval(probe);
        resolveWait(ok);
      };
      const timer = setTimeout(() => finish(false), timeoutMs);
      // a page that never said hello within the hello window will not become ready
      const probe = setInterval(() => {
        if (!helloRef.current && Date.now() - loadedAtRef.current > HELLO_TIMEOUT_MS + 4000) finish(false);
      }, 500);
      settleWaiters.current.push(() => finish(true));
    });
  }, []);

  // Vitals, slowly; the clock readout, quickly while it runs.
  const stillOn = stage.still !== null;
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const poll = async () => {
      const reply = await channel.request("state");
      if (!cancelled && reply?.kind === "reply" && reply.ok) setVitals(parseSceneState(reply.body.state));
    };
    void poll();
    const timer = setInterval(() => void poll(), STATE_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [ready, nonce, channel]);
  useEffect(() => {
    if (!ready || !running || stillOn) return;
    let cancelled = false;
    const timer = setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      const reply = await channel.request("clock");
      if (cancelled || reply?.kind !== "reply" || !reply.ok) return;
      setClock(typeof reply.body.time === "number" ? reply.body.time : null);
    }, CLOCK_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [ready, running, stillOn, nonce, channel]);

  // ── Auto-reload after the agent edits the scene ──────────────────────────
  const signature = useMemo(() => sceneSignature(sceneFiles, dir), [sceneFiles, dir]);
  const lastSignature = useRef<{ dir: string; sig: string } | null>(null);
  useEffect(() => {
    const prev = lastSignature.current;
    lastSignature.current = { dir, sig: signature };
    if (!prev || prev.dir !== dir || prev.sig === signature) return;
    const timer = setTimeout(bumpPage, AUTO_RELOAD_MS);
    return () => clearTimeout(timer);
  }, [signature, dir, bumpPage]);

  // ── Selection reported to the agent ──────────────────────────────────────
  const { onSelect } = props;
  const describeStage = useCallback(
    (s: StagePosition) => {
      const parts = [project?.title ?? "Papercraft", s.aspect];
      if (s.light !== "scene") parts.push(LIGHT_LABEL[s.light].toLowerCase());
      if (s.diag === "test") parts.push("test card");
      if (s.diag === "key") parts.push("key light only");
      parts.push(s.still ? s.still : s.clock === null ? "running" : `at ${formatClock(s.clock)}`);
      return parts.join(" · ");
    },
    [project?.title],
  );
  const reportStage = useCallback(
    (s: StagePosition) => {
      if (!project || !authoring) return;
      const label = describeStage(s);
      onSelect({ type: s.still ? "image" : "scene", content: label, label, address: stageAddress(dir, s) });
    },
    [authoring, describeStage, dir, onSelect, project],
  );
  const reportPoint = useCallback(
    (p: ScenePoint) => {
      if (!project) return;
      const s = stageRef.current;
      const where = p.world ? `world x ${p.world[0]}, z ${p.world[1]}${p.y && p.y > 0.05 ? `, ${p.y} up` : ""}` : `frame ${Math.round(p.screen[0] * 100)}% across, ${Math.round(p.screen[1] * 100)}% down`;
      const label = `${p.object ? `${p.object} · ` : p.onGround === false ? "a card · " : p.world ? "the page · " : ""}${where}`;
      onSelect({
        type: "point",
        content: `${describeStage(s)} · ${label}`,
        label,
        address: { ...stageAddress(dir, s), point: p },
      });
    },
    [describeStage, dir, onSelect, project],
  );
  const reportPointRef = useRef(reportPoint);
  reportPointRef.current = reportPoint;

  /** Move the stage (the controls' path): reload the page when its frame or light changed, else move the clock. */
  const moveStage = useCallback(
    (address: PapercraftAddress, report = true) => {
      const current = stageRef.current;
      const next = nextStage(current, address);
      setStage(next);
      if (needsReload(current, next)) bumpPage();
      else if (address.clock !== undefined && readyRef.current) void applyClock();
      if (report) reportStage(next);
      return next;
    },
    [applyClock, bumpPage, reportStage, setStage],
  );

  // ── Transport ────────────────────────────────────────────────────────────
  const duration = scrubSeconds(project);
  const playPause = useCallback(async () => {
    if (!readyRef.current) return;
    if (running) {
      const reply = await channel.request("pause");
      const t = reply?.kind === "reply" && typeof reply.body.time === "number" ? reply.body.time : clock;
      setRunning(false);
      setClock(t);
      const next = { ...stageRef.current, clock: t ?? 0, still: null };
      setStage(next);
      reportStage(next);
    } else {
      moveStage({ clock: "live" });
    }
  }, [channel, clock, moveStage, reportStage, running, setStage]);

  const replay = useCallback(async () => {
    if (!readyRef.current) return;
    setStage({ ...stageRef.current, clock: null, still: null });
    await channel.request("replay");
    setRunning(true);
  }, [channel, setStage]);

  const fold = useCallback(async () => {
    if (!readyRef.current) return;
    setStage({ ...stageRef.current, clock: null, still: null });
    await channel.request("fold");
    setRunning(true);
  }, [channel, setStage]);

  // Scrubbing: one seek in flight; the latest target wins.
  const seekTarget = useRef<number | null>(null);
  const seeking = useRef(false);
  const pumpSeek = useCallback(async () => {
    if (seeking.current) return;
    seeking.current = true;
    while (seekTarget.current !== null) {
      const t = seekTarget.current;
      seekTarget.current = null;
      const reply = await channel.request("seek", { time: t, fps: clockHzRef.current });
      if (reply?.kind === "reply" && reply.ok) setClock(typeof reply.body.time === "number" ? reply.body.time : t);
    }
    seeking.current = false;
  }, [channel]);
  const scrubTo = useCallback(
    (t: number, report: boolean) => {
      const clamped = Math.max(0, Math.min(duration, Math.round(t * 1000) / 1000));
      setRunning(false);
      setClock(clamped);
      const next = { ...stageRef.current, clock: clamped, still: null };
      setStage(next);
      seekTarget.current = clamped;
      void pumpSeek();
      if (report) reportStage(next);
    },
    [duration, pumpSeek, reportStage, setStage],
  );
  const trackRef = useRef<HTMLDivElement | null>(null);
  const timeAt = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    return r && r.width > 0 ? ((clientX - r.left) / r.width) * duration : 0;
  };
  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!ready) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubTo(timeAt(e.clientX), false);
  };
  const onTrackMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubTo(timeAt(e.clientX), false);
  };
  const onTrackUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    scrubTo(timeAt(e.clientX), true);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === " ") {
      e.preventDefault();
      void playPause();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const step = (e.shiftKey ? 1 : 1 / clockHzRef.current) * (e.key === "ArrowLeft" ? -1 : 1);
      scrubTo((stageRef.current.clock ?? clock ?? 0) + step, true);
    }
  };

  // ── Point mode ───────────────────────────────────────────────────────────
  const togglePoint = useCallback(async () => {
    const on = !pointOnRef.current;
    pointOnRef.current = on;
    setPointOn(on);
    if (!on) setPoint(null);
    if (readyRef.current) await channel.request("point-mode", { on });
  }, [channel]);

  // ── Capture: the frame on the stage, from the scene itself ───────────────
  useEffect(() => {
    setStageCapture(async (): Promise<ViewportCapture | null> => {
      const s = stageRef.current;
      if (s.still) {
        lastCaptureRef.current = { at: new Date().toISOString(), source: "still", still: s.still, clock: null, ready: false };
        try {
          const res = await fetch(resolve(projectPath(dirRef.current, s.still)));
          if (!res.ok) return { error: `the saved frame ${s.still} could not be read (${res.status})` };
          const blob = await res.blob();
          const data = await blobBase64(blob);
          return { data, media_type: blob.type || "image/png", note: `This is the saved review frame ${s.still}, not the live page; navigate with a clock to shoot the scene.` };
        } catch (error) {
          return { error: `the saved frame ${s.still} could not be read: ${error instanceof Error ? error.message : String(error)}` };
        }
      }
      const settled = await waitSettled();
      if (!helloRef.current) {
        return { error: "this page does not load kit/pneuma-bridge.js first in <head>, so its frame cannot be read; run `papercraft.mjs check` in the project" };
      }
      const reply = await channel.request("capture");
      if (reply?.kind === "reply" && !reply.ok) return { error: `the scene could not hand back its frame: ${reply.error ?? "unknown error"}` };
      const payload = capturePayload(reply);
      if (!payload) return { error: "the scene did not answer the capture request (it may be blocked in a long build)" };
      const t = reply?.kind === "reply" && typeof reply.body.time === "number" ? reply.body.time : null;
      lastCaptureRef.current = { at: new Date().toISOString(), source: "live", clock: t, ready: settled };
      const notes = [`clock ${t === null ? "running" : `${t}s`} · ${s.aspect}${s.light !== "scene" ? ` · ${s.light}` : ""}${s.diag !== "none" ? ` · diag ${s.diag}` : ""}`];
      if (!settled) notes.push("taken before the scene reported ready: it may show a half-built world");
      if (errorsRef.current.length) notes.push(`the page has reported ${errorsRef.current.length} error(s); call get-scene-state`);
      return { ...payload, note: notes.join("; ") };
    });
    return () => setStageCapture(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dirRef = useRef(dir);
  dirRef.current = dir;

  // ── Agent actions and locator cards ──────────────────────────────────────
  const projectsRef = useRef(projects);
  projectsRef.current = projects;
  const stageBoxRef = useRef<HTMLDivElement | null>(null);

  const runAddress = useCallback(
    async (raw: unknown): Promise<ViewerActionResult> => {
      const here = () => ({ contentSet: dirRef.current, ...stageRef.current });
      const { address, problems } = parseAddress(raw);
      if (problems.length) return { success: false, message: problems.join("; "), data: here() };
      const all = projectsRef.current?.projects ?? {};
      let target = all[dirRef.current] ?? null;
      const switching = address.contentSet !== undefined && address.contentSet !== dirRef.current;
      if (address.contentSet !== undefined) {
        target = all[address.contentSet] ?? null;
        if (!target) {
          const known = Object.keys(all).map((d) => d || "(root)").join(", ") || "none";
          return { success: false, message: `There is no papercraft project "${address.contentSet}" (projects: ${known}).`, data: here() };
        }
      }
      if (!target) return { success: false, message: "There is no papercraft project in this workspace yet.", data: here() };
      if (target.kind === "2d" && address.light !== undefined && address.light !== "scene") {
        return { success: false, message: `"${target.title}" is a 2D page: its harness has one light, so light "${address.light}" does not apply.`, data: here() };
      }
      if (address.still && !target.frames.includes(address.still)) {
        return { success: false, message: `"${target.title}" has no saved frame ${address.still} (frames: ${target.frames.join(", ") || "none"}).`, data: here() };
      }
      const base = switching ? initialStage(target) : stageRef.current;
      const next = nextStage(base, address);
      if (switching) {
        pendingStageRef.current = next;
        stageRef.current = next;
        invalidatePage();
        setActiveContentSet(target.dir);
      } else {
        moveStage(address, false);
      }
      if (next.still) return { success: true, data: { contentSet: target.dir, ...next } };
      // A clock move without a reload was posted to the page by moveStage; the page answers in order, so the clock
      // read below comes after the seek.
      const settled = await waitSettled();
      const reply = settled ? await channel.request("clock") : null;
      const at = reply?.kind === "reply" && typeof reply.body.time === "number" ? reply.body.time : null;
      const data = { contentSet: target.dir, ...stageRef.current, ready: settled, clockNow: at, errors: errorsRef.current };
      if (!settled) {
        return {
          success: false,
          message: helloRef.current
            ? `The page did not report ready within ${READY_TIMEOUT_MS / 1000} s; call get-scene-state for its errors.`
            : "The page does not load kit/pneuma-bridge.js first in <head>, so the stage cannot drive it; run `papercraft.mjs check`.",
          data,
        };
      }
      return { success: true, data };
    },
    [channel, invalidatePage, moveStage, setActiveContentSet, waitSettled],
  );

  const readSceneState = useCallback(async (): Promise<ViewerActionResult> => {
    const box = stageBoxRef.current?.getBoundingClientRect();
    const stageInfo = { ...stageRef.current, contentSet: dirRef.current, box: box ? { width: Math.round(box.width), height: Math.round(box.height) } : null };
    const reply = await channel.request("state");
    if (!reply || reply.kind !== "reply" || !reply.ok) {
      return {
        success: true,
        message: !helloRef.current
          ? "The page has not said hello: it does not load kit/pneuma-bridge.js first in <head> (or it has not loaded yet), so nothing about it can be measured or captured."
          : reply?.kind === "unsupported"
            ? "The page's bridge is older than this viewer; run `papercraft.mjs sync-kit` in the project."
            : "The page's bridge did not answer: the page is probably blocked in a long build.",
        data: { bridge: helloRef.current, ready: readyRef.current, errors: errorsRef.current, stage: stageInfo, lastCapture: lastCaptureRef.current },
      };
    }
    const s = parseSceneState(reply.body.state);
    const merged = [...s.errors];
    for (const e of errorsRef.current) if (!merged.includes(e)) merged.push(e);
    return {
      success: true,
      data: {
        bridge: true,
        kind: s.kind,
        ready: s.ready,
        running: s.running,
        clock: s.clock,
        pieces: s.pieces,
        cards: s.cards,
        heroClips: s.heroClips,
        hasHero: s.hasHero,
        buildMs: s.buildMs,
        prints: s.prints,
        frame: s.frame,
        canvas: s.canvas,
        fps: s.fps,
        errors: merged,
        errorSources: s.errorSources,
        notes: s.notes,
        stage: stageInfo,
        lastCapture: lastCaptureRef.current,
      },
    };
  }, [channel]);

  const { actionRequest, onActionResult } = props;
  useEffect(() => {
    if (!actionRequest || !onActionResult) return;
    const { requestId, actionId, params } = actionRequest;
    if (actionId === "navigate-to") void runAddress(params?.address).then((r) => onActionResult(requestId, r));
    else if (actionId === "get-scene-state") void readSceneState().then((r) => onActionResult(requestId, r));
    else if (actionId !== "capture") onActionResult(requestId, { success: false, message: `Unknown action: ${actionId}` });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionRequest]);

  const { navigateRequest, onNavigateComplete } = props;
  useEffect(() => {
    if (!navigateRequest) return;
    void runAddress(navigateRequest.address).then((r) => onNavigateComplete?.(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigateRequest]);

  // ── Commands ─────────────────────────────────────────────────────────────
  const notifyCommand = useCallback(
    (id: string, label: string) => {
      if (!props.onNotifyAgent || !project) return;
      props.onNotifyAgent({
        type: `papercraft-command:${id}`,
        severity: "warning",
        summary: `${label} · ${project.title}`,
        message: [
          `The user pressed "${label}" on the papercraft stage.`,
          `command: ${id} · project: ${project.dir || "(root)"} · formats: ${project.formats.join(", ")}`,
          `stage: ${JSON.stringify(stageAddress(project.dir, stageRef.current))}`,
        ].join("\n"),
      });
    },
    [project, props],
  );

  // ── Layout ───────────────────────────────────────────────────────────────
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    const el = stageBoxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setBox((prev) => (prev && Math.abs(prev.width - r.width) < 1 && Math.abs(prev.height - r.height) < 1 ? prev : { width: r.width, height: r.height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [project !== null]);

  const [specOpen, setSpecOpen] = useState(false);
  const [lightOpen, setLightOpen] = useState(false);
  const [errorsOpen, setErrorsOpen] = useState(false);
  const lightMenuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!lightOpen) return;
    const close = (e: MouseEvent) => {
      if (!lightMenuRef.current?.contains(e.target as Node)) setLightOpen(false);
    };
    const onBlur = () => setLightOpen(false);   // a click into the iframe blurs this window
    document.addEventListener("mousedown", close);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("blur", onBlur);
    };
  }, [lightOpen]);

  if (projects === null) {
    return <div className="flex h-full w-full items-center justify-center bg-cc-bg text-sm text-cc-muted">Opening the paper…</div>;
  }
  if (!project) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-cc-bg px-8 text-center">
        <div className="text-sm text-cc-fg">No paper world yet</div>
        <div className="max-w-sm text-xs leading-relaxed text-cc-muted">
          Describe a world to the agent — a place, a mood, a short film. It scaffolds a project with <code className="text-cc-fg/80">papercraft.mjs new</code> and the world plays here as it is built.
        </div>
      </div>
    );
  }

  const aspect = formatAspect(stage.aspect) ?? 16 / 9;
  const frame = box ? letterbox({ width: box.width - 24, height: box.height - 24 }, aspect) : null;
  const src = sceneUrl(resolve, dir, stage, nonce);
  const formats = formatChoices(project);
  const shownClock = stage.clock ?? clock;
  const progress = shownClock === null ? 0 : Math.max(0, Math.min(1, shownClock / duration));
  const lights: readonly Light[] = kind === "2d" ? ["scene"] : LIGHTS;
  const statusText = verdict === "missing" ? null : !ready ? "Folding the world up…" : null;

  const pill = (active: boolean) =>
    `rounded-md px-2 py-1 text-[11px] transition-colors ${active ? "bg-cc-primary/15 text-cc-primary" : "text-cc-muted hover:bg-cc-hover hover:text-cc-fg"}`;
  const iconBtn = (active = false) =>
    `flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] transition-colors disabled:opacity-40 ${active ? "bg-cc-primary/15 text-cc-primary" : "text-cc-muted hover:bg-cc-hover hover:text-cc-fg"}`;

  return (
    <div className="flex h-full w-full flex-col bg-cc-bg text-cc-fg outline-none" tabIndex={0} onKeyDown={onKeyDown}>
      {/* ── Toolbar ── */}
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-cc-border/60 px-3 py-2">
        <div className="mr-1 flex min-w-0 items-baseline gap-2">
          <span className="truncate text-[13px] font-medium">{project.title}</span>
          <span className="shrink-0 font-mono text-[10px] tracking-wider text-cc-muted">{kind === "2d" ? "canvas 2d" : "three.js"}{project.film ? ` · ${project.film.duration}s film` : ""}</span>
        </div>
        <div className="flex items-center gap-0.5 rounded-lg border border-cc-border/60 p-0.5" role="group" aria-label="Frame shape">
          {formats.map((f) => (
            <button key={f} type="button" className={pill(stage.aspect === f)} onClick={() => moveStage({ aspect: f })} title={project.formats.includes(f) ? "A deliverable format of this project" : "Try the world in this frame"}>
              {f}
              {project.formats.includes(f) ? null : <span className="ml-0.5 opacity-50">*</span>}
            </button>
          ))}
        </div>
        {lights.length > 1 ? (
          <div className="relative" ref={lightMenuRef}>
            <button type="button" className={iconBtn(stage.light !== "scene")} onClick={() => setLightOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={lightOpen}>
              {LIGHT_LABEL[stage.light]}
              <ChevronIcon size={12} />
            </button>
            {lightOpen ? (
              <div className="absolute left-0 top-8 z-20 min-w-[140px] rounded-lg border border-cc-border bg-cc-surface/95 p-1 shadow-xl backdrop-blur" role="listbox">
                {lights.map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="option"
                    aria-selected={stage.light === l}
                    className={`block w-full rounded-md px-2.5 py-1.5 text-left text-[12px] ${stage.light === l ? "bg-cc-primary/15 text-cc-primary" : "text-cc-fg/80 hover:bg-cc-hover"}`}
                    onClick={() => {
                      setLightOpen(false);
                      moveStage({ light: l });
                    }}
                  >
                    {LIGHT_LABEL[l]}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="flex items-center gap-0.5">
          <button type="button" className={iconBtn(stage.diag === "test")} onClick={() => moveStage({ diag: stage.diag === "test" ? "none" : "test" })} title="The scene's test cards, close up (?test)">
            Test card
          </button>
          {kind === "3d" ? (
            <button type="button" className={iconBtn(stage.diag === "key")} onClick={() => moveStage({ diag: stage.diag === "key" ? "none" : "key" })} title="The key light alone: is every piece's shadow where it should be? (?diag=key)">
              Key light
            </button>
          ) : null}
        </div>
        <div className="ml-auto flex items-center gap-1">
          {authoring ? (
            <button type="button" className={iconBtn(pointOn)} onClick={() => void togglePoint()} title="Point at a spot in the world: the agent gets its world coordinates">
              <PointIcon /> Point
            </button>
          ) : null}
          <button type="button" className={iconBtn(specOpen)} onClick={() => setSpecOpen((o) => !o)} title="The paper spec">
            <SpecIcon /> Spec
          </button>
          {!staticPlayer && props.onExport ? (
            <button type="button" className="flex h-7 items-center gap-1.5 rounded-md bg-cc-primary px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-cc-primary/85" onClick={() => void props.onExport?.()} title="Render the film to MP4 in the browser">
              <ExportIcon /> Export
            </button>
          ) : null}
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {/* ── Stage ── */}
        <div ref={stageBoxRef} className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          {frame && shownDir === dir ? (
            <div className="absolute overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_12px_40px_rgba(0,0,0,0.5)]" style={{ left: frame.left + 12, top: frame.top + 12, width: frame.width, height: frame.height }}>
              <iframe
                key={`${dir}:${nonce}`}
                ref={iframeRef}
                src={src}
                title={`${project.title} — paper world`}
                className="h-full w-full border-0 bg-black"
                allow="autoplay"
              />
              {stage.still ? (
                <div className="absolute inset-0 bg-cc-bg">
                  <img src={resolve(projectPath(dir, stage.still))} alt={stage.still} className="h-full w-full object-contain" />
                  <div className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur">saved frame · {stage.still}</div>
                </div>
              ) : null}
              {pointOn && point && !stage.still ? (
                <div className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cc-primary shadow-[0_0_0_2px_rgba(0,0,0,0.35)]" style={{ left: `${point.screen[0] * 100}%`, top: `${point.screen[1] * 100}%` }} />
              ) : null}
              {statusText && !stage.still ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                  <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] text-white/80 backdrop-blur">{statusText}</span>
                </div>
              ) : null}
              {verdict === "missing" && !stage.still ? (
                <div className="absolute inset-x-3 bottom-3 rounded-lg border border-amber-500/40 bg-black/75 px-3 py-2 text-[11px] leading-relaxed text-amber-200 backdrop-blur">
                  This page does not load <code>kit/pneuma-bridge.js</code> first in &lt;head&gt;, so the stage cannot drive its clock or read its frame. Ask the agent to run <code>papercraft.mjs check</code>.
                </div>
              ) : null}
            </div>
          ) : null}
          {errors.length > 0 ? (
            <div className="absolute bottom-2 left-3 z-10 max-w-[70%]">
              <button type="button" onClick={() => setErrorsOpen((o) => !o)} className="rounded-full border border-red-500/40 bg-black/70 px-2.5 py-1 text-[11px] text-red-300 backdrop-blur">
                {errors.length} page error{errors.length === 1 ? "" : "s"}
              </button>
              {errorsOpen ? (
                <div className="mt-1 max-h-48 overflow-auto rounded-lg border border-cc-border bg-cc-surface/95 p-2 font-mono text-[10px] leading-relaxed text-red-200 backdrop-blur">
                  {errors.map((e) => (
                    <div key={e} className="border-b border-cc-border/40 py-1 last:border-0">
                      {e}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* ── Spec ── */}
        {specOpen ? (
          <aside className="flex w-72 shrink-0 flex-col border-l border-cc-border/60 bg-cc-surface/40">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-[11px] uppercase tracking-wider text-cc-muted">Paper spec</span>
              <button type="button" className="text-cc-muted hover:text-cc-fg" onClick={() => setSpecOpen(false)} aria-label="Close the spec">
                <CloseIcon size={13} />
              </button>
            </div>
            {project.palette.length ? (
              <div className="flex flex-wrap gap-1 px-3 pb-2">
                {project.palette.map((c) => (
                  <span key={c} title={c} className="h-5 w-5 rounded-[3px] border border-white/10" style={{ background: c }} />
                ))}
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-auto px-3 pb-3">
              {project.spec && project.spec.length ? (
                project.spec.map((f, i) => (
                  <div key={`${f.key}-${i}`} className="border-t border-cc-border/40 py-1.5">
                    <div className="text-[10px] font-medium tracking-wider text-cc-primary/80">{f.key}</div>
                    <div className="text-[11.5px] leading-relaxed text-cc-fg/85">{f.value || <span className="text-cc-muted">—</span>}</div>
                  </div>
                ))
              ) : (
                <div className="pt-2 text-[11px] text-cc-muted">No spec.md in this project yet.</div>
              )}
              {project.warnings.length ? (
                <div className="mt-2 rounded-md border border-amber-500/30 p-2 text-[11px] text-amber-200/90">
                  {project.warnings.map((w) => (
                    <div key={w}>{w}</div>
                  ))}
                </div>
              ) : null}
            </div>
          </aside>
        ) : null}
      </div>

      {/* ── Transport ── */}
      <div className="flex shrink-0 items-center gap-2 border-t border-cc-border/60 px-3 py-2">
        <button type="button" className={iconBtn()} disabled={!ready} onClick={() => void replay()} title="Replay the rise from the start">
          <ReplayIcon />
        </button>
        <button type="button" className={iconBtn()} disabled={!ready} onClick={() => void playPause()} title={running ? "Freeze the clock (space)" : "Run the clock (space)"}>
          {running ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div
          ref={trackRef}
          className={`relative h-6 flex-1 touch-none ${ready ? "cursor-pointer" : "opacity-40"}`}
          onPointerDown={onTrackDown}
          onPointerMove={onTrackMove}
          onPointerUp={onTrackUp}
          role="slider"
          aria-label="Clock"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={shownClock ?? 0}
        >
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-cc-border/70" />
          <div className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-cc-primary/70" style={{ width: `${progress * 100}%` }} />
          {Array.from({ length: Math.floor(duration) + 1 }, (_, i) => (
            <div key={i} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-cc-fg/15" style={{ left: `${(i / duration) * 100}%` }} />
          ))}
          <div className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cc-bg ${running ? "bg-cc-fg/70" : "bg-cc-primary"}`} style={{ left: `${progress * 100}%` }} />
        </div>
        <span className="w-24 shrink-0 text-right font-mono text-[11px] tabular-nums text-cc-muted">
          {shownClock === null ? (kind === "2d" && running ? "live" : "—") : `${shownClock.toFixed(2)}s`} / {duration}s
        </span>
        <button type="button" className={iconBtn()} disabled={!ready || sceneKind === "page"} onClick={() => void fold()} title="Fold the page flat, or open it again">
          <FoldIcon /> Fold
        </button>
      </div>

      {/* ── Strip: saved frames and what the page reports ── */}
      <div className="flex h-[52px] shrink-0 items-center gap-3 border-t border-cc-border/60 px-3">
        {project.frames.length ? (
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
            {project.frames.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => moveStage({ still: stage.still === f ? null : f })}
                title={f}
                className={`h-9 shrink-0 overflow-hidden rounded border transition-colors ${stage.still === f ? "border-cc-primary" : "border-cc-border/60 hover:border-cc-fg/40"}`}
              >
                <img src={resolve(projectPath(dir, f))} alt={f} className="h-full w-auto" loading="lazy" />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-cc-muted">No saved frames</span>
        )}
        {authoring && props.onNotifyAgent && props.commands?.length ? (
          <div className="flex shrink-0 items-center gap-1.5">
            {props.commands.map((c) => (
              <button key={c.id} type="button" onClick={() => notifyCommand(c.id, c.label)} title={c.description} className="rounded-full border border-cc-border px-2.5 py-1 text-[11px] text-cc-muted transition-colors hover:border-cc-primary/40 hover:text-cc-primary">
                {c.label}
              </button>
            ))}
          </div>
        ) : null}
        <div className="ml-auto min-w-0 truncate font-mono text-[10.5px] text-cc-muted">{vitalsLine(vitals, verdict, ready)}</div>
      </div>
    </div>
  );
}

export function vitalsLine(v: SceneState | null, verdict: BridgeVerdict, ready: boolean): string {
  if (verdict === "missing") return "no bridge";
  if (!ready || !v) return "building…";
  const parts: string[] = [];
  if (v.pieces !== null) parts.push(`${v.pieces} pieces`);
  if (typeof v.cards === "number") parts.push(`${v.cards} cards in frame`);
  if (v.buildMs !== null) parts.push(`build ${(v.buildMs / 1000).toFixed(1)}s`);
  if (v.fps !== null) parts.push(`${v.fps} fps`);
  if (Array.isArray(v.heroClips) && v.heroClips.length) parts.push(`${v.heroClips.length} hero clips`);
  return parts.join(" · ");
}

function blobBase64(blob: Blob): Promise<string> {
  return new Promise((resolveRead, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      resolveRead(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
