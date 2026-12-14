/**
 * WebCraft Mode Manifest — pure data declaration, no React dependency.
 * Can be safely imported by both backend (pneuma.ts) and frontend (pneuma-mode.ts).
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadSite, saveSite } from "./domain.js";

const webcraftManifest: ModeManifest = {
  name: "webcraft",
  version: "1.11.1",
  displayName: {
    en: "WebCraft",
    "zh-CN": "WebCraft",
    "zh-TW": "WebCraft",
    ja: "WebCraft",
    ko: "WebCraft",
    es: "WebCraft",
    de: "WebCraft",
  },
  description: {
    en: "Web design powered by Impeccable.style — 22 AI design commands, responsive preview, and export",
    "zh-CN": "由 Impeccable.style 加持的网页设计 —— 22 条 AI 设计命令、响应式预览与导出",
    "zh-TW": "由 Impeccable.style 加持的網頁設計 —— 22 條 AI 設計命令、響應式預覽與匯出",
    ja: "Impeccable.style が支えるウェブデザイン —— 22 個の AI デザインコマンド、レスポンシブプレビューとエクスポート",
    ko: "Impeccable.style 기반의 웹 디자인 —— 22개의 AI 디자인 명령, 반응형 미리보기와 내보내기",
    es: "Diseño web impulsado por Impeccable.style —— 22 comandos de diseño con IA, vista previa responsiva y exportación",
    de: "Webdesign mit Impeccable.style —— 22 KI-Designbefehle, responsive Vorschau und Export",
  },
  changelog: {
    "1.11.1": ["The skill shows how to register a single-page site so the preview can find it"],
    "1.11.0": [
      "Synced the design commands with Impeccable.style skill v4.12.0",
      "Audit checks rendered right-to-left layouts, Animate checks normal and reduced motion, and Typeset checks optical alignment of control labels",
      "Craft can build from an approved mock and the image guide explains how to generate and verify transparent cutouts",
    ],
    "1.10.1": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new images, Sunburst for edits, and transparent backgrounds now work"],
    "1.10.0": [
      "Synced upstream Impeccable.style skill v4.3.1 to v4.8.0",
      "Each visitor mode now limits how far a direction's world reaches: working screens keep standard controls and get one signature move, docs keep a calm reading column inside a frame the world owns, and a landing page shows its action in working form",
      "App screens and docs are built from code instead of an image mock, and mock prompts stay short so the world, not the prompt, decides the look",
      "Typeset gains line-break guidance, harden covers Arabic-script text, and audit's contrast and touch-target checks follow WCAG AA",
      "Command references lose their shouted banners, and the core verifies by looking in batches rather than a fixed pass count outside a new build",
    ],
    "1.9.0": ["Introduce Collaboration Beta for shared Webcraft viewing, pointers, following, and anchored feedback"],
    "1.8.1": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "1.8.0": [
      "Synced Impeccable.style guidance to upstream skill v4.3.1",
      "The direction contract now lives in the page's surface brief and never ships inside the exported page",
      "Ordinary extensions confirm DESIGN.md against the build instead of rewriting it, and pre-existing drift is reported rather than silently repaired",
      "Craft floor bans many-vertex clip-path silhouettes and images buried under near-opaque washes",
      "Adapt, audit and harden now check custom sliders and drag surfaces under touch, and say what evidence a gesture claim rests on",
      "Workflow questions get advice without edits, and palette seeds drop the SaaS brand roll-call",
    ],
    "1.7.2": ["Command references verify with capture rounds instead of real-device and Lighthouse steps the session cannot run; overdrive follows the no-external-browser rule; MANDATORY, CRITICAL and NEVER labels replaced by plain rules"],
    "1.7.1": ["Make skill discovery and guidance portable across Claude Code and Codex"],
    "1.7.0": ["Use GPT Image 2.5 Sunburst for generation and Flare for edits via OpenRouter; image tools require an OpenRouter API key"],
    "1.6.0": [
      "Synced Impeccable.style guidance to upstream skill v4.1.2",
      "A much leaner core: the always-loaded skill text is a fraction of its old length, so a request to polish one button no longer triggers a full product interview — depth now loads on demand",
      "Four visitor modes (Persuade, Operate, Read, Experience) replace the brand/product register, chosen per surface from what the visitor came to do",
      "New work names its job kind first — blank slate, new page, added section, redesign, scoped refinement — and each one earns a different amount of freedom",
      "Every build states its intent in a five-block contract before code, and the finish review audits the render against it and ends on a verdict: rebuild, fix, or ship",
      "New craft floor reference carries the quality checks and the ban list, now including glow halos, marquees, blinking cursors, decorative dot and grid fields, text under overlays, fake circle-mask cutouts, and stock-geometry hero art",
      "Pages remember their strategy in .impeccable/surfaces/, and PRODUCT.md gains positioning, evidence on hand, and brand commitments",
      "All 22 command references resynced against v4: the ones upstream consolidated are far shorter (typeset, clarify, delight, colorize, polish, layout, animate, bolder, shape), critique now speaks its report before filing it, document records what actually shipped, and init no longer offers DESIGN.md",
    ],
    "1.5.0": [
      "Synced Impeccable.style guidance to upstream skill v3.9.1",
      "Teach command renamed to Init (teach still works as an alias); it now closes by recommending your next commands",
      "New projects draw their palette from a curated brand seed color with mood and composition guidance",
      "Deep topic references folded into their commands: typography into Typeset, color into Colorize, spacing into Layout, motion into Animate, responsive into Adapt, UX writing into Clarify, scoring and personas into Critique",
      "New anti-pattern bans: cream default backgrounds, numbered section markers, decorative grid backgrounds, ghost cards, over-rounded corners, image hover zoom",
      "Bolder now amplifies within your existing design system and asks before inventing new colors or effects",
    ],
    "1.4.1": [
      "Tracked Impeccable.style upstream pin moved to skill-v3.1.1 (Windows CLI fix release — no skill content delta)",
    ],
    "1.4.0": [
      "Synced Impeccable.style guidance to upstream v3.1.0",
      "Craft now enforces four STOP gates between shape and code, plus a mock-fidelity inventory and image gate",
      "Critique writes persistent snapshots; polish reads the latest snapshot for the same target",
      "User-curated .impeccable/critique/ignore.md silences flagged-but-intentional deviations",
      "New anti-patterns flagged: italic-serif hero h1, uppercase eyebrow chip, body text at the viewport edge, two-altitude category-reflex",
      "Image-led brand surfaces no longer accept abstract-panel fallbacks when the brief demands real imagery",
    ],
    "1.3.0": [
      "Synced Impeccable.style guidance to upstream v3.0.1",
      "Added Document and Onboard commands (22 total)",
      "New Pneuma Console seed showcases the product register vs the brand register",
      "Pneuma stays the default seed regardless of alphabetical order",
      "Internal page links inside seeds no longer 404 in the preview iframe",
      "Skill update prompt now lists the highlights and links to the full changelog",
    ],
    "1.2.0": [
      "Added Gazette seed (editorial long-form template)",
      "Image generation scripts for hero illustrations and asset edits",
    ],
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-webcraft",
    mdScene: `You and the user are designing a web page together inside Pneuma. The user watches a live responsive preview as you edit HTML, CSS, and JS files — every change appears immediately, and the toolbar exposes 22 Impeccable.style design commands for deeper guidance. When the page is ready they can export it as a static site or deploy it to Vercel or Cloudflare Pages.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
    },
    sharedScripts: ["generate_image.mjs", "edit_image.mjs"],
  },

  viewer: {
    watchPatterns: [
      "**/*.html",
      "**/*.css",
      "**/*.js",
      "**/*.jsx",
      "**/*.ts",
      "**/*.tsx",
      "**/*.json",
      "**/*.svg",
      "**/*.png",
      "**/*.jpg",
      "**/*.jpeg",
      "**/*.gif",
      "**/*.webp",
      "**/*.woff",
      "**/*.woff2",
    ],
    ignorePatterns: [],
    serveDir: ".",
  },

  sources: {
    // Structural site metadata: manifest.json files + html page list.
    // Aggregate-file so the viewer can consume a typed `Site` via useSource.
    site: {
      kind: "aggregate-file",
      config: {
        patterns: ["**/*.html", "**/manifest.json"],
        load: loadSite,
        save: saveSite,
      },
    },
    // Static assets + source files still flow through a file-glob; they
    // back the high-frequency iframe srcdoc construction path that keeps
    // reading from the legacy `files` prop through P5.11.
    assets: {
      kind: "file-glob",
      config: {
        patterns: [
          "**/*.css",
          "**/*.js",
          "**/*.jsx",
          "**/*.ts",
          "**/*.tsx",
          "**/*.svg",
          "**/*.png",
          "**/*.jpg",
          "**/*.jpeg",
          "**/*.gif",
          "**/*.webp",
          "**/*.woff",
          "**/*.woff2",
        ],
      },
    },
    // Companion file-glob for raw HTML content reads. The iframe srcdoc
    // path and handleTextEdit need the full original document content to
    // splice <body> edits back in, which is beyond what the structural
    // `site` aggregate-file exposes.
    files: {
      kind: "file-glob",
      config: {
        patterns: [
          "**/*.html",
          "**/*.css",
          "**/*.js",
          "**/*.jsx",
          "**/*.ts",
          "**/*.tsx",
          "**/*.json",
          "**/*.svg",
          "**/*.png",
          "**/*.jpg",
          "**/*.jpeg",
          "**/*.gif",
          "**/*.webp",
          "**/*.woff",
          "**/*.woff2",
        ],
      },
    },
  },

  viewerApi: {
    collaboration: {
      viewing: true,
      pointers: true,
      follow: true,
      addressAnchors: true,
      publication: { module: "publication.ts", schema: "webcraft-public-v1" },
    },
    workspace: {
      type: "manifest",
      multiFile: true,
      ordered: false,
      hasActiveFile: true,
      manifestFile: "manifest.json",
    },
    scaffold: {
      description: "Initialize workspace with HTML pages from a site structure spec.",
      params: {
        title: { type: "string", description: "Site or project title", required: true },
        pages: { type: "string", description: "JSON array of {name, title?} for each HTML page", required: true },
      },
      clearPatterns: ["**/*.html", "**/manifest.json"],
    },
    commands: [
      { id: "init", label: "Init", description: "Set up project context: gather design context, write PRODUCT.md (or legacy .impeccable.md), offer DESIGN.md, and recommend next steps" },
      { id: "document", label: "Document", description: "Generate a DESIGN.md at the project root capturing the current visual design system in Google Stitch format" },
      { id: "shape", label: "Shape", description: "Run a discovery interview and produce a design brief before any code is written" },
      { id: "craft", label: "Craft", description: "Shape-then-build: run the discovery flow, then implement the feature in one pass" },
      { id: "audit", label: "Audit", description: "Comprehensive quality audit across accessibility, performance, theming, and responsive design" },
      { id: "critique", label: "Critique", description: "Holistic UX design critique evaluating hierarchy, architecture, and emotional resonance" },
      { id: "polish", label: "Polish", description: "Final quality pass aligning the feature to the design system — fixes spacing, consistency, and drift" },
      { id: "distill", label: "Distill", description: "Strip design to its essence by removing unnecessary complexity" },
      { id: "clarify", label: "Clarify", description: "Improve unclear UX copy, error messages, labels, and instructions" },
      { id: "typeset", label: "Typeset", description: "Improve typography: font selection, modular scale, weight, rhythm, and readability" },
      { id: "layout", label: "Layout", description: "Improve layout, spacing, and visual rhythm — fix monotonous grids and weak hierarchy" },
      { id: "optimize", label: "Optimize", description: "Improve performance across loading speed, rendering, animations, and bundle size" },
      { id: "harden", label: "Harden", description: "Make interfaces production-ready: error handling, empty states, onboarding flows, i18n, and edge cases" },
      { id: "onboard", label: "Onboard", description: "Design first-run flows, empty states, and activation moments that get users to value quickly" },
      { id: "animate", label: "Animate", description: "Add purposeful animations, micro-interactions, and motion effects" },
      { id: "colorize", label: "Colorize", description: "Add strategic color to monochromatic or visually flat interfaces" },
      { id: "bolder", label: "Bolder", description: "Amplify safe or boring designs to be more visually impactful" },
      { id: "quieter", label: "Quieter", description: "Tone down overly bold or aggressive designs to be more refined" },
      { id: "delight", label: "Delight", description: "Add moments of joy, personality, and unexpected polish" },
      { id: "overdrive", label: "Overdrive", description: "Push interfaces past conventional limits with technically ambitious implementations" },
      { id: "extract", label: "Extract", description: "Extract reusable components, design tokens, and patterns into a design system" },
      { id: "adapt", label: "Adapt", description: "Adapt designs for different screen sizes, devices, contexts, or platforms" },
    ],
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma WebCraft Mode" skill="pneuma-webcraft" session="new"></system-info>
The user just opened the workspace. You are ready to assist with web design and development, powered by Impeccable.style design intelligence. Greet the user briefly (1-2 sentences). Mention the Impeccable design commands are available via the toolbar.`,
  },

  init: {
    contentCheckPattern: "**/manifest.json",
    seedFiles: {
      // Order matters — the resolver preserves filesystem discovery order
      // (which mirrors install order), so the first seed becomes the
      // default content set on first launch. pneuma is the Persuade-mode
      // landing; the console is its Operate-mode companion.
      "modes/webcraft/seed/pneuma/":         "pneuma/",
      "modes/webcraft/seed/gazette/":        "gazette/",
      "modes/webcraft/seed/pneuma-console/": "pneuma-console/",
      "modes/webcraft/seed/night-mail/": "night-mail/",
      "modes/webcraft/seed/gazette/assets/": "gazette-press/assets/",
      "modes/webcraft/seed/gazette-press/": "gazette-press/",
    },
    seeds: [
      {
        id: "pneuma",
        sourceKey: "modes/webcraft/seed/pneuma/",
        thumbnail: "pneuma.png",
        displayName: {
          en: "Brand landing",
          "zh-CN": "品牌着陆页",
          "zh-TW": "品牌著陸頁",
        },
        description: {
          en: "Warm-orange product landing — a live agent-and-viewer demo, four pillars, a modes list, and a How it works page.",
          "zh-CN": "暖橙色的产品着陆页 —— 可交互的智能体与视图演示、四大支柱、模式列表，另附一页工作原理。",
          "zh-TW": "暖橙色的產品著陸頁 —— 可互動的代理與檢視器示範、四大支柱、模式清單，另附一頁運作原理。",
        },
        tags: ["Landing"],
      },
      {
        id: "gazette",
        sourceKey: "modes/webcraft/seed/gazette/",
        thumbnail: "gazette.png",
        displayName: {
          en: "Editorial gazette",
          "zh-CN": "报纸版式",
          "zh-TW": "報紙版式",
        },
        description: {
          en: "A fictional broadsheet in black ink on newsprint — blackletter nameplate, ruled columns, seven engravings, and the lead story in full.",
          "zh-CN": "一份虚构的老式大报，黑墨印在新闻纸上 —— 哥特体报头、分栏细线、七幅版画插图，外加整篇头条长文。",
          "zh-TW": "一份虛構的老式大報，黑墨印在新聞紙上 —— 哥德體報頭、分欄細線、七幅版畫插圖，另附整篇頭條長文。",
        },
        tags: ["Editorial"],
      },
      {
        id: "pneuma-console",
        sourceKey: "modes/webcraft/seed/pneuma-console/",
        thumbnail: "pneuma-console.png",
        displayName: {
          en: "Workspace console",
          "zh-CN": "工作台控制台",
          "zh-TW": "工作台控制台",
        },
        description: {
          en: "A working operations console on sample data — sortable, filterable sessions, usage and budget charts, and settings with members and API keys.",
          "zh-CN": "一个真能操作的运营控制台，跑在示例数据上 —— 可排序筛选的会话表、用量与预算图表，以及含成员和 API 密钥的设置页。",
          "zh-TW": "一個真能操作的營運控制台，跑在範例資料上 —— 可排序篩選的工作階段表、用量與預算圖表，以及含成員與 API 金鑰的設定頁。",
        },
        tags: ["Dashboard"],
      },
      {
        id: "night-mail",
        sourceKey: "modes/webcraft/seed/night-mail/",
        thumbnail: "night-mail.png",
        displayName: { en: "Night Mail", "zh-CN": "夜邮列车" },
        description: { en: "Switch departures on an illustrated timetable and watch the train cross the Alps.", "zh-CN": "切换发车时刻，跟着红色邮车穿过阿尔卑斯山。" },
        tags: ["Interactive"],
      },
      {
        id: "gazette-press",
        sourceKey: ["modes/webcraft/seed/gazette/assets/", "modes/webcraft/seed/gazette-press/"],
        thumbnail: "gazette-press.png",
        displayName: { en: "The Gazette · Two inks", "zh-CN": "公报 · 双色版" },
        description: { en: "Read the same issue in black and vermilion, then follow its lead engraving to page A6.", "zh-CN": "同一期报纸改用朱红与黑色套印，点击头版版画进入 A6 版。" },
        tags: ["Editorial"],
      },
    ],
    params: [
      { name: "openrouterApiKey", label: "OpenRouter API Key", description: "for GPT Image 2.6 generation and editing; leave blank to skip", type: "string", defaultValue: "", sensitive: true },
    ],
    deriveParams: (params) => ({
      ...params,
      imageGenEnabled: params.openrouterApiKey ? "true" : "",
    }),
  },

  evolution: {
    directive: `Learn the user's web design preferences from their conversation history.
Focus on: aesthetic direction (minimal/bold/organic/etc.), color palette tendencies,
typography choices (font families, scale preferences), layout patterns (grid vs flexbox,
spacing density), animation preferences (subtle vs dramatic), component architecture
patterns, and framework/library preferences.
Augment the skill with personalized design guidance that reflects the user's style.`,
  },

  inspiredBy: {
    name: "impeccable.style",
    url: "https://impeccable.style/",
  },
};

export default webcraftManifest;
