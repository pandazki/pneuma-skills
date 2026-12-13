/**
 * Sprite Mode Manifest — pure data, no React deps.
 *
 * Character-centric motion assets, organised by what the user is making
 * (`character.purpose`): a game character, a picture brought to life, a
 * looping animation for a page, or a mascot for an app. The character is
 * designed once (or taken from the user's image); each motion's frames come
 * from a GPT Image 2.6 sheet, a GPT Image 2.6 animated GIF (every frame kept),
 * a chroma-green clip, a breathe of one still or a mirror of another motion,
 * and a deterministic pipeline turns them into
 * aligned frames, a packed atlas and GIF/WebP previews.
 *
 * A motion can also be a `loop`: a keyframe, a first-last clip with the same
 * image at both ends, and every frame of the cycle cut into one seamless
 * transparent animation (WebP / APNG / WebM / Lottie) for a UI.
 *
 * 0.5.0 absorbs aldegad/sprite-gen's reliable methods — see `inspiredBy` and
 * NOTICE.md for what was ported and what was adapted.
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadRoster, saveRoster } from "./domain.js";

const spriteManifest: ModeManifest = {
  name: "sprite",
  version: "0.8.3",
  changelog: {
    "0.8.3": [
      "Seven finished characters from the showcase to open and explore: Pip in eight directions with a 3D model, Pip in three outfits, a props set, Kael's move set and cutscene, and Mira's storyboard; each downloads only when you pick it",
      "Removing a motion also removes the clip it borrowed its movement from and its storyboard pictures",
    ],
    "0.8.2": ["Transition review checks how the character moves across each join in the exported Rive animation, including reversals and unexpected pauses between matching poses"],
    "0.8.1": [
      "Animated GIF downloads keep retrying for about 90 seconds when the fal.ai file host is slow, instead of failing a paid take",
    ],
    "0.8.0": [
      "Motion prompts follow the described subject, including people, animals, props, icons, effects and abstract animation, without inventing anatomy or forbidding requested disappearance",
      "Animation diagnostics report drawing changes, timed holds and alpha changes without treating intentional pauses or transparency as failures",
      "Optional alpha cleanup writes a separate copy and protects the original edges",
      "Compare final PNG, atlas and animated GIF candidates with playback metadata, pixel evidence and a narrow cleanup check, while artistic quality stays for review",
    ],
    "0.7.0": [
      "A fifth way to make a motion: one generated animated GIF, about twenty seconds, with the character's references attached and every frame kept as drawn, already transparent, on one canvas and at the character's own size beside its other motions; offered for idles and walks in outlined styles, while sheets stay the choice for attacks, poses and painterly looks",
      "A GIF is no longer cut as if it were a video, which repeated some drawings and skipped others",
      "Every generated GIF is recorded before it is paid for and kept as its own take, with its request, whether it lands or fails: a new take never replaces an earlier one, and a failed call is never sent again on its own",
    ],
    "0.6.1": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new pictures, Sunburst for edits; sheets still go on a white background and are cut out afterwards"],
    "0.6.0": [
      "Eight directions from one picture and one clip: the character is drawn once per facing on a 3×3 facing sheet, every state is one clip of all eight walking or idling in sync (a fast run is safer as a 4-way pack), and each facing becomes a motion of its own — the stage plays the whole compass at once",
      "Props for a game world: a props set draws every item on one sheet in one visual language, cuts each into a clean icon, and one clip brings them all to life — a flame along a blade, a glint on a ring",
      "A whole move set booked at once (idle, walk, run, jump, attack, hurt, death, cast, guard, victory) with one price before anything is paid; hit reactions, defeats, spells, blocks and cheers have their own sheet guards",
      "Outfits and skins as variants that keep the character and change one thing, and an existing motion given a new look frame for frame",
      "Borrow a movement: a library of filmed performances, the user's own video or another character's motion drives this character through it (Kling Motion Control)",
      "Storyboards for custom motions, cutscenes with the cast in them, and a rigged 3D model with animations from Meshy's library, all played on the stage",
    ],
    "0.5.2": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "0.5.1": [
      "Before handing a character over, the agent opens the Export tab and looks at it the way you will, instead of reading a file list",
      "The green rim a key can leave on an edge is now kept with each motion and shown beside the leftover plate colour, each against the limit the checks warn at",
      "Video matting, frame interpolation and MiniMax clips say what they cost after each run, like the other paid steps",
    ],
    "0.5.0": [
      "Four routes shape the session around what you are making — a game character, a looping animation for a page, a mascot for an app, or your own picture brought to life — so you answer one plain question instead of choosing settings, and hear the price and the wait before anything paid runs",
      "Bring a picture to life: upload an image and it starts breathing in seconds, free, with no model call, and the motion remembers how far the head rides each breath",
      "Pixel-art characters snap onto a true pixel grid at the height you chose, read from the visible drawing alone, with one palette across every motion — a sheet drawn at another size is caught, not squashed — and colourways such as a red team and a blue team come as extra downloads",
      "Characters for top-down games face four ways: one reference picture per facing keeps every sheet on-model, and the other side is mirrored for free, or drawn when something is only on one side; a mirror left behind by a redrawn source says how to refresh it",
      "Game-engine export: an Aseprite-format sheet of one motion or the whole character that Phaser loads in one call, atlases PixiJS stands on the feet, and an optional ground shadow",
      "Cleaner green-screen edges: the key takes the plate colour out of every edge, including the rim a colour key used to leave on warm colours and a shadow on the floor",
      "Jumps and attacks get room in the frame and a jump can keep its height, sheets whose poses cross the grid are cut by their drawing (both remembered with the motion), walks stay steady instead of lurching, and a character keeps one height across its motions",
      "Clips are read more truly: a walk's full stride, a one-off action and a clip that never repeats are told apart, and near-still loops are no longer padded with extra frames",
    ],
    "0.4.0": [
      "An Export tab on every ready motion: MP4, MOV and WebM video, APNG, Lottie and a PNG sequence, next to the formats every run already makes",
      "Export a whole character as one Rive file, previewed in the tab with the official Rive runtime and a button per motion",
      "Rive frames are WebP by default, lossless for pixel art: a ten-loop character went from 81 MB to 13 MB",
      "Loops keep one size and position in a Rive file, measured against their clips for older projects",
      "Connected motions: transition clips shot between keyframes, reversed for the way back, routed through idle at cycle boundaries",
      "Lineup shows which loops start too far from idle to switch directly; viewing-only sessions offer downloads only",
    ],
    "0.3.3": [
      "A character with thousands of frames opens in seconds: the frame, cell and pipeline scratch directories are no longer file-watched (the server spent 25-40 s registering a watch per frame before it answered the page), and a frame's url now names the run that registered it, so a re-run still refreshes the stage",
    ],
    "0.3.2": ["Skill text states current behaviour without the incident stories; seed size note moved to the seed README"],
    "0.3.1": [
      "A loop's interview is now a gate, not a request: `set-motion --brief-duration/--brief-width/--brief-interpolator` records what the user answered, and `add-video` refuses the paid clip on a loop that has no brief. The 400-frame ceiling is warned about while the duration is still a question, and `register-run` says when the frames that landed are not the width the brief asked for",
      "`sprite-sheet.mjs retime` replays a clip's own frames in another order — an apex freeze cut short, a double blink dropped, a beat repeated — and registers as a derived clip (`--op retime --model ffmpeg`). It costs nothing and invents nothing, and it is the answer to the Seedance idle-loop failure modes that prompt wording does not fix",
      "`loop --width` caps frames at 512 px when it is not given, says so on stderr and records `widthDefaulted`; the Lottie and APNG size warnings now say something different depending on whether a width was passed, instead of advising a flag the caller already used",
      "The frame strip samples its thumbnails on a long loop instead of putting every frame in the DOM, so a 355-frame loop no longer freezes the tab, and the inspect block's seam limit reads as a threshold rather than as the unrelated maxStep",
    ],
    "0.3.0": [
      "Seamless transparent loops for a UI: a 3D-icon keyframe, a first-last clip with the same image at both ends so the loop closes by construction, then `sprite-sheet.mjs loop` cuts every frame of the cycle into `loop.webp`, `loop.apng`, `loop.webm` (VP9 with alpha) and a Lottie JSON",
      "A `loop` motion is judged on its seam against a normal frame step — not on anchor drift, which a bobbing icon is supposed to have; the frames stay unaligned and uncleaned because the movement is the content",
      "Video matting (VEED, its green-screen endpoint, or Bria) turns the plate clip transparent, and frame interpolation takes it to a higher rate — Topaz on fal by default, RIFE (which also closes the wrap) or free ffmpeg `minterpolate` when the user picks them. Interpolate first, matte second",
      "Fixed: every animated WebP this mode writes — the sprite `preview.webp` as well as the loop — ghosted its previous frames, because ffmpeg's `libwebp` encoder does not composite animation frames. Encoding with `libwebp_anim` took the mean alpha error from 9.8 to 0.03 per frame",
    ],
    "0.2.1": [
      "Measured the video workflow on the seed character's own green-screen walk: the contact window closes the loop where even sampling of the whole clip does not",
    ],
    "0.2.0": [
      "Look at a clip before cutting it: `sprite-sheet.mjs contact` tiles a timestamped contact sheet and measures the opening hold, the closing hold and the best loop window, so a motion from video samples one cycle instead of the whole clip",
      "`from-video --at` samples hand-picked times when the beats are not evenly spaced",
      "Start from the user's own character: uploaded images and poses cropped out of them are registered as such (`add-ref --uploaded` / `--derived-from`) and never redrawn",
    ],
    "0.1.1": [
      "Plan each motion around its own phases, contact points, movement and ending while keeping character identity consistent",
      "Sheet and video prompts allow deliberate crouching and turning; visual checks distinguish intended pose changes from drift and explain alignment limits",
    ],
    "0.1.0": [
      "Design a character once, then generate motions as GPT Image 2.5 sheets with the character references attached on a transparent background",
      "Every sheet is sliced, anchor-aligned and packed by ffmpeg into frames + sheet.png + atlas.json (TexturePacker JSON-hash, loads straight into Phaser or PixiJS) plus a GIF and WebP preview",
      "The stage plays the motion at its own fps and the agent watches through it — get-playback-state, play, capture and a deterministic inspect report replace guessing from the sheet PNG",
      "Video previews from Seedance 2.5 or MiniMax H3 Max, rendered from the motion you are looking at",
    ],
  },
  displayName: {
    en: "Sprite",
    "zh-CN": "精灵图",
    ja: "スプライト",
  },
  description: {
    en: "Everything a game needs to move, from one character: a whole move set your engine loads, eight directions from one picture and one clip, props and icons in one visual language, new outfits, moves borrowed from any video, storyboarded custom motions, a rigged 3D model and cutscenes — plus seamless loops for a web page, a Rive mascot, or a breathing idle from a picture you already have. Every motion stays on-model, keyed, aligned and previewed on a live stage.",
    "zh-CN":
      "从一个角色出发，做出游戏需要的一整套会动的素材：引擎直接能用的整套动作、一张图加一段视频得到的 8 个方向、画风统一的道具和图标、换装、从任意视频借来的动作、按分镜编排的自定义动作、绑好骨骼的 3D 模型和过场动画——也能做网页上的无缝循环、Rive 吉祥物，或者让你手上的一张图轻轻呼吸。每个动作都保持角色一致，自动抠背景、对齐，在舞台上实时预览。",
    ja: "キャラクター一体から、ゲームに必要な動く素材をまとめて。エンジンにそのまま読み込めるモーション一式、一枚の絵と一本のクリップから作る 8 方向、同じ画風の小物やアイコン、衣装替え、どんな動画からでも借りられる動き、絵コンテで組むカスタムモーション、リグ済みの 3D モデル、カットシーン —— Web ページのループ、Rive のマスコット、手元の絵の呼吸アニメも。どのモーションもキャラを保ったまま、背景抜きと整列まで自動で、ステージでそのままプレビューできます。",
  },
  // Methods ported from and adapted after it this round are itemised in
  // NOTICE.md, with upstream's license shipped under licenses/.
  inspiredBy: {
    name: "aldegad/sprite-gen",
    url: "https://github.com/aldegad/sprite-gen",
  },
  // A 3×3 grid with one cell filled — a sheet with one frame picked out.
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-sprite",
    mdScene: `You and the user are making what a game, a page or an app needs to move — a character's whole move set in two or eight directions, props for its world, new outfits, borrowed movements, a 3D model, a cutscene, a loop for a web page, a mascot for an app, or their own picture, breathing. The user watches a motion stage: a refs rail, a motion list, and a player that runs the selected motion at its own fps beside its GIF, video, atlas and an Export tab. You tell the route from what they say, design the character or take it from their image, run the generation and the deterministic pipeline, then look through the stage — playback state, the inspect report, a capture — before you tell them a motion is done.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
      FAL_KEY: "falApiKey",
    },
    // sharedScripts is a WHITELIST: every script a listed script imports must
    // itself be listed, or the copied script dies on its first import line.
    // seedance-video.mjs, remove-background.mjs, remove-video-background.mjs
    // interpolate-video.mjs and generate_gif.mjs all drive fal through
    // fal-queue.mjs; generate_image.mjs / edit_image.mjs are the sheet and
    // keyframe path, generate_gif.mjs the GIF motion source.
    sharedScripts: [
      "generate_image.mjs",
      "edit_image.mjs",
      "generate-video.mjs",
      "fal-queue.mjs",
      "seedance-video.mjs",
      "remove-background.mjs",
      "remove-video-background.mjs",
      "interpolate-video.mjs",
      "motion-transfer.mjs",
      "generate_gif.mjs",
      // The store-only zip writer the PNG-sequence and Aseprite exports ship
      // in; sprite-sheet.mjs imports it (shared with the sticker mode).
      "zip.mjs",
    ],
  },

  viewer: {
    watchPatterns: [
      "**/project.json",
      "**/refs/**/*",
      "**/motions/**/*",
    ],
    // The per-frame directories are served (`/content/*`) but never watched.
    // This started as a start-up fix: the chokidar watcher used before 3.54
    // registered one `fs.watch` per file, and on macOS that cost grew
    // superlinearly (Bun 1.4.0: 2,000 files 2.5 s, 3,000 files 11 s), so a
    // ten-loop character with 2,684 frames kept the server from answering for
    // 25-40 s. The per-root watcher (`server/watch/`) made that cost flat, but
    // the scope stays: frame bursts are pure event volume, and nothing here
    // needs a frame event — `register-run` rewrites
    // project.json whenever frames land, stamping each frame asset's
    // `createdAt`, and the stage's frame urls carry that stamp
    // (`playback.ts::resolveFrameSource`). `cells/` is the pre-align grid, and
    // `.loop-work` / `.retime-work-*` are the pipeline's scratch sequences —
    // hundreds of PNGs each while a run is in flight.
    ignorePatterns: [
      "node_modules/**",
      ".pneuma/**",
      "**/frames/**",
      "**/cells/**",
      "**/.loop-work/**",
      "**/.retime-work-*/**",
    ],
    serveDir: ".",
  },

  sources: {
    roster: {
      kind: "aggregate-file",
      config: {
        patterns: ["**/project.json", "**/refs/**/*", "**/motions/**/*"],
        load: loadRoster,
        save: saveRoster,
      },
    },
  },

  viewerApi: {
    workspace: {
      type: "manifest",
      multiFile: true,
      ordered: true,
      hasActiveFile: false,
      manifestFile: "project.json",
      supportsContentSets: true,
      // The motion list lives inside the viewer's own rail; a TopBar item
      // selector would duplicate it and fight the stage for the selection.
      topBarNavigation: false,
    },
    actions: [
      {
        id: "navigate-to",
        label: "Show character / motion / frame",
        category: "navigate",
        agentInvocable: true,
        params: {
          address: {
            type: "object",
            description:
              "ViewerAddress, e.g. `{ \"contentSet\": \"lumi\", \"motion\": \"attack\", \"frame\": 7 }`. `motion` selects a motion (a pack plays its whole grid); `ref` opens a reference image in the stage instead (mutually exclusive with `motion`); `item` opens a props set's item (its loop when it has a ready one); `frame` seeks to that 0-based frame and pauses.",
            required: true,
          },
          tab: {
            type: "string",
            description:
              "Optional panel tab to open for the motion on stage: `gif`, `loop`, `video`, `atlas` or `export`. Omit it and the panel keeps its tab unless that tab has nothing of this motion's. A tab the motion does not have (Export before it is ready, GIF on a loop) is refused with the tabs it has; the stage still moves.",
          },
        },
        description:
          "Point the stage at a character, a motion, a reference, or one frame, and optionally open a panel tab (`tab`). Call it before `capture` so you screenshot what you mean, and after finishing a motion so the user lands on the thing you just made. To look at a tab, open it here, then `capture` with `{ \"selector\": \"[data-sprite-panel]\" }` — a plain capture shows the stage only.",
      },
      {
        id: "play",
        label: "Play motion",
        category: "ui",
        agentInvocable: true,
        params: {
          address: {
            type: "object",
            description:
              "Optional ViewerAddress of the motion to play. Omit to play whatever is selected.",
          },
          fps: {
            type: "number",
            description:
              "Optional playback fps for this playback only; does not change the motion's stored fps.",
          },
          loop: {
            type: "boolean",
            description:
              "Optional loop override for this playback only; does not change the motion's stored loop flag.",
          },
        },
        description:
          "Run the motion on the stage. Use it to check timing the way the user will see it — a sheet PNG cannot tell you whether a walk cycle reads at 10 fps.",
      },
      {
        id: "pause",
        label: "Pause playback",
        category: "ui",
        agentInvocable: true,
        params: {},
        description:
          "Stop the stage on the current frame. Call it before capturing a specific frame so the screenshot is not a blur of whichever frame landed.",
      },
      {
        id: "get-playback-state",
        label: "Read what the stage shows",
        category: "custom",
        agentInvocable: true,
        params: {
          address: {
            type: "object",
            description:
              "Optional ViewerAddress to read instead of the current selection.",
          },
        },
        description:
          "Read back what the stage is actually showing: `{ contentSet, motion, kind, frame, frameCount, fps, loop, playing, source: \"frames\" | \"raw-sheet\" | \"keyframe\" | \"none\", tab, warnings }` — `tab` is the panel tab on screen for the motion on stage. Call it after a pipeline run — `source: \"raw-sheet\"` or a frameCount that disagrees with the grid means the run did not land, whatever the script printed. `kind` is `\"loop\"` on a loop motion and absent on a sprite motion; `source: \"keyframe\"` is a loop showing the image its clip starts and ends on because no frames exist yet, which is expected while the clip renders.",
      },
    ],
    // User → agent. The viewer renders these only while `editing !== false`,
    // so the hosted player shows a motion without offering to change it.
    //
    // `description` is the ONE-LINE HINT THE USER READS on hover. It used to
    // be the agent's briefing — script names, flags and all — and three blind
    // testers in a row hovered a button and got prose written past them
    // ("the UI is talking to the AI"). The agent's briefing for these same
    // three commands lives in the skill's Commands section, which is where a
    // sentence about `align --smooth` belongs; nothing here may name a
    // script, a flag or a file.
    commands: [
      {
        id: "render-video",
        label: "Render video preview",
        description:
          "Ask for a short video clip of this motion — you choose the model and how it is generated.",
      },
      {
        id: "regenerate-motion",
        label: "Regenerate this motion",
        description:
          "Draw this motion again, keeping the same name — add a note if something should change.",
      },
      {
        id: "fix-alignment",
        label: "Frames are misaligned",
        description:
          "Say the character slides or jumps between frames, and the agent re-aligns them.",
      },
      // Sent by the Export tab's Generate buttons, never shown on the command
      // bar (`CommandPopovers.tsx::motionCommands`): the row it comes from is
      // what knows the format and, for MP4, the background colour.
      {
        id: "export",
        label: "Export",
        description:
          "Ask for this motion, or the whole character, as a video, a frame animation, a game-engine sheet or a Rive file.",
      },
    ],
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma Sprite Mode" skill="pneuma-sprite" session="new"></system-info>
The user just opened the sprite workspace. Greet them briefly (1-2 sentences) and mention that you start by designing a character — a name, a look, a style — and then generate motions for it.`,
  },

  init: {
    contentCheckPattern: "**/project.json",
    // One content set per key. The key is the source path (relative to the
    // repo root for a builtin mode), the value the destination inside the
    // workspace — so this copies `modes/sprite/seed/lumi/` to `<workspace>/lumi/`,
    // which is exactly one character directory, ready to play. A card may
    // apply several keys (Pip and her outfits).
    seedFiles: {
      "modes/sprite/seed/lumi/": "lumi/",
      "modes/sprite/seed/pip/": "pip/",
      "modes/sprite/seed/pip-witch/": "pip-witch/",
      "modes/sprite/seed/pip-frost/": "pip-frost/",
      "modes/sprite/seed/pip-pirate/": "pip-pirate/",
      "modes/sprite/seed/relics/": "relics/",
      "modes/sprite/seed/kael/": "kael/",
      "modes/sprite/seed/mira/": "mira/",
      "modes/sprite/seed/cactus-crab/": "cactus-crab/",
    },
    // The showcase characters are too large for the mode package; each
    // is a pinned archive on the CDN, downloaded when its card is picked
    // (built by showcase/build-seeds.mjs, published by scripts/publish-seed.ts).
    remoteSeeds: {
      "modes/sprite/seed/pip/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/pip-fce377bcb1815bff297306d263be85bdd8302ae241a59438278f600a047ba1fc.tar.gz",
        size: 35683931,
        sha256: "fce377bcb1815bff297306d263be85bdd8302ae241a59438278f600a047ba1fc",
      },
      "modes/sprite/seed/pip-witch/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/pip-witch-f949232686d6aefd57baf7700c95566ef8c7e427138eabfd463303bf0a8a7f3f.tar.gz",
        size: 8795733,
        sha256: "f949232686d6aefd57baf7700c95566ef8c7e427138eabfd463303bf0a8a7f3f",
      },
      "modes/sprite/seed/pip-frost/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/pip-frost-e318bf34ec5f27a254f0eecdb35ff843f1c615f478470544afe11d104f84e5cf.tar.gz",
        size: 11301958,
        sha256: "e318bf34ec5f27a254f0eecdb35ff843f1c615f478470544afe11d104f84e5cf",
      },
      "modes/sprite/seed/pip-pirate/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/pip-pirate-3e846367a426036381e72744b02af3ed3ff67875a2f81d3fa2b10ca6d91cb812.tar.gz",
        size: 5641794,
        sha256: "3e846367a426036381e72744b02af3ed3ff67875a2f81d3fa2b10ca6d91cb812",
      },
      "modes/sprite/seed/relics/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/relics-59794b4580098a50f1b2412fb373d873b2f5774d55afffc4a69765108b95a96a.tar.gz",
        size: 12033440,
        sha256: "59794b4580098a50f1b2412fb373d873b2f5774d55afffc4a69765108b95a96a",
      },
      "modes/sprite/seed/kael/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/kael-d59191c839d06e595b40b194aae0fabea327ead278bdfb26d0be9a3c37ed0c0a.tar.gz",
        size: 22910975,
        sha256: "d59191c839d06e595b40b194aae0fabea327ead278bdfb26d0be9a3c37ed0c0a",
      },
      "modes/sprite/seed/mira/": {
        url: "https://pneuma-storage.vibecoding.icu/official/seeds/sprite/mira-82fa39e131e7beb223272a52bb9ba4b5e32d88248013d45e5ce14f8e9f95556d.tar.gz",
        size: 39717687,
        sha256: "82fa39e131e7beb223272a52bb9ba4b5e32d88248013d45e5ce14f8e9f95556d",
      },
    },
    seeds: [
      {
        id: "pip",
        // Outfit variants point at their base by content set, so Pip and her
        // three looks arrive together.
        sourceKey: [
          "modes/sprite/seed/pip/",
          "modes/sprite/seed/pip-witch/",
          "modes/sprite/seed/pip-frost/",
          "modes/sprite/seed/pip-pirate/",
        ],
        thumbnail: "pip.png",
        displayName: {
          en: "Pip — eight directions, 3D and three outfits",
          "zh-CN": "Pip · 八方向、3D 模型与三套换装",
          ja: "Pip — 8 方向・3D モデル・衣装 3 種",
        },
        description: {
          en: "A young alchemist drawn once per facing: idle and walk in all eight directions, a rigged 3D model with its animations, a borrowed victory dance, and witch, frost and pirate outfits, each with the walk redrawn in the new look.",
          "zh-CN": "每个朝向各画一次的小炼金师：八个方向的待机与行走、带动画的绑骨 3D 模型、一段借来的胜利舞，以及女巫、冰霜、海盗三套换装，各自把行走按新造型重绘了一遍。",
          ja: "向きごとに一度ずつ描いた見習い錬金術師。8 方向の待機と歩き、アニメーション付きのリグ済み 3D モデル、借りてきた勝利のダンス、そして魔女・氷・海賊の衣装と、それぞれの姿で描き直した歩き。",
        },
        tags: ["8-direction", "3D", "outfits"],
      },
      {
        id: "relics",
        sourceKey: "modes/sprite/seed/relics/",
        thumbnail: "relics.png",
        displayName: {
          en: "Relics of the Ember Vale — props",
          "zh-CN": "余烬谷遗物 · 道具集",
          ja: "残り火の谷の遺物 — 小道具",
        },
        description: {
          en: "Ten items drawn on one sheet in one visual language, each cut into a clean icon and given its own looping glint, flame or glow.",
          "zh-CN": "在同一张图上用统一画风画出的十件道具，各自切成干净的图标，并配上循环的闪光、火焰或辉光。",
          ja: "1 枚のシートに同じ画風で描いた 10 点の道具。それぞれ切り出したアイコンに、きらめき・炎・光のループ付き。",
        },
        tags: ["props", "icons"],
      },
      {
        id: "kael",
        sourceKey: "modes/sprite/seed/kael/",
        thumbnail: "kael.png",
        displayName: {
          en: "Kael — move set and cutscene",
          "zh-CN": "Kael · 招式套装与过场",
          ja: "Kael — ムーブセットとカットシーン",
        },
        description: {
          en: "A side-view swordsman with idle, walk and run booked together, a victory dance borrowed from a filmed performance, and an opening cutscene with the cast in it.",
          "zh-CN": "横版剑士：一次排好的待机、行走、奔跑，一段从真人表演借来的胜利舞，以及一段有角色出演的开场过场。",
          ja: "横視点の剣士。まとめて作った待機・歩き・走り、実写の演技から借りた勝利のダンス、そしてキャストが登場するオープニングのカットシーン。",
        },
        tags: ["side-view", "cutscene"],
      },
      {
        id: "mira",
        sourceKey: "modes/sprite/seed/mira/",
        thumbnail: "mira.png",
        displayName: {
          en: "Mira — storyboarded ritual",
          "zh-CN": "Mira · 分镜仪式动作",
          ja: "Mira — 絵コンテの儀式",
        },
        description: {
          en: "A forest druid's staff ritual made from timed keyframes, plus the same victory dance on a very different body.",
          "zh-CN": "森林德鲁伊的法杖仪式，由按时间排好的关键帧做成；另有同一段胜利舞，跳在一个截然不同的角色身上。",
          ja: "タイミングを決めたキーフレームから作った森のドルイドの杖の儀式。同じ勝利のダンスを、まったく違う体型で。",
        },
        tags: ["storyboard", "motion transfer"],
      },
      {
        id: "lumi",
        sourceKey: "modes/sprite/seed/lumi/",
        thumbnail: "lumi.png",
        displayName: {
          en: "Lumi — lantern courier",
          "zh-CN": "Lumi · 提灯信使",
          ja: "Lumi — 提灯の配達人",
        },
        description: {
          en: "A chibi courier with a floating paper lantern: two finished motions (16-frame idle loop and a lantern-swing attack), each with frames, atlas, GIF/WebP previews — plus one Seedance clip.",
          "zh-CN": "带着飘浮纸灯笼的 Q 版信使：两套做完的动作（16 帧待机循环 + 提灯挥击），各自带切好的帧、atlas 与 GIF/WebP 预览，外加一段 Seedance 短片。",
          ja: "浮かぶ提灯を連れたちび配達人。完成済みモーション 2 種（16 コマの待機ループと提灯スイング）に、フレーム・アトラス・GIF/WebP プレビュー、そして Seedance のクリップ 1 本。",
        },
        tags: ["chibi", "sprite-sheet"],
      },
      {
        id: "cactus-crab",
        sourceKey: "modes/sprite/seed/cactus-crab/",
        thumbnail: "cactus-crab.png",
        displayName: { en: "Cactus crab", "zh-CN": "仙人掌寄居蟹", ja: "サボテンヤドカリ" },
        description: { en: "Preview a pixel-art walk cycle and inspect the tiny cactus riding along.", "zh-CN": "播放像素寄居蟹的行走循环，看看背上的小仙人掌怎么摇摆。", ja: "歩くヤドカリと背中で揺れる小さなサボテンをドット絵で再生できます。" },
        tags: ["Pixel art"],
      },
    ],
    params: [
      {
        name: "openrouterApiKey",
        label: "OpenRouter API Key",
        description:
          "Required — GPT Image 2.6 draws every reference and every motion sheet through OpenRouter",
        type: "string",
        defaultValue: "",
        sensitive: true,
      },
      {
        name: "falApiKey",
        label: "fal.ai API Key",
        description:
          "Optional — enables video previews and loop clips (Seedance 2.5 / MiniMax H3 Max), video matting and frame interpolation for a loop, and fal background removal for sheets that come back opaque",
        type: "string",
        defaultValue: "",
        sensitive: true,
      },
      {
        name: "defaultVideoModel",
        label: "Default video model",
        description: "Which model renders a motion's video preview by default",
        type: "select",
        options: [
          {
            value: "seedance-2.5",
            label: "Seedance 2.5",
            description:
              "Cheap and quick at 480p; image, first-last and reference-to-video all available",
          },
          {
            value: "h3-max",
            label: "MiniMax H3 Max",
            description:
              "The alternative — stronger motion, slower and pricier; minimum 5 s",
          },
        ],
        defaultValue: "seedance-2.5",
      },
      {
        name: "defaultInterpolator",
        label: "Default frame interpolation",
        description:
          "Which path takes a loop clip to a higher frame rate when the user asks for one",
        type: "select",
        options: [
          {
            value: "topaz",
            label: "Topaz on fal",
            description:
              "Exactly 60 fps, sharpest in-betweens, ≈ $0.10 per 5 s clip",
          },
          {
            value: "rife",
            label: "RIFE on fal",
            description:
              "2× or 3× the rate, closes the wrap, cheaper — ≈ $0.03 per 5 s clip",
          },
          {
            value: "ffmpeg",
            label: "ffmpeg minterpolate",
            description:
              "Free, inside `sprite-sheet.mjs loop --fps`; the weakest in-betweens",
          },
        ],
        defaultValue: "topaz",
      },
    ],
    // The installer's template engine has `{{#key}}` sections and no inverted
    // form, so "no fal key" needs its own truthy key — otherwise the sentence
    // that tells the agent video is off has to sit outside the gate, where a
    // session that CAN render video reads it too.
    deriveParams: (params) => ({
      ...params,
      imageGenEnabled: params.openrouterApiKey ? "true" : "",
      videoGenEnabled: params.falApiKey ? "true" : "",
      videoGenDisabled: params.falApiKey ? "" : "true",
    }),
  },

  evolution: {
    directive: `Learn the user's character and animation preferences: the route they usually take
(game character, pixel-art or four-direction game, a picture brought to life, a UI loop, an app
mascot) and the engine they export to, art style (chibi / pixel / anime / painterly), the grid and
frame count they use per motion type, fps and loop conventions, anchor choice, which video model
they render with and how they phrase those prompts, and recurring motion vocabularies (idle / walk
/ attack sets). Evidence comes from session history and project.json changes (character.purpose
records the route). Write them back into this skill's defaults so a new character starts from the
user's house style while explicit instructions still win.`,
  },
};

export default spriteManifest;
