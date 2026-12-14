/**
 * Sprite viewer — the motion stage.
 *
 * The shell: it owns the character selection, the playback clock, and every
 * seam that faces the agent (actions, locator navigation, capture, commands).
 * The pieces it composes are dumb on purpose — `Stage` draws, `FrameStrip`
 * transports, `MotionRail` lists, `PreviewPanel` shows deliverables — because
 * the state that must stay coherent is exactly the state an agent can read
 * back with `get-playback-state`, and it lives here in one place.
 *
 * Two conventions worth knowing before changing anything:
 *
 * 1. AN AGENT'S NAVIGATION PAUSES; A HUMAN'S CLICK PLAYS. `navigate-to`
 *    seeks and stops, because `capture` pre-navigates and then screenshots
 *    ~1.1 s later — a stage still animating would hand back whichever frame
 *    happened to land, and the agent would believe it was looking at the one
 *    it asked for. A locator card pressed by a person is the opposite case:
 *    they want to see it move, so that path autoplays.
 *
 * 2. NOTHING HERE WRITES. Frames, atlases, previews and `project.json` are
 *    produced by the mode's scripts; the viewer reads. fps and loop are
 *    session-local overrides (see `FrameStrip`), and every user request that
 *    would change a file goes to the agent as a command notification.
 *
 * Player compatibility (`5c`): every asset URL is `/content/...`, no `/api/*`
 * call is made at render time, and the command bar and the Export tab's
 * requests are gated by `canAskAgent` (`editing`, `readonly` and
 * `staticPlayer`), so the hosted player and a `--viewing` session show a
 * motion without offering to change it.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Source } from "../../../core/types/source.js";
import type {
  ViewerActionResult,
  ViewerPreviewProps,
} from "../../../core/types/viewer-contract.js";
import { useSource } from "../../../src/hooks/useSource.js";
import { useStore } from "../../../src/store.js";
import {
  findMotion,
  findStill,
  resolveAssetUri,
  type Motion,
  type GeneratedVideoModel,
  type Roster,
} from "../domain.js";
import { setSpriteStageCapture } from "../pneuma-mode.js";
import { atlasGeometry } from "./atlas.js";
import { CommandBar, commandLabel } from "./CommandPopovers.js";
import { FrameStrip } from "./FrameStrip.js";
import {
  characterFitFrame,
  frameThumbnail,
  type StageBackground,
  type StageZoom,
} from "./frame-render.js";
import { generatingVideoMotions, loopLine, sizeLine, stageFacing } from "./metrics.js";
import { facingShortcut, pixelActions, PixelCompass } from "./PixelDirections.js";
import { MotionRail } from "./MotionRail.js";
import {
  canAskAgent,
  defaultTab,
  exportRequestNotification,
  exportStamp,
  motionLabel,
  PANEL_TABS,
  panelTabs,
  railGroups,
  tabAfterNavigate,
  tabRequestProblem,
  type ExportRequests,
  type ExportRow,
  type PanelTab,
} from "./panel.js";
import { PreviewPanel } from "./PreviewPanel.js";
import {
  addressParamsProblem,
  advance,
  clampFrame,
  contentSetMismatch,
  declaredFrameCount,
  NAVIGATE_ROSTER_WAIT_MS,
  frameCountOf,
  parseAddress,
  playbackStateData,
  resolveAddress,
  resolveFrameSource,
  selectActiveCharacter,
  stepFrame,
  transportIntent,
  typingTarget,
  type FrameSource,
  type PlaybackState,
} from "./playback.js";
import { Stage } from "./Stage.js";
import { ModelStage } from "./ModelStage.js";
import { CutsceneStage, StoryboardStrip, lookFamily } from "./showpieces.js";
import { FilmIcon, RailIcon } from "./icons.js";
import { selectionLabel, spriteStrings } from "./strings.js";
import { useFrameImages, useSettledImageVersion } from "./useFrameImages.js";
import { contentUrl } from "./urls.js";

/** Below this the preview panel moves under the stage instead of beside it. */
const WIDE_PANE_PX = 900;
/** Below this the rail folds away — the stage is what matters on a small pane. */
const RAIL_PANE_PX = 680;

export { selectActiveCharacter };

export default function SpritePreview(props: ViewerPreviewProps) {
  const rosterSource = props.sources.roster as Source<Roster> | undefined;
  const { value: roster } = useSource(rosterSource);
  const activeContentSet = useStore((s) => s.activeContentSet);
  const staticPlayer = useStore((s) => s.staticPlayer);

  const character = useMemo(
    () => selectActiveCharacter(roster, activeContentSet),
    [roster, activeContentSet],
  );
  const t = spriteStrings(props.locale);

  // ── Selection ────────────────────────────────────────────────────────────
  const [motionId, setMotionId] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);
  /** The 3D model on the stage instead of a motion (0.6.0): which file —
   *  "model" for the rigged character, else an animation's id. */
  const [modelView, setModelView] = useState<string | null>(null);
  // Another character's model is another set of animations.
  const contentSetKey = character?.contentSet ?? null;
  useEffect(() => setModelView(null), [contentSetKey]);
  const [fpsOverride, setFpsOverride] = useState<number | null>(null);
  const [loopOverride, setLoopOverride] = useState<boolean | null>(null);

  // ── Stage chrome ─────────────────────────────────────────────────────────
  const [background, setBackground] = useState<StageBackground | null>(null);
  const [zoom, setZoom] = useState<StageZoom>("fit");
  const [onion, setOnion] = useState(false);
  const [ground, setGround] = useState<boolean | null>(null);
  const [tab, setTab] = useState<PanelTab>("gif");
  const [railOpen, setRailOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paneWidth, setPaneWidth] = useState(1200);
  /** A command popover owns the keyboard while it is open (see the transport
   *  shortcuts below): its own buttons and note field must keep Space. */
  const [popoverOpen, setPopoverOpen] = useState(false);
  /** Exports asked of the agent this session, by row key, against the file
   *  that existed when asked (see `ExportRequests`). Session-local on
   *  purpose: a request is a thing this user did in this tab, not a fact
   *  about the character, and `project.json` is the scripts' to write. */
  const [exportRequests, setExportRequests] = useState<ExportRequests>(() => new Map());

  // ── Playback ─────────────────────────────────────────────────────────────
  const playRef = useRef<PlaybackState>({ frame: 0, acc: 0, playing: false });
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);

  /**
   * Mirrors of the selection state, written synchronously.
   *
   * An action arrives, changes the stage, and must report what the stage now
   * shows — all inside one handler. React state is a render behind at that
   * moment, so answering out of it made `navigate-to` report the frame it was
   * ON rather than the frame it had just moved to: a plausible, wrong answer,
   * which is the failure mode this whole viewer is built to avoid. These refs
   * are the same values one tick earlier, and every reader that has to be
   * correct *now* uses them.
   */
  const motionIdRef = useRef<string | null>(null);
  const refIdRef = useRef<string | null>(null);
  const fpsOverrideRef = useRef<number | null>(null);
  const loopOverrideRef = useRef<boolean | null>(null);
  /** The panel tab as the shell last set it — `navigate-to { tab }` answers
   *  with the tab it opened in the same handler, for the same reason. */
  const tabRef = useRef<PanelTab>("gif");

  const showRef = useCallback((id: string | null) => {
    refIdRef.current = id;
    setRefId(id);
  }, []);
  const applyFps = useCallback((value: number | null) => {
    fpsOverrideRef.current = value;
    setFpsOverride(value);
  }, []);
  const applyLoop = useCallback((value: boolean | null) => {
    loopOverrideRef.current = value;
    setLoopOverride(value);
  }, []);
  const applyTab = useCallback((value: PanelTab) => {
    tabRef.current = value;
    setTab(value);
  }, []);

  const motion = useMemo(
    () => (character && motionId ? (findMotion(character, motionId) ?? null) : null),
    [character, motionId],
  );

  const actions = useMemo(() => character ? pixelActions(railGroups(character).motions) : [], [character]);
  const selectedFacing = !refId && !modelView && motion?.nb3?.direction;
  const activeAction = selectedFacing
    ? actions.find((group) => group.faces.get(selectedFacing) === motion)
    : undefined;

  // One `register-run` arrives as hundreds of separate file events, and each
  // one bumps the shell's `imageVersion`. Reading the pictures again on each
  // bump asks the browser for the whole motion hundreds of times over; every
  // surface below therefore works off the version that the events SETTLED on,
  // so the viewer re-reads the frames once, when the run stops writing them.
  const imageVersion = useSettledImageVersion(props.imageVersion);

  const motionSource = useMemo(
    () => resolveFrameSource(character, motion, imageVersion),
    [character, motion, imageVersion],
  );

  // A reference is put on the stage as a one-frame source, so it goes through
  // the same draw, the same zoom and the same capture as everything else.
  const refUrl = useMemo(() => {
    if (!character || !refId) return null;
    const ref = findStill(character, refId);
    const uri = ref ? resolveAssetUri(character, ref.asset) : undefined;
    return uri ? contentUrl(character.contentSet, uri, imageVersion) : null;
  }, [character, refId, imageVersion]);

  const stageSource: FrameSource = useMemo(
    () =>
      refUrl
        ? { kind: "raw-sheet", url: refUrl, cols: 1, rows: 1, count: 1, alpha: true }
        : motionSource,
    [refUrl, motionSource],
  );

  const images = useFrameImages(stageSource);
  const count = frameCountOf(stageSource);
  const countRef = useRef(count);
  countRef.current = count;

  const fps = fpsOverride ?? motion?.fps ?? 8;
  const loop = loopOverride ?? motion?.loop ?? true;

  const setPlay = useCallback((value: boolean) => {
    playRef.current = { ...playRef.current, playing: value, acc: 0 };
    setPlaying(value);
  }, []);

  const seek = useCallback((next: number) => {
    const clamped = clampFrame(next, countRef.current);
    playRef.current = { ...playRef.current, frame: clamped, acc: 0 };
    setFrame(clamped);
  }, []);

  /** Put a motion on the stage. `play` is the caller's intent, not a default. */
  const lastMotionRef = useRef<string | null>(null);
  const showMotion = useCallback(
    (id: string, options: { frame?: number | null; play?: boolean } = {}) => {
      showRef(null);
      setModelView(null);
      // Overrides belong to the motion they were dialled in on.
      if (lastMotionRef.current !== id) {
        lastMotionRef.current = id;
        applyFps(null);
        applyLoop(null);
      }
      motionIdRef.current = id;
      setMotionId(id);
      const target = character ? findMotion(character, id) : null;
      const frameTarget = clampFrame(
        options.frame ?? 0,
        target ? declaredFrameCount(target, character) : 0,
      );
      playRef.current = { frame: frameTarget, acc: 0, playing: options.play ?? false };
      setFrame(frameTarget);
      setPlaying(options.play ?? false);
    },
    [character, showRef, applyFps, applyLoop],
  );

  /** Whether a motion is worth autoplaying: it has to have something to play. */
  const playable = useCallback(
    (candidate: Motion | null | undefined): boolean =>
      !!candidate && declaredFrameCount(candidate, character) > 1,
    [character],
  );

  // Land on something as soon as a character exists, and never keep pointing
  // at a motion the agent has removed.
  useEffect(() => {
    if (!character) {
      motionIdRef.current = null;
      setMotionId(null);
      return;
    }
    const motions = character.sprite.motions;
    if (motionId && motions.some((m) => m.id === motionId)) return;
    const next = motions.find((m) => m.status === "ready") ?? motions[0];
    if (next) showMotion(next.id, { play: playable(next) });
    else {
      motionIdRef.current = null;
      setMotionId(null);
    }
  }, [character, motionId, showMotion, playable]);

  // The frame source can shrink under the playhead (a re-run with fewer
  // frames); keep the index inside it. A reference on the stage is NOT that
  // case — it is a one-frame source standing in front of the motion, and
  // resetting the playhead for it would lose the frame the user was on.
  const motionFrameCount = frameCountOf(motionSource);
  useEffect(() => {
    if (refId) return;
    if (playRef.current.frame < motionFrameCount) return;
    seek(Math.max(0, motionFrameCount - 1));
  }, [motionFrameCount, refId, seek]);

  // ── The clock ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!playing || !images.ready || count <= 1) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const next = advance(playRef.current, now - last, {
        frameCount: count,
        fps,
        loop,
      });
      last = now;
      if (next.frame !== playRef.current.frame) setFrame(next.frame);
      playRef.current = next;
      if (!next.playing) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, images.ready, count, fps, loop]);

  // ── Selection reported to the agent ──────────────────────────────────────
  const { onSelect } = props;
  const reportSelection = useCallback(
    (target: Motion | null, frameIndex: number | null) => {
      if (!character || !target) {
        onSelect(null);
        return;
      }
      const address: Record<string, unknown> = {
        contentSet: character.contentSet,
        motion: target.id,
      };
      if (frameIndex !== null) address.frame = frameIndex;
      const thumbnail =
        frameIndex !== null && target === motion && !refId ? frameThumbnail(stageSource, images, frameIndex) : null;
      // The chip in the composer is built from `content`, and `content` used
      // to be the motion's PROMPT — so pinning a frame put the style
      // paragraph in front of the user instead of the frame they had just
      // clicked. Both fields now name the thing: the motion and the frame.
      const label = selectionLabel(t, target, frameIndex);
      onSelect({
        type: "image",
        content: label,
        label,
        address,
        ...(thumbnail ? { thumbnail } : {}),
      });
    },
    [character, onSelect, stageSource, images, motion, refId, t],
  );

  const reportRefSelection = useCallback(
    (id: string) => {
      if (!character) return;
      const ref = findStill(character, id);
      if (!ref) return;
      onSelect({
        type: "image",
        content: ref.label,
        label: ref.label,
        address: { contentSet: character.contentSet, ...ref.address },
      });
    },
    [character, onSelect],
  );

  // ── The transport, however it is driven ──────────────────────────────────
  //
  // The buttons and the keyboard call the SAME two functions. A shortcut that
  // stepped the playhead without pausing, or without telling the agent what
  // the user is now looking at, would be a second transport with its own
  // behaviour — and the drift would only show up as an agent answering about
  // a frame nobody is on.

  /** Step by hand: stop the clock, move one frame, report where we landed. */
  const stepBy = useCallback(
    (delta: number) => {
      setPlay(false);
      const next = stepFrame(playRef.current.frame, delta, countRef.current);
      seek(next);
      reportSelection(motion, next);
    },
    [setPlay, seek, reportSelection, motion],
  );

  /** Jump to one frame by hand — a strip click, Home, End. */
  const seekTo = useCallback(
    (index: number) => {
      setPlay(false);
      seek(index);
      reportSelection(motion, index);
    },
    [setPlay, seek, reportSelection, motion],
  );

  const togglePlay = useCallback(() => {
    setPlay(!playRef.current.playing);
  }, [setPlay]);

  // Check a pose from another angle without dropping back to frame zero.
  // This still goes through showMotion, including its live action state.
  const turn = useCallback((target: Motion) => {
    setDrawerOpen(false);
    if (target.id === motionIdRef.current) return;
    const play = playRef.current.playing && playable(target);
    const frame = playRef.current.frame;
    showMotion(target.id, { play, frame });
    reportSelection(target, play || !target.frames.length ? null : playRef.current.frame);
  }, [playable, showMotion, reportSelection]);

  /**
   * Keyboard transport.
   *
   * On `document`, because the stage is a canvas with no focus of its own and
   * a shortcut that only works after clicking the right pixel is not a
   * shortcut. Everything that could mean something else to whoever is
   * actually focused is handed back: text fields and contenteditables
   * (`typingTarget`), modifier combinations and key repeat
   * (`transportIntent`), and an open command popover, whose own buttons take
   * Space. `preventDefault` is what keeps Space from scrolling the pane — and
   * from double-firing on a transport button that still has focus after being
   * clicked.
   */
  const transportLive = !refId && count > 0;
  useEffect(() => {
    if ((!transportLive && !activeAction) || popoverOpen || typeof document === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (typingTarget(event.target as HTMLElement | null)) return;
      if (activeAction && (event.target === document || event.target === document.body ||
          rootRef.current?.contains(event.target as Node))) {
        const next = facingShortcut(event, activeAction);
        if (next) {
          event.preventDefault();
          turn(next);
          return;
        }
      }
      if (!transportLive) return;
      const intent = transportIntent(event);
      if (!intent) return;
      event.preventDefault();
      if (intent === "toggle-play") togglePlay();
      else if (intent === "step-back") stepBy(-1);
      else if (intent === "step-forward") stepBy(1);
      else if (intent === "first-frame") seekTo(0);
      else seekTo(Math.max(0, countRef.current - 1));
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [transportLive, popoverOpen, togglePlay, stepBy, seekTo, activeAction, turn]);

  // ── Capture: the stage canvas, not the whole pane ────────────────────────
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  useEffect(() => {
    setSpriteStageCapture(async () => {
      const canvas = canvasRef.current;
      if (!canvas || canvas.width === 0 || canvas.height === 0) return null;
      try {
        const url = canvas.toDataURL("image/png");
        return { data: url.slice(url.indexOf(",") + 1), media_type: "image/png" };
      } catch {
        // Tainted canvas — let the framework fall back to a DOM capture.
        return null;
      }
    });
    return () => setSpriteStageCapture(null);
  }, []);

  // ── Address routing, shared by the action and the locator card ───────────
  /** `notYetKnown` rides along for the caller that may wait for a newer
   *  roster (see `awaitRoster`); it is stripped before anyone is answered. */
  const runAddress = useCallback(
    (raw: unknown, intent: { autoplay: boolean }): ViewerActionResult & { notYetKnown?: boolean } => {
      const address = parseAddress(raw);
      const resolution = resolveAddress(character, address, motionId);
      const target = resolution.target;
      // Any navigation puts the 2D stage back in front of the 3D model.
      if (target) setModelView(null);
      if (target?.kind === "ref") {
        showRef(target.refId);
        setPlay(false);
      } else if (target?.kind === "motion") {
        const next = character ? findMotion(character, target.motionId) : null;
        showMotion(target.motionId, {
          frame: target.frame ?? 0,
          // An address that names a frame always stops there — that is the
          // whole point of naming it.
          play: target.frame === null && intent.autoplay && playable(next),
        });
        // The panel comes along only when it has nothing of this motion's to
        // show: an agent that finishes a motion and points at it must not
        // leave the user staring at "no video preview yet" for the thing it
        // just made, and a user who chose Atlas keeps Atlas while there is an
        // atlas in it.
        applyTab(tabAfterNavigate(tabRef.current, next ?? null));
      } else if (target?.kind === "character") {
        showRef(null);
      }
      return {
        success: resolution.ok,
        ...(resolution.message ? { message: resolution.message } : {}),
        ...(resolution.notYetKnown ? { notYetKnown: true } : {}),
      };
    },
    [character, motionId, setPlay, showMotion, showRef, playable, applyTab],
  );

  /**
   * The stage described for the agent, optionally about another motion.
   *
   * Always reports the MOTION's frame source, never the stage's: a reference
   * image on the stage is a one-frame source, and letting it through here
   * would tell the agent the motion had one frame and no aligned output. The
   * reference is reported as a warning instead — true, and not confusable
   * with a pipeline result.
   */
  const readState = useCallback(
    (raw: unknown): ViewerActionResult => {
      const address = parseAddress(raw);
      // Another character's name must not be answered with this character's
      // stage — the same refusal `navigate-to` gives, for the same reason:
      // a state report about the wrong sprite reads exactly like a right one.
      const mismatch = contentSetMismatch(character, address.contentSet);
      if (mismatch) return { success: false, message: mismatch };
      const named = address.motion && character ? findMotion(character, address.motion) : null;
      if (address.motion && !named) {
        return {
          success: false,
          message: `Motion "${address.motion}" is not in this character.`,
        };
      }
      const stageMotionId = motionIdRef.current;
      const onStageMotion =
        character && stageMotionId ? (findMotion(character, stageMotionId) ?? null) : null;
      const subject = named ?? onStageMotion;
      const onStage = !!subject && subject.id === stageMotionId;
      const source = resolveFrameSource(character, subject, imageVersion);
      const data = playbackStateData({
        project: character,
        motion: subject,
        source,
        frame: onStage ? playRef.current.frame : 0,
        playing: onStage ? playRef.current.playing : false,
        fps: onStage
          ? (fpsOverrideRef.current ?? subject?.fps ?? 8)
          : (subject?.fps ?? 8),
        loop: onStage
          ? (loopOverrideRef.current ?? subject?.loop ?? true)
          : (subject?.loop ?? true),
      });
      // The tab the panel is showing for the motion on stage — what it
      // resolves to, which is the stored choice only when this motion has
      // that tab (`PreviewPanel` falls back to the motion's default).
      if (onStage && subject) {
        data.tab = panelTabs(subject).includes(tabRef.current) ? tabRef.current : defaultTab(subject);
      }
      if (onStage && refIdRef.current) {
        data.warnings = [
          ...data.warnings,
          `A reference image ("${refIdRef.current}") is on the stage in front of this motion, so playback is paused.`,
        ];
      }
      return {
        success: true,
        ...(subject && !onStage ? { message: `"${subject.id}" is not the motion on stage.` } : {}),
        data,
      };
    },
    [character, imageVersion],
  );

  // ── Navigations that arrive before the roster does ──────────────────────
  //
  // The agent registers a reference or a run and names it in the next
  // command; the file event that brings the new project.json can land after
  // that navigation. Refusing it then ("not in this character (has: none)")
  // reports the viewer's lag as the agent's mistake. So an address naming
  // something this roster does not list yet is retried on each roster update
  // and answered on arrival, or with the refusal once
  // NAVIGATE_ROSTER_WAIT_MS has passed. One at a time: a newer one answers
  // the older with what it would have got.
  /**
   * Open a panel tab for the motion on stage, or say why not. Read through
   * `latest` like the rest: a navigation that waited for the roster opens its
   * tab against the roster that finally listed the motion.
   */
  const selectTab = useCallback(
    (tab: unknown): string | null => {
      const stageMotionId = motionIdRef.current;
      const onStage = character && stageMotionId ? (findMotion(character, stageMotionId) ?? null) : null;
      const problem = tabRequestProblem(onStage, tab);
      if (!problem) applyTab(tab as PanelTab);
      return problem;
    },
    [character, applyTab],
  );

  const latest = useRef({ runAddress, readState, selectTab });
  latest.current = { runAddress, readState, selectTab };
  const pendingRef = useRef<{
    address: unknown;
    autoplay: boolean;
    answer: (result: ViewerActionResult) => void;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);

  const answerPending = useCallback((final: boolean) => {
    const pending = pendingRef.current;
    if (!pending) return;
    const { notYetKnown, ...result } = latest.current.runAddress(pending.address, { autoplay: pending.autoplay });
    if (notYetKnown && !result.success && !final) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    pending.answer(
      !result.success && notYetKnown
        ? { ...result, message: `${result.message ?? "Not found."} (waited ${NAVIGATE_ROSTER_WAIT_MS / 1000} s for the viewer to load the latest project.json)` }
        : result,
    );
  }, []);

  /** Resolve an address now, or — when it names something the roster does
   *  not list yet — once a newer roster lists it or the wait runs out. */
  const awaitRoster = useCallback(
    (address: unknown, autoplay: boolean, answer: (result: ViewerActionResult) => void) => {
      answerPending(true);
      const { notYetKnown, ...result } = latest.current.runAddress(address, { autoplay });
      if (result.success || !notYetKnown) {
        answer(result);
        return;
      }
      pendingRef.current = {
        address,
        autoplay,
        answer,
        timer: setTimeout(() => answerPending(true), NAVIGATE_ROSTER_WAIT_MS),
      };
    },
    [answerPending],
  );

  // Every roster update is a chance for the pending address to resolve.
  useEffect(() => {
    answerPending(false);
  }, [character, answerPending]);

  useEffect(() => () => {
    const pending = pendingRef.current;
    if (pending) clearTimeout(pending.timer);
    pendingRef.current = null;
  }, []);

  // ── Agent actions ────────────────────────────────────────────────────────
  const { actionRequest, onActionResult } = props;
  useEffect(() => {
    if (!actionRequest || !onActionResult) return;
    const { requestId, actionId, params } = actionRequest;
    // An address anywhere but params.address is refused before anything
    // moves: read as "no address", it answered success for the stage as it was.
    const shapeProblem = actionId === "navigate-to" || actionId === "play" || actionId === "get-playback-state"
      ? addressParamsProblem(actionId, params, { required: actionId === "navigate-to" && params?.tab === undefined })
      : null;
    if (shapeProblem) {
      onActionResult(requestId, {
        success: false,
        message: shapeProblem,
        data: (latest.current.readState(undefined).data ?? {}) as Record<string, unknown>,
      });
      return;
    }

    switch (actionId) {
      case "navigate-to": {
        const stateNow = () => (latest.current.readState(undefined).data ?? {}) as Record<string, unknown>;
        const wantsTab = params?.tab !== undefined;
        // A tab name the panel does not have is refused before anything
        // moves: the whole request is malformed, not half of it.
        if (wantsTab && !(PANEL_TABS as readonly unknown[]).includes(params.tab)) {
          onActionResult(requestId, {
            success: false,
            message: tabRequestProblem(null, params.tab) ?? "Unknown tab.",
            data: stateNow(),
          });
          break;
        }
        awaitRoster(params?.address, false, (result) => {
          let answer: ViewerActionResult = result;
          // The tab is opened for the motion the address put on stage. When
          // that motion has no such tab the stage has still moved — so the
          // answer is a refusal that says so, not a success with the panel
          // silently somewhere else.
          if (result.success && wantsTab) {
            const problem = latest.current.selectTab(params.tab);
            if (problem) {
              answer = { success: false, message: `The stage moved, but the panel did not: ${problem}` };
            }
          }
          // Report where the stage IS now — including after a refusal, where
          // "nothing moved, here is what you are still looking at" is the
          // useful answer.
          onActionResult(requestId, { ...answer, data: stateNow() });
        });
        break;
      }
      case "play": {
        let result: ViewerActionResult = { success: true };
        if (params?.address !== undefined) {
          const { notYetKnown: _later, ...resolved } = runAddress(params.address, { autoplay: false });
          result = resolved;
          if (!result.success) {
            onActionResult(requestId, result);
            break;
          }
        }
        if (typeof params?.fps === "number" && params.fps > 0) {
          applyFps(params.fps);
        }
        if (typeof params?.loop === "boolean") applyLoop(params.loop);
        setPlay(true);
        onActionResult(requestId, {
          ...result,
          success: true,
          data: (readState(undefined).data ?? {}) as Record<string, unknown>,
        });
        break;
      }
      case "pause": {
        setPlay(false);
        onActionResult(requestId, readState(undefined));
        break;
      }
      case "get-playback-state": {
        onActionResult(requestId, readState(params?.address));
        break;
      }
      default:
        onActionResult(requestId, {
          success: false,
          message: `Unknown action: ${actionId}`,
        });
    }
    // Only a NEW request may run this; every value it reads comes from the
    // render that request arrived in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionRequest]);

  // ── Locator cards ────────────────────────────────────────────────────────
  const { navigateRequest, onNavigateComplete } = props;
  useEffect(() => {
    if (!navigateRequest) return;
    // The same wait: `capture` of a motion registered a moment ago arrives
    // through this channel.
    awaitRoster(navigateRequest.address, true, (result) => onNavigateComplete?.(result));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigateRequest]);

  // ── The header's facts ───────────────────────────────────────────────────
  //
  // Derived ONCE, above the early return so the hooks are unconditional, and
  // memoized because the playhead re-renders this component every frame while
  // a motion plays. The Atlas tab is handed the same two values rather than
  // working them out again: the three sizes on screen disagreed for two
  // rounds precisely because each surface derived its own.
  const geometry = useMemo(
    () => (character && motion ? atlasGeometry(character, motion) : null),
    [character, motion],
  );
  const sizes = useMemo(
    () => sizeLine(character, motion, geometry),
    [character, motion, geometry],
  );
  const rendering = useMemo(
    () => generatingVideoMotions(character),
    [character],
  );
  // One `fit` scale for every sprite motion of the character (see
  // `characterFitFrame`). Native rows share their own fixed cell per action,
  // and loops, transitions and references fit their own pictures.
  const characterFit = useMemo(() => characterFitFrame(character), [character]);
  const stageFit = refId || motion?.kind || motion?.nb3 ? null : characterFit;
  const headline = useMemo(() => {
    if (!character) return "";
    const facing = stageFacing(character, motion);
    if (motion?.nb3) {
      const row = motion.nb3;
      return [
        t.pixelPerspective[row.perspective], sizes.measured, t.pixelActions[row.action] ?? motion.label,
        row.direction, row.mirroredFrom ? t.mirroredFrom(row.mirroredFrom) : null,
      ].filter(Boolean).join(" · ");
    }
    // A loop is measured by different facts: it has no declared cell to be
    // compared against and no pack to have scaled it, so the phrase becomes
    // what it actually is — its size, and how long the cycle runs. "from
    // video" goes too: every loop is cut from a clip, and the rail's own loop
    // chip already says so.
    // A transition is cut from a clip the same way, and read the same way.
    const loopMotion = motion?.kind === "loop" || motion?.kind === "transition";
    return [
      loopMotion ? t.loopLine(loopLine(motion)) : t.sizeLine(sizes),
      !loopMotion && motion?.source === "video" ? t.fromVideo : null,
      facing ? t.facing(facing) : null,
      t.refCount(character.sprite.refs.length),
      // Transitions are counted apart: they are the clips between loops,
      // not more things the character does.
      t.motionCount(railGroups(character).motions.length),
      railGroups(character).transitions.length ? t.transitionCount(railGroups(character).transitions.length) : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }, [character, motion, sizes, t]);

  // ── Layout ───────────────────────────────────────────────────────────────
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setPaneWidth(Math.round(width));
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const narrow = paneWidth < RAIL_PANE_PX;
  const showRail = narrow ? drawerOpen : railOpen;
  useEffect(() => { if (!narrow) setDrawerOpen(false); }, [narrow]);
  const panelPlacement = paneWidth >= WIDE_PANE_PX ? "side" : "bottom";

  const commandsEnabled = canAskAgent({
    editing: props.editing,
    readonly: props.readonly,
    staticPlayer,
    canNotify: !!props.onNotifyAgent,
  });
  const exportCommand = commandsEnabled
    ? props.commands?.find((command) => command.id === "export")
    : undefined;
  const { onNotifyAgent } = props;
  const requestExport = useCallback(
    (row: ExportRow, background: string | null) => {
      if (!character || !exportCommand || !onNotifyAgent) return;
      setExportRequests((previous) => new Map(previous).set(row.key, exportStamp(row.state)));
      onNotifyAgent(
        exportRequestNotification({
          project: character,
          motion: row.family === "character" ? null : motion,
          format: row.format,
          background,
          label: exportCommand.label,
          rive: row.rive,
          sheet: row.sheet,
        }),
      );
    },
    [character, motion, exportCommand, onNotifyAgent],
  );
  const exportOptions = useMemo(
    () => ({ canRequest: !!exportCommand, requests: exportRequests }),
    [exportCommand, exportRequests],
  );
  const defaultVideoModel: GeneratedVideoModel =
    props.initParams?.defaultVideoModel === "h3-max" ? "h3-max" : "seedance-2.5";

  if (!character) {
    return (
      <div
        ref={rootRef}
        className="flex h-full w-full items-center justify-center bg-cc-bg p-8 text-center"
      >
        <div className="max-w-md">
          <h1 className="text-base text-cc-fg">{t.noCharacterTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-cc-muted">
            {t.noCharacterBody}
          </p>
          {/* The four routes, one sentence each: what the agent's opening
              question will offer, readable before anyone types. */}
          <ul className="mt-4 space-y-2 text-left text-[13px] leading-relaxed text-cc-muted">
            {t.noCharacterRoutes.map((route) => (
              <li key={route} className="flex gap-2.5">
                <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-cc-primary/70" aria-hidden="true" />
                <span>{route}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const compass = activeAction && selectedFacing ? (
    <PixelCompass
      project={character}
      action={activeAction}
      selected={selectedFacing}
      imageVersion={imageVersion}
      onTurn={turn}
      compact={!showRail}
      t={t}
      frame={frame}
    />
  ) : null;
  const identity = character.sprite.character;
  const family = lookFamily(roster, character, imageVersion);
  const modelUrl = (view: string): string | null => {
    const model = character.sprite.model;
    if (!model) return null;
    const asset = view === "model" ? model.glb : model.animations.find((a) => a.id === view)?.asset;
    const uri = asset ? resolveAssetUri(character, asset) : undefined;
    return uri ? contentUrl(character.contentSet, uri, imageVersion) : null;
  };
  const modelOptions = character.sprite.model
    ? [
      ...character.sprite.model.animations.map((a) => ({ id: a.id, label: a.label, url: modelUrl(a.id) ?? "" })),
      { id: "model", label: t.model3d, url: modelUrl("model") ?? "" },
    ]
    : [];
  const activeRef = refId ? findStill(character, refId) : null;
  const renderVideo = props.commands?.find(
    (command) => command.id === "render-video",
  );
  const renderVideoLabel = renderVideo ? commandLabel(renderVideo, t) : null;

  return (
    <div
      ref={rootRef}
      className="flex h-full w-full flex-col bg-cc-bg text-cc-fg"
      onKeyDown={(event) => {
        if (drawerOpen && event.key === "Escape") {
          event.stopPropagation();
          setDrawerOpen(false);
        }
      }}
    >
      <header className="relative z-30 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-cc-border bg-cc-surface/40 px-3 py-2 backdrop-blur">
        <button
          type="button"
          onClick={() => narrow ? setDrawerOpen(!drawerOpen) : setRailOpen(!railOpen)}
          title={showRail ? t.railHide : t.railShow}
          aria-pressed={showRail}
          className={`rounded p-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 disabled:opacity-30 ${
            showRail
              ? "bg-cc-primary/15 text-cc-primary"
              : "text-cc-muted hover:bg-cc-hover hover:text-cc-fg"
          }`}
        >
          <RailIcon size={14} />
        </button>

        <div className="flex min-w-0 max-w-[calc(100%-3rem)] flex-col">
          <h1 className="truncate text-sm font-medium text-cc-fg">
            {identity.name}
          </h1>
          <p className="truncate text-[11px] text-cc-muted" title={headline}>
            {headline}
          </p>
        </div>

        {identity.style && paneWidth >= 960 ? (
          <span
            className="hidden max-w-[22rem] truncate rounded-full border border-cc-border px-2 py-0.5 text-[11px] text-cc-muted lg:inline"
            title={identity.style}
          >
            {identity.style}
          </span>
        ) : null}

        <div className="ml-auto flex items-center gap-1.5 empty:hidden">
          {/* A clip outlives the turn that asked for it: the agent says "six
              minutes" and stops, the composer unlocks, and the only sign of
              life used to be a shimmer inside a tab the user may not have
              open. This chip is that sign, wherever they are looking. */}
          {rendering.length > 0 ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-cc-primary/40 bg-cc-primary/10 px-2 py-0.5 text-[11px] text-cc-primary"
              title={t.renderingVideoTitle(rendering.map((m) => m.label))}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse" />
              <FilmIcon size={11} />
              {t.renderingVideo}
            </span>
          ) : null}
          {commandsEnabled && props.commands?.length ? (
            <CommandBar
              commands={props.commands}
              motion={motion}
              defaultVideoModel={defaultVideoModel}
              onNotifyAgent={props.onNotifyAgent!}
              t={t}
              onOpenChange={setPopoverOpen}
            />
          ) : null}
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {showRail && narrow && (
          <button type="button" aria-label={t.railHide} className="absolute inset-0 z-10 bg-cc-bg/60" onClick={() => setDrawerOpen(false)} />
        )}
        {showRail ? (
          <div className={narrow ? "absolute inset-y-0 left-0 z-20 bg-cc-bg shadow-xl" : "shrink-0"}>
            <MotionRail
              actions={actions}
              compass={compass}
              project={character}
              imageVersion={imageVersion}
              selectedMotionId={modelView ? null : motionId}
              selectedRefId={refId}
              family={family}
              modelSelected={modelView !== null}
              onSelectModel={() => {
                setDrawerOpen(false);
                showRef(null);
                setPlay(false);
                setModelView(character.sprite.model?.animations[0]?.id ?? "model");
              }}
              onSelectLook={(contentSet) => {
                setDrawerOpen(false);
                useStore.getState().setActiveContentSet(contentSet);
              }}
              t={t}
              onSelectMotion={(id) => {
                setDrawerOpen(false);
                const next = findMotion(character, id);
                showMotion(id, { play: playable(next) });
                reportSelection(next ?? null, null);
              }}
              onSelectRef={(id) => {
                setDrawerOpen(false);
                setModelView(null);
                showRef(id);
                setPlay(false);
                reportRefSelection(id);
              }}
            />
          </div>
        ) : null}

        <div inert={narrow && drawerOpen} className="isolate flex min-w-0 flex-1 flex-col">
          {!showRail && compass}
          <div className="flex min-h-0 flex-1 flex-col">
            {!modelView && !refId && motion?.storyboard ? (
              <StoryboardStrip project={character} motion={motion} imageVersion={imageVersion} t={t} />
            ) : null}
            {modelView && character.sprite.model ? (
              <ModelStage
                url={modelUrl(modelView) ?? ""}
                options={modelOptions}
                selected={modelView}
                onSelect={setModelView}
                theme={props.theme}
                onCanvas={handleCanvas}
                t={t}
              />
            ) : !refId && motion?.kind === "cutscene" ? (
              <CutsceneStage project={character} motion={motion} imageVersion={imageVersion} t={t} />
            ) : (
            <Stage
              source={stageSource}
              images={images}
              frame={frame}
              motion={refId ? null : motion}
              motionLabel={motion && character ? motionLabel(character, motion) : null}
              refLabel={activeRef ? activeRef.label : null}
              theme={props.theme}
              background={background ?? (motion?.nb3 && !refId ? props.theme : "checker")}
              zoom={zoom}
              onion={onion}
              ground={ground ?? !motion?.nb3}
              onBackground={setBackground}
              onZoom={setZoom}
              onOnion={setOnion}
              onGround={setGround}
              onCanvas={handleCanvas}
              fitFrame={stageFit}
              t={t}
            />
            )}

            {modelView || (!refId && motion?.kind === "cutscene") ? null : activeRef ? (
              <div className="flex shrink-0 items-center gap-2 border-t border-cc-border bg-cc-surface/30 px-3 py-2 text-[11px]">
                <span className="text-cc-muted">
                  {t.showingReference}{" "}
                  <span className="text-cc-fg">{activeRef.label}</span>
                </span>
                {motion ? (
                  <button
                    type="button"
                    onClick={() => {
                      showRef(null);
                      showMotion(motion.id, { play: playable(motion) });
                    }}
                    className="ml-auto rounded border border-cc-border px-2 py-1 text-cc-muted transition-colors hover:border-cc-primary/40 hover:text-cc-primary"
                  >
                    {t.backToMotion(character ? motionLabel(character, motion) : motion.label)}
                  </button>
                ) : null}
              </div>
            ) : (
              <FrameStrip
                source={stageSource}
                images={images}
                frame={frame}
                nativeStrip={!!motion?.nb3}
                playing={playing}
                count={count}
                fps={fps}
                loop={loop}
                motionFps={motion?.fps ?? 8}
                motionLoop={motion?.loop ?? true}
                onTogglePlay={togglePlay}
                onStep={stepBy}
                onSeek={seekTo}
                onFps={applyFps}
                onLoop={applyLoop}
                t={t}
              />
            )}
          </div>

          {panelPlacement === "bottom" ? (
            <PreviewPanel
              project={character}
              motion={motion}
              imageVersion={imageVersion}
              tab={tab}
              frame={modelView || refId ? null : frame}
              onSeek={seekTo}
              onTab={applyTab}
              geometry={geometry}
              sizeLine={sizes}
              renderVideoLabel={renderVideoLabel}
              t={t}
              placement="bottom"
              exportOptions={exportOptions}
              onRequestExport={exportCommand ? requestExport : undefined}
            />
          ) : null}
        </div>

        {panelPlacement === "side" ? (
          <PreviewPanel
            project={character}
            motion={motion}
            imageVersion={imageVersion}
            tab={tab}
            frame={modelView || refId ? null : frame}
            onSeek={seekTo}
            onTab={applyTab}
            geometry={geometry}
            sizeLine={sizes}
            renderVideoLabel={renderVideoLabel}
            t={t}
            placement="side"
            exportOptions={exportOptions}
            onRequestExport={exportCommand ? requestExport : undefined}
          />
        ) : null}
      </div>
    </div>
  );
}
