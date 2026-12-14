/**
 * Kami Mode Manifest — paper-canvas web design with warm parchment aesthetic.
 * Design language adapted from tw93/kami (MIT). See NOTICE.md.
 *
 * Pure data declaration, no React dependency. Safe to import from both
 * backend (pneuma.ts) and frontend (pneuma-mode.ts).
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadSite, saveSite } from "./domain.js";

const PAPER_SIZES_MM: Record<string, [number, number]> = {
  A4:     [210, 297],
  A5:     [148, 210],
  A3:     [297, 420],
  Letter: [216, 279],
  Legal:  [216, 356],
};

// Safe-area margin presets per paper size (printable content zone).
// Top/bottom/side in mm. Landscape reuses the same values — margins
// live in the same axes regardless of orientation.
const SAFE_MARGINS_MM: Record<string, { top: number; side: number; bottom: number }> = {
  A4:     { top: 18, side: 16, bottom: 18 },
  A5:     { top: 14, side: 12, bottom: 14 },
  A3:     { top: 22, side: 20, bottom: 22 },
  Letter: { top: 18, side: 18, bottom: 18 },
  Legal:  { top: 18, side: 18, bottom: 18 },
};

const kamiManifest: ModeManifest = {
  name: "kami",
  version: "1.10.0",
  displayName: {
    en: "Kami",
    "zh-CN": "Kami",
    "zh-TW": "Kami",
    ja: "Kami",
    ko: "Kami",
    es: "Kami",
    de: "Kami",
  },
  description: {
    en: "Paper-canvas web design with warm parchment aesthetic — design language adapted from tw93/kami (MIT)",
    "zh-CN": "纸张画布式网页设计，带温润羊皮纸质感 —— 设计语言取自 tw93/kami（MIT 许可）",
    "zh-TW": "紙張畫布式網頁設計，帶溫潤羊皮紙質感 —— 設計語言取自 tw93/kami（MIT 授權）",
    ja: "温かみのある羊皮紙の質感を持つ紙キャンバス型ウェブデザイン —— デザイン言語は tw93/kami（MIT）から取り入れ",
    ko: "따스한 양피지 질감을 지닌 종이 캔버스형 웹 디자인 —— 디자인 언어는 tw93/kami(MIT)에서 차용",
    es: "Diseño web sobre lienzo de papel con estética cálida de pergamino —— lenguaje de diseño adaptado de tw93/kami (MIT)",
    de: "Webdesign auf Papier-Leinwand mit warmer Pergament-Ästhetik —— Designsprache übernommen von tw93/kami (MIT)",
  },
  changelog: {
    "1.10.0": [
      "Chinese document guidance selects Kai for personal Simplified Chinese papers, Source Han Serif SC for company publications and a Ming face for Traditional Chinese",
      "Portfolio introductions move to the cover and equity reports place the rating beside the thesis",
      "Unstriped tables align their outside columns with the surrounding text",
      "Inline diagrams use distinct accessible names when several figures share a page",
    ],
    "1.9.1": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new images, Sunburst for edits, and transparent backgrounds now work"],
    "1.9.0": [
      "Synced upstream tw93/kami V1.16.0 to V1.18.0 (Clean Finish / Charted Pages)",
      "Charts are generated from a JSON spec by the new chart script, never drawn by hand, and its check fails any chart whose marks were edited afterwards",
      "Derived figures stay beside their inputs or are marked derived, and label chrome over every heading is gone",
      "Slides read from across a room: 32pt titles over 13pt body, and the pinned takeaway clears the footer",
      "A resume short of two pages is reported as a thin source with its gaps instead of padded",
      "The visual repair pass stops after three rounds and lists what is still wrong",
    ],
    "1.8.1": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "1.8.0": [
      "Synced upstream tw93/kami V1.13.0 to V1.16.0 (Quieter Pages / Good Paper)",
      "Subtractive pages: no eyebrow ticks, cover rules or brand side bars on headings, callouts and quotes; the three seeds and their gallery cards follow",
      "Tables go quiet: neutral 0.6pt / 0.25pt hairlines, a padding floor, compact and striping only when earned",
      "New editorial passes after the fact check: a table pass and a line-deletion test, verified by capture and the fit report",
      "Verified numbers only: resume, portfolio and report guidance no longer demand a figure in every bullet or paragraph",
      "Deck intake asks only what is open and material; sparse pages merge before they fill, and nothing is added just to occupy space",
    ],
    "1.7.1": ["Fit loop rewritten to the viewer's kami-fit.json contract with the delta-safe-mm field and the five statuses including loose and bleed; WeasyPrint rationales and upstream version notes removed"],
    "1.7.0": ["Use GPT Image 2.5 Sunburst for generation and Flare for edits via OpenRouter; image tools require an OpenRouter API key"],
    "1.6.0": [
      "Synced upstream tw93/kami V1.10.0 → V1.13.0 (Verified Typography / Safer Output / Steadier Proof)",
      "All 18 diagram templates now name their own CJK-first font stack per label — an extracted SVG keeps one typeface wherever it lands, instead of splitting a Chinese word across two faces",
      "Brand tints collapse to two registered tokens, cards and code drop their hairline borders, and a new brand-left rule fixes the three bar weights by role",
      "New deck pre-flight reference — six questions asked in one batch, then the ghost-deck and one-evidence-shape rules, before a slide gets drafted",
      "Plan before layout: the layout note now records the page target and the checks the document must pass, and the closing message answers them item by item",
      "Weak evidence no longer passes — hidden text, an unresolvable image, and an empty page cannot satisfy a check, and a visual fix now names what it leaves untouched",
    ],
    "1.5.0": [
      "Synced upstream tw93/kami V1.7.3 → V1.10.0 (Grounded Resumes / Mermaid Diagrams / Print Ready / Living Diagrams / Reliable Documents)",
      "Four new diagram templates — sequence, class, ER and a report-scale architecture board (18 total)",
      "Opt-in white-paper print recipe — flip one document to white for home printers, parchment sinks into cards and tables",
      "Resume guidance grows source-and-truth pass, ownership calibration, two-page balance and a pre-ship recruiter pass",
      "New post-fill fact check and definition-of-done — names, numbers, dates and images re-verified before handing back",
      "Diagram lifecycle rules — evidence pass before redraws, shipped / in-build / future maturity encoding",
    ],
    "1.4.0": [
      "Synced upstream tw93/kami V1.5.0 → V1.7.3 (Markdown Stage / Korean Paper / Cleaner Resumes / Wider Gallery)",
      "Korean (KO) added as a best-effort language — Source Han Serif K → system Myeongjo serif fallback, one-serif-per-page, visual QA like Japanese",
      "anti-patterns reference gains Image-generation and Slides failure categories (slot-before-generate, preserve real screenshots, ghost-deck argument-first, one evidence shape per slide)",
      "resume-writing gains a visual-rhythm note — warm bottom-rule headers, borderless project rows, single-line metric labels",
      "Overflow guidance sharpened to upstream V1.7.1 priority — delete or merge content first, never shrink locked typography",
      "Don'ts now scope out the screen-first landing-page genre and the Marp / marp-cli / python-pptx slide-rendering paths upstream added — Pneuma's kami is a paper-only iframe medium",
    ],
    "1.3.0": [
      "SKILL.md gains equity-report and changelog doc routing, plus 11 new diagram routes (bar-chart, candlestick, donut-chart, layer-stack, line-chart, state-machine, swimlane, timeline, tree, venn, waterfall)",
      "New \"Auto-select charts from data\" decision tree maps data shape to the right diagram type",
      "Per-page density rules tightened — items-per-page contracts per template, expressed as kami-fit-loop thresholds",
      "New Step \"Source and material pass\" before drafting — explicit materials status block",
      "Optional layout-note step gives the user a non-blocking editor preview before code",
      "Headings now ship in TsangerJinKai02-W05 (500-weight) alongside W04 body — matching upstream dual-face stack",
    ],
    "1.2.0": [
      "Synced upstream tw93/kami v1.4.1 → V1.5.0 (Live Paper)",
      "New anti-patterns reference — six-category quality checklist (Emptiness / Fabrication / Mimicry / Excess / Source gaps / Tone)",
      "New resume-writing reference — three-part bullet structure (Role / Actions / Impact) with per-language char limits",
      "design.md gains Pygments-style syntax highlighting token map and tightened sparse-slide handling",
      "writing.md gains Term annotation half-life + English-term density rules",
      "diagrams.md adds slide-scale SVG sizing rule (>=65% slide area)",
    ],
    "1.1.0": [
      "Synced upstream tw93/kami v1.2.0 → V1.4.1 (Steadier Hand)",
      "14 SVG diagrams re-normalized: font-weight 500, no italic, solid hex pre-blended on parchment",
      "Reference docs (design / diagrams / writing) refreshed to V1.4.1; upstream now contains our former Pneuma-only sections verbatim",
    ],
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-kami",
    mdScene: `You and the user are designing a printed paper page together inside Pneuma. The user watches a live iframe preview rendered as a single paper sheet — every HTML/CSS/JS edit you make appears immediately, so they can react and redirect mid-stroke. The design language is adapted from tw93/kami (MIT): warm parchment canvas, single ink-blue accent, serif at weight 500, strict-page fit discipline.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
    },
    sharedScripts: ["generate_image.mjs"],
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
    site: {
      kind: "aggregate-file",
      config: {
        patterns: ["**/*.html", "**/manifest.json"],
        load: loadSite,
        save: saveSite,
      },
    },
    assets: {
      kind: "file-glob",
      config: {
        patterns: [
          "**/*.css", "**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx",
          "**/*.svg", "**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.gif", "**/*.webp",
          "**/*.woff", "**/*.woff2", "**/*.ttf",
        ],
      },
    },
    // Raw HTML / CSS / JS source — the iframe srcdoc path reads this to
    // splice body edits back and to serve asset references. Matches webcraft's
    // `files` source; WebPreview (which KamiPreview forks) consumes it.
    files: {
      kind: "file-glob",
      config: {
        patterns: [
          "**/*.html", "**/*.css", "**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx",
          "**/*.json",
          "**/*.svg", "**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.gif", "**/*.webp",
          "**/*.woff", "**/*.woff2",
        ],
      },
    },
    config: {
      kind: "json-file",
      config: {
        path: ".pneuma/config.json",
        parse: (raw: string) => JSON.parse(raw),
        serialize: (v: unknown) => JSON.stringify(v, null, 2),
      },
    },
  },

  init: {
    contentCheckPattern: "**/manifest.json",
    seedFiles: {
      "modes/kami/seed/_shared/":            "_shared/",
      // Three demos covering the doc-type spectrum:
      //   • one-pager — single-sheet fit-to-safe-area
      //   • portfolio — multi-sheet narrative
      //   • equity-report — two-sheet research format with inline charts
      "modes/kami/seed/pneuma-one-pager/":   "pneuma-one-pager/",
      "modes/kami/seed/kaku-portfolio/":     "kaku-portfolio/",
      "modes/kami/seed/nvda-equity-report/": "nvda-equity-report/",
      "modes/kami/seed/lunar-atlas/": "lunar-atlas/",
      "modes/kami/seed/pneuma-blueprint/": "pneuma-blueprint/",
    },
    seeds: [
      {
        id: "pneuma-one-pager",
        sourceKey: "modes/kami/seed/pneuma-one-pager/",
        thumbnail: "pneuma-one-pager.png",
        displayName: {
          en: "Product one-pager",
          "zh-CN": "产品单页",
          "zh-TW": "產品單頁",
        },
        description: {
          en: "A single A4 fit-to-page brief — header, pillars, principles, build status. Ready to print or hand off.",
          "zh-CN": "单页 A4 简报 —— 头部、支柱、原则、构建状态。直接打印或传阅。",
        },
        tags: ["A4", "Brief"],
      },
      {
        id: "kaku-portfolio",
        sourceKey: "modes/kami/seed/kaku-portfolio/",
        thumbnail: "kaku-portfolio.png",
        displayName: {
          en: "Selected works portfolio",
          "zh-CN": "作品集",
          "zh-TW": "作品集",
        },
        description: {
          en: "A multi-page narrative portfolio — generous whitespace, refined type. Pace the story across spreads.",
          "zh-CN": "多页叙事作品集 —— 大量留白、精细排版,跨页讲故事。",
        },
        tags: ["Portfolio"],
      },
      {
        id: "nvda-equity-report",
        sourceKey: "modes/kami/seed/nvda-equity-report/",
        thumbnail: "nvda-equity-report.png",
        displayName: {
          en: "Equity research note",
          "zh-CN": "个股研报",
          "zh-TW": "個股研報",
        },
        description: {
          en: "A two-sheet research format with inline charts and financial tables. Swap in your own ticker.",
          "zh-CN": "两页研报,带内嵌图表与财务表格。换上你的标的就能用。",
        },
        tags: ["Research", "Finance"],
      },
      {
        id: "lunar-atlas",
        sourceKey: "modes/kami/seed/lunar-atlas/",
        thumbnail: "lunar-atlas.png",
        displayName: { en: "Lunar moth atlas", "zh-CN": "月蛾图鉴" },
        description: { en: "A single A4 natural history plate of three imaginary moths. Zoom in on the wing patterns.", "zh-CN": "一页 A4 博物图谱，放大细看三种虚构月蛾的翅纹。" },
        tags: ["A4"],
      },
      {
        id: "pneuma-blueprint",
        sourceKey: "modes/kami/seed/pneuma-blueprint/",
        thumbnail: "pneuma-blueprint.png",
        displayName: { en: "Pneuma · Exploded view", "zh-CN": "Pneuma · 爆炸图" },
        description: { en: "A new A4 layout for the April 2026 product brief, with a four-layer cutaway.", "zh-CN": "用四层分解图重排 2026 年 4 月的 A4 产品简报。" },
        tags: ["A4", "Brief"],
      },
    ],
    params: [
      { name: "paperSize",   label: "Paper size",  type: "select", options: ["A4", "A5", "A3", "Letter", "Legal"], defaultValue: "A4" },
      { name: "orientation", label: "Orientation", type: "select", options: ["Portrait", "Landscape"],             defaultValue: "Portrait" },

      { name: "openrouterApiKey", label: "OpenRouter API Key", description: "for GPT Image 2.6 generation and editing; leave blank to skip", type: "string", defaultValue: "", sensitive: true },
    ],
    deriveParams: (p) => {
      const size = String(p.paperSize);
      const dims = PAPER_SIZES_MM[size];
      if (!dims) throw new Error(`Unknown paperSize: ${size}`);
      const [w, h] = dims;
      const landscape = p.orientation === "Landscape";
      const margins = SAFE_MARGINS_MM[size] ?? SAFE_MARGINS_MM.A4;
      return {
        ...p,
        pageWidthMm:  landscape ? h : w,
        pageHeightMm: landscape ? w : h,
        safeTopMm:    margins.top,
        safeSideMm:   margins.side,
        safeBottomMm: margins.bottom,
        imageGenEnabled: p.openrouterApiKey ? "true" : "",
      };
    },
  },

  evolution: {
    directive: `Learn the user's document design preferences from conversation history.
Focus on: content density (dense one-pager vs breathable long-doc), bilingual tone
(CN/EN writing), section patterns, diagram usage, whether they tend to deviate from
kami's defaults or stick close to them.
Augment the skill with personalized typesetting guidance that respects kami's
aesthetic constraints.`,
  },

  inspiredBy: {
    name: "tw93/kami",
    url: "https://github.com/tw93/kami",
  },
};

export default kamiManifest;
