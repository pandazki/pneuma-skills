/**
 * Papercraft Mode Manifest — pure data, no React deps.
 *
 * Pop-up paper worlds in the browser: printed cardstock pieces that fold up on hinges from a printed ground, soft
 * shadows coloured by the world, a tilt-shift macro lens, calm hinge motion. Each project is a self-contained static
 * page built on the upstream skill's fixed harness (three.js or Canvas 2D); the agent writes the world in `scene.js`,
 * the viewer plays it live and drives the harness's fixed clock, so every review frame is `restart(); step(T)`.
 *
 * Ported from xikhar/papercraft (MIT) — see `inspiredBy` and NOTICE.md.
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadProjects, saveProjects } from "./domain.js";

const papercraftManifest: ModeManifest = {
  name: "papercraft",
  version: "0.1.0",
  changelog: {
    "0.1.0": [
      "Pop-up paper worlds for any subject: printed cardstock pieces that fold up on hinges from a printed ground, soft shadows coloured by the world, a tilt-shift macro lens, calm hinge motion and soft paper sounds — the method and the hard-won numbers of the upstream papercraft skill",
      "Each project is a plain static page on the fixed three.js or Canvas 2D harness; the agent designs only the world, `papercraft.mjs new` scaffolds the rest and `check` keeps the kit and the harness verbatim",
      "The viewer plays the world live and drives its fixed clock: scrub a film or a rise frame by frame, fold and replay, switch 16:9 / 9:16 / 1:1 / 4:5, golden / dusk / night light, the test card and the key-light shadow check",
      "Point at a spot in the world and the agent gets its world coordinates, the same numbers its scene places pieces with",
      "Export renders the film frame-exact in the browser through WebCodecs, with the harness's paper sounds and score mixed in, at 1080p, a 9:16 Reel, square, 4:5 or 4K",
      "Shared sessions play in the hosted player: the worlds build and run, the clock scrubs, projects and saved review frames can be browsed",
    ],
  },
  displayName: {
    en: "Papercraft",
    "zh-CN": "立体纸艺",
    ja: "ペーパークラフト",
  },
  description: {
    en: "Pop-up paper worlds for any subject — printed cardstock pieces fold up on hinges from a printed ground under a tilt-shift macro lens, as dioramas, walking scenes and films you scrub frame by frame and export as video.",
    "zh-CN":
      "任何题材都能做成立体纸艺世界——印花卡纸在印花地面上沿折痕立起，移轴微距镜头俯看其中；做成可逛的立体模型、可走的场景或短片，逐帧拖动审阅，导出成视频。",
    ja: "どんな題材もポップアップの紙の世界に——印刷されたカード紙が印刷の地面から蝶番で立ち上がり、ティルトシフトのマクロレンズで覗き込む。ジオラマ、歩ける場面、フィルムとして、1 フレームずつ確かめて動画に書き出せる。",
  },
  // A printed page seen in perspective with a folded house and a tree card standing on it.
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16.5 12 21l10-4.5L12 12z"/><path d="M6.5 16.2V10l3-3.2 3 3.2v6.4"/><path d="M8.6 15.4v-2.2h1.8v2.2"/><path d="M16.5 15.6v-3"/><path d="M16.5 12.6c-1.6 0-2.4-1-2.4-2.3 0-1.6 1.1-2.8 2.4-2.8s2.4 1.2 2.4 2.8c0 1.3-.8 2.3-2.4 2.3z"/></svg>`,

  inspiredBy: {
    name: "xikhar/papercraft",
    url: "https://github.com/xikhar/papercraft",
  },

  // The video render runs in the browser, from the mode package: in-browser WebCodecs over the project's own page.
  exportPage: { file: "export/index.html" },

  skill: {
    sourceDir: "skill",
    installName: "pneuma-papercraft",
    mdScene: `You build pop-up paper worlds: printed cardstock pieces with thin cut edges that fold up on hinges from a printed ground, soft layered shadows coloured by the world, a tilt-shift macro lens looking down into it, calm hinge motion. Each project is a directory with a static page on the skill's fixed harness (three.js or Canvas 2D); you design the world in \`scene.js\` and keep the harness and \`kit/\` as they are. In front of the user the viewer plays the world live — they scrub its clock frame by frame, fold and replay it, switch frame shapes and light, and point at spots in it — and you review your own work the same way: every frame you judge is the harness's \`restart(); step(T)\`, captured from the stage.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
    },
    // Direction frames and element designs are made only when the user asks (the skill's section 2).
    sharedScripts: ["generate_image.mjs", "edit_image.mjs"],
  },

  viewer: {
    // Every pattern ends in a literal extension: the watcher derives its file-type allowlist from them
    // (`server/file-watcher.ts::extractWatchExtensions`). kit/ is ignored: it is verbatim library code that never
    // changes after `papercraft.mjs new`, ~270 KB of text per project that would ride in every snapshot.
    watchPatterns: [
      "**/papercraft.json",
      "**/spec.md",
      "**/frames/*.png",
      "**/frames/*.jpg",
      "**/*.html",
      "**/*.js",
      "**/*.css",
    ],
    ignorePatterns: ["node_modules/**", ".pneuma/**", "**/kit/**", "**/exports/**"],
    serveDir: ".",
  },

  sources: {
    // One project per top-level directory with a papercraft.json: its deliverables, its spec, its review frames.
    projects: {
      kind: "aggregate-file",
      config: {
        patterns: ["**/papercraft.json", "**/spec.md", "**/frames/*.png", "**/frames/*.jpg"],
        load: loadProjects,
        save: saveProjects,
      },
    },
    // A CHANGE SIGNAL, not content: the stage iframe loads the page itself over `/content/…`; the viewer only needs
    // to know the agent touched the scene so it can debounce a reload.
    sceneFiles: {
      kind: "file-glob",
      config: {
        patterns: ["**/*.html", "**/*.js", "**/*.css"],
        ignore: ["**/kit/**", "**/frames/**", "**/exports/**"],
      },
    },
  },

  viewerApi: {
    workspace: {
      type: "manifest",
      multiFile: true,
      ordered: false,
      hasActiveFile: false,
      manifestFile: "papercraft.json",
      supportsContentSets: true,
      // The stage's own strip switches frames and the transport scrubs the clock; a TopBar item list would be a
      // second, clock-blind copy of them.
      topBarNavigation: false,
    },
    actions: [
      {
        id: "navigate-to",
        label: "Set the stage",
        category: "navigate",
        agentInvocable: true,
        params: {
          address: {
            type: "object",
            description:
              'ViewerAddress, e.g. `{ "contentSet": "lantern-harbour", "clock": 6.5, "aspect": "9:16" }`. `clock` (seconds) freezes the world at `restart(); step(clock)` — the deterministic review frame; `"live"` resumes the running clock. `aspect` ("16:9", "9:16", "1:1", "4:5" or an exact "1080x1920") reloads the page in that frame. `light` ("golden" | "dusk" | "night" | "scene") reloads a 3D page under that light set ("scene" = the scene\'s own). `diag` ("test" | "key" | "none") reloads with the test card (`?test`) or the key light alone (`?diag=key`). `still` ("frames/02-quay.png") puts a saved review frame on the stage instead of the live page.',
            required: true,
          },
        },
        description:
          "Put the stage where you mean to look before `capture`, and after a change so the user lands on the frame you are talking about. Keys left out keep their current value (a reload from `aspect` / `light` / `diag` keeps the frozen clock and re-seeks it). The reply's `data` says where the stage ended up, with the scene's `ready` flag and its errors; a project that does not exist, a page without the bridge, or a 2D page asked for `light` is refused by name rather than quietly showing something else.",
      },
      {
        id: "get-scene-state",
        label: "Read what the scene reports",
        category: "custom",
        agentInvocable: true,
        params: {},
        description:
          "Read the live page's own numbers through the bridge: `{ bridge, kind, ready, running, clock, pieces, cards, heroClips, buildMs, prints, frame, canvas, fps, errors[], errorSources, notes[], stage }`. `cards` counts standing cards whose origin is in the frame now (3D; the source game's frames held ~270-320); `heroClips` lists hero cards that cut into each other (must be empty); `buildMs` and `prints.slowest` say what the build spent printing; `errors` holds everything the page threw, failed to load or logged as an error since it started, and `notes` the harness's own warnings (a slow build, a hero outside walkArea). `bridge: false` means index.html does not load `kit/pneuma-bridge.js` first in <head>, so nothing can be seeked or captured — `papercraft.mjs check` says how to fix it. `stage` is the frame the viewer shows (`{ aspect, light, diag, still, clock }`). Call it after every batch of edits: a scene that throws on load keeps showing its last good frame, and `errors` is where that shows.",
      },
    ],
    // User → agent. `description` is the one-line hint the user reads on hover; the agent's briefing lives in the
    // skill's Commands section.
    commands: [
      {
        id: "critique-frame",
        label: "Critique this frame",
        description: "Look hard at the frame on the stage against the paper spec and fix the three biggest problems",
      },
      {
        id: "check-formats",
        label: "Check every format",
        description: "Frame the world in each deliverable shape and fix whatever falls out of frame or goes bare",
      },
    ],
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma Papercraft Mode" skill="pneuma-papercraft" session="new"></system-info>
The user just opened the papercraft workspace. Greet them briefly (1-2 sentences): say you build pop-up paper worlds for any subject — a diorama, a scene someone walks through, or a short film — and ask what world they want (a place, a mood, references welcome). Mention that the viewer can scrub the world's clock and switch frame shapes, and that Export renders the film as a video.`,
  },

  init: {
    contentCheckPattern: "**/papercraft.json",
    seedFiles: {
      "modes/papercraft/seed/lantern-harbour/": "lantern-harbour/",
      "modes/papercraft/seed/countryside/": "countryside/",
      "modes/papercraft/seed/high-summer/": "high-summer/",
      "modes/papercraft/seed/harbour-festival/": "harbour-festival/",
    },
    seeds: [
      {
        id: "lantern-harbour",
        sourceKey: "modes/papercraft/seed/lantern-harbour/",
        thumbnail: "lantern-harbour.jpg",
        displayName: {
          en: "Lantern Harbour — a 12-second film",
          "zh-CN": "灯火港湾 · 12 秒短片",
          ja: "ランタンの港 — 12 秒のフィルム",
        },
        description: {
          en: "A fishing harbour folds up out of the page at dusk while the camera glides along the quay and the lanterns come on; scrub it frame by frame, then export it as a 16:9 film or a 9:16 Reel.",
          "zh-CN": "黄昏时分，一座渔港从纸页上折起，镜头沿码头缓缓滑过，灯笼一盏盏亮起；可以逐帧拖动审阅，再导出成 16:9 短片或 9:16 竖屏视频。",
          ja: "夕暮れ、漁港がページから折り上がり、カメラが岸壁をゆっくり滑り、ランタンが灯っていく。1 フレームずつ確かめて、16:9 のフィルムや 9:16 のリールに書き出せる。",
        },
        tags: ["film", "three.js"],
      },
      {
        id: "countryside",
        sourceKey: "modes/papercraft/seed/countryside/",
        thumbnail: "countryside.jpg",
        displayName: {
          en: "Autumn Countryside — the upstream worked example",
          "zh-CN": "秋日乡野 · 上游示范世界",
          ja: "秋の田園 — 上流の作例",
        },
        description: {
          en: "The upstream skill's reference world: a hamlet by a river with a walking hero, a bridge, cottages, falling leaves and grazing sheep. Walk it with the arrow keys and read its scene.js to see the method as code.",
          "zh-CN": "上游技能的示范世界：河边的小村、能走动的主角、小桥、农舍、落叶和吃草的羊。用方向键在里面走一走，再读它的 scene.js，看方法如何落成代码。",
          ja: "上流スキルの作例世界：川辺の集落、歩けるヒーロー、橋、コテージ、舞う落ち葉、草をはむ羊。矢印キーで歩き回り、scene.js を読めば手法がコードになる様子が見える。",
        },
        tags: ["walkable", "three.js"],
      },
      {
        id: "high-summer",
        sourceKey: "modes/papercraft/seed/high-summer/",
        thumbnail: "high-summer.png",
        displayName: { en: "High Summer", "zh-CN": "盛夏缆车" },
        description: { en: "Scrub through a paper hillside as a funicular climbs past lemon groves.", "zh-CN": "拖动时间轴，让缆车沿纸山坡穿过柠檬林。" },
        tags: ["2D"],
      },
      {
        id: "harbour-festival",
        sourceKey: "modes/papercraft/seed/harbour-festival/",
        thumbnail: "harbour-festival.png",
        displayName: { en: "Lantern Harbour · Festival", "zh-CN": "灯火港湾 · 庆典", ja: "ランタンの港 · 祭り" },
        description: { en: "Replay the 12-second harbour film with folding awnings, pennants and a sweeping lighthouse beam.", "zh-CN": "重放 12 秒纸艺短片，看店篷展开、彩旗飘动和灯塔扫过水面。", ja: "屋根や旗、灯台の光を加えた港の12秒のフィルムを再生します。" },
        tags: ["film", "three.js"],
      },
    ],
    params: [
      {
        name: "openrouterApiKey",
        label: "OpenRouter API Key",
        description:
          "Optional — direction frames and element designs with GPT Image 2.6 (Flare, Sunburst for edits), made only when you ask. Every world can be built in code without it.",
        type: "string",
        defaultValue: "",
        sensitive: true,
      },
    ],
    deriveParams: (params) => ({
      ...params,
      imageGenEnabled: params.openrouterApiKey ? "true" : "",
    }),
  },

  evolution: {
    directive: `Learn the user's papercraft taste: the subjects and moods they ask for, the palettes and light they keep
(warm day, golden hour, dusk, night), how dense and how calm they want a world (upstream's owner kept asking for
calmer motion, quieter sound, subtler bob), the frame shapes they deliver (16:9, Reel, square) and how long their
films run, and which critique points they raise again and again. Evidence comes from session history, spec.md
files, papercraft.json deliverables and the user's corrections. Write them back as this skill's defaults so a new
world starts from the user's house style while explicit instructions still win.`,
  },
};

export default papercraftManifest;
