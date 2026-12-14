#!/usr/bin/env node
/**
 * sprite-project.mjs — the only writer of a character's `project.json`.
 *
 * The file is a `pneuma-craft/project/v1` project (assets + provenance +
 * an empty composition) with a `sprite` sidecar. Every mutation goes through
 * this script so ids, provenance edges and motion state stay consistent; the
 * agent never hand-edits the JSON, and the viewer only ever reads it.
 *
 * Zero npm dependencies: Node built-ins plus ffprobe for asset dimensions.
 * Writes are atomic (scratch file + rename) and every command validates the
 * whole document before it is written, so a rejected command leaves the
 * previous project untouched.
 *
 * Subcommands: init, set-character, add-ref, add-motion, set-motion,
 * sheet-prompt, set-sheet, gif-prompt, set-gif, set-keyframe, register-run,
 * register-export, register-recolor, add-video, set-video, remove-motion, show.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, readdirSync,
  realpathSync, renameSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import {
  CHARACTER_VIEWS, DIRECTIONS, GENERATION_CELL_MAX, GIF_FRAME_RANGE, GUIDE_DEFAULT, RECOMMENDED_FRAMES, SHEET_FRAME_COUNTS, SHEET_STATES,
  SIDE_GEOMETRY, buildGifPrompt, buildSheetPrompt, sheetGrid, sideClause, stateOf,
} from "./sheet-prompt.mjs";
// Facing sheets and packs (0.6.0): the layouts and the prompts, one authority
// shared with sprite-sheet.mjs, which cuts by the same layout.
import {
  FACING_LAYOUTS, PACK_PROMPT_BUILDER, PACK_STATES, facingLayout, facingSheetPrompt, itemGrid, itemId, itemSheetPrompt,
  packCellMotionId, packClipPrompt,
} from "./pack.mjs";
// Variants, restyles, storyboards and the motion library (0.6.0).
import {
  MOTION_LIBRARY, libraryClipPrompt, libraryEntry, restylePrompt, storyboardPrompt, transferPrompt, variantEditPrompt,
} from "./remake.mjs";
// A breathe's default rate — the rate `add-motion --source breathe` records
// until the run lands with its own (one authority, shared with sprite-sheet.mjs).
import { BREATHE_FPS } from "./breathe.mjs";
import { NB3_FACING, nb3RowPlan } from "./nb3-row.mjs";
import { probeGifDelays } from "./gif-frames.mjs";
// The colourway rules — one authority, shared with sprite-sheet.mjs (which
// bakes them) and the viewer's loader (which reads them back).
import { RecolorError, checkVariant, sameVariant, variantNameProblem } from "./recolor.mjs";
// The bars `inspect` warns above — one authority, shared with sprite-sheet.mjs
// (which warns) and the viewer (which judges the recorded numbers the same way).
import { KEY_FRINGE_WARN, KEY_RESIDUE_WARN } from "./chroma.mjs";

const SCHEMA = "pneuma-craft/project/v1";
const TOOL = "sprite-sheet.mjs";
const DEFAULT_CELL = { width: 256, height: 256 };
const DEFAULT_FPS = 8;

/** `anchor` is one single-pose image facing one direction (`--direction`),
 *  one per direction; the character's direction set is read off them. */
const REF_ROLES = ["turnaround", "portrait", "expression", "anchor", "directions", "custom"];
const MOTION_STATUSES = ["planned", "generating", "processing", "ready", "failed"];
const VIDEO_STATUSES = ["generating", "ready", "failed"];
/** Models that MAKE a clip out of images and a prompt. */
const VIDEO_MODELS = ["seedance-2.5", "h3-max", "kling-mc", "kling-mc-pro", "wan-animate"];
/** `motion-transfer`: the character performs a driving clip (kling-mc,
 *  wan-animate). `v2v`: a reference clip whose @Video1 is another clip. */
const VIDEO_MODES = ["i2v", "first-last", "r2v", "motion-transfer", "v2v"];
/** Models that make a clip out of ANOTHER clip: video matting (veed, its
 *  green-screen endpoint veed-gs, bria) and frame interpolation (topaz,
 *  rife). They generate nothing of their own, so they live in their own
 *  list — `--mode i2v --model veed` is not a take anybody can shoot, and
 *  refusing it here is cheaper than explaining it. `veed-gs` and `rife` are
 *  names of their own because each is a different endpoint at a different
 *  price: recording one under its sibling's name would name a model nobody
 *  called. */
const DERIVE_VIDEO_MODELS = ["veed", "veed-gs", "bria", "topaz", "rife", "ffmpeg"];
/** What a derived clip had done to it. `retime` replays the parent's own
 *  frames in another order — a hold cut short, a beat repeated — and invents
 *  no pixel, which is why it is its own op with `ffmpeg` as its only model: a
 *  reorder filed as an `interpolate` claims a paid endpoint ran that did not. */
const VIDEO_OPS = ["matte", "interpolate", "retime", "crop"];
const ANCHORS = ["bottom", "center"];
/** Who invents a loop's in-between frames, as recorded in the brief.
 *  `none` keeps the clip's own rate. */
const LOOP_INTERPOLATORS = ["topaz", "rife", "ffmpeg", "none"];
/** The interpolators that aim at a FIXED 60 fps (`interpolate-video.mjs`'s
 *  default target, and `loop --fps 60`). RIFE multiplies the clip's own rate
 *  instead, so the arithmetic below does not apply to it. */
const SIXTY_FPS_INTERPOLATORS = ["topaz", "ffmpeg"];
/** `sprite-sheet.mjs`'s own MAX_LOOP_FRAMES, duplicated because these two
 *  scripts are standalone zero-dependency files installed side by side with
 *  no module between them. A loop's frame files are three digits and the
 *  pipeline refuses more; knowing the number here is what lets the brief warn
 *  about a duration BEFORE the clip is paid for instead of after. */
const MAX_LOOP_FRAMES = 400;
/** The rates an interpolator is actually asked for, high to low — the answer
 *  to "what fits under the ceiling" has to be one somebody would type. */
const LOOP_TARGET_FPS = [60, 48, 30, 24];
/** What a motion is FOR. Absent means a sprite motion — an atlas for a game
 *  engine. A `loop` is a seamless transparent animation for a UI: no sheet,
 *  no atlas, no GIF, and three-digit frame ids because one closed cycle at
 *  full rate is 96–400 frames, not 8–16. */
const MOTION_KINDS = ["loop", "transition", "cutscene"];
/** How a motion's frames were obtained. Absent means "sheet" — every motion
 *  made before the video source existed. `breathe` frames are warps of one
 *  still; `mirror` frames are another motion's flipped left↔right; `gif`
 *  frames are every frame of one generated (or uploaded) animated GIF. All
 *  are recorded by register-run from the run that made them. */
const MOTION_SOURCES = ["sheet", "video", "breathe", "mirror", "gif"];
/** Sources whose grid and rate come from the run, not from add-motion. */
const RUN_TIMED_SOURCES = ["breathe", "mirror", "gif"];
/** The canvas every GIF motion is generated at, per frame: the size a
 *  sheet cell is drawn at (`sheet-prompt.mjs` GENERATION_CELL_MAX), so a
 *  character stands as tall in a GIF motion as in a sheet one. */
const GIF_FRAME_SIZE = `${GENERATION_CELL_MAX}x${GENERATION_CELL_MAX}`;

const FACINGS = ["left", "right"];
/** What the user is making — the route. Recorded so a later session does
 *  not ask again; absent means nobody recorded one. */
const PURPOSES = ["game", "loop", "mascot", "animate"];
/** The one flip `mirror` makes: a side view into the other side. */
const MIRRORED = { left: "right", right: "left" };
const BREATHE_MODES = ["smooth", "pixel"];

const SUBCOMMANDS = [
  "init", "set-character", "add-ref", "add-motion", "set-motion", "sheet-prompt", "set-sheet", "gif-prompt", "set-gif",
  "set-keyframe",
  "register-run", "register-export", "register-recolor", "add-video", "set-video", "remove-motion", "show",
  "facing-prompt", "register-facings", "add-pack", "pack-prompt", "register-pack",
  "items-prompt", "register-items",
  "variant-prompt", "restyle-prompt", "library", "add-driver", "set-storyboard", "storyboard-prompt", "register-model",
  "plan-moveset",
];

/**
 * What `sprite-sheet.mjs export --format` makes, and how each lands as a craft
 * asset. The craft type union is video | image | audio | text and has no
 * archive or runtime-bundle member, so the PNG-sequence zip (and, below, the
 * `.riv`) is filed as the image sequence it holds, with `container` in its
 * metadata saying what the file actually is.
 */
const EXPORT_SPECS = {
  mp4: { type: "video" },
  mov: { type: "video" },
  webm: { type: "video" },
  apng: { type: "image" },
  lottie: { type: "text" },
  "png-seq": { type: "image", container: "zip" },
  // The sheet and its Aseprite JSON (and a shadow pair), zipped.
  aseprite: { type: "image", container: "zip" },
};

/** The exports that belong to the whole character, by `sprite.exports` key:
 *  the `.riv` (`rive`) and the Aseprite sheet of every sprite motion
 *  (`export <characterDir> --format aseprite`). Each is the asset
 *  `<character>-export-<key>`, hung off every frame it holds, with the
 *  motions it holds in its edge's `params.motions`. */
const CHARACTER_EXPORTS = ["riv", "aseprite"];

/** The asset id of a motion's on-demand export. The loop's own exports keep
 *  the ids `register-run` gives them (`<motion>-apng`, …). */
const exportAssetId = (motionId, format) => `${motionId}-export-${format}`;

/**
 * The four frontend-ready exports of a loop run, in the order the panel lists
 * them. `probe` says how the asset is measured; every one of them also carries
 * `metadata.size` in bytes, because the Loop tab prints "1.8 MB" beside a
 * download link and the viewer reads project.json and nothing else.
 */
const LOOP_EXPORTS = [
  { key: "webp", suffix: "webp", type: "image", probe: "image", label: "loop (webp)" },
  { key: "apng", suffix: "apng", type: "image", probe: "image", label: "loop (apng)" },
  { key: "webm", suffix: "webm", type: "video", probe: "video", label: "loop (webm)" },
  { key: "lottie", suffix: "lottie", type: "text", probe: "none", label: "loop (lottie)" },
];

const USAGE = `Usage: sprite-project.mjs <subcommand> [--dir <characterDir>] [options]

The only writer of a character's project.json (craft project file + sprite
sidecar). --dir defaults to the current directory. --json prints one JSON
object on stdout; --at <ms> pins every timestamp (tests and replays).

  init --name <Name> [--description ""] [--style ""] [--cell 256x256]
       [--facing left|right] [--purpose ${PURPOSES.join("|")}]
       [--asymmetric "<sentence>"] [--pixel <height> [--colors N]] [--force]
      Create project.json, creating --dir first if it does not exist yet.
      Refuses to clobber an existing project without --force. --facing
      defaults to right, except for --purpose animate: a picture brought to
      life faces whatever way it was drawn, and nothing is recorded.
      --purpose records what the user is making (character.purpose): a game
      character, a UI loop, a mascot for an app, or a picture brought to life.
      --asymmetric is one sentence naming what must never flip ("the sword is
      in the right hand"); it stops a mirror and guards every built prompt.
      --pixel declares pixel art (character.pixel.logicalHeight, the
      character's height in logical pixels); --colors the palette size.

  set-character [--description] [--style] [--facing left|right]
                [--purpose ${PURPOSES.join("|")}] [--asymmetric "<sentence>"]
                [--pixel <height>] [--colors N] [--no-pixel]
                [--remove-variant <name,…>]
      Change the character after init; only the flags given change.
      --asymmetric "" takes the sentence back. --no-pixel says the character
      is not pixel art after all: character.pixel goes, and a pinned palette
      and every colourway's files are unregistered (the files stay on disk).
      --remove-variant drops colourways: their record and every motion's
      files for them (unregistered; the files stay on disk).

  add-ref --id <refId> --file <path> --role ${REF_ROLES.join("|")}
          [--direction ${DIRECTIONS.join("|")}] [--label <text>]
          [--prompt <text>] [--model <name>] [--from <assetId,…>]
          [--uploaded | --derived-from <refId|assetId> [--op <word>]]
      Register an identity reference as asset ref-<refId>. Re-adding the same
      id replaces the asset and its edge, whatever type that edge had.
      By default the image was generated here: a 'generate' edge carrying
      --model / --prompt / --from.
      --uploaded says the user brought this file: an 'upload' edge by the
      human, with no parent and no params. It refuses --model / --prompt /
      --from, because none of them happened.
      --derived-from says you cut or cleaned this image out of another
      registered reference — or any registered asset, such as a frame: a
      'derive' edge from it, with params.op (--op, a single word, default
      'crop').
      --role anchor is one single-pose image facing one way, and needs
      --direction; there is one anchor per direction (re-register that id to
      replace it). No other role takes a --direction. On an asymmetric
      character the note after it says where the character's own right and
      left fall in that view: check the anchor's side-specific details
      against it before a sheet uses it.
      Re-registering a reference a breathe was warped from notes the breathe:
      it shows the old picture until it is breathed again (show lists it).

  add-motion --id <motionId> --label <text> --rows R --cols C --fps N
             [--kind ${MOTION_KINDS.join("|")}] [--loop|--no-loop]
             [--anchor ${ANCHORS.join("|")}] [--prompt <text>]
             [--status ${MOTION_STATUSES.join("|")}] [--source ${MOTION_SOURCES.join("|")}]
             [--direction ${DIRECTIONS.join("|")}]
  add-motion --kind transition --from <loopId> --to <loopId> [--id] [--label]
      --source records how the frames will be obtained (a generated sheet, a
      sampled video clip, a breathe of one still, a mirror of another motion)
      before anything is generated. Omitted means sheet; register-run
      corrects it from the run that lands. --source breathe, mirror or gif
      makes --rows / --cols and --fps optional (1x1 at 8 fps until the run
      lands): a breathe is drawn on no grid and timed by its run, a mirror
      plays on its source's, a GIF's frames are packed by from-gif — and
      register-run takes the grid and the fps from the run (a mirror's loop
      and anchor too). A GIF motion's --fps is still worth giving: gif-prompt
      turns it into the GIF's frame time.
      --direction is the way the motion faces; name it <state>-<direction>
      (walk-left) so every export carries the direction in its keys.
      --kind loop declares a seamless transparent animation for a UI instead
      of a sprite atlas: --rows/--cols become optional (a loop has no grid,
      so they default to 1x1), --source defaults to video, and playback loops
      unless --no-loop says otherwise.
      --kind transition declares the clip between two loops for the .riv: it
      starts on --from's frame 0 and ends on --to's. Both must be loops of
      this character, not the same one, and the pair must not have a
      transition yet. The id defaults to <from>-to-<to> and the label to
      "<From label> → <To label>"; it plays once at 24 fps, from a clip.

  set-motion --motion <motionId> [--label] [--fps] [--loop|--no-loop] [--anchor]
             [--prompt [--prompt-parts '<json>']] [--status] [--notes]
             [--direction ${DIRECTIONS.join("|")}] [--source ${MOTION_SOURCES.join("|")}]
             [--ack-warnings "<reason>"] [--clear-ack]
             [--brief-duration <s>] [--brief-width <px>]
             [--brief-interpolator ${LOOP_INTERPOLATORS.join("|")}] [--brief-budget <usd>]
      --prompt alone records a prompt written by hand, and drops any recorded
      prompt parts. --prompt-parts records how code built the --prompt given
      with it: {"builder","action","guards":[…],"guide"?:{rows,cols,cell:
      {width,height},safeMargin:{x,y}}} (what sheet-prompt writes); refused
      on a breathe or a mirror, which no prompt draws.
      --direction on a mirror must stay the opposite of its source's.
      --source says again how a motion with no frames yet will get them —
      the way out when a planned mirror is refused (an asymmetric character)
      and that side has to be drawn instead: --source sheet, then
      sheet-prompt. A motion with frames keeps the source that made them;
      register-run corrects it when a run of another kind lands.
      --ack-warnings accepts the motion's remaining inspect warnings with a
      one-sentence reason the user reads on the stage; the numbers stay
      visible. --clear-ack takes it back. Re-registering a run drops the
      acknowledgement with the measurement it covered.
      --brief-* records what the user answered before anything was paid for:
      the cycle length, the width the UI renders it at, who invents the
      in-between frames, and (optionally) the dollar ceiling. The first call
      needs the first three together; later calls may change any one. Only a
      --kind loop motion has a brief, and 'add-video' refuses a generated clip
      on a loop that has none. A duration whose 60fps frame count is over
      ${MAX_LOOP_FRAMES} is warned about here, naming the rate that fits.
      A transition's brief is --brief-duration (how long it plays in the
      .riv) and --brief-budget, both on the first call; width and
      interpolator do not apply. 'add-video' refuses a generated clip on a
      transition without one.

  sheet-prompt --motion <motionId> --action "<the phase plan, by cell>"
               [--frames ${SHEET_FRAME_COUNTS.join("|")}] [--state ${[...SHEET_STATES, "generic"].join("|")}]
               [--guide | --no-guide]
      Build the sheet prompt in code and record it: motion.prompt is the
      text, motion.promptParts how it was built. You write the action — the
      view if it matters, the phases by cell, the secondary motion, the
      blink; the code writes the rest in the grammar of prompting.md: the
      character's style sentence verbatim, the grid and the image size, the
      safe margin, identity over motion, the facing (the motion's direction,
      else the character's), the asymmetry lock, pixel art, the guards for
      the motion's state, the loop closure and the white plate. Printed on
      stdout (the prompt alone; --json adds imageSize, attach, rhythm,
      guide and sides — where the character's own right and left fall in
      each view, the sentence an asymmetric character's prompts carry).
      Attach in the order printed: the direction's anchor, the other
      references (a file registered twice goes once), then — for an
      asymmetric character's left or right motion whose other side is
      ready — that side's finished sheet for rhythm only, then the guide.
      --frames redraws the motion's grid for that many frames (8 → 4
      columns × 2 rows). --state overrides the state read off the motion's
      id and label (unknown → generic). --guide adds the layout guide:
      the prompt names it as the last attached image, and the output says
      the 'sprite-sheet.mjs guide' call that draws it. Default: ${GUIDE_DEFAULT ? "on" : "off"}.
      Refused on a loop, a transition, a breathe or a mirror motion (a
      planned one: set-motion --source sheet first).

  set-sheet --motion <motionId> --file <path> [--from <assetId,…>] [--model]
            [--prompt] [--background <text>] [--status ${MOTION_STATUSES.join("|")}]
      Register the generated sheet as <motion>-sheet-raw (id stays stable
      across regenerations). Motion status defaults to processing.
      Call it twice per sheet: '--status generating' BEFORE the image call
      reserves the asset with empty metadata and no file on disk, so the
      stage shows a placeholder; calling it again once the file has landed
      measures it and flips the same asset to ready. A missing file under any
      other status is an error.

  gif-prompt --motion <motionId> --action "<the phase plan, by frame>" --frames ${GIF_FRAME_RANGE.min}-${GIF_FRAME_RANGE.max}
             [--state ${[...SHEET_STATES, "generic"].join("|")}] [--supersede "<why>"]
      Build the prompt for a GIF motion in code and record it (motion.prompt,
      motion.promptParts, builder gif-prompt/2): the character's style
      sentence verbatim, one animation of --frames frames on one fixed
      canvas, identity over motion, the facing, the asymmetry lock, the
      state's guards (the sheet's, said of frames), the loop closure or
      final pose, and a transparent background. Printed on stdout; stderr
      (or --json) adds the generate_gif.mjs flags — --frame-count, the
      motion's fps as --frame-duration-ms (10 ms steps), --image-size
      ${GIF_FRAME_SIZE}, --background transparent, --output
      motions/<id>/gif-raw-<n>.gif (the next take, a file nothing holds
      yet) — and the references to attach, in order
      (the direction's anchor first, then the others). Refused on a loop,
      a transition, a breathe or a mirror, and on a pixel-art character
      (its frames belong on the pixel lattice: draw them as sheets). Refused
      too while the current take is still generating — its GIF is landed
      against the recorded prompt: land or fail it first, or --supersede
      "<why>" records it as failed, its outcome and billing unknown, and the
      next reservation needs no --supersede.

  set-gif --motion <motionId> --status generating --file <path> --from <assetId,…> --model <id> --prompt <text> [--supersede "<why>"]
  set-gif --motion <motionId> --report <generate_gif.json|->
  set-gif --motion <motionId> --status failed --notes "<why>" [--request-id <id>]
  set-gif --motion <motionId> --uploaded --file <path> [--supersede "<why>"]
      The GIF a motion's frames are cut from. Every take is its own asset,
      <motion>-gif-raw-<n>, at its own file; motion.gifRaw is the current
      one, and earlier takes stay on record (show lists them) — a retake
      never replaces a GIF that may have been paid for, and frames keep
      naming the take they were cut from. A new take (a reservation or an
      upload) is refused while the current one is still generating: its
      outcome is not on record. Land or fail it first, or pass --supersede
      "<why>" to record it as failed with its outcome and billing unknown.
      Recorded BEFORE the paid call: '--status generating'
      reserves it with its model, prompt and references (--from, required:
      every generation carries the character), at a --file no asset holds
      and nothing occupies (gif-prompt prints one). Then exactly one of: landed
      from generate_gif.mjs's --json report — the file must be the reserved
      one and hold the frames the recorded prompt asked for; it is measured
      (width, height, frames, frameDurationMs, duration) and its edge gains
      the request id, endpoint and returned model — or failed, with the
      reason the user reads and the request id when there was one
      (params.failure, billing unknown: a job that ran may be billed).
      --uploaded registers a GIF the user brought (an 'upload' edge). A
      failed take's GIF that arrives after all (one superseded while
      generating) stays on that failed record: copy it to the next take's
      file and upload that — the refusal prints both commands.
      Motion status: generating, then processing (or failed).

  set-keyframe --motion <motionId> --file <path> [--alpha <path>] [--model]
               [--prompt] [--from <assetId,…>] [--status ${MOTION_STATUSES.join("|")}]
      The loop-motion mirror of set-sheet: registers the generated keyframe as
      <motion>-keyframe (the image the clip starts AND ends on), and with
      --alpha its cut-out as <motion>-keyframe-alpha, derived from it.
      '--status generating' is the same placeholder leg set-sheet has; the
      closing call needs only --file (and --alpha), because an omitted
      --model / --prompt / --from KEEPS what the reserving call recorded
      rather than blanking it. Once --alpha has reserved the cut-out, a
      closing call without --alpha is refused: the stage prefers the cut-out,
      so leaving it a placeholder leaves a broken image on screen.
      Refused on a motion that is not --kind loop.

  register-export --report <export.json|->
      Register what 'sprite-sheet.mjs export' or 'rive' just wrote, from its
      --json report (piped: 'sprite-sheet.mjs export … --json |
      sprite-project.mjs register-export --dir <character> --report -').
      A motion export becomes <motion>-export-<format> (mp4, mov, webm, apng,
      lottie, png-seq, aseprite) with a 'derive' edge from every frame it was
      made of and motion.exports[format] naming it; a shadow it cast is
      metadata.shadow { squash, shear, opacity, blur, color }. The character's
      Aseprite sheet (export <characterDir> --format aseprite) becomes
      <character>-export-aseprite, named by sprite.exports.aseprite, derived
      from every frame on it, its motions and tags in params. The
      character's .riv becomes
      <character>-export-riv, derived from every frame of every motion in it
      (loops and transitions included), named by sprite.exports.riv; its
      metadata.frames is what it embeds (a shared reverse embeds nothing),
      metadata.motionCount and transitionCount what it holds, its edge's
      params.sampled the rate and size each motion plays at, and
      params.stateMachine what drives it: { name, hub, number: { name,
      default, values: [{ value, motion }] }, triggers: [{ name, motion }] }.
      A loop the export measured against its clip (no inspect.scale) gets
      motion.clip = { scale, origin, from: "measured" }, which the next
      export and the Export tab's quote reuse. Each carries metadata.size. The report's frames must
      be the ones registered now, and a format the motion already ships (a
      loop's own WebM, APNG or Lottie) is refused. Re-registering replaces the
      asset in place. A later register-run or remove-motion retires the
      exports cut from the frames it replaces, and the .riv and Aseprite
      sheet that held them — the files stay on disk; export again.

  register-recolor --report <recolor.json|->
      Register what 'sprite-sheet.mjs recolor' baked, from its --json report
      (piped: 'sprite-sheet.mjs recolor … --json | sprite-project.mjs
      register-recolor --dir <character> --report -'). The colourways
      ({ name, map, tolerance? }) are recorded once, on the character
      (character.pixel.variants: a changed one replaces its record in place,
      a new one is appended); each motion's sheet, atlas and preview become
      <motion>-variant-<name>-sheet / -atlas / -gif, the sheet and preview
      derived from the motion's frames (step "recolor"), named by
      motion.variants[name]. The report's frames must be the ones registered
      now. A colourway whose map changed unregisters the files other motions
      baked with the old one. A later register-run of a motion unregisters
      its colourway files (bake them again — recolor without --map uses the
      recorded colourways); show lists the ready motions missing one.

  register-run --motion <motionId> --run <run.json|-> [--video <videoId>] [--repin] [--at <ms>]
      Consume a 'sprite-sheet.mjs run' summary: registers sheet-alpha (when
      keyed), every frame, the packed sheet, the atlas, the GIF and the WebP,
      wires their provenance, copies the inspect summary into the motion and
      sets it ready. Re-registering rewrites those assets in place and drops
      only what the previous run left over (the tail of a longer motion), so
      a video keeps the frame it was generated from. The run's intermediate
      'cells' are not registered.
      The motion's grid and fps become the run's (a sheet run's slice grid,
      a from-video run's packed grid), so the stage plays what landed.
      A sheet run sliced by the poses' ink ('slice', mode "auto") is kept as
      motion.slice { mode, reason, gridClipped?, forced, clipped } — why it
      was sliced so, whether a count was forced and the poses clipped anyway;
      the cut lines and pose boxes stay in the summary. A run cut on the
      fixed grid drops it. A '--y-from cell' run's inspect.lift (px above
      the ground per frame, null for an empty one) and a pixel run's
      inspect.pixel { pitch, scale, held, paletteChecked, softAlphaFrames?,
      offGridFrames?, offPaletteFrames? } travel with the rest of the
      inspect summary (the palette's path does not: the character's pixel
      spec names the pinned palette).
      A 'from-nb3' summary keeps the row's compass direction, camera,
      action and archetype in motion.nb3. Frames cite the supplied image
      assets or the corresponding frame of the canonical facing.
      A 'from-video' summary (source: "video") derives every frame from the
      CLIP instead of a sheet, with params.frameIndex and params.t seconds,
      and sets motion.source = "video". The clip must already be a registered
      video asset (add-video); --video names which one when there is more
      than one, and the newest is used with a note when there is not.
      A 'from-gif' summary (source: "gif") derives frame i from the GIF
      asset (motion.gifRaw, which must be landed and be the file the run
      names as sourceGif) with params.frameIndex, and sets
      motion.source = "gif"; the grid and fps become the run's.
      A 'loop' summary (kind: "loop") has no sheet, atlas or GIF and is not
      asked for one: it registers three-digit frames, the WebP, the APNG, the
      WebM and the Lottie (each with its size in bytes), sets motion.kind =
      "loop", motion.exports, a 1x1 grid and the run's fps, and copies the
      loop's seam / step / alpha coverage into the inspect summary.
      A 'transition' summary (kind: "transition") goes on a transition motion
      with the same from/to: frames only, its crop, scale, step, startGap and
      endGap copied into the inspect summary. A reverse (source: "reverse")
      checks its reverseOf — a transition the other way with as many frames —
      derives frame i from that transition's frame n − 1 − i and sets
      motion.reverseOf. Cutting a transition again retires its exports and
      the .riv that held it, and notes any reverse made from the old cut.
      Any run drops a loop's measured clip record (motion.clip).
      A breathe summary (source: "breathe", from 'sprite-sheet.mjs breathe
      --name') names the still it warped ('still', a path) and 'breathe'
      { depth, breaths, lag, mode, anatomy? { rigidRow, axisX, from,
      torsoHalf? } } — and, at the top level, 'headOffset' { min, max,
      travel, highest, lowest }, kept as motion.breathe.headOffset: the still
      must already be a registered reference
      (add-ref --uploaded; a cut-out: --derived-from <ref> --op key; a frame
      becomes one with add-ref --derived-from <frame id>), every frame
      derives from it, motion.breathe records the parameters, and the
      motion's grid and fps become the run's (it was drawn on no grid).
      Re-registering after a re-run with other parameters replaces the
      frames and the record in place. A mirror summary (source: "mirror")
      names 'mirrorOf', a
      ready left- or right-facing sprite motion with as many frames: frame i
      derives from its frame i, motion.mirrorOf is set, motion.direction
      becomes the other side, and its grid, fps, loop and anchor become the
      run's (the source's where the summary does not say). It is refused on a motion another mirror is
      made from, and on an asymmetric character unless the summary carries
      force: true (sprite-sheet.mjs mirror --force). A later run of either
      shape's opposite drops the record. Re-running a motion notes each
      mirror made from it.
      A run carrying 'pixel': { palette: { file, colors } } (what run --pixel
      writes; a bare path is accepted too) pins that palette on a pixel-art
      character as <character>-palette (character.pixel.palette), derived
      from this run's frames — once: a later run quantised to a different
      palette, or to the pinned file after its bytes changed, is refused
      unless --repin, which re-pins it and warns that the other motions were
      quantised to the old one.

  add-video --motion <motionId> --file <path> --model ${VIDEO_MODELS.join("|")}
            --mode ${VIDEO_MODES.join("|")} [--from <assetId,…>] [--prompt]
            [--duration <seconds>] [--status ${VIDEO_STATUSES.join("|")}]
  add-video --motion <motionId> --file <path> --derived-from <videoId>
            --op ${VIDEO_OPS.join("|")} --model ${DERIVE_VIDEO_MODELS.join("|")}
            [--duration <seconds>] [--status ${VIDEO_STATUSES.join("|")}]
      --derived-from registers a clip made out of an earlier clip of the same
      motion — a matte (transparent), an interpolation (more frames), or a
      retime (the same frames in another order, --model ffmpeg). It
      writes a 'derive' edge from that clip and refuses --mode / --prompt /
      --from, because nothing here was shot: its history is the take it came
      from. Its --status defaults to 'ready', not 'generating': the script
      that made it has already written the file, so there is no wait to show.
      A shot clip still defaults to 'generating'. register-run --video then
      names which clip the frames were cut from.
  set-video --motion <motionId> --video <videoId|assetId>
            --status ${VIDEO_STATUSES.join("|")} [--notes <text>]
      --notes lands on the motion (the failure reason a human reads).

  remove-motion --motion <motionId>
      Drop the motion, its assets and its edges. Files on disk are left
      alone; their paths are printed as orphanedPaths. A loop that a
      transition joins is refused until the transition is removed.

  show [--motion <motionId>]
      Compact summary for the agent. --motion adds one motion's record:
      its breathe (with the head-offset extremes), its auto slice, a
      jump's lift, whether a pixel run's frames held their lattice, and
      keyResidue / keyFringe against the bars inspect warns above. Lists stale mirrors — a mirror whose
      source was registered again after it, or is gone (staleMirrors) —,
      stale breathes — a breathe whose still was registered again after it,
      or is gone (staleBreathes) — and the ready sprite motions missing a
      recorded colourway (variantsMissing).

Exit code 0 on success, 1 on failure with a one-line ERROR: on stderr.`;

// ---------------------------------------------------------------------------
// Plumbing
// ---------------------------------------------------------------------------

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function projectPath(dir) {
  return join(resolve(dir), "project.json");
}

function loadProject(dir) {
  const path = projectPath(dir);
  if (!existsSync(path)) {
    fail(`no project.json in ${resolve(dir)} — run 'sprite-project.mjs init --name <Name>' first`);
  }
  let doc;
  try {
    doc = JSON.parse(readFileSync(path, "utf-8"));
  } catch (error) {
    fail(`${path} is not valid JSON: ${error.message}`);
  }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) fail(`${path} is not a JSON object`);
  if (!doc.sprite || typeof doc.sprite !== "object") fail(`${path} has no 'sprite' sidecar — is this a sprite character?`);
  doc.assets ??= [];
  doc.provenance ??= [];
  doc.sprite.refs ??= [];
  doc.sprite.motions ??= [];
  return doc;
}

const ASSET_KEYS = ["id", "type", "uri", "name", "metadata", "createdAt", "status", "tags"];
const MOTION_KEYS = [
  "id", "label", "direction", "prompt", "promptParts", "kind", "brief", "grid", "fps", "loop", "anchor", "status",
  "notes", "source", "mirrorOf", "breathe", "nb3",
  "keyframe", "keyframeAlpha", "gifRaw", "sheetRaw", "sheetAlpha", "sheet", "atlas", "frames",
  "gif", "webp", "exports", "variants", "videos", "inspect",
];
/** A 0.4.x character's keys come first, in the order `init` has always
 *  written them, so an older file is rewritten byte for byte. */
const CHARACTER_KEYS = ["name", "description", "style", "cell", "facing", "purpose", "pixel", "asymmetric"];

/** Rebuild an object with a fixed key order so project.json diffs stay stable
 *  no matter which command touched it. Unknown keys are appended, never lost. */
function orderKeys(value, keys) {
  const out = {};
  for (const key of keys) if (value[key] !== undefined) out[key] = value[key];
  for (const key of Object.keys(value)) if (out[key] === undefined && value[key] !== undefined) out[key] = value[key];
  return out;
}

function saveProject(dir, doc) {
  doc.assets = doc.assets.map((asset) => orderKeys(asset, ASSET_KEYS));
  doc.sprite.motions = doc.sprite.motions.map((motion) => orderKeys(motion, MOTION_KEYS));
  if (doc.sprite.character && typeof doc.sprite.character === "object") {
    doc.sprite.character = orderKeys(doc.sprite.character, CHARACTER_KEYS);
  }

  const ids = new Set();
  for (const asset of doc.assets) {
    if (!asset.id) fail("internal: an asset has no id");
    if (ids.has(asset.id)) fail(`duplicate asset id '${asset.id}' — refusing to write`);
    ids.add(asset.id);
  }
  for (const edge of doc.provenance) {
    if (!ids.has(edge.toAssetId)) fail(`provenance edge points at unknown asset '${edge.toAssetId}' — refusing to write`);
    if (edge.fromAssetId !== null && !ids.has(edge.fromAssetId)) {
      fail(`provenance edge comes from unknown asset '${edge.fromAssetId}' — refusing to write`);
    }
  }

  const path = projectPath(dir);
  const scratch = `${path}.tmp`;
  // The scratch file is cleaned up whichever way this goes, and a filesystem
  // fault leaves as a one-line `ERROR:` like every other refusal here: the
  // agent reads stderr, and a raw Node stack is not something it can act on.
  // Reaching this point means the document already validated, so the message
  // says the disk said no — not that the command was wrong.
  try {
    try {
      writeFileSync(scratch, `${JSON.stringify(doc, null, 2)}\n`);
      renameSync(scratch, path);
    } finally {
      if (existsSync(scratch)) rmSync(scratch, { force: true });
    }
  } catch (error) {
    fail(`cannot write ${path}: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Paths and media
// ---------------------------------------------------------------------------

function realOr(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
}

/**
 * Every asset uri is relative to the character directory. A run summary may
 * carry absolute paths (that is what `sprite-sheet.mjs run` emits) or
 * workspace-relative ones; both land on the same uri, and anything outside
 * the character directory is refused rather than silently rewritten.
 */
function toUri(dir, path, label) {
  const root = realOr(resolve(dir));
  const absolute = isAbsolute(path) ? realOr(path) : realOr(join(root, path));
  const rel = relative(root, absolute);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) {
    fail(`${label}: ${path} is outside the character directory ${root}`);
  }
  return rel.split(sep).join("/");
}

function requireFile(dir, uri, label) {
  const path = join(resolve(dir), uri);
  if (!existsSync(path)) fail(`${label}: file not found: ${path}`);
  return path;
}

function ffprobeEntries(path, entries) {
  const r = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-show_entries", entries, "-of", "default=noprint_wrappers=1", path],
    { encoding: "utf-8" },
  );
  if (r.error || r.status !== 0) return null;
  const out = {};
  for (const line of String(r.stdout).trim().split("\n")) {
    const eq = line.indexOf("=");
    if (eq > 0) out[line.slice(0, eq)] = line.slice(eq + 1);
  }
  return out;
}

/**
 * Canvas size of a WebP, read straight out of the RIFF header.
 *
 * ffprobe (tested on ffmpeg 8.0) cannot measure an ANIMATED WebP at all: it
 * skips the ANIM/ANMF chunks, says "image data not found" and reports 0x0 —
 * which is exactly what `sprite-sheet.mjs run` produces for `preview.webp`,
 * so the default run -> register-run chain used to fail on every motion. The
 * header is a fixed layout and cheaper than a decode, so it is parsed here.
 * Returns null for anything that is not a WebP shape this understands.
 */
function webpCanvasSize(path) {
  const head = Buffer.alloc(30);
  let read = 0;
  try {
    const fd = openSync(path, "r");
    try {
      read = readSync(fd, head, 0, head.length, 0);
    } finally {
      closeSync(fd);
    }
  } catch {
    return null;
  }
  if (read < 16) return null;
  if (head.toString("latin1", 0, 4) !== "RIFF" || head.toString("latin1", 8, 12) !== "WEBP") return null;

  const fourcc = head.toString("latin1", 12, 16);
  // Extended (the only form an animation can take): 24-bit canvas size, each
  // stored as value-1, at bytes 24..29.
  if (fourcc === "VP8X" && read >= 30) {
    return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 };
  }
  // Simple lossy: a VP8 keyframe header behind the 3-byte start code.
  if (fourcc === "VP8 " && read >= 30) {
    if (head[23] !== 0x9d || head[24] !== 0x01 || head[25] !== 0x2a) return null;
    return { width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff };
  }
  // Simple lossless: 14 bits of width-1 then 14 bits of height-1.
  if (fourcc === "VP8L" && read >= 25 && head[20] === 0x2f) {
    const bits = head.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  return null;
}

/**
 * Dimensions of an image asset. `fallback` (the run summary's cell) is used
 * only when neither the WebP header nor ffprobe can answer, and saying so on
 * stderr is part of the deal — a guessed size must never look measured.
 */
function imageMetadata(path, label, fallback) {
  const fromHeader = webpCanvasSize(path);
  if (fromHeader) return fromHeader;

  const probed = ffprobeEntries(path, "stream=width,height");
  const width = Number(probed?.width);
  const height = Number(probed?.height);
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return { width, height };
  }
  if (fallback && Number.isFinite(fallback.width) && Number.isFinite(fallback.height)) {
    console.error(`WARN: ${label}: could not measure ${path} — using the run's cell ${fallback.width}x${fallback.height}`);
    return { width: fallback.width, height: fallback.height };
  }
  fail(`${label}: ffprobe could not read the dimensions of ${path} (is ffprobe installed and the file a real image?)`);
}

/** Video metadata is best effort: a clip may still be downloading when the
 *  agent registers it, and a missing duration must not lose the asset. */
function videoMetadata(path) {
  if (!existsSync(path)) return { metadata: {}, warning: `${path} does not exist yet — registered without dimensions` };
  const probed = ffprobeEntries(path, "stream=width,height,r_frame_rate:format=duration");
  const width = Number(probed?.width);
  const height = Number(probed?.height);
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return { metadata: {}, warning: `ffprobe could not read ${basename(path)} — registered without dimensions` };
  }
  const metadata = { width, height };
  const duration = Number(probed?.duration);
  if (Number.isFinite(duration) && duration > 0) metadata.duration = Math.round(duration * 1000) / 1000;
  const [num, den] = String(probed?.r_frame_rate ?? "").split("/").map(Number);
  if (Number.isFinite(num) && Number.isFinite(den) && den > 0) metadata.fps = Math.round((num / den) * 1000) / 1000;
  return { metadata, warning: null };
}

/**
 * A GIF asset's measurements: canvas, frame count and the frame time, from
 * ffprobe's packets — the per-frame delays the GIF carries, read by the same
 * rule `from-gif` cuts by (`gif-frames.mjs`), so landing and cutting agree
 * on the frame count. A GIF that ffprobe cannot read, or that holds fewer
 * than two frames, is refused: it is not an animation anything here can cut.
 */
function gifMetadata(path) {
  const head = Buffer.alloc(6);
  const fd = openSync(path, "r");
  let read;
  try {
    read = readSync(fd, head, 0, 6, 0);
  } finally {
    closeSync(fd);
  }
  const signature = head.toString("latin1", 0, read);
  if (signature !== "GIF89a" && signature !== "GIF87a") fail(`${path} is not a GIF`);
  const size = imageMetadata(path, "--file");
  let delays;
  try {
    delays = probeGifDelays(path).delaysMs;
  } catch (error) {
    fail(error.message);
  }
  if (delays.length < 2) fail(`${path} holds ${delays.length} frame(s) — not an animation`);
  const total = delays.reduce((a, b) => a + b, 0);
  const uniform = delays.every((d) => d === delays[0]);
  return {
    ...size,
    frames: delays.length,
    frameDurationMs: uniform ? delays[0] : Math.round(total / delays.length),
    duration: Math.round(total) / 1000,
  };
}

/**
 * A motion's GIF takes. Every GIF a motion is given — generated or uploaded
 * — is its own asset, `<motion>-gif-raw-<n>` with n from 1 (numbered like
 * the motion's videos), at its own file. A retake therefore never replaces
 * an earlier GIF that may have been paid for, a failed take keeps its
 * request and failure, and frames cut from a take keep naming that take: its
 * record is never rewritten to describe another. `motion.gifRaw` names the
 * current take — the one `--report` lands and `register-run` cuts from.
 */
function gifTakeNumber(motionId, assetId) {
  const prefix = `${motionId}-gif-raw-`;
  if (typeof assetId !== "string" || !assetId.startsWith(prefix)) return null;
  const rest = assetId.slice(prefix.length);
  return /^[1-9]\d*$/.test(rest) ? Number(rest) : null;
}

function gifTakes(doc, motionId) {
  return doc.assets
    .filter((a) => gifTakeNumber(motionId, a.id) !== null)
    .sort((a, b) => gifTakeNumber(motionId, a.id) - gifTakeNumber(motionId, b.id));
}

/**
 * The next take's id and file: past every take on record and every file on
 * disk. `own` is an upload's file: sitting at the next take's path, it is
 * that take's file, not an occupant to step past.
 */
function nextGifTake(doc, dir, motionId, own) {
  const uriOf = (n) => `motions/${motionId}/gif-raw-${n}.gif`;
  let n = gifTakes(doc, motionId).reduce((max, a) => Math.max(max, gifTakeNumber(motionId, a.id)), 0) + 1;
  while ((uriOf(n) !== own && existsSync(join(dir, uriOf(n)))) || doc.assets.some((a) => a.uri === uriOf(n))) n += 1;
  return { id: `${motionId}-gif-raw-${n}`, uri: uriOf(n) };
}

/**
 * Clear the way for a new take: a reservation, an upload, or the prompt a
 * retake is drawn from. A take still generating is a call whose outcome is
 * not on record — it may have run and been billed, and its GIF is landed
 * against the prompt recorded for it — so it is never dropped or redescribed
 * by accident. Without `supersede` the command is refused; with it, that take
 * is recorded as failed, its outcome and billing unknown: craft's rule for a
 * call replaced while still generating (docs/reference/craft-project-file.md,
 * params.earlier), applied to the take's own record. Returns the superseded
 * take's id and reason, or null.
 */
function supersedeGeneratingTake(doc, current, supersede, { command, now, owner }) {
  if (current?.status !== "generating") {
    if (supersede !== undefined) {
      fail(`${command} --supersede: ${current ? `${current.id} is ${current.status}` : "no GIF take is registered"} — only a take still generating is superseded`);
    }
    return null;
  }
  const why = String(supersede ?? "").trim();
  if (!why) {
    fail(`${command}: ${current.id} (${current.uri}) is still generating — its fal job may have run and been billed, whether it finished is not on record, and its GIF is landed against the prompt recorded for it. If its GIF arrived, land it (set-gif --report <generate_gif.mjs --json output>); if the call failed, record that (set-gif --status failed --notes "<why>" --request-id <id>). To start another take anyway, add --supersede "<why>": ${current.id} is then recorded as failed, its outcome and billing unknown.`);
  }
  const reason = `superseded while generating — its outcome was never recorded (${why})`;
  failGifTake(doc, current, { reason, now, owner });
  return { id: current.id, reason };
}

/**
 * Record a GIF take as failed: `params.failure` with billing unknown (fal
 * reports no usage, and a job that ran may have been charged), the request
 * id when there is one, and everything the reservation recorded kept.
 */
function failGifTake(doc, asset, { reason, requestId, now, owner }) {
  const previous = doc.provenance.find((e) => e.toAssetId === asset.id);
  const params = previous?.operation?.params ?? {};
  const inputs = Array.isArray(params.inputs) ? params.inputs : previous?.fromAssetId ? [previous.fromAssetId] : [];
  upsertAsset(doc, { ...asset, metadata: {}, status: "failed" }, owner);
  setEdge(doc, edge(asset.id, inputs, operation(previous?.operation?.type ?? "generate", previous?.operation?.timestamp ?? now, {
    ...params,
    inputs: undefined,
    requestId: requestId ?? params.requestId,
    failure: { reason, at: now, billing: "unknown" },
  }, inputs)));
}

// ---------------------------------------------------------------------------
// Document helpers
// ---------------------------------------------------------------------------

/**
 * Which ref or motion an existing asset id belongs to, read off the sidecar
 * rather than stored on the asset — the craft `Asset` shape stays untouched.
 * Returns null for an id nothing claims (an orphan a previous run left).
 */
function assetOwner(doc, id) {
  const ref = doc.sprite.refs.find((r) => r.asset === id);
  if (ref) return `ref '${ref.id}'`;
  if (CHARACTER_EXPORTS.some((key) => doc.sprite.exports?.[key] === id)) return CHARACTER_OWNER;
  if (doc.sprite.character?.pixel?.palette === id) return CHARACTER_OWNER;
  for (const motion of doc.sprite.motions) {
    const exports = motion.exports && typeof motion.exports === "object" ? motion.exports : {};
    const slots = [
      motion.gifRaw, motion.sheetRaw, motion.sheetAlpha, motion.sheet, motion.atlas, motion.gif, motion.webp,
      motion.keyframe, motion.keyframeAlpha, ...Object.values(exports), ...variantAssetIds(motion),
    ];
    if (slots.includes(id)
      || (motion.frames ?? []).includes(id)
      || (motion.videos ?? []).some((v) => v.asset === id)
      || gifTakeNumber(motion.id, id) !== null
      || motion.transfer?.video === id
      || (motion.storyboard?.beats ?? []).some((b) => b.keyframe === id)) {
      return `motion '${motion.id}'`;
    }
  }
  const item = (doc.sprite.items ?? []).find((i) => i.image === id);
  if (item) return `item '${item.id}'`;
  const model = doc.sprite.model;
  if (model && (model.glb === id || model.thumbnail === id || (model.animations ?? []).some((a) => a.asset === id))) return "the model";
  return null;
}

/** The owner of an asset that belongs to the whole character (its `.riv`,
 *  its Aseprite sheet). */
const CHARACTER_OWNER = "the character";

/**
 * The character's exports that hold `motionId`'s frames — read off the edge
 * `register-export` wrote (`params.motions`). One made from frames that are
 * about to be replaced or removed would be offered as current.
 */
function characterExportsHolding(doc, motionId) {
  return CHARACTER_EXPORTS.map((key) => doc.sprite.exports?.[key]).filter((id) => {
    if (!id) return false;
    const motions = doc.provenance.find((e) => e.toAssetId === id)?.operation?.params?.motions;
    return Array.isArray(motions) && motions.includes(motionId);
  });
}

/** Take character exports off the sidecar once their assets are gone. */
function retireCharacterExports(doc, ids) {
  if (!doc.sprite.exports) return;
  for (const key of CHARACTER_EXPORTS) {
    if (ids.includes(doc.sprite.exports[key])) delete doc.sprite.exports[key];
  }
  if (!Object.keys(doc.sprite.exports).length) delete doc.sprite.exports;
}

/**
 * Write an asset, replacing an existing one IN PLACE so re-registering a
 * motion does not shuffle the file (a re-run must be a no-op diff).
 *
 * `owner` is the ref or motion the caller is writing on behalf of. Ids are
 * derived from names — a motion called `ref` and a reference called
 * `sheet-raw` both spell `ref-sheet-raw` — so an upsert that would move an
 * asset from one owner to the other is refused instead of silently winning.
 */
function upsertAsset(doc, asset, owner) {
  const index = doc.assets.findIndex((a) => a.id === asset.id);
  if (index === -1) {
    doc.assets.push(asset);
    return;
  }
  const current = assetOwner(doc, asset.id);
  if (owner && current && current !== owner) {
    fail(`asset '${asset.id}' already belongs to ${current}; ${owner} cannot take it over — rename one of them`);
  }
  doc.assets[index] = asset;
}

/** One edge per asset, kept at the position the asset first took. */
function setEdge(doc, edge) {
  const index = doc.provenance.findIndex((e) => e.toAssetId === edge.toAssetId);
  if (index === -1) {
    doc.provenance.push(edge);
    return;
  }
  doc.provenance[index] = edge;
  doc.provenance = doc.provenance.filter((e, i) => i === index || e.toAssetId !== edge.toAssetId);
}

function dropAssets(doc, ids) {
  const set = new Set(ids);
  doc.assets = doc.assets.filter((a) => !set.has(a.id));
  doc.provenance = doc.provenance.filter((e) => !set.has(e.toAssetId));
  // A surviving edge must never point at a removed parent — neither as its
  // parent nor in the fan-in list behind it (a palette pinned from a motion's
  // frames outlives that motion). The list keeps `operation`'s shape: the
  // parent is its first surviving entry, and one entry is no list.
  doc.provenance = doc.provenance.map((e) => {
    const inputs = e.operation?.params?.inputs;
    if (Array.isArray(inputs) && inputs.some((id) => set.has(id))) {
      const kept = inputs.filter((id) => !set.has(id));
      const params = { ...e.operation.params };
      if (kept.length > 1) params.inputs = kept;
      else delete params.inputs;
      const operation = { ...e.operation };
      if (Object.keys(params).length) operation.params = params;
      else delete operation.params;
      return { ...e, fromAssetId: kept[0] ?? null, operation };
    }
    return e.fromAssetId && set.has(e.fromAssetId) ? { ...e, fromAssetId: null } : e;
  });
}

/**
 * craft edges are single-parent, so a fan-in step names its first input as
 * the parent and lists the whole set in params.inputs. A single input is
 * fully described by fromAssetId and carries no list.
 *
 * `actor` is the agent for everything this pipeline makes. The one exception
 * is a reference the user brought in: a human made that file, and an `upload`
 * edge claiming the agent did would be the same lie as a model name nobody
 * called.
 */
function operation(type, timestamp, params, inputs, actor = "agent") {
  const merged = { ...params };
  if (inputs && inputs.length > 1) merged.inputs = inputs;
  for (const key of Object.keys(merged)) if (merged[key] === undefined) delete merged[key];
  const op = { type, actor, timestamp };
  if (Object.keys(merged).length) op.params = merged;
  return op;
}

function edge(toAssetId, inputs, op) {
  return { toAssetId, fromAssetId: inputs && inputs.length ? inputs[0] : null, operation: op };
}

/**
 * The `generate` edge for an asset that is registered TWICE — reserved before
 * the image call, measured after it — merged with the one already on file.
 *
 * `--model` and `--prompt` are known at the reserving call and nowhere after
 * it: the closing call carries the file that landed, not the prompt that was
 * sent. Rebuilding the edge from bare flags therefore wrote `params: {}` over
 * a real model and prompt (measured on the trial project, where the keyframe's
 * edge came out empty), and dropped the parent with them. So an absent flag
 * KEEPS what the earlier call recorded; a present one replaces it. An edge
 * that is not a `generate` — there is none today, but a hand-edited file can
 * carry one — is replaced outright rather than half-merged.
 */
function keptGenerateEdge(doc, assetId, values, inputs, now) {
  const previous = doc.provenance.find((e) => e.toAssetId === assetId);
  const kept = previous?.operation?.type === "generate" ? previous : null;
  const keptParams = kept?.operation?.params ?? {};
  const keptInputs = !kept
    ? []
    : Array.isArray(keptParams.inputs)
      ? keptParams.inputs
      : kept.fromAssetId
        ? [kept.fromAssetId]
        : [];
  const merged = values.from === undefined ? keptInputs : inputs;
  return edge(assetId, merged, operation("generate", now, {
    model: values.model ?? keptParams.model,
    prompt: values.prompt ?? keptParams.prompt,
  }, merged));
}

function findMotion(doc, id, flag = "--motion") {
  const motion = doc.sprite.motions.find((m) => m.id === id);
  if (!motion) {
    const known = doc.sprite.motions.map((m) => m.id).join(", ") || "none";
    fail(`${flag}: no motion '${id}' in this character (known motions: ${known})`);
  }
  return motion;
}

/** Flags that only describe an image this pipeline generated. */
const GENERATE_ONLY = [["--model", "model"], ["--prompt", "prompt"], ["--from", "from"]];

/**
 * The provenance edge `add-ref` writes, which is the only thing the three
 * origins disagree about — the asset entry is identical for all of them.
 *
 * A reference the user drew has no model and no prompt, and a pose cropped out
 * of a design sheet has neither either: its history is the sheet. Recording
 * those as `generate` edges is what forced the agent to either invent a model
 * name or skip registration entirely, so the flags of one origin are refused
 * by name for the others rather than quietly ignored.
 */
function refEdge(doc, values, id, now) {
  const assetId = `ref-${id}`;
  const derivedFrom = values["derived-from"];

  if (values.uploaded && derivedFrom !== undefined) {
    fail("--uploaded and --derived-from are mutually exclusive: the file was either brought in by the user or cut out of a registered reference");
  }
  if (values.op !== undefined && derivedFrom === undefined) {
    fail("--op: only --derived-from records an operation — there is nothing to have cropped without it");
  }

  if (values.uploaded) {
    for (const [flag, key] of GENERATE_ONLY) {
      if (values[key] !== undefined) fail(`--uploaded: a user-supplied image has no ${flag} — nothing here generated it`);
    }
    return edge(assetId, [], operation("upload", now, {}, [], "human"));
  }

  if (derivedFrom !== undefined) {
    for (const [flag, key] of GENERATE_ONLY) {
      if (values[key] !== undefined) fail(`--derived-from: an image cut out of another reference has no ${flag} — its source is the reference it came from`);
    }
    // A reference, by ref id (`turnaround`) or asset id (`ref-turnaround`) —
    // `--from` speaks asset ids, so both spellings reach this — or any
    // registered asset: an anchor is as often cut out of a frame as out of a
    // design sheet. Unknown lists the refs it knows.
    const sourceRef = doc.sprite.refs.find((r) => r.id === derivedFrom) ?? doc.sprite.refs.find((r) => r.asset === derivedFrom);
    const sourceAsset = sourceRef?.asset ?? (doc.assets.some((a) => a.id === derivedFrom) ? derivedFrom : null);
    if (!sourceAsset) {
      const known = doc.sprite.refs.map((r) => r.id).join(", ") || "none";
      fail(`--derived-from: no reference or asset '${derivedFrom}' in this character (known refs: ${known}; any asset id, such as a frame, is accepted too)`);
    }
    // A self-parent is a cycle the graph cannot mean anything by, and it is an
    // easy typo when re-registering the same id.
    if (sourceAsset === assetId) fail(`--derived-from: reference '${id}' cannot be derived from itself`);
    const op = values.op === undefined ? "crop" : String(values.op).trim();
    if (!op) fail("--op: expected a single word such as crop or cleanup");
    return edge(assetId, [sourceAsset], operation("derive", now, { op }));
  }

  const inputs = parseInputs(doc, values.from, "--from");
  return edge(assetId, inputs, operation("generate", now, {
    model: values.model, prompt: values.prompt,
  }, inputs));
}

/** How a reference came to be, read off its edge. `show` reports it because
 *  whether an image was drawn here or brought in by the user decides what the
 *  agent may regenerate. A ref with no edge at all is `unknown` — the honest
 *  answer for a hand-written or half-migrated project.json. */
const EDGE_ORIGINS = new Map([["generate", "generated"], ["upload", "uploaded"], ["derive", "derived"]]);

function refOrigin(doc, assetId) {
  const found = doc.provenance.find((e) => e.toAssetId === assetId);
  // A Map, not an object literal: the type comes out of a file on disk, and
  // an inherited key like `constructor` must answer `unknown` like any other
  // operation this mode does not write.
  return EDGE_ORIGINS.get(found?.operation?.type) ?? "unknown";
}

function parseInputs(doc, raw, flag) {
  if (!raw) return [];
  const ids = raw.flatMap((value) => String(value).split(",")).map((v) => v.trim()).filter(Boolean);
  for (const id of ids) {
    if (!doc.assets.some((a) => a.id === id)) fail(`${flag}: unknown asset '${id}'`);
  }
  return ids;
}

function parseCell(value, flag) {
  const m = /^(\d+)x(\d+)$/.exec(String(value).trim());
  if (!m) fail(`${flag}: expected WxH, got '${value}'`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

function aspectRatio(width, height) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const d = gcd(width, height) || 1;
  return `${width / d}:${height / d}`;
}

function titleCase(id) {
  return String(id).split(/[-_\s]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

function oneOf(value, allowed, flag) {
  if (!allowed.includes(value)) fail(`${flag}: expected one of ${allowed.join(", ")}, got '${value}'`);
  return value;
}

function num(value, flag, { integer = false, min = -Infinity, fallback } = {}) {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || (integer && !Number.isInteger(parsed)) || parsed < min) {
    fail(`${flag}: expected ${integer ? "an integer" : "a number"} >= ${min}, got '${value}'`);
  }
  return parsed;
}

function requireFlag(value, flag) {
  if (value === undefined || value === "") fail(`${flag} is required`);
  return value;
}

/** `bounce-frame-07`, or `flame-frame-096` for a loop — one closed cycle at
 *  full rate runs past 99 frames, and a two-digit id would sort `100` next to
 *  `10`. The width is the RUN's, not the index's, so a 40-frame loop still
 *  spells `000`: a motion whose ids changed width halfway through would be
 *  two naming schemes in one folder. */
const frameAssetId = (motionId, index, digits = 2) =>
  `${motionId}-frame-${String(index).padStart(digits, "0")}`;

/** Size on disk in bytes, or undefined when the file cannot be stat'd. The
 *  panel prints it beside each loop export; a missing number is a link
 *  without a size, never a size of 0. */
function fileSize(path) {
  try {
    const size = statSync(path).size;
    return Number.isFinite(size) ? size : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Ids a `run` owns and therefore replaces wholesale. Matching is exact, never
 * by prefix: motions 'walk' and 'walk-fast' must not claim each other's
 * assets, and `<m>-sheet-raw` belongs to set-sheet, not to a run.
 *
 * An id that spells like this motion's but is claimed by a ref or another
 * motion is left out: the naming collision is refused loudly by `upsertAsset`
 * rather than resolved by quietly deleting somebody else's asset first.
 */
function runOwnedIds(doc, motionId) {
  const framePrefix = `${motionId}-frame-`;
  const owned = new Set([
    `${motionId}-sheet-alpha`, `${motionId}-sheet`, `${motionId}-atlas`,
    `${motionId}-gif`, `${motionId}-webp`,
    // A loop run's own deliverables. They are owned by the run for the same
    // reason the GIF is: re-running the loop rewrites all four, and a stale
    // export left behind would be offered for download as if it were current.
    `${motionId}-apng`, `${motionId}-webm`, `${motionId}-lottie`,
    // Every on-demand export. A run replaces the frames they were cut from,
    // and nothing rebuilds them, so a new run retires them all — an export
    // in project.json always describes the frames registered now.
    ...Object.keys(EXPORT_SPECS).map((format) => exportAssetId(motionId, format)),
    // Every colourway's files, for the same reason: they were baked from
    // the frames a run replaces.
    ...variantAssetIds(doc.sprite.motions.find((m) => m.id === motionId)),
  ]);
  const mine = `motion '${motionId}'`;
  return doc.assets
    .map((a) => a.id)
    .filter((id) => owned.has(id) || (id.startsWith(framePrefix) && /^\d{2,3}$/.test(id.slice(framePrefix.length))))
    .filter((id) => {
      const holder = assetOwner(doc, id);
      return holder === null || holder === mine;
    });
}

/** A `{ x, y }` in cell pixels, or undefined for anything else. The viewer
 *  draws its pivot guide on this point, so a half-written or hand-edited one
 *  must not travel: absent is a state it renders correctly, `{0, undefined}`
 *  is a guide in the corner that looks like a measurement. */
function anchorPoint(value) {
  if (!value || typeof value !== "object") return undefined;
  const { x, y } = value;
  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : undefined;
}

/** A finite number, or undefined. The optional inspect numbers get the same
 *  treatment as the anchor point: a report that never carried `bodyDrift`
 *  (or carried a broken one) must arrive at the viewer as *absent*, because
 *  the plausible default — 0 — is exactly the reading a perfectly still body
 *  produces, and the row would show a measurement nobody made. */
function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** The InspectSummary the sidecar carries — picked field by field, never
 *  spread, so a richer inspect report (per-frame bboxes, absolute paths)
 *  cannot leak into project.json.
 *
 *  Picking by name is also why every field this report gains has to be added
 *  HERE as well: `inspect` measured `bodyDrift` and wrote it into
 *  `inspect.json` for a round before this copy learned to carry it, and the
 *  viewer — which reads project.json and nothing else — showed a blank row
 *  the whole time.
 *
 *  `anchorPoint` and `bodyDrift` are the optional members: the first is where
 *  `align` actually put the anchor inside the cell, and the viewer renders
 *  from project.json alone, so without this copy the stage has no way to learn
 *  where the feet are and falls back to the cell edge — which with any `--pad`
 *  floats the sprite above its own guide. Absent stays absent; the fallback is
 *  the viewer's call, not a default invented here. */
function inspectSummary(value) {
  if (!value || typeof value !== "object") return undefined;
  const point = anchorPoint(value.anchorPoint);
  // `--y-from cell`: how high each frame's feet stand above the ground.
  const lift = frameLift(value.lift, value.frameCount);
  // A pixel run: whether the frames still sit on their lattice.
  const pixel = latticeCheck(value.pixel);
  const bodyDrift = finiteNumber(value.bodyDrift);
  // The head-and-torso spread: judged on a region no alignment pins, so it
  // still reads a lurch after `--x-from feet` has zeroed `bodyDrift`.
  const headDrift = finiteNumber(value.headDrift);
  // …and the same spread on the source cells, drift removed: the bar the
  // frames' number is judged against.
  const sourceHeadDrift = finiteNumber(value.sourceHeadDrift);
  // Frame pairs the step check named. An empty list is a result ("checked,
  // none"), so it travels; a missing one stays missing.
  const nearDuplicates = framePairs(value.nearDuplicates);
  const rowJumps = framePairs(value.rowJumps);
  // A loop reports these three and none of the anchor numbers; a sheet run
  // reports the anchor numbers and none of these. Picking by name means each
  // shape carries exactly what it measured, and the missing half stays
  // missing instead of arriving as a confident 0.
  const seam = finiteNumber(value.seam);
  const step = finiteNumber(value.step);
  // The bar `loop` judged the seam against (max(2·step, noise floor)); absent
  // on a loop cut before it was recorded, and readers then use 2·step.
  const seamLimit = finiteNumber(value.seamLimit);
  // How many in-between frames `--seam-fill` inserted at the wrap. 0 is a
  // real reading — the loop closed on its own — so the same finite-or-absent
  // rule applies: absent means the report predates the flag.
  const seamFill = finiteNumber(value.seamFill);
  const alphaCoverage = finiteNumber(value.alphaCoverage);
  // The share of visible pixels still carrying the plate's hue — 0 is the
  // clean cut, so finite-or-absent like its neighbours; absent when nothing
  // hued was keyed.
  const keyResidue = finiteNumber(value.keyResidue);
  // The share of the opaque edge still blended with the plate — the rim a
  // colour key leaves at full opacity, which the hue test above never sees.
  // Same finite-or-absent rule: 0 is the clean edge.
  const keyFringe = finiteNumber(value.keyFringe);
  // Where a loop's frames sit in their clip: frame px = (clip px − crop.xy) ×
  // scale. The .riv needs both to draw every loop at one size and in the
  // place it stood; absent on a run from before `loop` recorded them, and
  // then the export measures them itself rather than trusting a default.
  const crop = clipRect(value.crop);
  const scale = finiteNumber(value.scale);
  // A transition's two joins, in the units of `step`.
  const startGap = finiteNumber(value.startGap);
  const endGap = finiteNumber(value.endGap);
  return {
    frameCount: value.frameCount,
    cell: value.cell,
    ...(point ? { anchorPoint: point } : {}),
    ...(lift ? { lift } : {}),
    anchorDrift: value.anchorDrift,
    // `=== undefined`, not truthiness: 0 is the drift a well-aligned motion
    // has, and dropping it would hide the best result the pipeline can give.
    ...(bodyDrift === undefined ? {} : { bodyDrift }),
    ...(headDrift === undefined ? {} : { headDrift }),
    ...(sourceHeadDrift === undefined ? {} : { sourceHeadDrift }),
    ...(nearDuplicates ? { nearDuplicates } : {}),
    ...(rowJumps ? { rowJumps } : {}),
    maxJump: value.maxJump,
    scaleDrift: value.scaleDrift,
    emptyFrames: value.emptyFrames ?? [],
    warnings: value.warnings ?? [],
    ...(seam === undefined ? {} : { seam }),
    ...(step === undefined ? {} : { step }),
    ...(seamLimit === undefined ? {} : { seamLimit }),
    ...(seamFill === undefined ? {} : { seamFill }),
    ...(alphaCoverage === undefined ? {} : { alphaCoverage }),
    ...(keyResidue === undefined ? {} : { keyResidue }),
    ...(keyFringe === undefined ? {} : { keyFringe }),
    ...(startGap === undefined ? {} : { startGap }),
    ...(endGap === undefined ? {} : { endGap }),
    ...(crop ? { crop } : {}),
    ...(scale > 0 ? { scale } : {}),
    ...(pixel ? { pixel } : {}),
  };
}

/** `[[from, to], …]` frame-index pairs, well-formed entries only, or
 *  undefined when the value is not a list at all. */
function framePairs(value) {
  if (!Array.isArray(value)) return undefined;
  const index = (n) => Number.isInteger(n) && n >= 0;
  return value
    .filter((pair) => Array.isArray(pair) && pair.length === 2 && index(pair[0]) && index(pair[1]))
    .map(([from, to]) => [from, to]);
}

/** A `--y-from cell` lift — px above the ground per frame, null for an empty
 *  frame — whole, or undefined. An entry means its frame, so a list that is
 *  not one entry per frame, or holds anything but a number or null, cannot
 *  say which frame rose: it is dropped, never repaired. */
function frameLift(value, frameCount) {
  if (!Array.isArray(value)) return undefined;
  if (Number.isInteger(frameCount) && value.length !== frameCount) return undefined;
  return value.every((v) => v === null || finiteNumber(v) !== undefined) ? [...value] : undefined;
}

/** The frame lists `inspect` names when a pixel lattice broke, each present
 *  only when some frame broke it that way. */
const LATTICE_BREAKS = ["softAlphaFrames", "offGridFrames", "offPaletteFrames"];

/**
 * A pixel run's lattice check (`inspect`'s `pixel` block) as the sidecar
 * keeps it: the pitch `pixel` cut at (source px per logical px), the
 * whole-number scale, whether the frames still hold the lattice — binary
 * alpha, whole blocks on the N-grid, colours in the pinned palette —
 * whether the palette was part of that (not after `--outline`), and the
 * frames that broke it. The palette's path stays in the run summary: it is
 * absolute, and the sidecar names the pinned palette once, as
 * `character.pixel.palette`. The four facts whole or undefined; a malformed
 * frame list, or a malformed entry in one, is dropped on its own.
 */
function latticeCheck(value) {
  if (!value || typeof value !== "object") return undefined;
  const x = finiteNumber(value.pitch?.x);
  const y = finiteNumber(value.pitch?.y);
  if (!(x > 0) || !(y > 0) || !Number.isInteger(value.scale) || value.scale < 1) return undefined;
  if (typeof value.held !== "boolean" || typeof value.paletteChecked !== "boolean") return undefined;
  const frames = (list) => (Array.isArray(list) ? list.filter((i) => Number.isInteger(i) && i >= 0) : []);
  const breaks = LATTICE_BREAKS.map((key) => [key, frames(value[key])]).filter(([, list]) => list.length);
  return { pitch: { x, y }, scale: value.scale, held: value.held, paletteChecked: value.paletteChecked, ...Object.fromEntries(breaks) };
}

/** The lattice check in one line — `show --motion` and the viewer context
 *  say the same clauses, in inspect's own terms. */
function latticeText(pixel) {
  const pad = (i) => String(i).padStart(2, "0");
  const round2 = (v) => Math.round(v * 100) / 100;
  const frames = (list) => `${list.length === 1 ? "frame" : "frames"} ${list.slice(0, 6).map(pad).join(", ")}${list.length > 6 ? `, … (${list.length} in all)` : ""}`;
  const breaks = [
    pixel.softAlphaFrames ? `soft alpha in ${frames(pixel.softAlphaFrames)}` : null,
    pixel.offGridFrames ? `blocks off the ${pixel.scale}x grid in ${frames(pixel.offGridFrames)}` : null,
    pixel.offPaletteFrames ? `colours outside the palette in ${frames(pixel.offPaletteFrames)}` : null,
  ].filter(Boolean);
  const status = pixel.held ? "held" : `broken${breaks.length ? ` — ${breaks.join("; ")}` : ""}`;
  return `${status} · pitch ${round2(pixel.pitch.x)}×${round2(pixel.pitch.y)}, scale ${pixel.scale}x · palette ${pixel.paletteChecked ? "checked" : "not checked"}`;
}

/** Why `run` sliced a sheet by its poses' ink, and what a clipped pose ran
 *  into — the vocabularies `sprite-sheet.mjs` writes into its slice block. */
const SLICE_REASONS = ["asked", "grid-clipped"];
const CLIP_REASONS = ["sheet-edge", "cut"];

/**
 * A run's `slice` block as the motion keeps it: why the sheet was sliced by
 * ink (and, when the fixed grid cut through poses, which cells), whether the
 * row or a row's pose count had to be forced, and the poses clipped anyway —
 * the cells to look at. The cut lines, the grown cell and each pose's box are
 * sheet geometry for the run summary and `slice.json`, not the sidecar.
 * Whole or undefined; a malformed entry of a list is dropped on its own.
 */
function sliceRecord(raw) {
  if (!raw || typeof raw !== "object" || raw.mode !== "auto" || !SLICE_REASONS.includes(raw.reason)) return undefined;
  const { forced } = raw;
  if (!forced || typeof forced !== "object" || typeof forced.rows !== "boolean"
    || !Array.isArray(forced.cols) || !forced.cols.every((c) => typeof c === "boolean")) return undefined;
  if (!Array.isArray(raw.clipped)) return undefined;
  const index = (n) => Number.isInteger(n) && n >= 0;
  const gridClipped = Array.isArray(raw.gridClipped) ? raw.gridClipped.filter(index) : undefined;
  return {
    mode: "auto",
    reason: raw.reason,
    ...(gridClipped ? { gridClipped } : {}),
    forced: { rows: forced.rows, cols: [...forced.cols] },
    clipped: raw.clipped
      .filter((c) => c && typeof c === "object" && index(c.index) && CLIP_REASONS.includes(c.why))
      .map((c) => ({ index: c.index, why: c.why })),
  };
}

/** The slice record said in one line — `show --motion`, beside the source. */
function sliceText(slice) {
  const pad = (i) => String(i).padStart(2, "0");
  const cells = slice.gridClipped ?? [];
  const parts = [slice.reason === "asked"
    ? "sliced by the poses' ink (asked)"
    : `sliced by the poses' ink — the fixed grid cut through ${cells.length === 1 ? "cell" : "cells"} ${cells.map(pad).join(", ") || "a pose"}`];
  if (slice.forced.rows) parts.push("rows forced (cut at the thinnest lines)");
  slice.forced.cols.forEach((forced, row) => {
    if (forced) parts.push(`row ${row} forced (cut at its thinnest columns)`);
  });
  if (slice.clipped.length) {
    parts.push(`clipped anyway: ${slice.clipped.map((c) => `${pad(c.index)} (${c.why === "cut" ? "cut apart from a pose it touched" : "drawn off the sheet"})`).join(", ")}`);
  }
  return parts.join("; ");
}

/** `{ x, y, w, h }` in whole clip pixels, with a real width and height — or
 *  undefined, never half a rect. */
function clipRect(value) {
  if (!value || typeof value !== "object") return undefined;
  const [x, y, w, h] = ["x", "y", "w", "h"].map((key) => finiteNumber(value[key]));
  return [x, y, w, h].every((n) => n !== undefined) && w > 0 && h > 0 ? { x, y, w, h } : undefined;
}

/** Four decimals — the scale the loop's seam and step are reported at. */
const round4 = (value) => Math.round(value * 1e4) / 1e4;

/** A handful of names, said the way a person says them: "a and b", "a, b and
 *  c". Three unanswered questions joined by "and" twice read like a stutter. */
const listOf = (names) => names.length <= 2
  ? names.join(" and ")
  : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/**
 * The motion's brief, if it is a whole one.
 *
 * `set-motion` only ever writes all of it at once, but `project.json` is a
 * file: a half-written record arrives from a hand edit or a turn that stopped
 * mid-way, and the paid-clip gate used to open on the word `brief` alone — a
 * `{ "duration": 4 }` bought a clip and printed "undefinedpx" afterwards. All
 * four answers or none, which is the rule `domain.ts` already applies to the
 * document the viewer reads (`parseLoopBrief`) and `references/project-json.md`
 * states; this is the same rule in the one place the money is spent.
 *
 * `{ brief }` when the record answers everything, `{ missing }` naming what it
 * leaves unanswered, `{}` when there is no record — a brief nobody has written
 * yet and a brief written wrong need different sentences.
 */
function readBrief(motion) {
  const raw = motion?.brief;
  if (!raw || typeof raw !== "object") return {};
  const duration = finiteNumber(raw.duration);
  const width = finiteNumber(raw.width);
  const recordedAt = typeof raw.recordedAt === "string" && raw.recordedAt.trim() !== ""
    ? raw.recordedAt
    : undefined;
  const missing = [
    duration === undefined || duration <= 0 ? "--brief-duration" : null,
    width === undefined || width <= 0 ? "--brief-width" : null,
    LOOP_INTERPOLATORS.includes(raw.interpolator) ? null : "--brief-interpolator",
    // Not a flag anybody types — `set-motion` stamps it — but a brief with no
    // hour on it was not recorded by this command, and the rest of it is
    // whatever was typed into the file by hand.
    recordedAt === undefined ? "recordedAt" : null,
  ].filter(Boolean);
  if (missing.length) return { missing };
  const budgetUsd = finiteNumber(raw.budgetUsd);
  return {
    brief: {
      duration,
      width,
      interpolator: raw.interpolator,
      ...(budgetUsd === undefined || budgetUsd < 0 ? {} : { budgetUsd }),
      recordedAt,
    },
  };
}

/** The brief, as one line for `show` — the cheapest place a later turn can
 *  read what it is working to. */
function briefLine(brief) {
  const budget = brief.budgetUsd === undefined ? "" : `, budget $${brief.budgetUsd}`;
  return `  brief: ${brief.duration}s, ${brief.width}px, interpolator ${brief.interpolator}${budget} (recorded ${brief.recordedAt})`;
}

/**
 * Record the loop interview's answers on the motion, or refuse.
 *
 * The three required answers are recorded TOGETHER the first time and singly
 * afterwards, because that is how the conversation goes: one message asks all
 * of them, and a later turn narrows one of them ("make it 256 after all").
 * Writing a partial first brief would be worse than writing none — `add-video`
 * opens on the brief's existence, so half a brief opens the gate on answers
 * nobody gave.
 *
 * Returns the stderr lines the caller should print. The 400-frame ceiling is
 * a WARNING and not a refusal: a 7s loop at 48 fps is a perfectly good loop,
 * and the point is that the user finds out before the clip is paid for
 * instead of after (measured on the Kiki trial: two clips, then the discovery).
 */
/**
 * A new `--kind transition` motion: the clip that carries the character from
 * one loop's frame 0 to another's. Both ends must be loops of this character,
 * different ones, and a pair is joined once — a second transition for the
 * same pair would leave the `.riv` two routes and no way to say which.
 */
function transitionMotion(doc, values) {
  const from = requireFlag(values.from, "--from");
  const to = requireFlag(values.to, "--to");
  const loopEnd = (id, flag) => {
    const motion = doc.sprite.motions.find((m) => m.id === id);
    if (!motion) {
      fail(`${flag}: no motion '${id}' (known: ${doc.sprite.motions.map((m) => m.id).join(", ") || "none"})`);
    }
    if (motion.kind !== "loop") {
      fail(`${flag}: '${id}' is not a loop — a transition joins two loops' frame 0s in clip coordinates, and a sprite motion has neither`);
    }
    return motion;
  };
  const a = loopEnd(from, "--from");
  const b = loopEnd(to, "--to");
  if (from === to) fail(`--to: a transition from '${from}' to itself joins nothing — a loop already returns to its own frame 0`);
  const existing = doc.sprite.motions.find((m) => m.kind === "transition" && m.from === from && m.to === to);
  if (existing) fail(`--from/--to: ${existing.id} already goes from ${from} to ${to} — cut it again with register-run instead`);
  const id = values.id ?? `${from}-to-${to}`;
  if (doc.sprite.motions.some((m) => m.id === id)) {
    fail(`--id: motion '${id}' already exists — use set-motion to change it`);
  }
  if (values.rows !== undefined || values.cols !== undefined) fail("--rows/--cols: a transition is a sequence, not a grid");
  return {
    id,
    label: values.label ?? `${a.label ?? a.id} → ${b.label ?? b.id}`,
    prompt: values.prompt ?? "",
    kind: "transition",
    from,
    to,
    grid: { rows: 1, cols: 1 },
    // The take's own rate until the cut says otherwise (register-run writes
    // the run's fps); a transition plays once.
    fps: values.fps === undefined ? 24 : num(values.fps, "--fps", { min: 1 }),
    loop: false,
    anchor: oneOf(values.anchor ?? "bottom", ANCHORS, "--anchor"),
    status: oneOf(values.status ?? "planned", MOTION_STATUSES, "--status"),
    source: "video",
    frames: [],
    videos: [],
  };
}

/**
 * A transition's interview: how long it should PLAY — a 4 s take is retimed
 * to it — and the dollar ceiling for its take. Both answers the first time;
 * either may change later. A loop's width and interpolator are refused by
 * name: the transition is cut at the width its loops were, and a Rive file
 * resamples it to 24 fps, so there is nothing to interpolate.
 */
function setTransitionBrief(motion, values, now) {
  if (values["brief-width"] !== undefined || values["brief-interpolator"] !== undefined) {
    fail(`--brief-width/--brief-interpolator: '${motion.id}' is a transition — those are a loop's answers; a transition's brief is --brief-duration (how long it plays) and --brief-budget`);
  }
  const current = readTransitionBrief(motion).brief ?? {};
  const duration = values["brief-duration"] === undefined
    ? current.duration
    : num(values["brief-duration"], "--brief-duration", { min: 0.1 });
  const budgetUsd = values["brief-budget"] === undefined
    ? current.budgetUsd
    : num(values["brief-budget"], "--brief-budget", { min: 0 });
  const missing = [
    duration === undefined ? "--brief-duration" : null,
    budgetUsd === undefined ? "--brief-budget" : null,
  ].filter(Boolean);
  if (missing.length) {
    fail(`--brief-*: transition '${motion.id}' has no brief yet, so the first one needs ${listOf(missing)} as well — how long it plays and what its take may cost are recorded together`);
  }
  motion.brief = { duration, budgetUsd, recordedAt: new Date(now).toISOString() };
  return [];
}

/** A transition's whole brief, or which answers it is missing. */
function readTransitionBrief(motion) {
  const raw = motion?.brief;
  if (!raw || typeof raw !== "object") return { missing: ["--brief-duration", "--brief-budget"] };
  const duration = finiteNumber(raw.duration);
  const budgetUsd = finiteNumber(raw.budgetUsd);
  const missing = [
    duration === undefined || duration <= 0 ? "--brief-duration" : null,
    budgetUsd === undefined || budgetUsd < 0 ? "--brief-budget" : null,
  ].filter(Boolean);
  if (missing.length || typeof raw.recordedAt !== "string") return { missing };
  return { brief: { duration, budgetUsd, recordedAt: raw.recordedAt } };
}

function setLoopBrief(motion, values, now) {
  const given = {
    duration: values["brief-duration"],
    width: values["brief-width"],
    interpolator: values["brief-interpolator"],
    budget: values["brief-budget"],
  };
  if (Object.values(given).every((value) => value === undefined)) return [];
  if (motion.kind === "transition") return setTransitionBrief(motion, values, now);
  if (motion.kind !== "loop") {
    fail(`--brief-*: '${motion.id}' is not a loop motion — the brief is a loop's interview (cycle length, UI width, interpolator), and a sheet motion answers none of it. Use add-motion --kind loop for a UI loop.`);
  }

  // Only a WHOLE brief is something to change one answer of. A half-written
  // record is no brief, so completing it from the outside is completing
  // nothing: the three answers are asked again, together.
  const current = readBrief(motion).brief ?? {};
  const duration = given.duration === undefined
    ? finiteNumber(current.duration)
    : num(given.duration, "--brief-duration", { min: 0.1 });
  const width = given.width === undefined
    ? finiteNumber(current.width)
    : num(given.width, "--brief-width", { integer: true, min: 1 });
  const interpolator = given.interpolator === undefined
    ? (LOOP_INTERPOLATORS.includes(current.interpolator) ? current.interpolator : undefined)
    : oneOf(given.interpolator, LOOP_INTERPOLATORS, "--brief-interpolator");

  const missing = [
    duration === undefined ? "--brief-duration" : null,
    width === undefined ? "--brief-width" : null,
    interpolator === undefined ? "--brief-interpolator" : null,
  ].filter(Boolean);
  if (missing.length) {
    fail(`--brief-*: motion '${motion.id}' has no brief yet, so the first one needs ${listOf(missing)} as well — the three answers are recorded together, and any one of them can be changed later`);
  }

  const budgetUsd = given.budget === undefined
    ? finiteNumber(current.budgetUsd)
    : num(given.budget, "--brief-budget", { min: 0 });

  motion.brief = {
    duration,
    width,
    interpolator,
    ...(budgetUsd === undefined ? {} : { budgetUsd }),
    recordedAt: new Date(now).toISOString(),
  };

  // `duration × fps ≤ 400`, checked against the rate the chosen interpolator
  // aims at. RIFE multiplies the clip's own rate and `none` changes nothing,
  // so neither has a 60 to be measured against here.
  if (!SIXTY_FPS_INTERPOLATORS.includes(interpolator)) return [];
  const atSixty = Math.ceil(duration * 60);
  if (atSixty <= MAX_LOOP_FRAMES) return [];
  const fits = LOOP_TARGET_FPS.find((fps) => Math.ceil(duration * fps) <= MAX_LOOP_FRAMES);
  return [fits === undefined
    ? `WARN: a ${duration}s loop is over the ${MAX_LOOP_FRAMES}-frame limit at every rate down to ${LOOP_TARGET_FPS[LOOP_TARGET_FPS.length - 1]}fps (${Math.ceil(duration * LOOP_TARGET_FPS[LOOP_TARGET_FPS.length - 1])} frames) — shorten the loop before shooting it`
    : `WARN: a ${duration}s loop at 60fps is ${atSixty} frames and the limit is ${MAX_LOOP_FRAMES} — interpolate to ${fits}fps instead (--target-fps ${fits}), or shorten the loop. Say which before the clip is shot.`];
}

// ---------------------------------------------------------------------------
// 0.5.0 sidecar: route, pixel spec, asymmetry, directions, breathe, mirror,
// recorded prompt parts. Each is optional and absent in a 0.4.x file; the
// shapes are the ones `domain.ts` parses and `references/project-json.md`
// documents.
// ---------------------------------------------------------------------------

/**
 * Apply the character flags `init` and `set-character` share: --purpose,
 * --asymmetric, --pixel, --colors (and set-character's --no-pixel). Returns
 * the stderr notes the caller prints after the write.
 *
 * `pixel` is rebuilt rather than patched so its keys stay in one order
 * (`logicalHeight`, `palette`, `colors`) whichever flag changed.
 */
function applyCharacterFlags(doc, character, values) {
  const notes = [];
  if (values["remove-variant"] !== undefined) {
    if (values["no-pixel"]) fail("--remove-variant: --no-pixel already removes every colourway — pass one of them");
    const names = String(values["remove-variant"]).split(",").map((n) => n.trim()).filter(Boolean);
    const recorded = recordedVariants(character);
    const unknown = names.filter((name) => !recorded.some((v) => v.name === name));
    if (!names.length || unknown.length) {
      fail(`--remove-variant: ${unknown.length ? `no colourway ${unknown.join(", ")}` : "name a colourway"} (${recorded.map((v) => v.name).join(", ") || "this character has none"})`);
    }
    notes.push(...retireVariants(doc, names, "it was removed"));
    const kept = recorded.filter((v) => !names.includes(v.name));
    if (kept.length) character.pixel.variants = kept;
    else delete character.pixel.variants;
  }
  if (values.purpose !== undefined) character.purpose = oneOf(values.purpose, PURPOSES, "--purpose");
  if (values.view !== undefined) character.view = oneOf(values.view, CHARACTER_VIEWS, "--view");
  if (values.asymmetric !== undefined) {
    const sentence = String(values.asymmetric).trim();
    // An empty sentence takes the lock back: nothing is side-specific now.
    if (sentence) character.asymmetric = sentence;
    else delete character.asymmetric;
  }
  if (values["no-pixel"]) {
    if (values.pixel !== undefined || values.colors !== undefined) {
      fail("--no-pixel: says the character is not pixel art — it cannot be given with --pixel or --colors");
    }
    const paletteId = character.pixel?.palette;
    const palette = paletteId ? doc.assets.find((a) => a.id === paletteId) : null;
    if (palette) {
      dropAssets(doc, [palette.id]);
      notes.push(`note: unregistered ${palette.id} with the pixel spec — the file stays on disk: ${palette.uri}`);
    }
    // Colourways are pixel art's too.
    notes.push(...retireVariants(doc, null, "the character is no longer pixel art"));
    delete character.pixel;
    return notes;
  }
  if (values.pixel === undefined && values.colors === undefined) return notes;
  const current = character.pixel && typeof character.pixel === "object" ? character.pixel : null;
  const logicalHeight = values.pixel === undefined
    ? finiteNumber(current?.logicalHeight)
    : num(values.pixel, "--pixel", { integer: true, min: 1 });
  if (logicalHeight === undefined) {
    fail("--colors: only a pixel-art character has a palette — declare it with --pixel <height in logical pixels> as well");
  }
  const colors = values.colors === undefined
    ? finiteNumber(current?.colors)
    : num(values.colors, "--colors", { integer: true, min: 2 });
  if (colors !== undefined && colors > 256) fail(`--colors: a palette of at most 256 colours, got ${colors}`);
  character.pixel = {
    logicalHeight,
    ...(typeof current?.palette === "string" && current.palette ? { palette: current.palette } : {}),
    ...(colors === undefined ? {} : { colors }),
    ...(recordedVariants(character).length ? { variants: recordedVariants(character) } : {}),
  };
  return notes;
}

/** `--direction`, checked, or undefined when the flag was not given. */
function directionFlag(values) {
  return values.direction === undefined ? undefined : oneOf(values.direction, DIRECTIONS, "--direction");
}

/**
 * The prompt parts `set-motion --prompt-parts` (and `sheet-prompt`) record,
 * checked whole: a builder version, the action verbatim, the clause ids, and
 * optionally the layout guide's geometry. The same rule `domain.ts` loads
 * them by — a record that could not rebuild its text is refused here rather
 * than written for the viewer to drop.
 */
function promptPartsRecord(raw, flag) {
  let parts = raw;
  if (typeof raw === "string") {
    try {
      parts = JSON.parse(raw);
    } catch (error) {
      fail(`${flag}: not valid JSON (${error.message})`);
    }
  }
  if (!parts || typeof parts !== "object" || Array.isArray(parts)) fail(`${flag}: expected a JSON object`);
  const text = (value) => (typeof value === "string" && value.trim() !== "" ? value : undefined);
  const builder = text(parts.builder);
  const action = text(parts.action);
  const guards = Array.isArray(parts.guards) && parts.guards.every((g) => typeof g === "string") ? [...parts.guards] : undefined;
  const missing = [
    builder ? null : "builder (the code version, e.g. sheet-prompt/1)",
    action ? null : "action (the agent's words, verbatim)",
    guards ? null : "guards (an array of clause ids)",
  ].filter(Boolean);
  if (missing.length) fail(`${flag}: missing or malformed ${listOf(missing)}`);
  let guide;
  if (parts.guide !== undefined) {
    const g = parts.guide;
    const whole = (value) => Number.isInteger(value) && value > 0;
    const margin = (value) => Number.isFinite(value) && value >= 0;
    if (!g || typeof g !== "object" || !whole(g.rows) || !whole(g.cols)
      || !whole(g.cell?.width) || !whole(g.cell?.height)
      || !margin(g.safeMargin?.x) || !margin(g.safeMargin?.y)) {
      fail(`${flag}: guide must be { rows, cols, cell: { width, height }, safeMargin: { x, y } } — rows, cols and the cell in whole numbers above 0, the safe margin in pixels at or above 0 (fractions allowed)`);
    }
    guide = {
      rows: g.rows, cols: g.cols,
      cell: { width: g.cell.width, height: g.cell.height },
      safeMargin: { x: g.safeMargin.x, y: g.safeMargin.y },
    };
  }
  return { builder, action, guards, ...(guide ? { guide } : {}) };
}

/**
 * Record a prompt code built, with the parts it was built from — the writer
 * `sheet-prompt` calls, and `set-motion --prompt-parts` exposes. Both go on
 * together or not at all: parts beside a prompt they did not build would
 * make a hand-edited prompt look reproducible.
 */
function recordPromptParts(motion, parts, prompt) {
  if (typeof prompt !== "string" || prompt.trim() === "") {
    fail("--prompt-parts: record the prompt they built with them (--prompt)");
  }
  motion.prompt = prompt;
  motion.promptParts = promptPartsRecord(parts, "--prompt-parts");
}

/**
 * A run's `breathe` block, checked whole, or a refusal naming what it lacks.
 * The record is what a re-run with one parameter changed starts from, so a
 * half of it is refused rather than stored.
 */
function breatheRecord(raw, stillId, headOffset) {
  if (!raw || typeof raw !== "object") {
    fail("--run: a breathe summary carries no 'breathe' block — is this 'sprite-sheet.mjs breathe --json' output?");
  }
  const depth = finiteNumber(raw.depth);
  const breaths = finiteNumber(raw.breaths);
  const lag = finiteNumber(raw.lag);
  const missing = [
    depth !== undefined && depth >= 0 ? null : "depth",
    breaths !== undefined && Number.isInteger(breaths) && breaths >= 1 ? null : "breaths",
    lag !== undefined ? null : "lag",
    BREATHE_MODES.includes(raw.mode) ? null : "mode",
  ].filter(Boolean);
  if (missing.length) fail(`--run: the breathe block is missing or has a malformed ${listOf(missing)}`);
  const a = raw.anatomy;
  const torsoHalf = a && typeof a === "object" ? finiteNumber(a.torsoHalf) : undefined;
  const anatomy = a && typeof a === "object"
    && finiteNumber(a.rigidRow) !== undefined && finiteNumber(a.axisX) !== undefined
    && (a.from === "detected" || a.from === "override")
    ? {
      rigidRow: a.rigidRow,
      axisX: a.axisX,
      from: a.from,
      // Only a manual torso band is recorded: it changes what is pushed
      // rather than stretched, so a re-run has to be given it again.
      ...(torsoHalf !== undefined && torsoHalf >= 1 ? { torsoHalf } : {}),
    }
    : undefined;
  const extremes = headOffsetRecord(headOffset);
  return {
    still: stillId,
    depth,
    breaths,
    lag,
    mode: raw.mode,
    ...(anatomy ? { anatomy } : {}),
    ...(extremes ? { headOffset: extremes } : {}),
  };
}

/**
 * Where the head rode, as `breathe` reports it at the top of its summary
 * (image y, negative is up): the range, the travel between its ends and the
 * frames at each end — what `show` quotes when asked how far the head moves.
 * Whole or undefined, on its own: a summary from before breathe reported it
 * still records everything else.
 */
function headOffsetRecord(value) {
  if (!value || typeof value !== "object") return undefined;
  const [min, max, travel] = [value.min, value.max, value.travel].map(finiteNumber);
  const frames = (list) => Array.isArray(list) && list.every((i) => Number.isInteger(i) && i >= 0);
  if (min === undefined || max === undefined || travel === undefined || !frames(value.highest) || !frames(value.lowest)) return undefined;
  return { min, max, travel, highest: [...value.highest], lowest: [...value.lowest] };
}

/** `-3..0px (travel 3px: highest in frame 4, lowest in 0, 8)` — the
 *  extremes word for word as `sprite-sheet.mjs breathe` prints them. */
function headOffsetText(h) {
  const signed = (v) => (v > 0 ? `+${v}` : String(v));
  return `${signed(h.min)}..${signed(h.max)}px (travel ${h.travel}px: highest in frame ${h.highest.join(", ")}, lowest in ${h.lowest.join(", ")})`;
}

/**
 * The motion a mirror run flips, checked the way a reverse's source is: a
 * ready sprite motion of this character facing left or right, with as many
 * registered frames as the run, and not itself a mirror. Returns the source
 * and the direction the mirror faces.
 */
function mirrorSource(doc, motion, run) {
  const id = run.mirrorOf;
  if (typeof id !== "string" || !id) fail("--run: a mirror summary names no 'mirrorOf' — is this 'sprite-sheet.mjs mirror --json' output?");
  const source = doc.sprite.motions.find((m) => m.id === id);
  if (!source) fail(`--run: mirrorOf '${id}' is not a motion of this character (known: ${doc.sprite.motions.map((m) => m.id).join(", ") || "none"})`);
  if (source.id === motion.id) fail(`--run: '${motion.id}' cannot be a mirror of itself`);
  if (source.kind === "loop" || source.kind === "transition") {
    fail(`--run: mirrorOf '${id}' is a ${source.kind} — loops and transitions are not mirrored`);
  }
  if (source.source === "mirror") {
    fail(`--run: mirrorOf '${id}' is itself a mirror of ${source.mirrorOf ?? "another motion"} — mirror that one instead`);
  }
  if (source.status !== "ready") fail(`--run: mirrorOf '${id}' is ${source.status}, not ready — finish it before mirroring it`);
  // The target is itself flipped by another mirror: turning it into a mirror
  // would make that one a mirror of a mirror — the source's side flipped
  // twice, under a record that says once.
  const flippedFrom = doc.sprite.motions.filter((m) => m.id !== motion.id && m.source === "mirror" && m.mirrorOf === motion.id);
  if (flippedFrom.length) {
    fail(`--run: '${motion.id}' is the source of ${flippedFrom.map((m) => m.id).join(", ")} — a mirror of it would then mirror a mirror. Register this run on a motion no mirror is made from, or re-register ${flippedFrom.length === 1 ? "that mirror" : "those mirrors"} from ${id} directly`);
  }
  // An asymmetric character does not flip: its sentence names what a mirror
  // would put on the wrong side. `sprite-sheet.mjs mirror` refuses it unless
  // --force and then says so in the summary; a summary without that is
  // refused here too, so the lock cannot be bypassed by hand.
  const asymmetric = doc.sprite.character?.asymmetric;
  if (asymmetric && run.force !== true) {
    fail(`--run: ${doc.sprite.character.name} is asymmetric ("${asymmetric}") — a mirror would put that on the wrong side. Generate ${motion.id} instead, or mirror with --force if the flip is acceptable (the summary then carries force: true)`);
  }
  // A native row has already matched the canonical action, camera and
  // direction in nb3RowPlan, including diagonal pairs.
  const facing = run.nb3 ? NB3_FACING[run.nb3.direction] : MIRRORED[source.direction];
  if (!facing) {
    fail(source.direction
      ? `--run: mirrorOf '${id}' faces ${source.direction} — a mirror flips one side into the other; a ${source.direction} view flipped is still ${source.direction} with its hands swapped`
      : `--run: mirrorOf '${id}' has no direction — say which side it faces first: set-motion --motion ${id} --direction left|right`);
  }
  if (motion.direction && motion.direction !== facing) {
    fail(`--run: '${motion.id}' faces ${motion.direction}, but a mirror of ${id} (${source.direction}) faces ${facing}`);
  }
  if ((source.frames ?? []).length !== run.frames.length) {
    fail(`--run: mirrorOf ${id} has ${(source.frames ?? []).length} registered frames and this run ${run.frames.length} — mirror it again from ${id} as it is registered now`);
  }
  return { source, facing };
}

/**
 * Why a mirror no longer shows its source flipped, or null when it does.
 *
 * Frame ids are reused when a motion is run again, so matching ids prove
 * nothing; time does, the way `riveReverseIsCurrent` decides it for a
 * reverse: frame i of the mirror was derived (`step: "mirror"`) from frame i
 * of the source, and a source registered again since then has newer frames
 * than that edge.
 */
function mirrorStaleness(doc, mirror) {
  const source = doc.sprite.motions.find((m) => m.id === mirror.mirrorOf);
  if (!source) return `its source '${mirror.mirrorOf}' is gone`;
  const frames = mirror.frames ?? [];
  const sourceFrames = source.frames ?? [];
  if (frames.length !== sourceFrames.length) {
    return `${source.id} has ${sourceFrames.length} frames and this mirror ${frames.length}`;
  }
  const current = frames.every((id, i) => {
    const found = doc.provenance.find((e) => e.toAssetId === id);
    const made = Number(found?.operation?.timestamp);
    const shot = Number(doc.assets.find((a) => a.id === sourceFrames[i])?.createdAt);
    return found?.fromAssetId === sourceFrames[i]
      && found.operation?.params?.step === "mirror"
      && Number.isFinite(made) && Number.isFinite(shot) && shot <= made;
  });
  return current ? null : `${source.id} was registered again after it was mirrored`;
}

/** Every mirror that no longer shows its source, with the reason. */
function staleMirrors(doc) {
  return doc.sprite.motions
    .filter((m) => m.source === "mirror" && typeof m.mirrorOf === "string" && m.mirrorOf)
    .map((m) => ({ id: m.id, mirrorOf: m.mirrorOf, reason: mirrorStaleness(doc, m) }))
    .filter((m) => m.reason !== null);
}

/**
 * What to do about a stale mirror, as one clause: the exact `mirror` command
 * while its source is still a motion of this character, and the fact that
 * there is nothing to flip once it is not. Every note and `show` line that
 * tells a mirror to be made again says it this way.
 */
function mirrorAgain(doc, mirrorId, sourceId) {
  if (!doc.sprite.motions.some((m) => m.id === sourceId)) return "there is nothing to mirror it from again";
  if (doc.sprite.motions.find(m => m.id === mirrorId)?.nb3) {
    return `rebuild the mirrored row from ${sourceId} and register it with from-nb3 --mirrored-from ${sourceId}`;
  }
  const from = `<character>/motions/${sourceId}`;
  return `mirror it again from ${from} ('sprite-sheet.mjs mirror ${from} --name ${mirrorId}') and register it`;
}

/**
 * Why a breathe no longer shows its still, or null when it does — the
 * mirror rule, for a still. Frame i was derived (`step: "breathe"`) from the
 * still at the time of that edge; a reference registered again since then
 * (`add-ref` over the same id, usually with a new file) is newer than the
 * edge, and the stage keeps playing the old picture breathing.
 */
function breatheStaleness(doc, motion) {
  const stillId = motion.breathe?.still;
  if (!stillId) return null;
  const still = doc.assets.find((a) => a.id === stillId);
  if (!still) return `its still '${stillId}' is gone`;
  const shot = Number(still.createdAt);
  const current = (motion.frames ?? []).every((id) => {
    const found = doc.provenance.find((e) => e.toAssetId === id);
    const made = Number(found?.operation?.timestamp);
    return found?.fromAssetId === stillId
      && found.operation?.params?.step === "breathe"
      && Number.isFinite(made) && Number.isFinite(shot) && shot <= made;
  });
  return current ? null : `${stillId} was registered again after it was breathed`;
}

/** Every breathe that no longer shows its still, with the reason. */
function staleBreathes(doc) {
  return doc.sprite.motions
    .filter((m) => m.source === "breathe" && m.breathe?.still)
    .map((m) => ({ id: m.id, still: m.breathe.still, reason: breatheStaleness(doc, m) }))
    .filter((m) => m.reason !== null);
}

/**
 * The finished other side of an asymmetric side-view motion, or null: the
 * sheet `sheet-prompt` attaches after the references, for rhythm only,
 * when that side had to be generated because a mirror would move what the
 * `asymmetric` sentence names (prompting.md, "Handed props and hairpins keep
 * their side"; upstream's left/right gate).
 *
 * "The same motion" is the `<state>-<direction>` naming the ids follow
 * (walk-left ↔ walk-right), else the one ready motion of the same state
 * facing the other way. Its drawn sheet is attached — the raw sheet, a grid
 * on the white plate like the one being asked for — or its packed sheet when
 * it was never drawn (a clip's frames). A mirror is not a rhythm reference:
 * it is the side flipped, the very thing the lock refuses.
 */
function rhythmSheet(doc, dir, motion) {
  const opposite = MIRRORED[motion.direction];
  const asymmetric = doc.sprite.character?.asymmetric;
  if (!opposite || typeof asymmetric !== "string" || !asymmetric.trim()) return null;
  const ready = doc.sprite.motions.filter((m) => m.id !== motion.id && !m.kind && m.source !== "mirror"
    && m.source !== "breathe" && m.direction === opposite && m.status === "ready");
  const suffix = `-${motion.direction}`;
  let sibling = motion.id.endsWith(suffix)
    ? ready.find((m) => m.id === `${motion.id.slice(0, -suffix.length)}-${opposite}`)
    : undefined;
  if (!sibling) {
    const state = stateOf(motion);
    const same = state === "generic" ? [] : ready.filter((m) => stateOf(m) === state);
    if (same.length === 1) sibling = same[0];
  }
  if (!sibling) return null;
  for (const id of [sibling.sheetRaw, sibling.sheet]) {
    const asset = id ? doc.assets.find((a) => a.id === id && a.status === "ready") : undefined;
    if (asset?.uri && existsSync(join(dir, asset.uri))) {
      return { motion: sibling.id, direction: opposite, asset: asset.id, uri: asset.uri };
    }
  }
  return null;
}

const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

/**
 * Pin the palette a pixel run was quantised to, once per character.
 *
 * The palette is per character because it exists to stop colour flicker
 * BETWEEN motions as much as between frames. The first pixel run pins it as
 * `<character>-palette`, derived from that run's frames; a later run
 * quantised to the same file (same uri, same bytes) changes nothing, and one
 * quantised to a different palette is refused unless `--repin`. Returns the
 * stderr lines the caller prints after the write.
 */
function pinPalette(doc, dir, motion, run, frameIds, repin, now) {
  const report = run.pixel;
  if (!report || typeof report !== "object" || report.palette === undefined) return [];
  // `run --pixel` reports the palette as `{ file, colors, pinned }`; a bare
  // path (with `colors` beside it) is the short form a hand-made summary
  // may use. Both name one file.
  const given = report.palette;
  const path = typeof given === "string" ? given : given && typeof given === "object" ? given.file : undefined;
  if (typeof path !== "string" || !path) {
    fail("--run: pixel.palette names no file — expected { file, colors } (what 'sprite-sheet.mjs run --pixel' writes) or a path");
  }
  const character = doc.sprite.character;
  if (!character.pixel || !(Number(character.pixel.logicalHeight) > 0)) {
    fail(`--run: this run was quantised to a pixel palette, but ${character.name} is not declared pixel art — declare it first: set-character --pixel <height in logical pixels>`);
  }
  const uri = toUri(dir, path, "--run pixel.palette");
  const file = requireFile(dir, uri, "--run pixel.palette");
  const hash = sha256(file);
  const pinned = character.pixel.palette ? doc.assets.find((a) => a.id === character.pixel.palette) : null;
  if (pinned && pinned.uri === uri && pinned.metadata?.sha256 === hash) return [];
  if (pinned && !repin) {
    // The same file with other bytes: the pinned palette itself was rebuilt
    // (`--repalette`, or a hand edit). There is no "pinned palette" left to
    // re-run against — only pinning the file as it is now.
    fail(pinned.uri === uri
      ? `--run: ${uri} is the palette pinned for ${character.name}, but the file changed since it was pinned — the motions quantised to it before no longer match it. Pass --repin to pin it as it is now (then run those motions again), or restore the file.`
      : `--run: this run was quantised to ${uri}, not to the palette pinned for ${character.name} (${pinned.uri}) — every motion of a pixel character shares one palette so colours do not flicker between them. Re-run it against the pinned palette (run --pixel uses it when --palette is not given), or pass --repin to pin this one instead.`);
  }
  const id = `${basename(resolve(dir))}-palette`;
  const colors = finiteNumber(typeof given === "object" && given.colors !== undefined ? given.colors : report.colors);
  const counted = Number.isInteger(colors) && colors > 0 ? colors : undefined;
  upsertAsset(doc, {
    id, type: "text", uri, name: `${character.name} palette`,
    metadata: {
      ...(counted === undefined ? {} : { colors: counted }),
      ...(fileSize(file) === undefined ? {} : { size: fileSize(file) }),
      sha256: hash,
    },
    createdAt: now, status: "ready",
  }, CHARACTER_OWNER);
  setEdge(doc, edge(id, frameIds, operation("derive", now, {
    tool: TOOL, step: "palette", motion: motion.id, colors: counted,
  }, frameIds)));
  const variants = recordedVariants(character);
  character.pixel = {
    logicalHeight: character.pixel.logicalHeight,
    palette: id,
    ...(counted !== undefined ? { colors: counted } : character.pixel.colors !== undefined ? { colors: character.pixel.colors } : {}),
    ...(variants.length ? { variants } : {}),
  };
  if (!pinned) return [];
  const others = doc.sprite.motions.filter((m) => m.id !== motion.id && m.status === "ready").map((m) => m.id);
  return [`re-pinned ${id} to ${uri}${others.length ? ` — ${listOf(others)} ${others.length === 1 ? "was" : "were"} quantised to the old palette; run ${others.length === 1 ? "it" : "them"} again to match` : ""}${variants.length ? `; the colourways (${listOf(variants.map((v) => v.name))}) map the old palette's colours — draft a new map (recolor-palette) and check each one's report` : ""}`];
}

// ---------------------------------------------------------------------------
// Colourways (recolor)
// ---------------------------------------------------------------------------
//
// A colourway is recorded ONCE, on the character: `character.pixel.variants`
// = [{ name, map, tolerance? }] — the swap, so a motion made again can be
// re-baked with it and a later session knows what "red-team" means. Each
// motion names only the files its bake left: `motion.variants[name] = { sheet,
// atlas, gif }`, asset ids `<motion>-variant-<name>-sheet|atlas|gif`, derived
// from the motion's frames. The rules for a colourway are `recolor.mjs`'s.

const variantAssetId = (motionId, name, part) => `${motionId}-variant-${name}-${part}`;

/** The asset ids a motion's colourway files are registered under. */
function variantAssetIds(motion) {
  const variants = motion?.variants && typeof motion.variants === "object" ? motion.variants : {};
  return Object.values(variants).flatMap((files) => [files?.sheet, files?.atlas, files?.gif].filter((id) => typeof id === "string"));
}

/** The character's colourways as recorded, or []. */
function recordedVariants(character) {
  const variants = character?.pixel?.variants;
  return Array.isArray(variants) ? variants : [];
}

/**
 * Unregister colourway files — of the `names` given, or every one when null —
 * from every motion (or only `motions`), the files staying on disk. Returns
 * the stderr notes, one per motion, saying `why`.
 */
function retireVariants(doc, names, why, motions = doc.sprite.motions) {
  const notes = [];
  for (const motion of motions) {
    const variants = motion.variants && typeof motion.variants === "object" ? motion.variants : null;
    if (!variants) continue;
    const gone = Object.keys(variants).filter((name) => names === null || names.includes(name));
    if (!gone.length) continue;
    const ids = gone.flatMap((name) => variantAssetIds({ variants: { [name]: variants[name] } }));
    const uris = doc.assets.filter((a) => ids.includes(a.id)).map((a) => a.uri);
    dropAssets(doc, ids);
    for (const name of gone) delete variants[name];
    if (!Object.keys(variants).length) delete motion.variants;
    notes.push(`note: unregistered ${motion.id}'s ${listOf(gone)} colourway files — ${why}${uris.length ? ` (the files stay on disk: ${uris.join(", ")})` : ""}`);
  }
  return notes;
}

/** The ready sprite motions missing a recorded colourway: `[{ motion, variants }]`. */
function variantsMissing(doc) {
  const names = recordedVariants(doc.sprite.character).map((v) => v.name);
  if (!names.length) return [];
  return doc.sprite.motions
    .filter((m) => !m.kind && m.status === "ready" && m.sheet)
    .map((m) => ({ motion: m.id, variants: names.filter((name) => !m.variants?.[name]) }))
    .filter((m) => m.variants.length);
}

/** The `--json` report of `sprite-sheet.mjs recolor`, from a file or stdin. */
function readRecolorReport(source) {
  const text = source === "-" ? readFileSync(0, "utf-8") : (() => {
    const path = resolve(source);
    if (!existsSync(path)) fail(`--report: file not found: ${path}`);
    return readFileSync(path, "utf-8");
  })();
  if (!text.trim()) {
    fail("--report: the report is empty — recolor printed nothing on stdout, which means it failed; its ERROR: line above says why, and nothing was registered");
  }
  let report;
  try {
    report = JSON.parse(text);
  } catch (error) {
    fail(`--report: not valid JSON (${error.message}) — pass the --json output of sprite-sheet.mjs recolor`);
  }
  if (!report || report.kind !== "recolor") {
    fail(`--report: expected the --json report of sprite-sheet.mjs recolor (kind recolor), got kind '${report?.kind}'`);
  }
  if (!Array.isArray(report.variants) || !report.variants.length) fail("--report: the report names no colourways");
  if (!Array.isArray(report.motions) || !report.motions.length) fail("--report: the report lists no motions");
  return report;
}

/** A colourway rule of `recolor.mjs`, refused as this script refuses. */
function variantRule(fn) {
  try {
    return fn();
  } catch (error) {
    if (error instanceof RecolorError) fail(error.message);
    throw error;
  }
}

/**
 * `register-recolor`: record the colourways the bake used on the character
 * and each motion's files for them. A colourway whose swap changed retires
 * the files other motions made with the old one — they would be offered as
 * that colourway while showing the old colours.
 */
function registerRecolor(doc, dir, report, now) {
  const character = doc.sprite.character;
  const pixel = character.pixel;
  if (!pixel || !(Number(pixel.logicalHeight) > 0) || !pixel.palette) {
    fail(`--report: ${character.name} is not ${pixel ? "palette-pinned" : "pixel art"} — colourways belong to a pixel-art character with a pinned palette`);
  }
  if (report.palette?.id !== undefined && report.palette.id !== pixel.palette) {
    fail(`--report: this bake read the palette ${report.palette.id}, but ${character.name}'s pinned palette is ${pixel.palette} — recolor again`);
  }
  const variants = variantRule(() => report.variants.map((v, i) => checkVariant(v, `--report variants[${i}]`)));
  const names = variants.map((v) => v.name);
  if (new Set(names).size !== names.length) fail("--report: two colourways share a name");
  const recorded = recordedVariants(character);
  const changed = variants.filter((v) => {
    const old = recorded.find((r) => r.name === v.name);
    return old && !sameVariant(old, v);
  }).map((v) => v.name);
  const inReport = new Set(report.motions.map((m) => String(m?.id)));
  const notes = retireVariants(doc, changed, "they were baked with the old map; recolor them again",
    doc.sprite.motions.filter((m) => !inReport.has(m.id)));
  /** Metadata with the file's size, when it can be read. */
  const sized = (metadata, file) => {
    const size = fileSize(file);
    return size === undefined ? metadata : { ...metadata, size };
  };

  const registered = report.motions.map((entry) => {
    const motion = findMotion(doc, String(entry?.id), "--report motion");
    if (motion.kind || motion.status !== "ready") {
      fail(`--report: '${motion.id}' is ${motion.kind ? `a ${motion.kind}` : `not ready (${motion.status})`} — only a ready sprite motion has colourways`);
    }
    const expected = frameUris(doc, motion.frames ?? []);
    const got = (Array.isArray(entry.frames) ? entry.frames : []).map((path) => toUri(dir, String(path), "--report frames"));
    if (got.length !== expected.length || got.some((u, i) => u !== expected[i])) {
      fail(`--report: '${motion.id}' was recoloured from ${got.length} frames that are not the ones registered for it (${expected.length}) — recolor it again from the motion as it is registered now`);
    }
    const owner = `motion '${motion.id}'`;
    const files = {};
    for (const baked of Array.isArray(entry.variants) ? entry.variants : []) {
      const variant = variants.find((v) => v.name === baked?.name);
      if (!variant) fail(`--report: '${motion.id}' carries a colourway '${baked?.name}' the report does not define`);
      const label = `--report ${motion.id} ${variant.name}`;
      const uriOf = (key) => {
        if (typeof baked[key] !== "string") fail(`${label}: no '${key}' — is this 'sprite-sheet.mjs recolor --json' output?`);
        const uri = toUri(dir, baked[key], `${label} ${key}`);
        return { uri, file: requireFile(dir, uri, `${label} ${key}`) };
      };
      const sheet = uriOf("sheet");
      const atlas = uriOf("atlas");
      const gif = uriOf("gif");
      const ids = { sheet: variantAssetId(motion.id, variant.name, "sheet"), atlas: variantAssetId(motion.id, variant.name, "atlas"), gif: variantAssetId(motion.id, variant.name, "gif") };
      const counts = {
        substituted: reported(baked.substituted),
        unmatched: Array.isArray(baked.unmatched) ? baked.unmatched.length : undefined,
        uncovered: reported(baked.uncovered?.colors),
      };
      for (const key of Object.keys(counts)) if (counts[key] === undefined) delete counts[key];
      upsertAsset(doc, {
        id: ids.sheet, type: "image", uri: sheet.uri, name: `${motion.id} atlas image (${variant.name})`,
        metadata: sized({ ...imageMetadata(sheet.file, `${label} sheet`), ...counts }, sheet.file),
        createdAt: now, status: "ready",
      }, owner);
      const params = { tool: TOOL, step: "recolor", variant: variant.name, tolerance: variant.tolerance };
      setEdge(doc, edge(ids.sheet, motion.frames, operation("derive", now, params, motion.frames)));
      upsertAsset(doc, {
        id: ids.atlas, type: "text", uri: atlas.uri, name: `${motion.id} atlas (${variant.name})`,
        metadata: sized({}, atlas.file), createdAt: now, status: "ready",
      }, owner);
      setEdge(doc, edge(ids.atlas, [ids.sheet], operation("derive", now, { tool: TOOL, step: "pack" })));
      upsertAsset(doc, {
        id: ids.gif, type: "image", uri: gif.uri, name: `${motion.id} preview (${variant.name})`,
        metadata: sized({ ...imageMetadata(gif.file, `${label} gif`), ...(motion.fps ? { fps: motion.fps } : {}) }, gif.file),
        createdAt: now, status: "ready",
      }, owner);
      setEdge(doc, edge(ids.gif, motion.frames, operation("derive", now, params, motion.frames)));
      files[variant.name] = ids;
    }
    motion.variants = { ...(motion.variants ?? {}), ...files };
    return { id: motion.id, variants: files };
  });

  // The colourways, recorded once: a changed one replaces its record in
  // place, a new one is appended.
  const merged = [
    ...recorded.map((r) => variants.find((v) => v.name === r.name) ?? r),
    ...variants.filter((v) => !recorded.some((r) => r.name === v.name)),
  ];
  character.pixel = { ...pixel, variants: merged };
  return { variants: merged.map((v) => v.name), motions: registered, notes };
}

/**
 * What the key left on the edge, judged by the bars `inspect` warns above:
 * `keyResidue` (visible pixels carrying the plate) and `keyFringe` (opaque
 * edge still blended with it). Null when neither was measured — a motion
 * keyed off no hued plate — so a missing number is never said as 0. The
 * viewer context says the same clause.
 */
function keyLine(inspect) {
  const parts = [
    ["keyResidue", inspect?.keyResidue, KEY_RESIDUE_WARN],
    ["keyFringe", inspect?.keyFringe, KEY_FRINGE_WARN],
  ]
    .filter(([, value]) => Number.isFinite(value))
    .map(([name, value, limit]) => `${name} ${round4(value)} (limit ${limit}${value > limit ? ", over" : ""})`);
  return parts.length ? `  key: ${parts.join(", ")}` : null;
}

/**
 * One motion, said out loud for the agent.
 *
 * A loop is described by different facts than a sprite motion: nobody cares
 * about its grid, and the two numbers that decide whether the workflow
 * succeeded — does the last frame return to the first — have nowhere else to
 * be read. Derived clips get their parent printed beside them, because
 * "video-2" alone cannot tell you it is the matte of video-1.
 */
function motionLines(motion, doc) {
  const frameCount = motion.frames?.length ?? 0;
  const lines = [];
  if (motion.kind === "transition") {
    lines.push(`${motion.id} (${motion.label}) — transition ${motion.from} → ${motion.to}${motion.reverseOf ? `, ${motion.reverseOf} played backwards` : ""}, ${motion.status}, ${frameCount} frames @ ${motion.fps}fps`);
    const { brief } = readTransitionBrief(motion);
    if (!motion.reverseOf) {
      lines.push(brief
        ? `  brief: plays ${brief.duration}s, budget $${brief.budgetUsd}`
        : "  brief: none — ask the user before the take (set-motion --brief-duration <s> --brief-budget <usd>)");
    }
    const step = motion.inspect?.step;
    for (const [end, gap, loop] of [["start", motion.inspect?.startGap, motion.from], ["end", motion.inspect?.endGap, motion.to]]) {
      if (Number.isFinite(gap) && Number.isFinite(step)) {
        lines.push(`  ${end}Gap ${round4(gap)} vs step ${round4(step)} (limit ${round4(2 * step)}) — ${gap > 2 * step ? `does not land on ${loop}'s frame 0` : "joins"}`);
      }
    }
  } else if (motion.kind === "loop") {
    lines.push(`${motion.id} (${motion.label}) — loop, ${motion.status}, ${frameCount} frames @ ${motion.fps}fps`);
    // The brief first: it is what everything below is judged against, and a
    // loop that has none cannot be shot yet. A half-written one is none, and
    // says so rather than printing "undefinedpx" as if it were an answer.
    const { brief, missing } = readBrief(motion);
    lines.push(brief ? briefLine(brief) : missing
      ? `  brief: incomplete, missing ${listOf(missing)} — re-record it before the clip (set-motion --brief-duration … --brief-width … --brief-interpolator …)`
      : "  brief: none — ask the user before the clip (set-motion --brief-duration … --brief-width … --brief-interpolator …)");
    const seam = motion.inspect?.seam;
    const step = motion.inspect?.step;
    if (Number.isFinite(seam) && Number.isFinite(step)) {
      // The bar the run recorded, or — on a loop cut before it did — the
      // 2·step rule that run used.
      const limit = Number.isFinite(motion.inspect?.seamLimit) ? motion.inspect.seamLimit : 2 * step;
      lines.push(`  seam ${round4(seam)} vs step ${round4(step)} (limit ${round4(limit)}) — ${seam > limit ? "does not close" : "closes"}`);
    }
    const exports = motion.exports ?? {};
    const present = [
      motion.webp ? "webp" : null, exports.apng ? "apng" : null,
      exports.webm ? "webm" : null, exports.lottie ? "lottie" : null,
      ...Object.keys(exports).filter((format) => !["apng", "webm", "lottie"].includes(format)),
    ].filter(Boolean);
    lines.push(`  exports: ${present.join(", ") || "none yet"}`);
  } else {
    lines.push(`${motion.id} (${motion.label}) — ${motion.status}, ${motion.grid.rows}x${motion.grid.cols} @ ${motion.fps}fps, ${frameCount} frames`);
    if (motion.source === "breathe" && motion.breathe) {
      const b = motion.breathe;
      // The path too: a re-run passes the still again, and the id alone
      // would send the agent to look it up.
      const stillUri = doc?.assets.find((asset) => asset.id === b.still)?.uri;
      lines.push(`  breathe of ${b.still}${stillUri ? ` (${stillUri})` : ""}: depth ${b.depth}, ${b.breaths} breath${b.breaths === 1 ? "" : "s"}, lag ${b.lag}, ${b.mode}${b.anatomy ? `, rigid row ${b.anatomy.rigidRow}, axis ${b.anatomy.axisX}${b.anatomy.torsoHalf === undefined ? "" : `, torso ${b.anatomy.torsoHalf}`} (${b.anatomy.from})` : ""}`);
      if (b.headOffset) lines.push(`  head offset ${headOffsetText(b.headOffset)}`);
    } else if (motion.source === "mirror" && motion.mirrorOf) {
      lines.push(`  mirror of ${motion.mirrorOf}`);
    }
    if (motion.gifRaw) {
      const asset = doc?.assets.find((a) => a.id === motion.gifRaw);
      const params = doc?.provenance.find((e) => e.toAssetId === motion.gifRaw)?.operation?.params ?? {};
      const m = asset?.metadata ?? {};
      const facts = asset?.status === "ready" && m.frames ? `, ${m.frames} frames × ${m.frameDurationMs} ms, ${m.width}x${m.height}` : "";
      lines.push(`  GIF ${motion.gifRaw}${asset ? ` (${asset.uri}) — ${asset.status}${facts}` : " — missing"}${params.model ? `, ${params.model}` : ""}${params.requestId ? `, request ${params.requestId}` : ""}${params.failure ? `: ${params.failure.reason}` : ""}`);
    }
    // Earlier takes stay on record — a failed one with the request a paid
    // job is reconciled by, a ready one with the file frames may come from.
    for (const take of doc ? gifTakes(doc, motion.id).filter((a) => a.id !== motion.gifRaw) : []) {
      const p = doc.provenance.find((e) => e.toAssetId === take.id)?.operation?.params ?? {};
      lines.push(`  earlier GIF ${take.id} (${take.uri}) — ${take.status}${p.requestId ? `, request ${p.requestId}` : ""}${p.failure ? `: ${p.failure.reason}` : ""}`);
    }
    if (motion.slice) lines.push(`  ${sliceText(motion.slice)}`);
    const lift = motion.inspect?.lift;
    if (Array.isArray(lift)) lines.push(`  lift above the ground (y from cell): ${lift.map((v) => v ?? "-").join(", ")} px`);
    if (motion.inspect?.pixel) lines.push(`  pixel lattice ${latticeText(motion.inspect.pixel)}`);
    const exported = Object.keys(motion.exports ?? {});
    if (exported.length) lines.push(`  exports: ${exported.join(", ")}`);
    const colourways = Object.keys(motion.variants ?? {});
    if (colourways.length) lines.push(`  colourways: ${colourways.join(", ")}`);
  }
  const key = keyLine(motion.inspect);
  if (key) lines.push(key);
  if (motion.direction) lines.push(`  faces ${motion.direction}`);
  if (motion.promptParts) {
    lines.push(`  prompt built by ${motion.promptParts.builder}${motion.promptParts.guards.length ? ` (guards: ${motion.promptParts.guards.join(", ")})` : ""}`);
  }
  for (const video of motion.videos ?? []) {
    lines.push(video.derivedFrom
      ? `  ${video.id} ← ${video.derivedFrom} (${video.op}, ${video.model}) — ${video.status}`
      : `  ${video.id} (${video.model}, ${video.mode}) — ${video.status}`);
  }
  return lines;
}

function summarize(doc, dir) {
  const stale = staleMirrors(doc);
  const breathes = staleBreathes(doc);
  const missing = variantsMissing(doc);
  return {
    dir: resolve(dir),
    title: doc.title,
    character: doc.sprite.character,
    refs: doc.sprite.refs.map((ref) => ({
      id: ref.id,
      role: ref.role,
      ...(ref.direction ? { direction: ref.direction } : {}),
      origin: refOrigin(doc, ref.asset),
      label: ref.label,
      uri: doc.assets.find((a) => a.id === ref.asset)?.uri ?? null,
    })),
    motions: doc.sprite.motions.map(compactMotion),
    ...(doc.sprite.set ? { set: doc.sprite.set } : {}),
    ...(Array.isArray(doc.sprite.items) && doc.sprite.items.length ? { items: doc.sprite.items } : {}),
    ...(doc.sprite.model ? { model: doc.sprite.model } : {}),
    ...(doc.sprite.exports && Object.keys(doc.sprite.exports).length ? { exports: doc.sprite.exports } : {}),
    // Only when there is one: a 0.4.x summary stays byte-for-byte what it was.
    ...(stale.length ? { staleMirrors: stale } : {}),
    ...(breathes.length ? { staleBreathes: breathes } : {}),
    ...(missing.length ? { variantsMissing: missing } : {}),
  };
}

function compactMotion(motion) {
  const { brief } = readBrief(motion);
  return {
    id: motion.id,
    label: motion.label,
    // Absent for a sprite motion, so the JSON summary of the motions this
    // mode has always made is byte-for-byte what it was. (`show`'s HUMAN
    // line is not: its grid column is padded to seven so `loop` can stand
    // where `4x4` does, which moves the columns after it.)
    ...(motion.kind ? { kind: motion.kind } : {}),
    // The 0.5.0 fields follow the same rule: only when the motion has them.
    ...(motion.direction ? { direction: motion.direction } : {}),
    ...(motion.nb3 ? { nb3: motion.nb3 } : {}),
    ...(motion.source === "breathe" || motion.source === "mirror" || motion.source === "gif" ? { source: motion.source } : {}),
    ...(motion.source === "mirror" && motion.mirrorOf ? { mirrorOf: motion.mirrorOf } : {}),
    ...(motion.variants && Object.keys(motion.variants).length ? { variants: Object.keys(motion.variants) } : {}),
    // Loop motions only, and only once recorded WHOLE — the same rule `kind`
    // follows, so a sprite motion's summary is byte-for-byte what it was, and
    // the summary never hands a later turn half an answer to work to.
    ...(brief ? { brief } : {}),
    status: motion.status,
    grid: motion.grid,
    fps: motion.fps,
    loop: motion.loop,
    anchor: motion.anchor,
    frameCount: motion.frames?.length ?? 0,
    videoCount: motion.videos?.length ?? 0,
    warnings: motion.inspect?.warnings ?? [],
  };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const COMMON = {
  dir: { type: "string" },
  at: { type: "string" },
  json: { type: "boolean", default: false },
  help: { type: "boolean", short: "h", default: false },
};

const OPTIONS = {
  init: {
    name: { type: "string" }, description: { type: "string" }, style: { type: "string" },
    cell: { type: "string" }, facing: { type: "string" }, force: { type: "boolean", default: false },
    purpose: { type: "string" }, asymmetric: { type: "string" }, pixel: { type: "string" }, colors: { type: "string" },
    view: { type: "string" }, set: { type: "string" }, "variant-of": { type: "string" }, variant: { type: "string" },
  },
  "set-character": {
    description: { type: "string" }, style: { type: "string" }, facing: { type: "string" },
    purpose: { type: "string" }, asymmetric: { type: "string" }, pixel: { type: "string" }, colors: { type: "string" },
    "no-pixel": { type: "boolean", default: false }, "remove-variant": { type: "string" },
    view: { type: "string" },
  },
  "add-ref": {
    id: { type: "string" }, file: { type: "string" }, role: { type: "string" }, label: { type: "string" },
    direction: { type: "string" }, layout: { type: "string" },
    prompt: { type: "string" }, model: { type: "string" }, from: { type: "string", multiple: true },
    uploaded: { type: "boolean", default: false }, "derived-from": { type: "string" }, op: { type: "string" },
  },
  "add-motion": {
    id: { type: "string" }, label: { type: "string" }, rows: { type: "string" }, cols: { type: "string" },
    fps: { type: "string" }, loop: { type: "boolean", default: false }, "no-loop": { type: "boolean", default: false },
    anchor: { type: "string" }, prompt: { type: "string" }, status: { type: "string" },
    source: { type: "string" }, kind: { type: "string" }, from: { type: "string" }, to: { type: "string" },
    direction: { type: "string" }, "restyle-of": { type: "string" }, "restyle-note": { type: "string" },
  },
  "set-motion": {
    motion: { type: "string" }, label: { type: "string" }, fps: { type: "string" },
    loop: { type: "boolean", default: false }, "no-loop": { type: "boolean", default: false },
    anchor: { type: "string" }, prompt: { type: "string" }, status: { type: "string" }, notes: { type: "string" },
    "ack-warnings": { type: "string" }, "clear-ack": { type: "boolean", default: false },
    "brief-duration": { type: "string" }, "brief-width": { type: "string" },
    "brief-interpolator": { type: "string" }, "brief-budget": { type: "string" },
    direction: { type: "string" }, "prompt-parts": { type: "string" }, source: { type: "string" },
  },
  "sheet-prompt": {
    motion: { type: "string" }, action: { type: "string" }, frames: { type: "string" }, state: { type: "string" },
    guide: { type: "boolean", default: false }, "no-guide": { type: "boolean", default: false },
  },
  "set-sheet": {
    motion: { type: "string" }, file: { type: "string" }, from: { type: "string", multiple: true },
    model: { type: "string" }, prompt: { type: "string" }, background: { type: "string" }, status: { type: "string" },
  },
  "gif-prompt": {
    motion: { type: "string" }, action: { type: "string" }, frames: { type: "string" }, state: { type: "string" },
    supersede: { type: "string" },
  },
  "set-gif": {
    motion: { type: "string" }, file: { type: "string" }, from: { type: "string", multiple: true },
    model: { type: "string" }, prompt: { type: "string" }, status: { type: "string" },
    report: { type: "string" }, uploaded: { type: "boolean", default: false },
    notes: { type: "string" }, "request-id": { type: "string" }, supersede: { type: "string" },
  },
  "set-keyframe": {
    motion: { type: "string" }, file: { type: "string" }, alpha: { type: "string" },
    from: { type: "string", multiple: true }, model: { type: "string" }, prompt: { type: "string" },
    status: { type: "string" },
  },
  "register-run": {
    motion: { type: "string" }, run: { type: "string" }, video: { type: "string" },
    repin: { type: "boolean", default: false },
  },
  "register-export": { report: { type: "string" } },
  "register-recolor": { report: { type: "string" } },
  "add-video": {
    motion: { type: "string" }, file: { type: "string" }, model: { type: "string" }, mode: { type: "string" },
    from: { type: "string", multiple: true }, prompt: { type: "string" }, duration: { type: "string" },
    status: { type: "string" }, "derived-from": { type: "string" }, op: { type: "string" },
  },
  "set-video": {
    motion: { type: "string" }, video: { type: "string" }, status: { type: "string" }, notes: { type: "string" },
  },
  "remove-motion": { motion: { type: "string" }, "of-pack": { type: "string" } },
  show: { motion: { type: "string" } },
  "facing-prompt": { layout: { type: "string" } },
  "register-facings": { report: { type: "string" }, model: { type: "string" } },
  "add-pack": {
    state: { type: "string" }, ref: { type: "string" }, id: { type: "string" }, label: { type: "string" },
    fps: { type: "string" }, items: { type: "string" }, "restyle-of": { type: "string" }, "restyle-note": { type: "string" },
  },
  "variant-prompt": { what: { type: "string" } },
  "restyle-prompt": { motion: { type: "string" } },
  library: { id: { type: "string" } },
  "add-driver": {
    motion: { type: "string" }, file: { type: "string" }, from: { type: "string" }, label: { type: "string" },
    model: { type: "string" }, prompt: { type: "string" },
  },
  "set-storyboard": {
    motion: { type: "string" }, beat: { type: "string", multiple: true }, keyframe: { type: "string", multiple: true },
    model: { type: "string" }, prompt: { type: "string" }, clear: { type: "boolean", default: false },
  },
  "storyboard-prompt": { motion: { type: "string" }, duration: { type: "string" } },
  "register-model": { report: { type: "string" } },
  "plan-moveset": { states: { type: "string" }, source: { type: "string" }, packs: { type: "boolean", default: false } },
  "items-prompt": { items: { type: "string" }, "max-cols": { type: "string" } },
  "register-items": {
    report: { type: "string" }, sheet: { type: "string" }, labels: { type: "string" },
    model: { type: "string" }, prompt: { type: "string" }, from: { type: "string", multiple: true },
  },
  "pack-prompt": { motion: { type: "string" }, action: { type: "string" } },
  "register-pack": { motion: { type: "string" }, report: { type: "string" }, video: { type: "string" }, force: { type: "boolean", default: false } },
};

function emit(values, payload, humanLines) {
  if (values.json) console.log(JSON.stringify(payload));
  else console.log(humanLines.join("\n"));
}

function readRunSummary(source) {
  const text = source === "-" ? readFileSync(0, "utf-8") : (() => {
    const path = resolve(source);
    if (!existsSync(path)) fail(`--run: file not found: ${path}`);
    return readFileSync(path, "utf-8");
  })();
  // A run that FAILED prints its `ERROR:` on stderr and nothing on stdout, so
  // the piped form (`breathe --name … --json | register-run --run -`) hands
  // this command an empty summary — said as such, not as a JSON syntax error.
  if (!text.trim()) {
    fail("--run: the run summary is empty — the command that should have written it printed nothing, which means it failed; its ERROR: line says why, and nothing was registered");
  }
  let run;
  try {
    run = JSON.parse(text);
  } catch (error) {
    fail(`--run: not valid JSON (${error.message})`);
  }
  // A loop run produces no sheet, no atlas and no GIF — asking it for them
  // would make the whole `loop` subcommand unregisterable. A sprite run is
  // still required to carry all four: a `run` summary missing its atlas is a
  // half-finished pipeline, not a new shape.
  const loopRun = run.kind === "loop" || run.kind === "transition";
  const command = run.kind === "transition" ? "transition" : loopRun ? "loop" : "run";
  for (const key of loopRun ? ["frames"] : ["frames", "sheet", "atlas", "gif"]) {
    if (run[key] === undefined) fail(`--run: the run summary has no '${key}' — is this 'sprite-sheet.mjs ${command} --json' output?`);
  }
  if (!Array.isArray(run.frames) || !run.frames.length) fail("--run: 'frames' must be a non-empty array");
  return run;
}

/**
 * A `--json` report from a file or stdin, parsed: the pack and facing
 * reports `sprite-sheet.mjs pack-split` / `split-facings` print. An empty
 * one is a command that failed, said as such.
 */
function readJsonReport(source, flag) {
  const text = source === "-" ? readFileSync(0, "utf-8") : (() => {
    const path = resolve(source);
    if (!existsSync(path)) fail(`${flag}: file not found: ${path}`);
    return readFileSync(path, "utf-8");
  })();
  if (!text.trim()) fail(`${flag}: the report is empty — the command that should have written it failed; its ERROR: line says why`);
  try {
    return JSON.parse(text);
  } catch (error) {
    return fail(`${flag}: not valid JSON (${error.message})`);
  }
}

/**
 * Run one of this script's own subcommands on the same character and
 * return its stdout. A command that registers many things at once (every
 * anchor of a facing sheet, every cell of a pack) is the single commands
 * it stands for, run in order — so each one validates and writes exactly
 * as it would by hand, and the first refusal stops the rest with its own
 * message.
 */
const SELF = fileURLToPath(import.meta.url);
let selfArgs = [];
function runSelf(args) {
  const r = spawnSync(process.execPath, [SELF, ...args, ...selfArgs], { encoding: "utf-8" });
  if (r.status !== 0) {
    fail(`${args[0]} ${args.slice(1, 3).join(" ")}: ${String(r.stderr || r.stdout || "").trim().replace(/^ERROR: /, "")}`);
  }
  if (r.stderr?.trim()) console.error(r.stderr.trim());
  return r.stdout;
}

/**
 * `--restyle-of <content set>/<motion>` (or a motion of this character):
 * the motion whose clip a new one keeps the movement of. Checked against the
 * file it names, so a restyle never points at a motion that is not there.
 */
function restyleRecord(dir, values) {
  if (values["restyle-of"] === undefined) {
    if (values["restyle-note"] !== undefined) fail("--restyle-note: name the motion with --restyle-of <content set>/<motion>");
    return {};
  }
  const raw = String(values["restyle-of"]).trim();
  const slash = raw.lastIndexOf("/");
  const contentSet = slash > 0 ? raw.slice(0, slash) : null;
  const motionId = slash > 0 ? raw.slice(slash + 1) : raw;
  const path = contentSet ? resolve(dir, "..", contentSet, "project.json") : projectPath(dir);
  let sprite;
  try {
    sprite = JSON.parse(readFileSync(path, "utf-8")).sprite;
  } catch {
    fail(`--restyle-of: no character '${contentSet ?? basename(dir)}' (${path})`);
  }
  const source = (sprite?.motions ?? []).find((m) => m.id === motionId);
  if (!source) fail(`--restyle-of: '${contentSet ?? basename(dir)}' has no motion '${motionId}'`);
  if (!(source.videos ?? []).some((v) => v.status === "ready")) fail(`--restyle-of: '${raw}' has no ready clip to keep the movement of`);
  const note = values["restyle-note"] === undefined ? "" : String(values["restyle-note"]).trim();
  return { restyleOf: { ...(contentSet ? { contentSet } : {}), motion: motionId, ...(note ? { note } : {}) } };
}

/**
 * The move set defaults (0.6.0): how each common state is best made, its
 * frames, rate and looping, and what it costs. A clip is the smoother
 * source (the model draws the in-betweens); a sheet the cheaper one, and the
 * better one for poses whose timing is the point. Prices: a 2048-wide sheet
 * ≈ $0.13, a 4 s 480p Seedance clip ≈ $0.83, a 4 s 720p pack clip of all
 * eight facings ≈ $1.87 (fal's formula, 2026-10-30).
 */
const MOVESET = {
  idle: { source: "video", loop: true, fps: 12, frames: 12, pinned: true },
  walk: { source: "video", loop: true, fps: 12, frames: 12 },
  // fast: an 8-way pack of it lost its diagonals or its grid in 6 of 6 takes (2026-10-30)
  run: { source: "video", loop: true, fps: 12, frames: 10, fast: true },
  jump: { source: "sheet", loop: false, fps: 10, frames: 8 },
  attack: { source: "video", loop: false, fps: 12, frames: 12, pinned: true },
  hurt: { source: "sheet", loop: false, fps: 10, frames: 6 },
  death: { source: "sheet", loop: false, fps: 10, frames: 8 },
  cast: { source: "video", loop: false, fps: 12, frames: 12, pinned: true },
  guard: { source: "sheet", loop: false, fps: 10, frames: 6 },
  victory: { source: "video", loop: false, fps: 12, frames: 12, pinned: true },
};
const MOVESET_PRICE = { sheet: 0.13, video: 0.83, pack: 1.87 };

/** A model's animations, newer ones replacing older ones of the same id. */
function mergeAnimations(current, added) {
  const out = current.filter((a) => !added.some((b) => b.id === a.id));
  return [...out, ...added];
}

/** A reference's file, by its ref id — for the attach lines printed to a human. */
function refUri(doc, refId) {
  const ref = doc.sprite.refs.find((r) => r.id === refId);
  const asset = ref ? doc.assets.find((a) => a.id === ref.asset) : null;
  return asset?.uri ?? refId;
}

/**
 * The `--json` report of `sprite-sheet.mjs export` or `rive`, from a file or
 * stdin. An export that FAILED prints its `ERROR:` on stderr and nothing on
 * stdout, so the documented pipe hands this command an empty report — which
 * is said as such, pointing at the line that explains it.
 */
function readExportReport(source) {
  const text = source === "-" ? readFileSync(0, "utf-8") : (() => {
    const path = resolve(source);
    if (!existsSync(path)) fail(`--report: file not found: ${path}`);
    return readFileSync(path, "utf-8");
  })();
  if (!text.trim()) {
    fail("--report: the report is empty — the export printed nothing on stdout, which means it failed; its ERROR: line above says why, and nothing was registered");
  }
  let report;
  try {
    report = JSON.parse(text);
  } catch (error) {
    fail(`--report: not valid JSON (${error.message}) — pass the --json output of sprite-sheet.mjs export or rive`);
  }
  if (!report || (report.kind !== "export" && report.kind !== "rive")) {
    fail(`--report: expected the --json report of sprite-sheet.mjs export or rive (kind export or rive), got kind '${report?.kind}'`);
  }
  if (typeof report.out !== "string" || !report.out) fail("--report: the report names no output file ('out')");
  if (!Array.isArray(report.frames) || !report.frames.length) fail("--report: the report lists no frames");
  return report;
}

/** The uris of a list of frame asset ids, as project.json records them. */
function frameUris(doc, ids) {
  return ids.map((id) => doc.assets.find((a) => a.id === id)?.uri ?? null);
}

/** A number the report carried, or undefined — metadata keeps only real readings. */
const reported = (value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

/**
 * `<motion>-export-<format>`: one file `sprite-sheet.mjs export` made from a
 * ready motion. Its parent is every frame it was made of — which must be the
 * frames registered NOW, or the edge would describe pictures the file does
 * not contain.
 */
function registerMotionExport(doc, dir, report, now) {
  const motion = findMotion(doc, String(report.motion), "--report motion");
  const format = String(report.format);
  const spec = EXPORT_SPECS[format];
  if (!spec) fail(`--report: format '${format}' is not one export writes (${Object.keys(EXPORT_SPECS).join(", ")})`);
  const id = exportAssetId(motion.id, format);
  const current = motion.exports?.[format];
  if (current && current !== id) {
    fail(`--report: ${motion.id} already ships ${format} as ${current} — that file is the deliverable; nothing to register`);
  }
  const uri = toUri(dir, report.out, "--report out");
  const file = requireFile(dir, uri, "--report out");

  const expected = frameUris(doc, motion.frames ?? []);
  const got = report.frames.map((path) => toUri(dir, String(path), "--report frames"));
  if (got.length !== expected.length || got.some((u, i) => u !== expected[i])) {
    fail(`--report: the export was made from ${got.length} frames that are not the frames registered for '${motion.id}' (${expected.length}) — export it again from the motion as it is registered now`);
  }

  const size = fileSize(file);
  const metadata = {
    width: reported(report.width),
    height: reported(report.height),
    fps: reported(report.fps),
    duration: reported(report.duration),
    frames: reported(report.frameCount),
    repeat: reported(report.repeat),
    scale: reported(report.scale),
    ...(typeof report.background === "string" ? { background: report.background } : {}),
    ...(shadowSettings(report.shadow) ? { shadow: shadowSettings(report.shadow) } : {}),
    ...(spec.container ? { container: spec.container } : {}),
    size,
  };
  for (const key of Object.keys(metadata)) if (metadata[key] === undefined) delete metadata[key];

  upsertAsset(doc, {
    id, type: spec.type, uri, name: `${motion.id} export (${format})`,
    metadata, createdAt: now, status: "ready",
  }, `motion '${motion.id}'`);
  setEdge(doc, edge(id, motion.frames, operation("derive", now, {
    tool: TOOL,
    step: "export",
    format,
    repeat: reported(report.repeat),
    scale: reported(report.scale),
    background: typeof report.background === "string" ? report.background : undefined,
    shadow: shadowSettings(report.shadow),
  }, motion.frames)));
  motion.exports = { ...(motion.exports ?? {}), [format]: id };
  return { motion: motion.id, format, asset: id, uri, metadata };
}

/** The shadow a report says it cast — the settings, not where it landed —
 *  or undefined when it cast none. */
function shadowSettings(value) {
  if (!value || typeof value !== "object") return undefined;
  const settings = {
    squash: finiteNumber(value.squash),
    shear: finiteNumber(value.shear),
    opacity: finiteNumber(value.opacity),
    blur: finiteNumber(value.blur),
    color: typeof value.color === "string" && /^#[0-9a-f]{6}$/.test(value.color) ? value.color : undefined,
  };
  return Object.values(settings).every((v) => v !== undefined) ? settings : undefined;
}

/**
 * The frames a character-wide export was made from, checked against the
 * frames registered NOW for the motions it names — or refused, because the
 * edge would describe pictures the file does not contain.
 */
function characterExportFrames(doc, dir, report, again) {
  const motionIds = Array.isArray(report.motions) ? report.motions.map((m) => String(m?.id ?? m)) : [];
  if (!motionIds.length) fail("--report: the report lists no motions");
  const motions = motionIds.map((motionId) => {
    const motion = findMotion(doc, motionId, "--report motions");
    if (motion.status !== "ready") fail(`--report: '${motionId}' is not ready (${motion.status})`);
    return motion;
  });
  const frameIds = motions.flatMap((motion) => motion.frames ?? []);
  const expected = frameUris(doc, frameIds);
  const got = report.frames.map((path) => toUri(dir, String(path), "--report frames"));
  if (got.length !== expected.length || got.some((u, i) => u !== expected[i])) {
    fail(`--report: the file holds ${got.length} frames that are not the frames registered for ${motionIds.join(", ")} (${expected.length}) — ${again}`);
  }
  return { motionIds, motions, frameIds };
}

/**
 * `<character>-export-aseprite`: every sprite motion of the character on one
 * sheet, one frame tag each (`sprite-sheet.mjs export <characterDir> --format
 * aseprite`). Filed like the `.riv`: on the character (`sprite.exports
 * .aseprite`), hung off every frame on the sheet, its motions in
 * `params.motions` so a later register-run or remove-motion retires it.
 */
function registerCharacterAseprite(doc, dir, report, now) {
  const character = basename(resolve(dir));
  const id = `${character}-export-aseprite`;
  const uri = toUri(dir, report.out, "--report out");
  const file = requireFile(dir, uri, "--report out");
  const { motionIds, motions, frameIds } = characterExportFrames(doc, dir, report, "export it again");
  const shadow = shadowSettings(report.shadow);
  const metadata = {
    width: reported(report.sheet?.w),
    height: reported(report.sheet?.h),
    frames: reported(report.frameCount) ?? frameIds.length,
    motionCount: motions.length,
    scale: reported(report.scale),
    ...(shadow ? { shadow } : {}),
    container: "zip",
    size: fileSize(file),
  };
  for (const key of Object.keys(metadata)) if (metadata[key] === undefined) delete metadata[key];
  upsertAsset(doc, {
    id, type: "image", uri, name: `${doc.sprite.character?.name ?? character} (aseprite)`,
    metadata, createdAt: now, status: "ready",
  }, CHARACTER_OWNER);
  const tags = (Array.isArray(report.tags) ? report.tags : [])
    .filter((t) => t && typeof t.name === "string" && Number.isInteger(t.from) && Number.isInteger(t.to))
    .map((t) => ({ name: t.name, from: t.from, to: t.to }));
  setEdge(doc, edge(id, frameIds, operation("derive", now, {
    tool: TOOL,
    step: "export",
    format: "aseprite",
    scale: reported(report.scale),
    shadow,
    motions: motionIds,
    ...(tags.length ? { tags } : {}),
  }, frameIds)));
  doc.sprite.exports = { ...(doc.sprite.exports ?? {}), aseprite: id };
  return { format: "aseprite", scope: "character", asset: id, uri, motions: motionIds, metadata };
}

/**
 * `<character>-export-riv`: the whole character as one `.riv`. It belongs to
 * the character, not to a motion (`sprite.exports.riv`), and hangs off every
 * frame it embeds; `params.motions` is what a later `register-run` or
 * `remove-motion` reads to know the file no longer describes the frames.
 */
function registerRiv(doc, dir, report, now) {
  const character = basename(resolve(dir));
  const id = `${character}-export-riv`;
  const uri = toUri(dir, report.out, "--report out");
  const file = requireFile(dir, uri, "--report out");
  const { motionIds, motions, frameIds } = characterExportFrames(doc, dir, report, "run rive again");

  const metadata = {
    width: reported(report.artboard?.width),
    height: reported(report.artboard?.height),
    // What the file EMBEDS — a loop goes in resampled, so this can be far
    // fewer than the frames it was made from (those are the edge's inputs).
    frames: reported(report.frameCount) ?? frameIds.length,
    // Motions a user plays; the clips between loops are counted apart.
    motionCount: motions.filter((m) => m.kind !== "transition").length,
    transitionCount: motions.filter((m) => m.kind === "transition").length,
    images: ["webp", "webp-lossless", "png"].includes(report.images) ? report.images : "png",
    estimatedDecodeBytes: reported(report.estimatedDecodeBytes),
    container: "riv",
    size: fileSize(file),
  };
  for (const key of Object.keys(metadata)) if (metadata[key] === undefined) delete metadata[key];

  upsertAsset(doc, {
    id, type: "image", uri, name: `${doc.sprite.character?.name ?? character} (rive)`,
    metadata, createdAt: now, status: "ready",
  }, CHARACTER_OWNER);
  // Each motion as the file plays it — the rate and size it was resampled
  // to — so nobody reads the source frames' 60 fps and 512 px into the .riv.
  const sampled = (Array.isArray(report.motions) ? report.motions : [])
    .filter((m) => m && typeof m === "object")
    .map((m) => ({
      motion: String(m.id),
      frames: reported(m.frames),
      fps: reported(m.fps),
      width: reported(m.width),
      height: reported(m.height),
    }));
  setEdge(doc, edge(id, frameIds, operation("derive", now, {
    tool: TOOL,
    step: "rive",
    images: metadata.images,
    motions: motionIds,
    ...(sampled.length ? { sampled } : {}),
    stateMachine: riveMachineRecord(report.stateMachine),
  }, frameIds)));
  doc.sprite.exports = { ...(doc.sprite.exports ?? {}), riv: id };

  // What `rive` measured for a loop cut before `loop` recorded its crop: kept
  // on the motion, so the Export tab quotes the plan the script follows (it
  // cannot decode a clip) and the next export reuses it. A recorded crop and
  // scale win and are never overwritten; an unknown one erases nothing.
  const measured = [];
  for (const entry of Array.isArray(report.motions) ? report.motions : []) {
    const clip = measuredClip(entry?.clip);
    if (!clip) continue;
    const motion = motions.find((m) => m.id === String(entry.id));
    if (!motion || motion.kind !== "loop" || finiteNumber(motion.inspect?.scale) > 0) continue;
    motion.clip = clip;
    measured.push(motion.id);
  }
  return { format: "riv", asset: id, uri, motions: motionIds, metadata, ...(measured.length ? { measured } : {}) };
}

/**
 * What a developer — and the viewer's Rive preview — drives the file with:
 * the machine's name, the hub, the number input and what each of its values
 * means, and the one-shot triggers. Taken from the report's inputs; nothing
 * the report does not state is invented. Undefined when the report names no
 * machine.
 */
function riveMachineRecord(machine) {
  if (!machine || typeof machine !== "object" || typeof machine.name !== "string") return undefined;
  const inputs = Array.isArray(machine.inputs) ? machine.inputs.filter((i) => i && typeof i.name === "string") : [];
  const number = inputs.find((i) => i.type === "number");
  return {
    name: machine.name,
    hub: typeof machine.hub === "string" ? machine.hub : null,
    number: number
      ? {
        name: number.name,
        default: finiteNumber(number.default) ?? 0,
        values: (Array.isArray(number.values) ? number.values : [])
          .filter((v) => v && typeof v.motion === "string" && finiteNumber(v.value) !== undefined)
          .map((v) => ({ value: finiteNumber(v.value), motion: v.motion })),
      }
      : null,
    triggers: inputs
      .filter((i) => i.type === "trigger" && typeof i.motion === "string")
      .map((i) => ({ name: i.name, motion: i.motion })),
  };
}

/** A measured `{ scale, origin, from: "measured" }` off a rive report, or
 *  undefined — never a partial record. */
function measuredClip(value) {
  if (!value || typeof value !== "object" || value.from !== "measured") return undefined;
  const scale = finiteNumber(value.scale);
  if (!(scale > 0)) return undefined;
  const x = finiteNumber(value.origin?.x);
  const y = finiteNumber(value.origin?.y);
  return { scale, origin: x !== undefined && y !== undefined ? { x, y } : null, from: "measured" };
}

function main() {
  const argv = process.argv.slice(2);
  if (!argv.length || argv[0] === "--help" || argv[0] === "-h") {
    console.log(USAGE);
    process.exit(0);
  }
  const command = argv[0];
  if (!SUBCOMMANDS.includes(command)) {
    console.error(`ERROR: unknown subcommand '${command}'. Expected one of: ${SUBCOMMANDS.join(", ")}`);
    console.error(USAGE);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = parseArgs({
      args: argv.slice(1),
      options: { ...COMMON, ...OPTIONS[command] },
      allowPositionals: false,
      strict: true,
    });
  } catch (error) {
    fail(`${command}: ${error.message}`);
  }
  const values = parsed.values;
  if (values.help) {
    console.log(USAGE);
    process.exit(0);
  }

  const dir = resolve(values.dir ?? process.cwd());
  const now = values.at === undefined
    ? Date.now()
    : num(values.at, "--at", { integer: true, min: 0 });
  // Every sub-run works on this character, at this pinned time when one is.
  selfArgs = ["--dir", dir, ...(values.at === undefined ? [] : ["--at", String(values.at)])];

  const loop = (fallback) => {
    if (values.loop && values["no-loop"]) fail("--loop and --no-loop are mutually exclusive");
    if (values.loop) return true;
    if (values["no-loop"]) return false;
    return fallback;
  };

  switch (command) {
    case "init": {
      const name = requireFlag(values.name, "--name");
      const path = projectPath(dir);
      if (existsSync(path) && !values.force) fail(`${path} already exists — pass --force to overwrite it`);
      // `init` is the first command of a character, so the character directory
      // is routinely still an idea. Creating it here is the whole reason this
      // subcommand can be the first thing an agent runs; every other
      // subcommand loads an existing project and so cannot reach a missing
      // directory.
      try {
        mkdirSync(dir, { recursive: true });
      } catch (error) {
        fail(`--dir: cannot create the character directory ${dir}: ${error.message}`);
      }
      // A variant starts from its original: the same style sentence, cell,
      // camera, facing and route — and says what is different about it.
      let original = null;
      if (values["variant-of"] !== undefined) {
        const from = String(values["variant-of"]).trim();
        const path = resolve(dir, "..", from, "project.json");
        if (!from || !existsSync(path)) fail(`--variant-of: no character '${from}' beside ${dir} (a sibling content set with a project.json)`);
        if (resolve(dir, "..", from) === dir) fail("--variant-of: a character cannot be a variant of itself");
        if (!values.variant || !String(values.variant).trim()) fail("--variant: say what is different about this one (\"a purple witch outfit with a pointed hat\")");
        try {
          original = { contentSet: from, sprite: JSON.parse(readFileSync(path, "utf-8")).sprite };
        } catch (error) {
          fail(`--variant-of: ${path} is not a readable project (${error.message})`);
        }
        if (original.sprite?.set === "props") fail("--variant-of: a props set has no outfit to change");
      } else if (values.variant !== undefined) {
        fail("--variant: name the original with --variant-of <content set>");
      }
      const base = original?.sprite?.character ?? null;
      if (base) {
        for (const key of ["style", "description", "facing", "purpose", "view", "asymmetric"]) {
          if (values[key] === undefined && base[key] !== undefined) values[key] = base[key];
        }
        if (values.cell === undefined && base.cell) values.cell = `${base.cell.width}x${base.cell.height}`;
        if (values.pixel === undefined && base.pixel?.logicalHeight) values.pixel = String(base.pixel.logicalHeight);
      }
      const cell = values.cell ? parseCell(values.cell, "--cell") : { ...DEFAULT_CELL };
      // A side view faces right unless told otherwise. A picture brought to
      // life (route A) faces whatever way it was drawn — usually the viewer —
      // so nothing is recorded rather than a side nobody chose.
      const animate = values.purpose === "animate";
      // A props set is a family of items, not a figure: it faces nowhere.
      const props = values.set === undefined ? false : oneOf(values.set, ["character", "props"], "--set") === "props";
      if (props && values.facing !== undefined) fail("--facing: a props set holds items, which face nowhere");
      const facing = values.facing === undefined
        ? (animate || props ? undefined : "right")
        : oneOf(values.facing, FACINGS, "--facing");
      const doc = {
        $schema: SCHEMA,
        title: name,
        composition: {
          settings: {
            width: cell.width,
            height: cell.height,
            fps: DEFAULT_FPS,
            aspectRatio: aspectRatio(cell.width, cell.height),
          },
          tracks: [],
          transitions: [],
        },
        assets: [],
        provenance: [],
        sprite: {
          version: 1,
          ...(props ? { set: "props", items: [] } : {}),
          character: {
            name,
            description: values.description ?? "",
            style: values.style ?? "",
            cell,
            ...(facing ? { facing } : {}),
            ...(original ? { variantOf: { contentSet: original.contentSet, note: String(values.variant).trim() } } : {}),
          },
          refs: [],
          motions: [],
        },
      };
      const notes = applyCharacterFlags(doc, doc.sprite.character, values);
      saveProject(dir, doc);
      const summary = summarize(doc, dir);
      emit(values, summary, [`created ${path} for ${name} (${cell.width}x${cell.height})`]);
      for (const note of notes) console.error(note);
      break;
    }

    case "set-character": {
      // The first writer of description / style / facing after init, and the
      // writer of the 0.5.0 route, pixel spec and asymmetry lock. Only the
      // flags given change; everything else is left as it is.
      const doc = loadProject(dir);
      const character = doc.sprite.character && typeof doc.sprite.character === "object"
        ? doc.sprite.character
        : fail("the 'sprite' sidecar has no character");
      if (values.description !== undefined) character.description = values.description;
      if (values.style !== undefined) character.style = values.style;
      if (values.facing !== undefined) character.facing = oneOf(values.facing, FACINGS, "--facing");
      const notes = applyCharacterFlags(doc, character, values);
      saveProject(dir, doc);
      emit(values, doc.sprite.character, [
        `${character.name}: ${[
          character.purpose ? `purpose ${character.purpose}` : null,
          character.facing ? `facing ${character.facing}` : null,
          character.pixel ? `pixel art, ${character.pixel.logicalHeight} px tall${character.pixel.colors ? `, ${character.pixel.colors} colours` : ""}${character.pixel.palette ? " (palette pinned)" : ""}` : null,
          character.asymmetric ? `asymmetric: ${character.asymmetric}` : null,
        ].filter(Boolean).join(" · ") || "updated"}`,
      ]);
      for (const note of notes) console.error(note);
      break;
    }

    case "add-ref": {
      const doc = loadProject(dir);
      const id = requireFlag(values.id, "--id");
      const role = oneOf(requireFlag(values.role, "--role"), REF_ROLES, "--role");
      const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
      const file = requireFile(dir, uri, "--file");
      const label = values.label ?? titleCase(id);
      const assetId = `ref-${id}`;
      // An anchor is one pose facing one way, and the character's direction
      // set is read off the anchors — so it needs its direction, holds it
      // alone, and no other role carries one.
      const direction = directionFlag(values);
      if (role === "anchor") {
        if (direction === undefined) fail(`--direction: an anchor faces one direction — pass --direction ${DIRECTIONS.join("|")}`);
        const taken = doc.sprite.refs.find((r) => r.id !== id && r.role === "anchor" && r.direction === direction);
        if (taken) fail(`--direction: '${taken.id}' is already the ${direction} anchor — there is one anchor per direction; re-register --id ${taken.id} to replace it`);
      } else if (direction !== undefined) {
        fail(`--direction: only an anchor faces one direction (--role anchor) — a ${role} is not one pose`);
      }
      // A facing sheet IS its layout: which direction each cell faces.
      let layout;
      if (role === "directions") {
        try {
          layout = facingLayout(requireFlag(values.layout, "--layout"));
        } catch (error) {
          fail(error.message);
        }
      } else if (values.layout !== undefined) {
        fail(`--layout: only a facing sheet (--role directions) has a layout`);
      }
      // Every origin refusal lives in here, so building the edge first means a
      // rejected flag combination exits before the document is touched at all.
      const provenance = refEdge(doc, values, id, now);

      upsertAsset(doc, {
        id: assetId, type: "image", uri, name: label,
        metadata: imageMetadata(file, "--file"),
        createdAt: now, status: "ready", tags: ["ref"],
      }, `ref '${id}'`);
      setEdge(doc, provenance);

      const existing = doc.sprite.refs.findIndex((r) => r.id === id);
      const entry = {
        id, asset: assetId, role, label,
        ...(role === "anchor" ? { direction } : {}),
        ...(layout ? { layout } : {}),
      };
      if (existing === -1) doc.sprite.refs.push(entry);
      else doc.sprite.refs[existing] = entry;

      saveProject(dir, doc);
      emit(values, summarize(doc, dir), [`registered ${assetId} → ${uri}`]);
      // On stderr, after the write: every caller passes --json.
      const asymmetric = doc.sprite.character?.asymmetric;
      if (role === "anchor" && typeof asymmetric === "string" && asymmetric.trim()) {
        console.error(`note: ${doc.sprite.character.name} is asymmetric ("${asymmetric.trim()}"). ${SIDE_GEOMETRY[direction]} Look at this anchor and check every side-specific detail sits on that side before a sheet uses it.`);
      }
      // A breathe warped from this reference shows the picture it had then.
      for (const breathed of doc.sprite.motions.filter((m) => m.source === "breathe" && m.breathe?.still === assetId)) {
        if (breatheStaleness(doc, breathed)) {
          console.error(`note: ${breathed.id} was breathed from ${assetId} before this — it still shows that picture. If the picture changed, breathe it again from ${uri} (sprite-sheet.mjs breathe … --name ${breathed.id}) and register it; show lists it as stale until then`);
        }
      }
      break;
    }

    case "add-motion": {
      const doc = loadProject(dir);
      const kind = values.kind === undefined
        ? undefined
        : oneOf(values.kind, MOTION_KINDS, "--kind");
      if (kind === "transition") {
        if (values.direction !== undefined) fail("--direction: a transition joins two loops and faces whatever they face — it takes no direction of its own");
        const motion = transitionMotion(doc, values);
        doc.sprite.motions.push(motion);
        saveProject(dir, doc);
        emit(values, motion, [`added transition ${motion.id} (${motion.from} → ${motion.to})`]);
        break;
      }
      if (values.from !== undefined || values.to !== undefined) {
        fail("--from / --to: only a --kind transition goes from one loop to another");
      }
      const direction = directionFlag(values);
      const id = requireFlag(values.id, "--id");
      if (doc.sprite.motions.some((m) => m.id === id)) {
        fail(`--id: motion '${id}' already exists — use set-motion to change it`);
      }
      // A loop has no grid — its frames are a sequence, not cells of a sheet —
      // so the two flags a sprite motion cannot do without become optional and
      // land on the 1x1 that `register-run` will confirm. A breathe has no
      // generated sheet either: its grid is the atlas `breathe --name` packs,
      // which register-run writes when the frames land. Everything else about
      // a sprite motion is untouched.
      const isLoop = kind === "loop";
      // A cutscene is a clip and nothing else: no grid, no frames, played once.
      const isCutscene = kind === "cutscene";
      // A mirror plays on its source's grid, at its source's rate, and the
      // run that flips it says both: register-run takes them from it.
      const timedByRun = RUN_TIMED_SOURCES.includes(values.source);
      const gridFromRun = isLoop || timedByRun || isCutscene;
      const gridSide = (flag, raw) => (gridFromRun
        ? num(raw, flag, { integer: true, min: 1, fallback: 1 })
        : num(requireFlag(raw, flag), flag, { integer: true, min: 1 }));
      const motion = {
        id,
        label: values.label ?? titleCase(id),
        ...(direction ? { direction } : {}),
        prompt: values.prompt ?? "",
        ...(kind ? { kind } : {}),
        grid: {
          rows: gridSide("--rows", values.rows),
          cols: gridSide("--cols", values.cols),
        },
        // A breathe is timed by its run as well (`breathe --fps`), and a
        // mirror by its source; register-run takes the rate from the run.
        // Until then it reads as the rate a breathe plays at by default.
        fps: timedByRun || isCutscene
          ? num(values.fps, "--fps", { min: 1, fallback: values.source === "breathe" ? BREATHE_FPS : isCutscene ? 24 : DEFAULT_FPS })
          : num(requireFlag(values.fps, "--fps"), "--fps", { min: 1 }),
        // A loop that plays once is a contradiction in terms, so that is the
        // default here — --no-loop can still say otherwise.
        loop: isCutscene ? (values.loop === true) : loop(isLoop),
        anchor: oneOf(values.anchor ?? "bottom", ANCHORS, "--anchor"),
        status: oneOf(values.status ?? "planned", MOTION_STATUSES, "--status"),
        // Absent is the honest default: it means "sheet", and every motion
        // made before the video source existed says nothing at all. A loop is
        // the exception — its frames can only come from a clip.
        ...(values.source === undefined
          ? (isLoop || isCutscene ? { source: "video" } : {})
          : { source: oneOf(values.source, MOTION_SOURCES, "--source") }),
        frames: [],
        videos: [],
        ...restyleRecord(dir, values),
      };
      doc.sprite.motions.push(motion);
      saveProject(dir, doc);
      emit(values, motion, [`added motion ${id} (${motion.grid.rows}x${motion.grid.cols} @ ${motion.fps}fps)${motion.restyleOf ? `, a restyle of ${motion.restyleOf.contentSet ? `${motion.restyleOf.contentSet}/` : ""}${motion.restyleOf.motion}` : ""}`]);
      break;
    }

    case "set-motion": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      // How the frames WILL be obtained, said again before any exist — the
      // way out of a planned mirror an asymmetric character refuses. Once
      // frames are registered the source describes them, and only the run
      // that replaces them may change it (register-run corrects it).
      const sourceNotes = [];
      if (values.source !== undefined) {
        const source = oneOf(values.source, MOTION_SOURCES, "--source");
        if (motion.kind === "loop" || motion.kind === "transition") {
          fail(`--source: '${motion.id}' is a ${motion.kind} — its frames come from a clip, whatever is said here`);
        }
        const frameCount = (motion.frames ?? []).length;
        if (frameCount) {
          fail(`--source: '${motion.id}' has ${frameCount} frames made by ${motion.source ?? "sheet"}${motion.mirrorOf ? ` (${motion.mirrorOf} flipped)` : ""} — the source says how those frames were made, and a run of another kind corrects it when it is registered. To draw it from scratch instead: remove-motion --motion ${motion.id}, add it again with --source ${source}`);
        }
        // A breathe or a mirror was planned with no grid, rate or loop of its
        // own — its run brings them. A side that is drawn or shot instead
        // needs them from somebody: said below, once the flags given in this
        // same call are in.
        const was = motion.source;
        if (RUN_TIMED_SOURCES.includes(was) && (source === "sheet" || source === "video")) {
          const timed = values.fps !== undefined || values.loop || values["no-loop"];
          sourceNotes.push(() => `note: ${motion.id} was planned as a ${was}, whose run brings the grid${timed ? "" : ", the rate and the loop"} — ${source === "sheet" ? "sheet-prompt --frames <n> draws the grid" : "from-video brings the grid"}${timed ? "" : `; the ${motion.fps} fps and loop=${motion.loop} here are placeholders: set-motion --fps <n> --loop|--no-loop`}`);
        }
        if (source === "sheet" && motion.source === undefined) {
          // Absent already means sheet; a 0.4.x motion stays byte for byte.
        } else {
          motion.source = source;
        }
        // Each source's record goes with it; a planned motion has none, but
        // a hand-edited file might.
        if (source !== "mirror") delete motion.mirrorOf;
        if (source !== "breathe") delete motion.breathe;
        if (source !== "sheet") delete motion.slice;
      }
      // Prompt parts record how a SHEET prompt was built. A breathe or a
      // mirror is drawn from no prompt: the loader drops parts on one, so
      // writing them would store something nobody can read back.
      if (values["prompt-parts"] !== undefined && (motion.source === "breathe" || motion.source === "mirror")) {
        fail(`--prompt-parts: '${motion.id}' is a ${motion.source} motion — its frames are made from ${motion.source === "mirror" ? "another motion's frames" : "one still"}, not drawn from a prompt${(motion.frames ?? []).length ? "" : `; to draw it instead, set-motion --motion ${motion.id} --source sheet first`}`);
      }
      if (values.label !== undefined) motion.label = values.label;
      if (values.fps !== undefined) motion.fps = num(values.fps, "--fps", { min: 1 });
      motion.loop = loop(motion.loop);
      if (values.anchor !== undefined) motion.anchor = oneOf(values.anchor, ANCHORS, "--anchor");
      // A prompt and the parts that built it travel together: parts with the
      // prompt they built (what `sheet-prompt` records), or a prompt alone —
      // written by hand, so any parts on file no longer describe it.
      if (values["prompt-parts"] !== undefined) {
        recordPromptParts(motion, values["prompt-parts"], values.prompt);
      } else if (values.prompt !== undefined) {
        motion.prompt = values.prompt;
        delete motion.promptParts;
      }
      if (values.status !== undefined) motion.status = oneOf(values.status, MOTION_STATUSES, "--status");
      if (values.notes !== undefined) motion.notes = values.notes;
      const directionNotes = [];
      const direction = directionFlag(values);
      if (direction !== undefined) {
        if (motion.nb3 && direction !== NB3_FACING[motion.nb3.direction]) {
          fail(`--direction: '${motion.id}' is a native ${motion.nb3.direction} row. Import a new row to change its facing.`);
        }
        // A mirror faces the other side from its source, by construction.
        const source = motion.source === "mirror" ? doc.sprite.motions.find((m) => m.id === motion.mirrorOf) : null;
        if (source && MIRRORED[source.direction] && MIRRORED[source.direction] !== direction) {
          fail(`--direction: '${motion.id}' is a mirror of ${source.id}, which faces ${source.direction} — it faces ${MIRRORED[source.direction]}`);
        }
        if (motion.direction !== direction) {
          for (const mirror of doc.sprite.motions.filter((m) => m.source === "mirror" && m.mirrorOf === motion.id)) {
            directionNotes.push(`note: ${mirror.id} mirrors ${motion.id} and faces ${mirror.direction ?? "no direction"} — check it still faces the other side`);
          }
        }
        motion.direction = direction;
      }

      // Acknowledging warnings is a statement about a measurement, so it can
      // only be made when there is one, and it has to carry the sentence the
      // user reads next to the dimmed badge — an empty reason would dim the
      // warning and explain nothing.
      if (values["ack-warnings"] !== undefined && values["clear-ack"]) {
        fail("--ack-warnings and --clear-ack are mutually exclusive");
      }
      if (values["ack-warnings"] !== undefined) {
        const reason = String(values["ack-warnings"]).trim();
        if (!reason) fail("--ack-warnings: a reason is required — the user reads it on the stage");
        if (!motion.inspect) {
          fail(`--ack-warnings: motion '${motion.id}' has no inspect report to acknowledge — run register-run first`);
        }
        motion.inspect = { ...motion.inspect, acknowledged: { reason, at: now } };
      }
      if (values["clear-ack"] && motion.inspect) delete motion.inspect.acknowledged;

      // The interview's answers. They are the one thing on a motion that is
      // not the agent's to decide — a loop's size, its length and who invents
      // its in-betweens are the user's money — and `add-video` refuses the
      // paid clip until they are here.
      const briefLines = setLoopBrief(motion, values, now);

      saveProject(dir, doc);
      emit(values, motion, [`${motion.id}: ${motion.status}, ${motion.fps}fps, loop=${motion.loop}`]);
      // After the write, and on stderr: every caller of this command passes
      // --json, so a line routed through `emit` would be swallowed by it.
      for (const line of [...briefLines, ...directionNotes, ...sourceNotes.map((note) => note())]) console.error(line);
      break;
    }

    case "sheet-prompt": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind === "loop" || motion.kind === "transition") {
        fail(`sheet-prompt: '${motion.id}' is a ${motion.kind} — its frames come from a clip, and there is no grid to draw`);
      }
      if (motion.source === "breathe" || motion.source === "mirror") {
        const made = (motion.frames ?? []).length;
        fail(`sheet-prompt: '${motion.id}' is a ${motion.source} motion — its frames are made from ${motion.source === "mirror" ? "another motion's frames" : "one still"}, not drawn from a prompt. ${made
          ? `Its ${made} frames were made that way; to draw it instead, remove-motion --motion ${motion.id} and add it again with --source sheet`
          : `To draw it instead (a mirror an asymmetric character refuses, say): set-motion --motion ${motion.id} --source sheet, then sheet-prompt`}`);
      }
      const action = requireFlag(values.action, "--action");
      if (values.guide && values["no-guide"]) fail("--guide and --no-guide are mutually exclusive");
      const guide = values.guide ? true : values["no-guide"] ? false : GUIDE_DEFAULT;
      const state = values.state === undefined ? undefined : oneOf(values.state, [...SHEET_STATES, "generic"], "--state");
      let grid = motion.grid;
      if (values.frames !== undefined) {
        const frames = num(values.frames, "--frames", { integer: true, min: 1 });
        try {
          grid = sheetGrid(frames);
        } catch (error) {
          fail(error.message);
        }
      }
      const rhythm = rhythmSheet(doc, dir, motion);
      let built;
      try {
        built = buildSheetPrompt({
          character: doc.sprite.character, motion: { ...motion, grid }, refs: doc.sprite.refs, action, state, guide,
          rhythm: rhythm?.direction ?? null,
        });
      } catch (error) {
        fail(`sheet-prompt: ${error.message}`);
      }
      const frameCount = grid.rows * grid.cols;
      const notes = [];
      if (frameCount < 2) {
        fail(`sheet-prompt: '${motion.id}' is planned as ${grid.cols}x${grid.rows} — one frame is a still, not a sheet. Say how many frames it draws: --frames ${SHEET_FRAME_COUNTS.join("|")}`);
      }
      // The grid the prompt draws is the grid `run --rows --cols` slices, so
      // the two change together.
      if (grid.rows !== motion.grid.rows || grid.cols !== motion.grid.cols) {
        if (motion.frames?.length) {
          notes.push(`note: ${motion.id} is now ${grid.cols} columns × ${grid.rows} rows; its ${motion.frames.length} registered frames are from the old ${motion.grid.cols} × ${motion.grid.rows} sheet until the next run`);
        }
        motion.grid = { rows: grid.rows, cols: grid.cols };
      }
      const recommended = RECOMMENDED_FRAMES[built.state];
      if (recommended && recommended !== frameCount) {
        notes.push(`note: ${built.state} reads best at ${recommended} frames (${sheetGrid(recommended).cols} columns × ${sheetGrid(recommended).rows} rows), measured — this sheet has ${frameCount}; --frames ${recommended} redraws it (references/prompting.md)`);
      }
      if (!doc.sprite.character.description?.trim()) {
        notes.push("note: the character has no description — the references carry the identity alone (set-character --description)");
      }
      if (motion.source === "video" || motion.source === "gif") {
        notes.push(`note: ${motion.id} was declared --source ${motion.source}; register-run records sheet when this sheet's frames land`);
      }
      recordPromptParts(motion, built.parts, built.prompt);
      saveProject(dir, doc);

      // Workspace-relative, the way the image call wants its paths: the
      // --dir as given, then the uri.
      const onDisk = (uri) => (values.dir === undefined ? uri : join(values.dir, uri));
      const guideOut = onDisk(`motions/${motion.id}/layout-guide.png`);
      // The order the text names them by: the references (the direction's
      // anchor first), then the other side's sheet for rhythm, then the
      // guide — the last two are named by their place from the end. A file
      // registered under two references is attached once, where it first
      // comes: a second copy is one more image the model weighs twice.
      const refFiles = [...new Set(built.attach.map((refId) => {
        const ref = doc.sprite.refs.find((r) => r.id === refId);
        return onDisk(doc.assets.find((a) => a.id === ref.asset)?.uri ?? `refs/${refId}.png`);
      }))];
      const attach = [
        ...refFiles,
        ...(rhythm ? [onDisk(rhythm.uri)] : []),
        ...(guide ? [guideOut] : []),
      ];
      const { geometry } = built;
      const cell = `${geometry.cell.width}x${geometry.cell.height}`;
      const payload = {
        motion: motion.id,
        state: built.state,
        frames: frameCount,
        grid: motion.grid,
        imageSize: geometry.imageSize,
        cell: geometry.cell,
        safeMargin: geometry.safeMargin,
        prompt: built.prompt,
        promptParts: motion.promptParts,
        attach,
        rhythm: rhythm ? { motion: rhythm.motion, direction: rhythm.direction, file: onDisk(rhythm.uri) } : null,
        guide: guide ? { out: guideOut, rows: geometry.rows, cols: geometry.cols, cell } : null,
        // Where the character's own right and left fall in each view — the
        // sentence an asymmetric character's prompts carry for their facing,
        // and the one to write into a direction anchor's prompt by hand.
        sides: SIDE_GEOMETRY,
        notes,
      };
      emit(values, payload, [built.prompt]);
      if (!values.json) {
        console.error(`recorded ${built.parts.builder} on ${motion.id}: ${frameCount} frames as ${geometry.cols} columns × ${geometry.rows} rows, state ${built.state}; guards ${built.parts.guards.join(", ")}`);
        console.error(`image: --image-size ${geometry.imageSize}; attach in this order: ${attach.join(", ") || "(no references registered)"}`);
        if (rhythm) console.error(`rhythm: ${onDisk(rhythm.uri)} is ${rhythm.motion}'s finished sheet, attached for its timing only`);
        const asymmetric = doc.sprite.character.asymmetric;
        const facing = motion.direction ?? doc.sprite.character.facing;
        if (typeof asymmetric === "string" && asymmetric.trim() && sideClause(facing)) {
          console.error(`sides: ${SIDE_GEOMETRY[facing]}`);
        }
        if (guide) console.error(`guide: sprite-sheet.mjs guide --rows ${geometry.rows} --cols ${geometry.cols} --cell ${cell} --out ${guideOut}`);
        for (const note of notes) console.error(note);
      }
      break;
    }

    case "set-sheet": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
      const status = oneOf(values.status ?? "processing", MOTION_STATUSES, "--status");
      const inputs = parseInputs(doc, values.from, "--from");
      const assetId = `${motion.id}-sheet-raw`;

      // `--status generating` is the placeholder leg: it is called BEFORE the
      // image model runs, so the stage can show "generating" instead of
      // nothing, and the file it names does not exist yet by definition.
      // Every other status claims the sheet is on disk, so a missing file
      // stays the hard error it always was.
      const placeholder = status === "generating";
      const file = placeholder ? null : requireFile(dir, uri, "--file");

      upsertAsset(doc, {
        id: assetId, type: "image", uri, name: `${motion.id} sheet (raw)`,
        metadata: placeholder ? {} : imageMetadata(file, "--file"),
        createdAt: now, status: placeholder ? "generating" : "ready",
      }, `motion '${motion.id}'`);
      setEdge(doc, edge(assetId, inputs, operation("generate", now, {
        model: values.model, prompt: values.prompt, background: values.background,
      }, inputs)));

      motion.sheetRaw = assetId;
      motion.status = status;
      saveProject(dir, doc);
      emit(values, motion, [placeholder
        ? `${motion.id}: reserved ${assetId} for ${uri} (generating — measured once the file lands)`
        : `${motion.id}: sheet ${uri} registered as ${assetId} (${motion.status})`]);
      break;
    }

    case "gif-prompt": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind) {
        fail(`gif-prompt: '${motion.id}' is a ${motion.kind} — a GIF gives a sprite motion its frames`);
      }
      if (motion.source === "breathe" || motion.source === "mirror") {
        fail(`gif-prompt: '${motion.id}' is a ${motion.source} motion — its frames are made from ${motion.source === "mirror" ? "another motion's frames" : "one still"}, not drawn from a prompt${(motion.frames ?? []).length ? `; to draw it instead, remove-motion --motion ${motion.id} and add it again with --source gif` : `; to draw it instead: set-motion --motion ${motion.id} --source gif, then gif-prompt`}`);
      }
      const action = requireFlag(values.action, "--action");
      const frames = num(requireFlag(values.frames, "--frames"), "--frames", { integer: true, min: 1 });
      const state = values.state === undefined ? undefined : oneOf(values.state, [...SHEET_STATES, "generic"], "--state");
      let built;
      try {
        built = buildGifPrompt({ character: doc.sprite.character, motion, refs: doc.sprite.refs, action, state, frames });
      } catch (error) {
        fail(`gif-prompt: ${error.message}`);
      }
      const notes = [];
      if (!doc.sprite.character.description?.trim()) {
        notes.push("note: the character has no description — the references carry the identity alone (set-character --description)");
      }
      if (motion.source !== "gif") {
        notes.push(`note: ${motion.id} is declared --source ${motion.source ?? "sheet"}; register-run records gif when the GIF's frames land`);
      }
      // The recorded prompt is what the take in flight is landed against.
      const current = motion.gifRaw ? doc.assets.find((a) => a.id === motion.gifRaw) ?? null : null;
      const superseded = supersedeGeneratingTake(doc, current, values.supersede, { command: "gif-prompt", now, owner: `motion '${motion.id}'` });
      if (superseded) {
        motion.status = "failed";
        motion.notes = superseded.reason;
        notes.push(`${motion.id}: ${superseded.id} superseded while generating — recorded as failed, its outcome and billing unknown`);
      }
      recordPromptParts(motion, built.parts, built.prompt);
      saveProject(dir, doc);

      const onDisk = (uri) => (values.dir === undefined ? uri : join(values.dir, uri));
      const attach = [...new Set(built.attach.map((refId) => {
        const ref = doc.sprite.refs.find((r) => r.id === refId);
        return onDisk(doc.assets.find((a) => a.id === ref.asset)?.uri ?? `refs/${refId}.png`);
      }))];
      if (!attach.length) notes.push("note: no references are registered — the GIF would be a fresh draw of the description, not this character (add-ref first)");
      // The motion's planned rate as the GIF's frame time, on fal's 10 ms
      // grid and inside its 20–2000 ms range. from-gif reads the rate back
      // off the file, so what lands is what plays.
      const frameDurationMs = Math.min(2000, Math.max(20, Math.round(1000 / motion.fps / 10) * 10));
      // A path no take holds and no file occupies: a retake never names the
      // file of an earlier, possibly paid-for GIF (generate_gif.mjs refuses
      // an existing --output too).
      const output = onDisk(nextGifTake(doc, dir, motion.id).uri);
      const payload = {
        motion: motion.id,
        state: built.state,
        frames,
        prompt: built.prompt,
        promptParts: motion.promptParts,
        attach,
        frameCount: frames,
        frameDurationMs,
        imageSize: GIF_FRAME_SIZE,
        background: "transparent",
        output,
        sides: SIDE_GEOMETRY,
        notes,
      };
      emit(values, payload, [built.prompt]);
      if (!values.json) {
        console.error(`recorded ${built.parts.builder} on ${motion.id}: ${frames} frames, state ${built.state}; guards ${built.parts.guards.join(", ")}`);
        console.error(`gif: --frame-count ${frames} --frame-duration-ms ${frameDurationMs} --image-size ${GIF_FRAME_SIZE} --background transparent --output ${output}`);
        console.error(`attach in this order: ${attach.join(", ") || "(no references registered)"}`);
        const asymmetric = doc.sprite.character.asymmetric;
        const facing = motion.direction ?? doc.sprite.character.facing;
        if (typeof asymmetric === "string" && asymmetric.trim() && sideClause(facing)) console.error(`sides: ${SIDE_GEOMETRY[facing]}`);
        for (const note of notes) console.error(note);
      }
      break;
    }

    case "set-gif": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind) fail(`set-gif: '${motion.id}' is a ${motion.kind} — a GIF gives a sprite motion its frames`);
      if (motion.source === "breathe" || motion.source === "mirror") {
        fail(`set-gif: '${motion.id}' is a ${motion.source} motion — set-motion --motion ${motion.id} --source gif first (only before it has frames)`);
      }
      const owner = `motion '${motion.id}'`;
      // The current take: what --report lands and --status failed fails.
      const current = motion.gifRaw ? doc.assets.find((a) => a.id === motion.gifRaw) ?? null : null;
      const leg = values.uploaded ? "upload"
        : values.status === "generating" ? "reserve"
          : values.status === "failed" ? "fail"
            : values.report !== undefined ? "land"
              : null;
      if (!leg) {
        fail("set-gif: say which leg — '--status generating' before the generate_gif.mjs call (with --file, --from, --model, --prompt), '--report <its --json output>' after it lands, '--status failed --notes \"<why>\"' when it failed, or '--uploaded --file <gif>' for a GIF the user brought");
      }
      const refuse = (flags, why) => {
        for (const [flag, key] of flags) if (values[key] !== undefined && values[key] !== false) fail(`set-gif ${flag}: ${why}`);
      };
      if (leg !== "fail" && values.notes !== undefined) fail("set-gif --notes: only a failed GIF carries a reason (--status failed)");
      if ((leg === "land" || leg === "fail") && values.supersede !== undefined) {
        fail("set-gif --supersede: only a new take (--status generating or --uploaded) supersedes one that is still generating");
      }

      // A new take — a reservation or an upload — is its own asset at its own
      // file (see gifTakes), and the take in flight, if any, is superseded
      // only on request (supersedeGeneratingTake).
      let superseded = null;
      const newTake = (uri) => {
        const next = nextGifTake(doc, dir, motion.id, leg === "upload" ? uri : undefined);
        const holder = doc.assets.find((a) => a.uri === uri);
        if (holder && leg === "upload" && holder.status === "failed") {
          // A failed take's GIF arriving after all — typically one superseded
          // while generating. Its record stays failed; the bytes become a new
          // take at a file of their own.
          const onDisk = (u) => (values.dir === undefined ? u : join(values.dir, u));
          fail(`set-gif --uploaded: ${uri} is ${holder.id}'s file, and ${holder.id} is recorded as failed — that record stays as it is, since a take's record never describes another. If this is the GIF its call made, arriving late, record the bytes as a new take: cp ${onDisk(uri)} ${onDisk(next.uri)}, then set-gif${values.dir === undefined ? "" : ` --dir ${values.dir}`} --motion ${motion.id} --uploaded --file ${next.uri}`);
        }
        if (holder) {
          fail(`set-gif --file: ${uri} is already ${holder.id}'s file — every take gets its own, so an earlier GIF (possibly paid for) is never replaced; use ${next.uri}, the path gif-prompt prints`);
        }
        if (leg === "reserve" && existsSync(join(dir, uri))) {
          fail(`set-gif --file: ${uri} already exists — a new take must not name a file that is there (generate_gif.mjs would refuse it, and it may be an earlier paid GIF); use ${next.uri}, the path gif-prompt prints`);
        }
        superseded = supersedeGeneratingTake(doc, current, values.supersede, { command: "set-gif", now, owner })?.id ?? null;
        return next.id;
      };

      if (leg === "upload") {
        refuse([["--model", "model"], ["--prompt", "prompt"], ["--from", "from"], ["--report", "report"], ["--request-id", "request-id"], ["--status", "status"]],
          "a GIF the user brought was not generated here — --uploaded takes --file only");
        const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
        const file = requireFile(dir, uri, "--file");
        const metadata = gifMetadata(file);
        const assetId = newTake(uri);
        upsertAsset(doc, {
          id: assetId, type: "image", uri, name: `${motion.id} GIF (uploaded)`,
          metadata, createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(assetId, [], operation("upload", now, {}, [], "human")));
        motion.gifRaw = assetId;
        motion.status = "processing";
      } else if (leg === "reserve") {
        refuse([["--report", "report"], ["--request-id", "request-id"]], "the reserving call comes before the request — land it afterwards with --report");
        const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
        const model = requireFlag(values.model, "--model");
        const prompt = requireFlag(values.prompt, "--prompt");
        const inputs = parseInputs(doc, values.from, "--from");
        if (!inputs.length) {
          fail("set-gif --from: name the references the GIF is generated from, in the order gif-prompt printed (ref-<refId>,…) — every generation carries the character references");
        }
        const assetId = newTake(uri);
        upsertAsset(doc, {
          id: assetId, type: "image", uri, name: `${motion.id} GIF (generated)`,
          metadata: {}, createdAt: now, status: "generating",
        }, owner);
        setEdge(doc, edge(assetId, inputs, operation("generate", now, { model, prompt }, inputs)));
        motion.gifRaw = assetId;
        motion.status = "generating";
      } else if (leg === "land") {
        refuse([["--file", "file"], ["--from", "from"], ["--prompt", "prompt"], ["--status", "status"], ["--request-id", "request-id"], ["--model", "model"]],
          "landing takes everything from --report, the generate_gif.mjs --json output — the request, the model and the file");
        if (!current || current.status !== "generating") {
          fail(`set-gif --report: ${current ? `${current.id} is ${current.status}` : `motion '${motion.id}' has no GIF take reserved`} — reserve it BEFORE the paid call (set-gif --status generating --file … --from … --model … --prompt …), then land it`);
        }
        const report = readJsonReport(values.report, "--report");
        const path = Array.isArray(report.files) ? report.files[0] : undefined;
        if (typeof path !== "string" || !path) fail("--report: no 'files' — is this 'generate_gif.mjs --json' output?");
        // The report names the file as generate_gif.mjs was given it: from
        // the workspace, where both commands run — not from --dir.
        const uri = toUri(dir, resolve(path), "--report files[0]");
        if (uri !== current.uri) fail(`--report: the GIF landed at ${uri}, but ${current.id} was reserved for ${current.uri}`);
        const file = requireFile(dir, uri, "--report files[0]");
        const metadata = gifMetadata(file);
        if (report.frameCount !== undefined && report.frameCount !== metadata.frames) {
          fail(`--report says ${report.frameCount} frames but ${uri} holds ${metadata.frames}`);
        }
        const planned = Number((motion.promptParts?.guards ?? []).find((g) => /^frames:\d+$/.test(g))?.slice(7));
        if (Number.isInteger(planned) && planned !== metadata.frames) {
          fail(`--report: ${uri} holds ${metadata.frames} frames but the recorded GIF prompt asked for ${planned} — record it as failed (set-gif --status failed --notes …)`);
        }
        const previous = doc.provenance.find((e) => e.toAssetId === current.id);
        const params = previous?.operation?.params ?? {};
        const inputs = Array.isArray(params.inputs) ? params.inputs : previous?.fromAssetId ? [previous.fromAssetId] : [];
        upsertAsset(doc, {
          id: current.id, type: "image", uri, name: current.name,
          metadata, createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(current.id, inputs, operation("generate", previous?.operation?.timestamp ?? now, {
          model: typeof report.model === "string" && report.model ? report.model : params.model,
          prompt: params.prompt,
          provider: "fal",
          endpoint: typeof report.endpoint === "string" ? report.endpoint : undefined,
          requestId: typeof report.requestId === "string" ? report.requestId : undefined,
          finishedAt: now,
        }, inputs)));
        motion.status = "processing";
      } else {
        refuse([["--file", "file"], ["--from", "from"], ["--prompt", "prompt"], ["--report", "report"], ["--model", "model"]],
          "recording a failure changes nothing about the request");
        const reason = String(requireFlag(values.notes, "--notes")).trim();
        if (!reason) fail("set-gif --notes: the reason is required — the user reads it on the stage");
        if (!current || current.status === "ready") {
          fail(`set-gif --status failed: ${current ? `${current.id} is ready` : `motion '${motion.id}' has no GIF take reserved`} — only a reserved GIF can fail`);
        }
        failGifTake(doc, current, { reason, requestId: values["request-id"], now, owner });
        motion.status = "failed";
        motion.notes = reason;
      }
      saveProject(dir, doc);
      const asset = doc.assets.find((a) => a.id === motion.gifRaw);
      emit(values, motion, [
        ...(superseded ? [`${motion.id}: ${superseded} superseded while generating — recorded as failed, its outcome and billing unknown`] : []),
        leg === "reserve" ? `${motion.id}: reserved ${asset.id} for ${asset.uri} (generating — land it with --report once the GIF is on disk)`
          : leg === "fail" ? `${motion.id}: ${asset.id} failed — ${motion.notes}`
            : `${motion.id}: ${asset.id} ${leg === "upload" ? "uploaded" : "landed"} — ${asset.metadata.frames} frames of ${asset.metadata.width}x${asset.metadata.height}${asset.metadata.frameDurationMs ? ` at ${asset.metadata.frameDurationMs} ms` : ""}; next: sprite-sheet.mjs from-gif ${values.dir === undefined ? asset.uri : join(values.dir, asset.uri)} --out ${values.dir === undefined ? `motions/${motion.id}` : join(values.dir, "motions", motion.id)} --name ${motion.id} … | register-run`,
      ]);
      break;
    }

    case "set-keyframe": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      // A keyframe is the image a loop clip starts AND ends on; a sprite
      // motion has no such thing, and letting the id through would put an
      // asset nothing renders into the file.
      if (motion.kind !== "loop") {
        fail(`--motion: '${motion.id}' is not a loop motion — a keyframe is the image a loop clip starts and ends on. Use set-sheet for a sprite motion, or add-motion --kind loop for a new loop.`);
      }
      const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
      const status = oneOf(values.status ?? "processing", MOTION_STATUSES, "--status");
      const inputs = parseInputs(doc, values.from, "--from");
      const owner = `motion '${motion.id}'`;
      const assetId = `${motion.id}-keyframe`;

      // The same placeholder leg set-sheet has: called BEFORE the image model
      // runs so the stage can show the motion as generating, and the file it
      // names does not exist yet by definition.
      const placeholder = status === "generating";
      const file = placeholder ? null : requireFile(dir, uri, "--file");

      const alphaAssetId = `${motion.id}-keyframe-alpha`;
      // The cut-out is reserved by the same placeholder leg as the keyframe,
      // and only a later `--alpha` measures it. A closing call that leaves it
      // reserved leaves the STAGE pointing at it — `resolveFrameSource`
      // prefers `keyframeAlpha` over `keyframe` — so the loop would show a
      // broken image until the run lands. Say which flag fixes it instead.
      if (values.alpha === undefined) {
        const reserved = doc.assets.find((a) => a.id === alphaAssetId);
        if (reserved?.status === "generating") {
          fail(`reserved ${alphaAssetId} is still a placeholder — pass --alpha <path> so it can be measured (the stage shows it instead of the keyframe)`);
        }
      }

      upsertAsset(doc, {
        id: assetId, type: "image", uri, name: `${motion.id} keyframe`,
        metadata: placeholder ? {} : imageMetadata(file, "--file"),
        createdAt: now, status: placeholder ? "generating" : "ready",
      }, owner);
      setEdge(doc, keptGenerateEdge(doc, assetId, values, inputs, now));
      motion.keyframe = assetId;

      let alphaId;
      if (values.alpha !== undefined) {
        alphaId = alphaAssetId;
        const alphaUri = toUri(dir, values.alpha, "--alpha");
        const alphaFile = placeholder ? null : requireFile(dir, alphaUri, "--alpha");
        upsertAsset(doc, {
          id: alphaId, type: "image", uri: alphaUri, name: `${motion.id} keyframe (alpha)`,
          metadata: placeholder ? {} : imageMetadata(alphaFile, "--alpha"),
          createdAt: now, status: placeholder ? "generating" : "ready",
        }, owner);
        // Cut out of the keyframe, by whatever removed its background — the
        // step is named, the tool is not, because this script did not run it.
        setEdge(doc, edge(alphaId, [assetId], operation("derive", now, { step: "key" })));
        motion.keyframeAlpha = alphaId;
      }

      motion.status = status;
      saveProject(dir, doc);
      emit(values, motion, [placeholder
        ? `${motion.id}: reserved ${assetId} for ${uri} (generating — measured once the file lands)`
        : `${motion.id}: keyframe ${uri} registered as ${assetId}${alphaId ? ` (+ ${alphaId})` : ""} (${motion.status})`]);
      break;
    }

    case "register-run": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const run = readRunSummary(requireFlag(values.run, "--run"));
      const owner = `motion '${motion.id}'`;
      let nb3;
      if (run.nb3 !== undefined) {
        let plan;
        try {
          plan = nb3RowPlan(doc, motion.id, run.nb3, run.inputs, run.fps);
        } catch (error) {
          fail("--run: " + error.message);
        }
        nb3 = plan.nb3;
        if (plan.source && plan.sourceStamps.some((stamp, i) => stamp !== run.sourceStamps?.[i])) {
          fail("--run: the mirror source changed. Rebuild the reflected row from the latest frames.");
        }
        if (run.kind !== undefined || run.name !== motion.id || run.source !== (plan.source ? "mirror" : "sheet")
            || run.mirrorOf !== nb3.mirroredFrom || run.grid?.rows !== 1 || run.grid?.cols !== plan.count
            || run.cell?.width !== plan.cell || run.cell?.height !== plan.cell || run.frames.length !== plan.count
            || run.loop !== true || run.anchor !== "bottom" || run.inspect?.anchorPoint?.x !== plan.cell / 2
            || run.inspect?.anchorPoint?.y !== plan.footY || run.inspect?.pixel?.held !== true) {
          fail("--run: native row geometry, timing or source does not match this motion. Run from-nb3 again.");
        }
      }
      // A transition's cut goes onto a transition, and only there: its frames
      // are the clip between two loops, and the ends it claims are checked.
      const transitionRun = run.kind === "transition";
      let reverseSource = null;
      if (transitionRun || motion.kind === "transition") {
        if (!transitionRun) fail(`--motion: '${motion.id}' is a transition — register the output of 'sprite-sheet.mjs transition' on it`);
        if (motion.kind !== "transition") fail(`--motion: '${motion.id}' is not a transition — add one with add-motion --kind transition --from <loop> --to <loop>`);
        if (run.from !== motion.from || run.to !== motion.to) {
          fail(`--run: this cut goes from ${run.from} to ${run.to}, but ${motion.id} goes from ${motion.from} to ${motion.to}`);
        }
        if (run.source === "reverse") {
          reverseSource = doc.sprite.motions.find((m) => m.id === run.reverseOf);
          if (!reverseSource || reverseSource.kind !== "transition") {
            fail(`--run: reverseOf '${run.reverseOf}' is not a transition of this character`);
          }
          if (reverseSource.from !== motion.to || reverseSource.to !== motion.from) {
            fail(`--run: reverseOf ${reverseSource.id} goes from ${reverseSource.from} to ${reverseSource.to} — played backwards it is not ${motion.from} → ${motion.to}`);
          }
          if ((reverseSource.frames ?? []).length !== run.frames.length) {
            fail(`--run: reverseOf ${reverseSource.id} has ${(reverseSource.frames ?? []).length} registered frames and this cut ${run.frames.length} — cut it again with --reverse-of ${reverseSource.id}`);
          }
        }
      }
      // A breathe is warped out of one still and a mirror is another motion
      // flipped: both are sprite runs, and each names what it was made from,
      // which must already be in this character — the way a from-video run
      // needs its clip registered first.
      const breatheRun = run.source === "breathe";
      const mirrorRun = run.source === "mirror";
      if ((breatheRun || mirrorRun) && run.kind !== undefined) {
        fail(`--run: a ${run.source} summary is a sprite run — it has no kind '${run.kind}'`);
      }
      let stillId = null;
      if (breatheRun) {
        if (typeof run.still !== "string" || !run.still) {
          fail("--run: a breathe summary names no 'still' — is this 'sprite-sheet.mjs breathe --json' output?");
        }
        const stillUri = toUri(dir, run.still, "--run still");
        // A reference's asset first: one file can be registered twice (a ref
        // over a frame's own file), and the ref is the one that is a still.
        const refAssets = new Set(doc.sprite.refs.map((r) => r.asset));
        const named = doc.assets.filter((a) => a.uri === stillUri);
        const still = named.find((a) => refAssets.has(a.id)) ?? named[0];
        if (!still) {
          fail(`--run: the still ${stillUri} is not registered — register it first: add-ref --dir <character> --id <id> --file ${stillUri} --role custom --uploaded (a cut-out of a registered ref: --derived-from <ref> --op key)`);
        }
        // Only a reference is a still. A motion's frame is replaced or removed
        // with its motion (a re-run, remove-motion), which would leave
        // `breathe.still` naming an asset that is gone, and a preview GIF or a
        // sheet is not one picture of the character at all. A frame worth
        // breathing becomes a reference first — its own file under refs/,
        // derived from the frame, which then outlives the motion.
        if (!refAssets.has(still.id)) {
          const frameOf = doc.sprite.motions.find((m) => (m.frames ?? []).includes(still.id));
          fail(frameOf
            ? `--run: the still ${stillUri} is ${still.id}, a frame of ${frameOf.id} — a still must be a reference, which outlives the motion: copy the frame under refs/ and register it with add-ref --dir <character> --id <id> --file refs/<name>.png --role custom --derived-from ${still.id}, then breathe that file`
            : `--run: the still ${stillUri} is ${still.id}, which is not a reference — breathe a reference (add-ref) or a frame registered as one (add-ref --derived-from <frame id>)`);
        }
        stillId = still.id;
      }
      const breathe = breatheRun ? breatheRecord(run.breathe, stillId, run.headOffset) : null;
      const mirror = mirrorRun ? mirrorSource(doc, motion, run) : null;

      const cell = run.cell && Number.isFinite(Number(run.cell.width)) && Number.isFinite(Number(run.cell.height))
        ? { width: Number(run.cell.width), height: Number(run.cell.height) }
        : null;

      // Ids this run is about to write. They are NOT dropped first: dropping
      // an id rewrites every surviving edge that pointed at it to null, which
      // used to cut each video loose from the frame it was generated from on
      // the second register-run. Only the previous run's leftovers — the tail
      // of a longer motion — are really removed, and `upsertAsset` replaces
      // the rest in place so a re-run is a no-op diff.
      // A loop run brings a different set of deliverables — no sheet, no
      // atlas, no GIF, three extra exports — and three-digit frame ids.
      const loopRun = run.kind === "loop" || transitionRun;
      const digits = loopRun ? 3 : 2;
      const rebuilt = new Set([
        ...run.frames.map((_, index) => frameAssetId(motion.id, index, digits)),
        ...(run.sheet ? [`${motion.id}-sheet`] : []),
        ...(run.atlas ? [`${motion.id}-atlas`] : []),
        ...(run.gif ? [`${motion.id}-gif`] : []),
        ...(run.sheetAlpha ? [`${motion.id}-sheet-alpha`] : []),
        ...LOOP_EXPORTS.filter((spec) => run[spec.key]).map((spec) => `${motion.id}-${spec.suffix}`),
      ]);
      const leftover = runOwnedIds(doc, motion.id).filter((id) => !rebuilt.has(id));
      // The exports cut from the frames this run replaces — the motion's own
      // and the character's .riv when it holds this motion — go with them.
      // Said on stderr, because the file stays on disk and the user may have
      // shipped it already.
      const staleWhole = characterExportsHolding(doc, motion.id);
      const onDemand = new Set(Object.keys(EXPORT_SPECS).map((format) => exportAssetId(motion.id, format)));
      const retiredExports = doc.assets
        .filter((a) => (onDemand.has(a.id) && leftover.includes(a.id)) || staleWhole.includes(a.id))
        .map((a) => ({ id: a.id, uri: a.uri }));
      dropAssets(doc, [...leftover, ...staleWhole]);
      retireCharacterExports(doc, staleWhole);

      const sheetRawId = motion.sheetRaw && doc.assets.some((a) => a.id === motion.sheetRaw) ? motion.sheetRaw : null;

      // A `from-video` run has no sheet anywhere in its history: the frames
      // were cut out of a clip, and that clip is an asset of its own. The
      // parent has to be the clip or the provenance graph tells a story that
      // never happened — and it is not derivable from the run summary, which
      // knows a path and not an asset id.
      const fromVideo = run.source === "video";
      let videoAssetId = null;
      if (fromVideo) {
        const videos = motion.videos ?? [];
        if (!videos.length) {
          fail(`--run says these frames were sampled from a video, but motion '${motion.id}' has no video asset. Register the clip first: add-video --dir <character> --motion ${motion.id} --file ${run.video ? toUri(dir, run.video, "--run video") : `motions/${motion.id}/video-<model>-1.mp4`} --model <model> --mode <mode> (it becomes ${motion.id}-video-1).`);
        }
        if (values.video !== undefined) {
          const chosen = videos.find((v) => v.id === values.video || v.asset === values.video);
          if (!chosen) {
            fail(`--video: no video '${values.video}' on motion '${motion.id}' (known: ${videos.map((v) => v.id).join(", ")})`);
          }
          videoAssetId = chosen.asset;
        } else {
          const newest = videos[videos.length - 1];
          videoAssetId = newest.asset;
          console.error(`note: no --video given — hanging the frames off '${newest.id}' (${videoAssetId}), the newest clip on this motion`);
        }
        // Naming the wrong clip is silent corruption: the frames would claim
        // to come from a take they were never sampled from.
        if (run.video) {
          const sampledFrom = toUri(dir, run.video, "--run video");
          const asset = doc.assets.find((a) => a.id === videoAssetId);
          if (asset && asset.uri !== sampledFrom) {
            fail(`--run was sampled from ${sampledFrom} but ${videoAssetId} is ${asset.uri} — pass --video <id> for the clip these frames came from`);
          }
        }
      }

      // A `from-gif` run's frames are the GIF's own: their parent is the GIF
      // asset `set-gif` registered — landed, so its request and model are on
      // record before any frame claims to come from it.
      const gifRun = run.source === "gif";
      let gifAssetId = null;
      if (gifRun) {
        const asset = motion.gifRaw ? doc.assets.find((a) => a.id === motion.gifRaw) : null;
        if (!asset) {
          fail(`--run says these frames are a GIF's, but motion '${motion.id}' has no GIF registered. Register it first: set-gif --dir <character> --motion ${motion.id} (it becomes ${motion.id}-gif-raw-<n>)`);
        }
        if (asset.status !== "ready") {
          fail(`--run: ${asset.id} is ${asset.status} — land it first (set-gif --motion ${motion.id} --report <generate_gif.mjs --json output>)${asset.status === "failed" ? "; a failed GIF has no frames to register" : ""}`);
        }
        if (typeof run.sourceGif !== "string" || !run.sourceGif) fail("--run: a gif summary names no 'sourceGif' — is this 'sprite-sheet.mjs from-gif --json' output?");
        const cutFrom = toUri(dir, run.sourceGif, "--run sourceGif");
        if (cutFrom !== asset.uri) fail(`--run was cut from ${cutFrom} but ${asset.id} is ${asset.uri}`);
        gifAssetId = asset.id;
      }

      let sheetAlphaId;
      if (run.sheetAlpha) {
        sheetAlphaId = `${motion.id}-sheet-alpha`;
        const uri = toUri(dir, run.sheetAlpha, "--run sheetAlpha");
        upsertAsset(doc, {
          id: sheetAlphaId, type: "image", uri, name: `${motion.id} sheet (alpha)`,
          metadata: imageMetadata(requireFile(dir, uri, "--run sheetAlpha"), "--run sheetAlpha"),
          createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(sheetAlphaId, sheetRawId ? [sheetRawId] : [], operation("derive", now, {
          tool: TOOL, step: "key", color: run.keyColor,
        })));
      }

      const sourceId = sheetAlphaId ?? sheetRawId;
      const frameIds = run.frames.map((path, index) => {
        const id = frameAssetId(motion.id, index, digits);
        const uri = toUri(dir, path, "--run frames");
        upsertAsset(doc, {
          id, type: "image", uri, name: `${motion.id} frame ${String(index).padStart(digits, "0")}`,
          metadata: imageMetadata(requireFile(dir, uri, "--run frames"), "--run frames"),
          createdAt: now, status: "ready",
        }, owner);
        const sampledAt = Array.isArray(run.sampledAt) ? run.sampledAt[index] : undefined;
        if (reverseSource) {
          // A reverse is the source transition's frames played backwards:
          // frame i IS source frame n − 1 − i, and says so.
          const sourceFrame = reverseSource.frames.length - 1 - index;
          setEdge(doc, edge(id, [reverseSource.frames[sourceFrame]], operation("derive", now, {
            tool: TOOL, step: "reverse", frameIndex: index, sourceFrame,
          })));
          return id;
        }
        if (breathe) {
          // Every frame is a warp of the one still: single parent, the
          // parameters that made it.
          setEdge(doc, edge(id, [stillId], operation("derive", now, {
            tool: TOOL, step: "breathe", frameIndex: index,
            depth: breathe.depth, breaths: breathe.breaths, lag: breathe.lag, mode: breathe.mode,
          })));
          return id;
        }
        if (mirror) {
          // Frame i IS the source's frame i, flipped.
          setEdge(doc, edge(id, [mirror.source.frames[index]], operation("derive", now, {
            tool: TOOL, step: "mirror", frameIndex: index,
          })));
          return id;
        }
        if (nb3) {
          setEdge(doc, edge(id, run.inputs, operation("derive", now, {
            tool: TOOL, step: "from-nb3", frameIndex: index,
          }, run.inputs)));
          return id;
        }
        if (gifRun) {
          // Frame i IS the GIF's frame i.
          setEdge(doc, edge(id, [gifAssetId], operation("derive", now, { tool: TOOL, step: "from-gif", frameIndex: index })));
          return id;
        }
        const parents = fromVideo ? [videoAssetId] : (sourceId ? [sourceId] : []);
        setEdge(doc, edge(id, parents, operation("derive", now, fromVideo
          ? { tool: TOOL, step: "from-video", frameIndex: index, t: Number.isFinite(sampledAt) ? sampledAt : undefined }
          : { tool: TOOL, step: "run", cell: index })));
        return id;
      });
      // A pixel run's palette, pinned on the character once.
      const paletteWarnings = pinPalette(doc, dir, motion, run, frameIds, values.repin, now);

      // The packed trio. A loop run carries none of them (readRunSummary does
      // not ask it to), and a slot whose asset this run did not rebuild has
      // just been dropped — so the sidecar must stop naming it rather than
      // point at an id that is no longer in the file.
      let sheetId;
      if (run.sheet) {
        sheetId = `${motion.id}-sheet`;
        const sheetUri = toUri(dir, run.sheet, "--run sheet");
        upsertAsset(doc, {
          id: sheetId, type: "image", uri: sheetUri, name: `${motion.id} atlas image`,
          metadata: imageMetadata(requireFile(dir, sheetUri, "--run sheet"), "--run sheet"),
          createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(sheetId, frameIds, operation("derive", now, { tool: TOOL, step: "pack" }, frameIds)));
      }

      let atlasId;
      if (run.atlas) {
        atlasId = `${motion.id}-atlas`;
        const atlasUri = toUri(dir, run.atlas, "--run atlas");
        requireFile(dir, atlasUri, "--run atlas");
        upsertAsset(doc, {
          id: atlasId, type: "text", uri: atlasUri, name: `${motion.id} atlas`,
          metadata: {}, createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(atlasId, sheetId ? [sheetId] : [], operation("derive", now, { tool: TOOL, step: "pack" })));
      }

      let gifId;
      if (run.gif) {
        gifId = `${motion.id}-gif`;
        const gifUri = toUri(dir, run.gif, "--run gif");
        upsertAsset(doc, {
          id: gifId, type: "image", uri: gifUri,
          name: `${motion.id} preview`,
          metadata: { ...imageMetadata(requireFile(dir, gifUri, "--run gif"), "--run gif", cell), ...(run.fps ? { fps: run.fps } : {}) },
          createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(gifId, frameIds, operation("derive", now, { tool: TOOL, step: "gif" }, frameIds)));
      }

      let webpId;
      if (run.webp && !loopRun) {
        webpId = `${motion.id}-webp`;
        const webpUri = toUri(dir, run.webp, "--run webp");
        upsertAsset(doc, {
          id: webpId, type: "image", uri: webpUri, name: `${motion.id} preview (webp)`,
          metadata: { ...imageMetadata(requireFile(dir, webpUri, "--run webp"), "--run webp", cell), ...(run.fps ? { fps: run.fps } : {}) },
          createdAt: now, status: "ready",
        }, owner);
        setEdge(doc, edge(webpId, frameIds, operation("derive", now, { tool: TOOL, step: "gif" }, frameIds)));
      }

      // A loop's four exports. They are what the workflow is FOR — the files a
      // UI actually embeds — so each one is registered with its size in bytes
      // and hangs off the frame sequence it was encoded from. An encoder the
      // machine did not have leaves its key off the summary (`loop` warns);
      // the export is simply not there, which is what the panel renders.
      const exportIds = {};
      if (loopRun) {
        for (const spec of LOOP_EXPORTS) {
          const path = run[spec.key];
          if (!path) continue;
          const label = `--run ${spec.key}`;
          const exportUri = toUri(dir, path, label);
          const exportFile = requireFile(dir, exportUri, label);
          const id = `${motion.id}-${spec.suffix}`;
          // `videoMetadata` is best-effort and says so in `warning` — without
          // ffprobe the WebM is registered with no dimensions at all, and
          // ffprobe writes nothing to stderr of its own. Dropping that
          // warning made the empty metadata silent. It goes to STDERR, where
          // `imageMetadata`'s own fallback warning already goes two lines
          // above: every caller of this command passes `--json`, and a line
          // routed through `emit` would be swallowed by exactly that flag.
          let measured;
          if (spec.probe === "image") {
            measured = imageMetadata(exportFile, label, cell);
          } else if (spec.probe === "video") {
            const probed = videoMetadata(exportFile);
            if (probed.warning) console.error(`WARN: ${probed.warning}`);
            measured = probed.metadata;
          } else {
            measured = {};
          }
          upsertAsset(doc, {
            id, type: spec.type, uri: exportUri, name: `${motion.id} ${spec.label}`,
            metadata: {
              ...measured,
              ...(run.fps ? { fps: run.fps } : {}),
              ...(fileSize(exportFile) === undefined ? {} : { size: fileSize(exportFile) }),
            },
            createdAt: now, status: "ready",
          }, owner);
          setEdge(doc, edge(id, frameIds, operation("derive", now, { tool: TOOL, step: "loop" }, frameIds)));
          exportIds[spec.key] = id;
        }
        webpId = exportIds.webp;
      }

      if (sheetAlphaId) motion.sheetAlpha = sheetAlphaId; else delete motion.sheetAlpha;
      motion.frames = frameIds;
      if (sheetId) motion.sheet = sheetId; else delete motion.sheet;
      if (atlasId) motion.atlas = atlasId; else delete motion.atlas;
      if (gifId) motion.gif = gifId; else delete motion.gif;
      if (webpId) motion.webp = webpId; else delete motion.webp;

      // What this motion IS, corrected from the run the same way `source` is:
      // the files on disk are the answer, not what somebody declared before
      // anything was generated.
      if (transitionRun) {
        // A transition keeps what it is; the cut brings its rate. It ships no
        // files of its own — an export is asked for, like a sprite motion's.
        motion.grid = { rows: 1, cols: 1 };
        const fps = Number(run.fps);
        if (Number.isFinite(fps) && fps > 0) motion.fps = fps;
        motion.loop = false;
        delete motion.exports;
        if (reverseSource) motion.reverseOf = reverseSource.id;
        else delete motion.reverseOf;
      } else if (loopRun) {
        motion.kind = "loop";
        // A loop has no grid, and interpolation changes the frame rate — the
        // run knows both, and the rail and the stage read them from here.
        motion.grid = { rows: 1, cols: 1 };
        const fps = Number(run.fps);
        if (Number.isFinite(fps) && fps > 0) motion.fps = fps;
        const exports = {
          ...(exportIds.apng ? { apng: exportIds.apng } : {}),
          ...(exportIds.webm ? { webm: exportIds.webm } : {}),
          ...(exportIds.lottie ? { lottie: exportIds.lottie } : {}),
        };
        if (Object.keys(exports).length) motion.exports = exports;
        else delete motion.exports;
      } else {
        // A sheet run over a motion someone declared a loop produced a sprite
        // atlas; the sidecar has to say so. Either way every export this
        // motion had was cut from the frames just replaced, and was retired
        // above with its asset.
        if (motion.kind === "loop") delete motion.kind;
        delete motion.exports;
        // The grid and the rate the frames landed on, whatever was planned:
        // the atlas and the GIF were packed and timed with them, and the
        // stage plays and lays out the motion by the sidecar. A breathe was
        // drawn on no grid, a clip's frames are packed on whatever columns
        // `from-video` chose, a sheet may be sliced on another grid than the
        // one planned — each run says which, and a re-run with more frames or
        // another --fps must not leave the stage reading the old layout.
        const rows = Number(run.grid?.rows);
        const cols = Number(run.grid?.cols);
        const runGrid = Number.isInteger(rows) && rows >= 1 && Number.isInteger(cols) && cols >= 1 ? { rows, cols } : null;
        const runFps = Number(run.fps);
        if (mirror) {
          // A mirror plays exactly as its source does: `mirror` packs it with
          // the source atlas's columns, timing, loop and anchor, and says so
          // in the summary. What the summary leaves out is read off the
          // source motion itself.
          const from = mirror.source;
          motion.grid = runGrid ?? { rows: from.grid.rows, cols: from.grid.cols };
          motion.fps = Number.isFinite(runFps) && runFps > 0 ? runFps : from.fps;
          motion.loop = typeof run.loop === "boolean" ? run.loop : Boolean(from.loop);
          motion.anchor = ANCHORS.includes(run.anchor) ? run.anchor : from.anchor;
        } else {
          if (runGrid) motion.grid = runGrid;
          if (Number.isFinite(runFps) && runFps > 0) motion.fps = runFps;
        }
        if (breathe) motion.loop = true;
      }
      // The sidecar says how these frames were obtained, and it is corrected
      // in both directions: a sheet run over a motion someone declared `video`
      // is still a sheet's frames. `sheet` stays unwritten when nothing ever
      // claimed otherwise, because absent already means sheet.
      if (fromVideo || transitionRun) motion.source = "video";
      else if (gifRun) motion.source = "gif";
      else if (breatheRun) motion.source = "breathe";
      else if (mirrorRun) motion.source = "mirror";
      else if (motion.source !== undefined && motion.source !== "sheet") motion.source = "sheet";
      // Each source's record goes with the frames it describes: a run of any
      // other shape drops it, as it drops a loop's clip record.
      if (nb3) {
        motion.nb3 = nb3;
        motion.direction = NB3_FACING[nb3.direction];
        motion.source = run.source;
        motion.loop = true;
        motion.anchor = "bottom";
      } else delete motion.nb3;
      if (breathe) motion.breathe = breathe;
      else delete motion.breathe;
      // A sheet sliced by its poses' ink; a run cut on the fixed grid, or
      // frames no sheet was sliced for, carry none.
      const slice = sliceRecord(run.slice);
      if (slice) motion.slice = slice;
      else delete motion.slice;
      if (mirror) {
        motion.mirrorOf = mirror.source.id;
        motion.direction = mirror.facing;
      } else {
        delete motion.mirrorOf;
      }
      // A prompt `sheet-prompt` built is the sheet this motion was going to be
      // drawn from. A breathe or a mirror is drawn from no prompt, so the
      // code-built text goes with the parts that built it — the agent's
      // context would otherwise carry a sheet prompt for frames no sheet
      // made. A prompt written by hand (no parts) stays: it is the agent's
      // words, not a record of how the frames were made.
      if ((breatheRun || mirrorRun || nb3) && motion.promptParts) {
        delete motion.promptParts;
        motion.prompt = "";
      }
      // A fresh measurement is not the one that was acknowledged, so the
      // acknowledgement goes with the numbers it covered.
      const summary = inspectSummary(run.inspect);
      if (summary) motion.inspect = summary;
      // A measured clip scale and place were measurements of the frames this
      // run replaces; the new run records its own (or the next export
      // measures again).
      delete motion.clip;
      // The colourways were baked from the frames this run replaced: their
      // files went with the leftovers above, and the record goes with them.
      const rebake = Object.keys(motion.variants ?? {});
      delete motion.variants;
      motion.status = "ready";

      // What the user asked for against what landed. The frames are already
      // cut by the time anyone can measure this, so it is a warning and not a
      // refusal — but it is the difference between a 512px loop for a hero
      // and the 532px one the Kiki trial shipped with a 45 MB Lottie, and
      // nothing else in the chain compares the two numbers. Two pixels of
      // slack, because the crop rect is rounded to even sides.
      const warnings = [...paletteWarnings];
      const briefWidth = loopRun ? readBrief(motion).brief?.width : undefined;
      const cutWidth = finiteNumber(motion.inspect?.cell?.width);
      if (briefWidth !== undefined && cutWidth !== undefined && Math.abs(cutWidth - briefWidth) > 2) {
        warnings.push(`frames are ${cutWidth} px wide but the brief said ${briefWidth} — pass --width to loop`);
      }

      saveProject(dir, doc);
      // The motion, plus what this registration noticed. `warnings` is only
      // there when there is something to say: the payload is the motion, and
      // an always-present empty array would read as a field of it.
      //
      // Once per channel. This comparison goes to stderr for a human and to
      // the payload's own `warnings` for `--json`; it is deliberately NOT
      // copied into the stdout lines, nor into `motion.inspect.warnings` —
      // that list is the MEASUREMENT of the frames, which is what the viewer
      // shows and what `set-motion --ack-warnings` accepts, and this is a
      // comparison against the brief instead.
      emit(values, warnings.length ? { ...motion, warnings } : motion, [
        loopRun
          ? `${motion.id}: ${frameIds.length} loop frames cut from ${videoAssetId} @ ${motion.fps}fps, ${Object.keys(exportIds).join(" + ") || "no exports"} registered (ready)`
          : `${motion.id}: ${frameIds.length} frames${fromVideo ? ` sampled from ${videoAssetId}` : gifRun ? ` cut from ${gifAssetId}` : breathe ? ` warped from ${stillId}` : mirror ? ` flipped from ${mirror.source.id}` : ""}, atlas + preview registered (ready)`,
        ...(motion.inspect?.warnings ?? []),
      ]);
      for (const warning of warnings) console.error(`WARN: ${warning}`);
      for (const retired of retiredExports) {
        console.error(`note: retired ${retired.id} — it was cut from the frames this run replaced; re-export it (the file stays on disk: ${retired.uri})`);
      }
      // A reverse is a copy of these frames played backwards: it now plays
      // the old cut. Said, not undone — its frames are still a transition.
      for (const reverse of doc.sprite.motions.filter((m) => m.reverseOf === motion.id)) {
        console.error(`note: ${reverse.id} plays the frames this run replaced backwards — cut it again with 'sprite-sheet.mjs transition --reverse-of ${motion.id}' and register it`);
      }
      if (rebake.length) {
        console.error(`note: retired ${motion.id}'s ${listOf(rebake)} colourway files — they were baked from the frames this run replaced; bake them again with the recorded colourways: sprite-sheet.mjs recolor <character>/motions/${motion.id} --json | sprite-project.mjs register-recolor --dir <character> --report -`);
      }
      // The same for a mirror: its frames are the old ones flipped. Said, not
      // undone — `show` lists it as stale until it is mirrored again.
      for (const flipped of doc.sprite.motions.filter((m) => m.source === "mirror" && m.mirrorOf === motion.id)) {
        // Its colourways were baked from its own (old) frames and stay until
        // those are replaced: registering the new mirror retires them.
        const colourways = Object.keys(flipped.variants ?? {});
        console.error(`note: ${flipped.id} mirrors the frames this run replaced — ${mirrorAgain(doc, flipped.id, motion.id)}${colourways.length ? `, then recolor it (its ${listOf(colourways)} colourway files go with its old frames)` : ""}`);
      }
      break;
    }

    case "register-export": {
      const doc = loadProject(dir);
      const report = readExportReport(requireFlag(values.report, "--report"));
      const registered = report.kind === "rive"
        ? registerRiv(doc, dir, report, now)
        : report.scope === "character"
          ? registerCharacterAseprite(doc, dir, report, now)
          : registerMotionExport(doc, dir, report, now);
      saveProject(dir, doc);
      emit(values, registered, [
        `${registered.asset} → ${registered.uri} (${registered.metadata.size ?? "?"} bytes) registered`,
      ]);
      break;
    }

    case "register-recolor": {
      const doc = loadProject(dir);
      const report = readRecolorReport(requireFlag(values.report, "--report"));
      const registered = registerRecolor(doc, dir, report, now);
      saveProject(dir, doc);
      const { notes, ...payload } = registered;
      emit(values, payload, [
        `colourways: ${payload.variants.join(", ")}`,
        ...payload.motions.map((m) => `  ${m.id}: ${Object.keys(m.variants).join(", ")} registered (sheet + atlas + preview)`),
      ]);
      for (const note of notes) console.error(note);
      break;
    }

    case "add-video": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
      const derivedFrom = values["derived-from"];
      // The gate the loop workflow's first step exists for. A GENERATED clip
      // on a loop is the moment this workflow starts spending — about a
      // dollar a take — and its duration, its width and its frame rate are
      // all the user's decisions. Prose in the skill did not hold: a trial
      // agent skipped the interview and spent $2.61 on a loop twice as long
      // as the UI wanted. A DERIVED clip is exempt because that money is
      // already gone: refusing to record it would only lose its provenance.
      if (motion.kind === "transition" && derivedFrom === undefined && !readTransitionBrief(motion).brief) {
        fail(`add-video: transition '${motion.id}' has no brief — record the user's answers first: set-motion --brief-duration <seconds it plays> --brief-budget <usd>`);
      }
      if (motion.kind === "loop" && derivedFrom === undefined) {
        const { brief, missing } = readBrief(motion);
        if (!brief) {
          const record = "record the user's answers first: set-motion --brief-duration … --brief-width … --brief-interpolator …";
          fail(missing
            ? `add-video: loop '${motion.id}' has an incomplete brief, missing ${listOf(missing)} — ${record}`
            : `add-video: loop '${motion.id}' has no brief — ${record}`);
        }
      }
      // The two legs are registered at opposite ends of their wait. A SHOT
      // clip is booked before the model runs, so the stage can show a chip
      // for the seven minutes it takes — its file does not exist yet, and
      // `generating` is the truth. A DERIVED clip is the other way round:
      // `remove-video-background.mjs` / `interpolate-video.mjs` have already
      // written the file by the time there is anything to register, so
      // `generating` would describe a wait that is over (measured on the
      // trial project: three derived clips sat at `generating` with their
      // files on disk). It is measured here instead; `--status` overrides.
      const status = oneOf(
        values.status ?? (derivedFrom === undefined ? "generating" : "ready"),
        VIDEO_STATUSES,
        "--status",
      );
      const duration = num(values.duration, "--duration", { min: 0 });

      motion.videos ??= [];
      const used = new Set(motion.videos.map((v) => v.id));
      let n = 1;
      while (used.has(`video-${n}`) || doc.assets.some((a) => a.id === `${motion.id}-video-${n}`)) n++;
      const assetId = `${motion.id}-video-${n}`;
      const videoId = `video-${n}`;

      // The two origins a clip can have. A matte or an interpolation was not
      // SHOT: it has no mode, no prompt and no reference images, and its
      // history is the take it was made out of. Refusing those flags by name
      // is the same deal `add-ref --derived-from` makes, for the same reason —
      // a `generate` edge naming a model nobody prompted is a lie the graph
      // cannot be talked out of later. Everything is validated before the
      // document is touched, so a rejected combination writes nothing.
      let entry;
      let provenance;
      let note;
      if (derivedFrom !== undefined) {
        for (const [flag, key] of [["--mode", "mode"], ["--prompt", "prompt"], ["--from", "from"]]) {
          if (values[key] !== undefined) {
            fail(`--derived-from: a clip made out of another clip has no ${flag} — its source is the take it came from`);
          }
        }
        const op = oneOf(requireFlag(values.op, "--op"), VIDEO_OPS, "--op");
        const model = oneOf(requireFlag(values.model, "--model"), DERIVE_VIDEO_MODELS, "--model");
        // A pack cell's clip is a crop of the PACK's clip, which lives on
        // another motion: `<pack motion>/<video id>`. Every other derived clip
        // comes from an earlier clip of the same motion.
        const slash = derivedFrom.indexOf("/");
        const owner = slash > 0 ? findMotion(doc, derivedFrom.slice(0, slash), "--derived-from") : motion;
        const parentKey = slash > 0 ? derivedFrom.slice(slash + 1) : derivedFrom;
        if (owner !== motion && op !== "crop") {
          fail(`--derived-from: only a crop (--op crop) is made out of another motion's clip — a ${op} is made out of this motion's own`);
        }
        const parent = (owner.videos ?? []).find((v) => v.id === parentKey || v.asset === parentKey);
        if (!parent) {
          const known = (owner.videos ?? []).map((v) => v.id).join(", ") || "none";
          fail(`--derived-from: no video '${parentKey}' on motion '${owner.id}' (known: ${known})`);
        }
        const parentName = owner === motion ? parent.id : `${owner.id}/${parent.id}`;
        entry = { id: videoId, asset: assetId, model, mode: "derived", prompt: "", status, derivedFrom: parentName, op };
        provenance = edge(assetId, [parent.asset], operation("derive", now, { op, model, duration }));
        note = `${op}, ${model}, from ${parentName}`;
      } else {
        if (values.op !== undefined) {
          fail("--op: only --derived-from records an operation — a clip that was shot has a --mode, not an op");
        }
        const model = oneOf(requireFlag(values.model, "--model"), VIDEO_MODELS, "--model");
        const mode = oneOf(requireFlag(values.mode, "--mode"), VIDEO_MODES, "--mode");
        const inputs = parseInputs(doc, values.from, "--from");
        entry = { id: videoId, asset: assetId, model, mode, prompt: values.prompt ?? "", status };
        provenance = edge(assetId, inputs, operation("generate", now, {
          model, mode, prompt: values.prompt, duration,
        }, inputs));
        note = `${model}, ${mode}`;
      }

      const probed = videoMetadata(join(dir, uri));
      const metadata = { ...probed.metadata };
      if (duration !== undefined) metadata.duration = duration;

      upsertAsset(doc, {
        id: assetId, type: "video", uri,
        name: `${motion.id} video ${n} (${entry.op ? `${entry.op}, ` : ""}${entry.model})`,
        metadata, createdAt: now, status,
      }, `motion '${motion.id}'`);
      setEdge(doc, provenance);

      motion.videos.push(entry);
      saveProject(dir, doc);
      emit(values, motion, [
        `${motion.id}: registered ${assetId} (${note}, ${status})`,
        ...(probed.warning ? [`WARN: ${probed.warning}`] : []),
      ]);
      break;
    }

    case "set-video": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const key = requireFlag(values.video, "--video");
      const video = (motion.videos ?? []).find((v) => v.id === key || v.asset === key);
      if (!video) {
        const known = (motion.videos ?? []).map((v) => v.id).join(", ") || "none";
        fail(`--video: no video '${key}' on motion '${motion.id}' (known: ${known})`);
      }
      video.status = oneOf(requireFlag(values.status, "--status"), VIDEO_STATUSES, "--status");
      if (values.notes !== undefined) motion.notes = values.notes;

      const asset = doc.assets.find((a) => a.id === video.asset);
      const warnings = [];
      if (asset) {
        asset.status = video.status;
        if (video.status === "ready") {
          const probed = videoMetadata(join(dir, asset.uri));
          if (probed.warning) warnings.push(probed.warning);
          asset.metadata = { ...asset.metadata, ...probed.metadata };
        }
      }
      saveProject(dir, doc);
      emit(values, motion, [`${motion.id}: ${video.id} → ${video.status}`, ...warnings.map((w) => `WARN: ${w}`)]);
      break;
    }

    case "remove-motion": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      // A pack goes with its cells: they are one take, cut. A cell alone
      // cannot go — the pack would name a motion that is not there.
      if (motion.packOf && motion.packOf !== values["of-pack"] && doc.sprite.motions.some((m) => m.id === motion.packOf)) {
        fail(`remove-motion: '${motion.id}' is a cell of the pack '${motion.packOf}' — remove the pack, which takes its cells with it`);
      }
      if (motion.kind === "pack") {
        // Cells first, each one a whole removal of its own; the pack last, so
        // an interruption leaves cells that still name their pack.
        for (const cell of (motion.pack?.cells ?? []).filter(Boolean)) {
          if (loadProject(dir).sprite.motions.some((m) => m.id === cell.motion && m.packOf === motion.id)) {
            runSelf(["remove-motion", "--motion", cell.motion, "--of-pack", motion.id]);
          }
        }
        const fresh = loadProject(dir);
        for (const item of fresh.sprite.items ?? []) {
          if ((motion.pack?.cells ?? []).some((c) => c?.motion === item.loop)) delete item.loop;
        }
        Object.assign(doc, fresh);
      }
      const joined = doc.sprite.motions.filter((m) => m.kind === "transition" && (m.from === motion.id || m.to === motion.id));
      if (joined.length) {
        fail(`remove-motion: ${joined.map((m) => m.id).join(", ")} ${joined.length === 1 ? "joins" : "join"} '${motion.id}' — remove ${joined.length === 1 ? "it" : "them"} first, or the character keeps a transition to nowhere`);
      }
      const staleWhole = characterExportsHolding(doc, motion.id);
      const owned = new Set([
        `${motion.id}-sheet-raw`, ...(motion.gifRaw ? [motion.gifRaw] : []),
        ...gifTakes(doc, motion.id).map((a) => a.id),
        `${motion.id}-keyframe`, `${motion.id}-keyframe-alpha`,
        ...runOwnedIds(doc, motion.id),
        ...(motion.videos ?? []).map((v) => v.asset),
        // Its borrowed movement and its storyboard's pictures are its own.
        ...(motion.transfer?.video ? [motion.transfer.video] : []),
        ...(motion.storyboard?.beats ?? []).map((b) => b.keyframe).filter(Boolean),
        // The character's .riv and Aseprite sheet hold this motion's frames;
        // without them they no longer describe the character.
        ...staleWhole,
      ]);
      const ids = doc.assets.map((a) => a.id).filter((id) => owned.has(id));
      const orphanedPaths = doc.assets.filter((a) => ids.includes(a.id)).map((a) => a.uri);
      dropAssets(doc, ids);
      retireCharacterExports(doc, staleWhole);
      doc.sprite.motions = doc.sprite.motions.filter((m) => m.id !== motion.id);
      saveProject(dir, doc);
      const payload = { motion: motion.id, removedAssets: ids, orphanedPaths };
      emit(values, payload, [
        `removed motion ${motion.id} (${ids.length} assets)`,
        ...(orphanedPaths.length ? [`files left on disk: ${orphanedPaths.join(", ")}`] : []),
      ]);
      // A mirror of it keeps its own frames — they are real files — but no
      // longer has a source to be mirrored again from.
      for (const flipped of doc.sprite.motions.filter((m) => m.source === "mirror" && m.mirrorOf === motion.id)) {
        console.error(`note: ${flipped.id} was a mirror of ${motion.id}; its frames stay, but there is nothing to mirror it from again`);
      }
      break;
    }

    case "facing-prompt": {
      // The prompt for a facing sheet: the character once per direction on
      // one grid picture. Printed, not recorded — the sheet is a reference,
      // and add-ref records the prompt it was drawn from.
      const doc = loadProject(dir);
      let built;
      try {
        built = facingSheetPrompt({ character: doc.sprite.character, layout: values.layout ?? "8" });
      } catch (error) {
        fail(error.message);
      }
      const refs = doc.sprite.refs.filter((r) => r.role === "turnaround" || r.role === "portrait");
      const attach = refs.map((r) => r.id);
      const size = built.layout.rows === built.layout.cols ? "2048x2048" : `${built.layout.cols * 1024}x${built.layout.rows * 1024}`;
      if (values.json) {
        console.log(JSON.stringify({ prompt: built.prompt, builder: built.builder, layout: built.layout, imageSize: size, attach }));
      } else {
        console.log(built.prompt);
        console.error(`--image-size ${size}; attach, in order: ${attach.length ? attach.map((id) => refUri(doc, id)).join(", ") : "nothing registered yet — draw the turnaround first"}`);
        console.error(`then register it: add-ref --id directions --role directions --layout ${values.layout ?? "8"} --file refs/directions.png --from ${attach.map((id) => `ref-${id}`).join(",") || "<refs>"} --model <the model> --prompt "<this prompt>"`);
      }
      break;
    }

    case "register-facings": {
      // Every anchor `sprite-sheet.mjs split-facings` cut, registered at once:
      // anchor-<direction>, derived from the facing sheet (op crop).
      const report = readJsonReport(requireFlag(values.report, "--report"), "--report");
      if (report?.kind !== "facings" || !Array.isArray(report.files)) {
        fail("--report: not a 'sprite-sheet.mjs split-facings --json' report");
      }
      const doc = loadProject(dir);
      const sheet = doc.sprite.refs.find((r) => r.id === report.ref);
      if (!sheet || sheet.role !== "directions") fail(`--report: '${report.ref}' is not a facing sheet of this character`);
      const done = [];
      for (const f of report.files) {
        const id = `anchor-${f.direction}`;
        runSelf(["add-ref", "--id", id, "--file", toUri(dir, f.file, "--report file"), "--role", "anchor",
          "--direction", f.direction, "--derived-from", sheet.id, "--op", "crop", "--label", `Anchor ${f.direction}`]);
        done.push(id);
      }
      const after = loadProject(dir);
      emit(values, summarize(after, dir), [`registered ${done.length} anchors from ${sheet.id}: ${done.join(", ")}`]);
      break;
    }

    case "add-pack": {
      // One clip of a facing sheet, cut into one motion per direction. The
      // pack motion owns the clip; each `<state>-<direction>` motion owns its
      // frames and names the pack. Created together, planned, so the stage
      // shows every direction waiting before anything is paid for.
      const doc = loadProject(dir);
      if (doc.sprite.set === "props") {
        // An items pack: the set's items laid on a grid, one clip of all of
        // them moving, cut into one looping motion per item.
        if (values.ref !== undefined) fail("--ref: an items pack is laid out from the set's items, not a facing sheet");
        const all = Array.isArray(doc.sprite.items) ? doc.sprite.items : [];
        const wanted = values.items === undefined || values.items === "all"
          ? all.map((i) => i.id)
          : String(values.items).split(",").map((v) => v.trim()).filter(Boolean);
        if (new Set(wanted).size !== wanted.length) fail("--items: an item is named twice");
        const unknown = wanted.filter((id) => !all.some((i) => i.id === id));
        if (!wanted.length || unknown.length) fail(`--items: ${unknown.length ? `no item ${unknown.join(", ")}` : "name the items"} (has: ${all.map((i) => i.id).join(", ") || "none — register-items first"})`);
        // At most four across: the clip's frame follows the plate's shape,
        // and a video model takes nothing wider than 21:9 (5×2 is 5:2).
        const grid = itemGrid(wanted.length, 4);
        const id = values.id ?? "items-pack";
        if (doc.sprite.motions.some((m) => m.id === id)) fail(`--id: motion '${id}' already exists`);
        const cells = Array.from({ length: grid.rows * grid.cols }, (_, i) => (i < wanted.length
          ? { item: wanted[i], motion: packCellMotionId("loop", { item: wanted[i] }) }
          : null));
        const fps = num(values.fps, "--fps", { min: 1, fallback: 12 });
        const children = [];
        for (const cell of cells) {
          if (!cell) continue;
          const existing = doc.sprite.motions.find((m) => m.id === cell.motion);
          if (existing && existing.packOf !== id) fail(`add-pack: motion '${cell.motion}' already exists and is not a cell of ${id}`);
          if (existing) continue;
          const item = all.find((i) => i.id === cell.item);
          children.push({
            id: cell.motion, label: item?.label ?? titleCase(cell.item), prompt: "",
            grid: { rows: 1, cols: 1 }, fps, loop: true, anchor: "center", status: "planned", source: "video",
            packOf: id, frames: [], videos: [],
          });
        }
        const pack = {
          id, label: values.label ?? `Items · ${wanted.length} animated`, prompt: "", kind: "pack",
          grid: { rows: grid.rows, cols: grid.cols }, fps, loop: true, anchor: "center", status: "planned", source: "video",
          pack: { state: "loop", rows: grid.rows, cols: grid.cols, cells }, frames: [], videos: [],
        };
        doc.sprite.motions.push(pack, ...children);
        saveProject(dir, doc);
        emit(values, pack, [`added items pack ${id} (${grid.cols}x${grid.rows}) and ${children.length} item loops: ${children.map((c) => c.id).join(", ")}`]);
        break;
      }
      if (values.items !== undefined) fail("--items: only a props set (init --set props) has items to pack");
      const state = requireFlag(values.state, "--state").trim().toLowerCase();
      if (!/^[a-z][a-z0-9-]*$/.test(state)) fail(`--state: a lower-case word for what every cell does ('walk'), got '${values.state}'`);
      const ref = doc.sprite.refs.find((r) => r.id === (values.ref ?? "directions"));
      if (!ref || ref.role !== "directions" || !ref.layout) {
        fail(`--ref: '${values.ref ?? "directions"}' is not a facing sheet — draw one (facing-prompt) and register it (add-ref --role directions --layout 8)`);
      }
      const id = values.id ?? `${state}-pack`;
      if (doc.sprite.motions.some((m) => m.id === id)) fail(`--id: motion '${id}' already exists`);
      const loops = ["idle", "walk", "run"].includes(state);
      const fps = num(values.fps, "--fps", { min: 1, fallback: loops ? 12 : 10 });
      const cells = ref.layout.cells.map((direction) => (direction ? { direction, motion: packCellMotionId(state, { direction }) } : null));
      const children = [];
      for (const cell of cells) {
        if (!cell) continue;
        const existing = doc.sprite.motions.find((m) => m.id === cell.motion);
        if (existing && existing.packOf !== id) {
          fail(`add-pack: motion '${cell.motion}' already exists and is not a cell of ${id} — remove it or pick another --state`);
        }
        if (existing) continue;
        children.push({
          id: cell.motion,
          label: `${titleCase(state)} ${cell.direction}`,
          direction: cell.direction,
          prompt: "",
          grid: { rows: 1, cols: 1 },
          fps,
          loop: loops,
          anchor: "bottom",
          status: "planned",
          source: "video",
          packOf: id,
          frames: [],
          videos: [],
        });
      }
      const pack = {
        id,
        label: values.label ?? `${titleCase(state)} · ${cells.filter(Boolean).length} directions`,
        prompt: "",
        kind: "pack",
        grid: { rows: ref.layout.rows, cols: ref.layout.cols },
        fps,
        loop: loops,
        anchor: "bottom",
        status: "planned",
        source: "video",
        pack: { state, rows: ref.layout.rows, cols: ref.layout.cols, cells },
        frames: [],
        videos: [],
        ...restyleRecord(dir, values),
      };
      doc.sprite.motions.push(pack, ...children);
      saveProject(dir, doc);
      emit(values, pack, [
        `added pack ${id} (${state}, ${ref.layout.cols}x${ref.layout.rows} from ${ref.id}) and ${children.length} cell motions: ${children.map((c) => c.id).join(", ")}`,
      ]);
      break;
    }

    case "pack-prompt": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind !== "pack" || !motion.pack) fail(`--motion: '${motion.id}' is not a pack (add-pack)`);
      let built;
      try {
        built = packClipPrompt({ character: doc.sprite.character, pack: motion.pack, action: values.action ?? null });
      } catch (error) {
        fail(error.message);
      }
      motion.prompt = built.prompt;
      delete motion.promptParts;
      saveProject(dir, doc);
      if (values.json) {
        console.log(JSON.stringify({ prompt: built.prompt, builder: built.builder, pinned: built.pinned, state: motion.pack.state }));
      } else {
        console.log(built.prompt);
        console.error(built.pinned
          ? "first-last: pass the green facing sheet as both --image and --end-image"
          : "image-to-video: pass the green facing sheet as --image");
      }
      break;
    }

    case "register-pack": {
      // What `sprite-sheet.mjs pack-split` cut: every cell's clip becomes a
      // crop of the pack's clip on its own motion, then its run registers
      // there exactly as a from-video run does.
      const report = readJsonReport(requireFlag(values.report, "--report"), "--report");
      if (report?.kind !== "pack" || !Array.isArray(report.cells)) fail("--report: not a 'sprite-sheet.mjs pack-split --json' report");
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind !== "pack" || !motion.pack) fail(`--motion: '${motion.id}' is not a pack`);
      if (report.pack !== motion.id) fail(`--report: it cuts ${report.pack}, not ${motion.id}`);
      // A take that scrambled its grid is not this pack, whatever its frames
      // look like one by one.
      if (report.facingCheck?.ok === false && !values.force) {
        const pairs = (report.facingCheck.collapsed ?? []).slice(0, 4).map((p) => `${p.a}/${p.b} ${p.ratio}`).join(", ");
        fail(`register-pack: the take mixed up its cells (${pairs}) — shoot it again; --force registers it anyway after you have looked`);
      }
      const clipUri = toUri(dir, report.clip, "--report clip");
      const video = values.video
        ? (motion.videos ?? []).find((v) => v.id === values.video || v.asset === values.video)
        : (motion.videos ?? []).find((v) => doc.assets.find((a) => a.id === v.asset)?.uri === clipUri);
      if (!video) fail(`register-pack: the clip ${clipUri} is not a registered video of ${motion.id} — add-video it first`);
      const tmp = mkdtempSync(join(tmpdir(), "sprite-pack-"));
      const registered = [];
      try {
        for (const cell of report.cells) {
          const child = doc.sprite.motions.find((m) => m.id === cell.motion);
          if (!child || child.packOf !== motion.id) fail(`--report: '${cell.motion}' is not a cell of ${motion.id}`);
          // Registering the same report again reuses the crop it registered.
          const cellUri = toUri(dir, cell.clip, "--report cell clip");
          const current = loadProject(dir).sprite.motions.find((m) => m.id === cell.motion);
          const known = (current?.videos ?? []).find((v) => v.op === "crop" && v.derivedFrom === `${motion.id}/${video.id}`
            && loadProject(dir).assets.find((a) => a.id === v.asset)?.uri === cellUri);
          const childVideo = known?.id ?? JSON.parse(runSelf(["add-video", "--motion", cell.motion, "--file", cellUri,
            "--derived-from", `${motion.id}/${video.id}`, "--op", "crop", "--model", "ffmpeg", "--json"])).videos.at(-1).id;
          const runFile = join(tmp, `${cell.motion}.json`);
          writeFileSync(runFile, JSON.stringify(cell.run));
          runSelf(["register-run", "--motion", cell.motion, "--run", runFile, "--video", childVideo]);
          registered.push(cell.motion);
        }
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
      const after = loadProject(dir);
      const pack = after.sprite.motions.find((m) => m.id === motion.id);
      pack.status = "ready";
      // An items pack's loop is now the way each item moves.
      for (const cell of pack.pack.cells) {
        if (!cell?.item || !registered.includes(cell.motion)) continue;
        const item = (after.sprite.items ?? []).find((i) => i.id === cell.item);
        if (item) item.loop = cell.motion;
      }
      pack.fps = report.cells[0]?.run?.fps ?? pack.fps;
      pack.loop = report.window?.loop ?? pack.loop;
      saveProject(dir, after);
      emit(values, pack, [`${motion.id}: registered ${registered.length} cells (${registered.join(", ")}) from ${video.id}, window ${report.window?.start}–${report.window?.end}s`]);
      break;
    }

    case "items-prompt": {
      // A props set's item sheet: every item once, one per cell, one visual
      // language. Printed with the grid and ids the cut will need.
      const doc = loadProject(dir);
      if (doc.sprite.set !== "props") fail("items-prompt: this is a character, not a props set (init --set props)");
      const names = String(requireFlag(values.items, "--items")).split(",").map((v) => v.trim()).filter(Boolean);
      let grid;
      let ids;
      let built;
      try {
        grid = itemGrid(names.length, num(values["max-cols"], "--max-cols", { integer: true, min: 1, fallback: 5 }));
        ids = names.map(itemId);
        if (new Set(ids).size !== ids.length) fail("--items: two items have the same name");
        built = itemSheetPrompt({ character: doc.sprite.character, items: names, ...grid });
      } catch (error) {
        fail(error.message);
      }
      const cell = Math.floor(2048 / Math.max(grid.cols, grid.rows) / 16) * 16;
      const imageSize = `${cell * grid.cols}x${cell * grid.rows}`;
      if (values.json) {
        console.log(JSON.stringify({ prompt: built.prompt, grid, ids, labels: names, imageSize }));
      } else {
        console.log(built.prompt);
        console.error(`--image-size ${imageSize}; then cut it out and split: sprite-sheet.mjs split-items <sheet-alpha> --rows ${grid.rows} --cols ${grid.cols} --ids ${ids.join(",")} --out <set>/items --json | sprite-project.mjs register-items --report - --sheet <sheet> --labels "${names.join(",")}"`);
      }
      break;
    }

    case "register-items": {
      // What `sprite-sheet.mjs split-items` cut: the sheet it came from (a
      // generated image, registered here) and every item, derived from it.
      const report = readJsonReport(requireFlag(values.report, "--report"), "--report");
      if (report?.kind !== "items" || !Array.isArray(report.files)) fail("--report: not a 'sprite-sheet.mjs split-items --json' report");
      const doc = loadProject(dir);
      if (doc.sprite.set !== "props") fail("register-items: this is a character, not a props set (init --set props)");
      const sheetUri = toUri(dir, requireFlag(values.sheet, "--sheet"), "--sheet");
      const sheetFile = requireFile(dir, sheetUri, "--sheet");
      let n = 1;
      const existingSheet = doc.assets.find((a) => a.uri === sheetUri && a.id.startsWith("items-sheet-"));
      while (!existingSheet && doc.assets.some((a) => a.id === `items-sheet-${n}`)) n++;
      const sheetId = existingSheet?.id ?? `items-sheet-${n}`;
      const inputs = parseInputs(doc, values.from, "--from");
      upsertAsset(doc, {
        id: sheetId, type: "image", uri: sheetUri, name: `Item sheet ${sheetId.slice("items-sheet-".length)}`,
        metadata: imageMetadata(sheetFile, "--sheet"), createdAt: now, status: "ready", tags: ["items-sheet"],
      }, `sheet '${sheetId}'`);
      setEdge(doc, edge(sheetId, inputs, operation("generate", now, { model: values.model, prompt: values.prompt }, inputs)));
      const labels = values.labels === undefined ? [] : String(values.labels).split(",").map((v) => v.trim());
      doc.sprite.items ??= [];
      const done = [];
      report.files.forEach((f, i) => {
        const uri = toUri(dir, f.file, "--report file");
        const file = requireFile(dir, uri, "--report file");
        const assetId = `item-${f.id}`;
        // The labels name the cells the sheet was drawn with; an empty cell
        // has no file, so a file's own cell is what finds its label.
        const label = labels[Number.isInteger(f.cell) ? f.cell : i] || titleCase(f.id);
        upsertAsset(doc, {
          id: assetId, type: "image", uri, name: label,
          metadata: imageMetadata(file, "--report file"), createdAt: now, status: "ready", tags: ["item"],
        }, `item '${f.id}'`);
        setEdge(doc, edge(assetId, [sheetId], operation("derive", now, { tool: TOOL, step: "split-items", cell: f.cell })));
        const entry = { id: f.id, label, image: assetId, sheet: sheetId };
        const at = doc.sprite.items.findIndex((it) => it.id === f.id);
        if (at === -1) doc.sprite.items.push(entry);
        else doc.sprite.items[at] = { ...doc.sprite.items[at], ...entry };
        done.push(f.id);
      });
      saveProject(dir, doc);
      emit(values, { sheet: sheetId, items: doc.sprite.items }, [`registered ${sheetId} and ${done.length} items: ${done.join(", ")}`]);
      break;
    }

    case "variant-prompt": {
      // The edit that makes this variant's reference out of the original's.
      const doc = loadProject(dir);
      const variant = doc.sprite.character.variantOf;
      if (!variant) fail("variant-prompt: this character is not a variant (init --variant-of <content set> --variant \"…\")");
      const what = values.what ?? "turnaround";
      let built;
      try {
        built = variantEditPrompt({ character: doc.sprite.character, note: variant.note, what });
      } catch (error) {
        fail(error.message);
      }
      const original = (() => {
        try {
          const other = JSON.parse(readFileSync(resolve(dir, "..", variant.contentSet, "project.json"), "utf-8"));
          const ref = (other.sprite?.refs ?? []).find((r) => r.role === what || r.id === what);
          const asset = ref ? (other.assets ?? []).find((a) => a.id === ref.asset) : null;
          return asset ? join("..", variant.contentSet, asset.uri) : null;
        } catch {
          return null;
        }
      })();
      if (values.json) console.log(JSON.stringify({ prompt: built.prompt, builder: built.builder, edit: original }));
      else {
        console.log(built.prompt);
        console.error(original
          ? `edit ${variant.contentSet}'s ${what}: edit_image.mjs "<this prompt>" --input ${relative(process.cwd(), resolve(dir, original))} …`
          : `the original '${variant.contentSet}' has no ${what} reference to edit`);
      }
      break;
    }

    case "restyle-prompt": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (!motion.restyleOf) fail(`--motion: '${motion.id}' is not a restyle (add-motion / add-pack --restyle-of <content set>/<motion>)`);
      const note = motion.restyleOf.note ?? doc.sprite.character.variantOf?.note ?? "";
      const built = restylePrompt({
        character: doc.sprite.character,
        note,
        grid: motion.kind === "pack" && motion.pack ? { rows: motion.pack.rows, cols: motion.pack.cols } : null,
      });
      motion.prompt = built.prompt;
      delete motion.promptParts;
      saveProject(dir, doc);
      const sourceDir = motion.restyleOf.contentSet ? resolve(dir, "..", motion.restyleOf.contentSet) : dir;
      const source = (() => {
        try {
          const other = JSON.parse(readFileSync(join(sourceDir, "project.json"), "utf-8"));
          const m = (other.sprite?.motions ?? []).find((x) => x.id === motion.restyleOf.motion);
          const video = [...(m?.videos ?? [])].reverse().find((v) => v.status === "ready" && v.mode !== "derived") ?? (m?.videos ?? []).find((v) => v.status === "ready");
          const asset = video ? (other.assets ?? []).find((a) => a.id === video.asset) : null;
          return asset ? join(sourceDir, asset.uri) : null;
        } catch {
          return null;
        }
      })();
      if (values.json) console.log(JSON.stringify({ prompt: built.prompt, builder: built.builder, refVideo: source }));
      else {
        console.log(built.prompt);
        console.error(`seedance-video.mjs --endpoint reference --ref-video ${source ? relative(process.cwd(), source) : "<the original clip>"} --ref-image <this look: the facing sheet or turnaround> …`);
      }
      break;
    }

    case "library": {
      // The motion library: performances any character can borrow.
      const entries = values.id ? [libraryEntry(values.id) ?? fail(`--id: no library entry '${values.id}' (${MOTION_LIBRARY.map((e) => e.id).join(", ")})`)] : MOTION_LIBRARY;
      const out = entries.map((e) => ({ ...e, prompt: libraryClipPrompt(e), file: `motion-library/${e.id}.mp4` }));
      if (values.json) console.log(JSON.stringify(values.id ? out[0] : out));
      else for (const e of out) console.log(`${e.id.padEnd(14)} ${e.category.padEnd(11)} ${e.label}${values.id ? `\n${e.prompt}` : ""}`);
      break;
    }

    case "add-driver": {
      // The clip a motion borrows its movement from: a library performance,
      // the user's own video, or another character's motion. Registered as
      // `<motion>-driver` so the transferred clip's provenance can name it.
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const uri = toUri(dir, requireFlag(values.file, "--file"), "--file");
      requireFile(dir, uri, "--file");
      const from = requireFlag(values.from, "--from").trim();
      const library = libraryEntry(from);
      const upload = from === "upload";
      if (!library && !upload && !from.includes("/")) {
        fail(`--from: a library entry (${MOTION_LIBRARY.map((e) => e.id).join(", ")}), 'upload' for the user's own video, or '<content set>/<motion>'`);
      }
      const assetId = `${motion.id}-driver`;
      const probed = videoMetadata(join(dir, uri));
      upsertAsset(doc, {
        id: assetId, type: "video", uri, name: `${motion.id} driving clip`,
        metadata: { ...probed.metadata }, createdAt: now, status: "ready", tags: ["driver"],
      }, `motion '${motion.id}'`);
      setEdge(doc, upload
        ? edge(assetId, [], operation("upload", now, {}, [], "human"))
        // A library clip was filmed once for the workspace and is picked
        // here, not paid for again: a select, naming the entry.
        : edge(assetId, [], operation("select", now, library ? { library: library.id } : { from })));
      motion.transfer = { from, video: assetId, ...(values.label || library ? { label: values.label ?? library.label } : {}) };
      if (!motion.prompt) motion.prompt = transferPrompt({ character: doc.sprite.character }).prompt;
      saveProject(dir, doc);
      emit(values, motion, [`${motion.id}: driving clip ${assetId} (${library ? `library: ${library.label}` : upload ? "the user's video" : from})`]);
      break;
    }

    case "set-storyboard": {
      // A custom motion's beats, and the keyframe drawn or brought for a beat.
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      if (motion.kind === "pack" || motion.kind === "transition") fail(`--motion: a ${motion.kind} has no storyboard`);
      const beats = values.clear ? [] : [...(motion.storyboard?.beats ?? [])];
      for (const raw of values.beat ?? []) {
        const m = /^\s*(\d+(?:\.\d+)?)\s*[:=]\s*(.+)$/.exec(raw);
        if (!m) fail(`--beat: "<seconds>:<what happens>", got '${raw}'`);
        const at = Number(m[1]);
        const at3 = Math.round(at * 1000) / 1000;
        const existing = beats.findIndex((b) => b.at === at3);
        const beat = { at: at3, text: m[2].trim(), ...(existing >= 0 && beats[existing].keyframe ? { keyframe: beats[existing].keyframe } : {}) };
        if (existing >= 0) beats[existing] = beat;
        else beats.push(beat);
      }
      beats.sort((a, b) => a.at - b.at);
      for (const raw of values.keyframe ?? []) {
        const m = /^\s*(\d+(?:\.\d+)?)\s*=\s*(.+)$/.exec(raw);
        if (!m) fail(`--keyframe: "<beat seconds>=<file>", got '${raw}'`);
        const beat = beats.find((b) => b.at === Math.round(Number(m[1]) * 1000) / 1000);
        if (!beat) fail(`--keyframe: no beat at ${m[1]}s (beats at ${beats.map((b) => `${b.at}s`).join(", ") || "none"})`);
        const uri = toUri(dir, m[2].trim(), "--keyframe");
        const file = requireFile(dir, uri, "--keyframe");
        // Named by the beat's second, not its place: a beat added before it
        // later would otherwise renumber this one onto another's picture.
        const index = beats.indexOf(beat) + 1;
        const assetId = `${motion.id}-beat-${String(beat.at).replace(".", "p")}`;
        upsertAsset(doc, {
          id: assetId, type: "image", uri, name: `${motion.label} beat ${index}`,
          metadata: imageMetadata(file, "--keyframe"), createdAt: now, status: "ready", tags: ["keyframe"],
        }, `motion '${motion.id}'`);
        const refs = doc.sprite.refs.filter((r) => r.role === "turnaround").map((r) => r.asset);
        setEdge(doc, edge(assetId, refs, operation("generate", now, { model: values.model, prompt: values.prompt, beat: beat.at }, refs)));
        beat.keyframe = assetId;
      }
      if (beats.length) motion.storyboard = { beats };
      else delete motion.storyboard;
      saveProject(dir, doc);
      emit(values, motion, [`${motion.id}: ${beats.length} beats${beats.some((b) => b.keyframe) ? `, ${beats.filter((b) => b.keyframe).length} with a keyframe` : ""}`]);
      break;
    }

    case "storyboard-prompt": {
      const doc = loadProject(dir);
      const motion = findMotion(doc, requireFlag(values.motion, "--motion"));
      const beats = motion.storyboard?.beats ?? [];
      const duration = values.duration === undefined ? null : num(values.duration, "--duration", { min: 1 });
      let built;
      try {
        built = storyboardPrompt({ character: doc.sprite.character, beats, duration });
      } catch (error) {
        fail(error.message);
      }
      motion.prompt = built.prompt;
      delete motion.promptParts;
      saveProject(dir, doc);
      const turnaround = doc.sprite.refs.find((r) => r.role === "turnaround");
      const files = [
        turnaround ? doc.assets.find((a) => a.id === turnaround.asset)?.uri : null,
        ...beats.filter((b) => b.keyframe).map((b) => doc.assets.find((a) => a.id === b.keyframe)?.uri),
      ].filter(Boolean);
      if (values.json) console.log(JSON.stringify({ prompt: built.prompt, attach: built.attach, refImages: files }));
      else {
        console.log(built.prompt);
        console.error(`seedance-video.mjs --endpoint reference ${files.map((f) => `--ref-image ${join(relative(process.cwd(), dir) || ".", f)}`).join(" ")} …  (${built.attach.join("; ")})`);
      }
      break;
    }

    case "register-model": {
      // What `rig-3d.mjs model` or `animate` wrote: the rigged character and
      // its animation clips, as assets and as `sprite.model`.
      const report = readJsonReport(requireFlag(values.report, "--report"), "--report");
      if (report?.step !== "model" && report?.step !== "animate") fail("--report: not a 'rig-3d.mjs model|animate --json' report");
      const doc = loadProject(dir);
      // The report's paths are the ones rig-3d.mjs was given — relative to
      // where it ran, not to the character.
      const file = (path, label) => {
        const uri = toUri(dir, resolve(path), label);
        requireFile(dir, uri, label);
        return uri;
      };
      const glb = (id, path, name, from, params) => {
        const uri = file(path, "--report file");
        upsertAsset(doc, {
          id, type: "image", uri, name,
          metadata: { container: "glb", size: fileSize(join(dir, uri)) }, createdAt: now, status: "ready", tags: ["3d"],
        }, "the model");
        setEdge(doc, edge(id, from ? [from] : [], operation(from ? "derive" : "generate", now, params)));
      };
      if (report.step === "model") {
        if (!report.files?.model) fail("--report: the model step names no rigged model file");
        // The picture rig-3d.mjs was given, found by its file; a URL or a file
        // that is no reference of this character has no edge to hang off.
        const imageUri = typeof report.image === "string" && !/^(https?:|data:)/.test(report.image)
          ? (() => { try { return toUri(dir, resolve(report.image), "--report image"); } catch { return null; } })()
          : null;
        const source = imageUri
          ? doc.sprite.refs.find((r) => doc.assets.find((a) => a.id === r.asset)?.uri === imageUri) ?? null
          : null;
        glb("model-glb", report.files.model, `${doc.sprite.character.name} 3D model`, source?.asset ?? null, { model: report.provider, endpoint: report.endpoint, rigged: true });
        let thumbnail;
        if (report.files.thumbnail) {
          const uri = file(report.files.thumbnail, "--report thumbnail");
          upsertAsset(doc, {
            id: "model-thumbnail", type: "image", uri, name: "3D model thumbnail",
            metadata: imageMetadata(join(dir, uri), "--report thumbnail"), createdAt: now, status: "ready", tags: ["3d"],
          }, "the model");
          setEdge(doc, edge("model-thumbnail", ["model-glb"], operation("derive", now, { step: "thumbnail" })));
          thumbnail = "model-thumbnail";
        }
        const animations = [];
        for (const a of report.files.animations ?? []) {
          const id = `model-anim-${a.id}`;
          glb(id, a.file, `${a.label ?? a.id} (3D)`, "model-glb", { step: "animate", action: a.action, model: report.provider });
          animations.push({ id: a.id, label: a.label ?? titleCase(a.id), asset: id, ...(Number.isInteger(a.action) ? { action: a.action } : {}) });
        }
        doc.sprite.model = {
          glb: "model-glb", provider: report.provider ?? "unknown",
          ...(source ? { from: source.id } : {}), ...(thumbnail ? { thumbnail } : {}),
          // A new model is a new character in 3D: the old clips were rigged
          // on the old one and are dropped with it (the files stay).
          animations,
        };
      } else {
        if (!doc.sprite.model) fail("register-model: register the model step first — there is no model to animate");
        const animations = [];
        for (const a of report.files?.animations ?? []) {
          const id = `model-anim-${a.id}`;
          glb(id, a.file, `${a.label ?? a.id} (3D)`, doc.sprite.model.glb, { step: "animate", action: a.action, model: report.provider });
          animations.push({ id: a.id, label: a.label ?? titleCase(a.id), asset: id, ...(Number.isInteger(a.action) ? { action: a.action } : {}) });
        }
        doc.sprite.model.animations = mergeAnimations(doc.sprite.model.animations ?? [], animations);
      }
      saveProject(dir, doc);
      emit(values, doc.sprite.model, [`model: ${doc.sprite.model.animations.length} animations (${doc.sprite.model.animations.map((a) => a.id).join(", ")})`]);
      break;
    }

    case "plan-moveset": {
      // A whole move set booked at once: every state a planned motion (or,
      // with --packs, a direction pack of every facing), with the defaults
      // above, and one price for all of it — said before anything is paid.
      const doc = loadProject(dir);
      if (doc.sprite.set === "props") fail("plan-moveset: a props set has no move set — its items animate with add-pack");
      const states = String(values.states ?? "idle,walk,run").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean);
      const unknown = states.filter((st) => !MOVESET[st]);
      if (unknown.length) fail(`--states: no default for ${unknown.join(", ")} (known: ${Object.keys(MOVESET).join(", ")}) — add those with add-motion`);
      const forced = values.source === undefined ? null : oneOf(values.source, ["sheet", "video"], "--source");
      const planned = [];
      let usd = 0;
      for (const state of states) {
        const spec = MOVESET[state];
        if (values.packs) {
          if (doc.sprite.motions.some((m) => m.id === `${state}-pack`)) continue;
          runSelf(["add-pack", "--state", state]);
          usd += MOVESET_PRICE.pack;
          const eightWay = findMotion(loadProject(dir), `${state}-pack`).pack.cells.filter(Boolean).length > 4;
          const warning = spec.fast && eightWay
            ? `${state} rarely holds eight facings in one clip (0 of 6 measured takes passed the facing check) — expect retakes, or shoot it from a 4-way sheet`
            : undefined;
          planned.push({ id: `${state}-pack`, kind: "pack", source: "video", pinned: !!spec.pinned, usd: MOVESET_PRICE.pack, ...(warning ? { warning } : {}) });
          continue;
        }
        if (doc.sprite.motions.some((m) => m.id === state)) continue;
        const source = forced ?? spec.source;
        const grid = source === "sheet" ? sheetGrid(spec.frames) : { rows: 1, cols: 1 };
        runSelf(["add-motion", "--id", state, "--label", titleCase(state), "--rows", String(grid.rows), "--cols", String(grid.cols),
          "--fps", String(spec.fps), spec.loop ? "--loop" : "--no-loop", "--source", source]);
        usd += MOVESET_PRICE[source];
        planned.push({ id: state, source, frames: spec.frames, fps: spec.fps, loop: spec.loop, pinned: source === "video" && !!spec.pinned, usd: MOVESET_PRICE[source] });
      }
      const quote = { usd: Math.round(usd * 100) / 100, clips: planned.filter((p) => p.source === "video").length, sheets: planned.filter((p) => p.source === "sheet").length };
      emit(values, { planned, quote }, [
        `planned ${planned.length} ${values.packs ? "packs" : "motions"}: ${planned.map((p) => `${p.id} (${p.kind ?? p.source}${p.pinned ? ", pinned" : ""})`).join(", ") || "none — every state already exists"}`,
        `quote: ≈ $${quote.usd.toFixed(2)} — ${quote.clips} clip${quote.clips === 1 ? "" : "s"} (2–7 min each, they render side by side), ${quote.sheets} sheet${quote.sheets === 1 ? "" : "s"} (≈ 30 s each)`,
        ...planned.filter((p) => p.warning).map((p) => `warning: ${p.warning}`),
      ]);
      break;
    }

    case "show": {
      const doc = loadProject(dir);
      if (values.motion !== undefined) {
        const motion = findMotion(doc, values.motion);
        const stale = motion.source === "mirror" && motion.mirrorOf
          ? mirrorStaleness(doc, motion)
          : motion.source === "breathe" && motion.breathe ? breatheStaleness(doc, motion) : null;
        const payload = {
          ...compactMotion(motion),
          prompt: motion.prompt,
          ...(motion.promptParts ? { promptParts: motion.promptParts } : {}),
          ...(motion.breathe ? { breathe: motion.breathe } : {}),
          ...(motion.slice ? { slice: motion.slice } : {}),
          ...(stale ? { stale } : {}),
          notes: motion.notes,
          ...(motion.keyframe ? { keyframe: motion.keyframe } : {}),
          ...(motion.keyframeAlpha ? { keyframeAlpha: motion.keyframeAlpha } : {}),
          ...(motion.webp ? { webp: motion.webp } : {}),
          ...(motion.exports ? { exports: motion.exports } : {}),
          videos: (motion.videos ?? []).map((v) => ({
            id: v.id, model: v.model, mode: v.mode, status: v.status,
            ...(v.derivedFrom ? { derivedFrom: v.derivedFrom } : {}),
            ...(v.op ? { op: v.op } : {}),
          })),
          inspect: motion.inspect,
        };
        emit(values, payload, [
          ...motionLines(motion, doc),
          ...(stale ? [`  stale: ${stale} — ${motion.source === "breathe" ? "breathe it again and register it" : mirrorAgain(doc, motion.id, motion.mirrorOf)}`] : []),
          ...(motion.inspect?.warnings ?? []),
        ]);
        break;
      }
      const summary = summarize(doc, dir);
      const whole = CHARACTER_EXPORTS
        .map((key) => [key, doc.assets.find((a) => a.id === summary.exports?.[key])?.uri])
        .filter(([, uri]) => uri);
      // What the user is making, recorded once: a later turn reads it here
      // instead of asking again (the viewer context says the same).
      const { purpose, pixel, asymmetric } = doc.sprite.character;
      const recorded = [
        ...(purpose ? [`purpose: ${purpose}`] : []),
        ...(pixel ? [`pixel art, ${pixel.logicalHeight} px tall`] : []),
        ...(asymmetric ? [`asymmetric: ${asymmetric}`] : []),
      ];
      emit(values, summary, [
        `${summary.title} — ${summary.refs.length} refs, ${summary.motions.length} motions`,
        ...(recorded.length ? [`  ${recorded.join(" · ")}`] : []),
        ...whole.map(([key, uri]) => `  exported: ${key} (${uri})`),
        ...summary.motions.map((m) => `  ${m.id.padEnd(12)} ${m.status.padEnd(10)} ${m.kind === "loop" ? "loop".padEnd(7) : `${m.grid.rows}x${m.grid.cols}`.padEnd(7)} @ ${m.fps}fps  ${m.frameCount} frames${m.warnings.length ? `  (${m.warnings.length} warnings)` : ""}`),
        ...(summary.staleMirrors ?? []).map((m) => `  stale mirror: ${m.id} (of ${m.mirrorOf}) — ${m.reason}; ${mirrorAgain(doc, m.id, m.mirrorOf)}`),
        ...(summary.staleBreathes ?? []).map((m) => `  stale breathe: ${m.id} (of ${m.still}) — ${m.reason}; breathe it again and register it`),
        ...(recordedVariants(doc.sprite.character).length ? [`  colourways: ${recordedVariants(doc.sprite.character).map((v) => v.name).join(", ")}`] : []),
        ...(summary.variantsMissing ?? []).map((m) => `  missing colourway: ${m.motion} has no ${m.variants.join(", ")} — recolor it (sprite-sheet.mjs recolor <character>/motions/${m.motion}) and register-recolor`),
      ]);
      break;
    }

    default:
      fail(`unhandled subcommand '${command}'`);
  }
}

// Every known failure already leaves through `fail`. This catches the ones
// nobody predicted, and only the system errors among them: an unanticipated
// EACCES/ENOSPC is a state the agent can act on and gets the one-line
// `ERROR:` contract, while a genuine bug in this script keeps its stack —
// turning a TypeError into a tidy sentence would hide it from whoever has to
// fix it.
try {
  main();
} catch (error) {
  if (!error?.syscall) throw error;
  fail(`${error.message || error.code || "filesystem error"}`);
}
