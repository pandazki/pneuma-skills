/**
 * Slide Mode Manifest — pure data, no React deps.
 * Safely imported by both backend (pneuma.ts) and frontend (pneuma-mode.ts).
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadDeck, saveDeck } from "./domain.js";

const slideManifest: ModeManifest = {
  name: "slide",
  version: "1.3.4",
  changelog: {
    "1.3.4": ["New deck outlines plan for live delivery or independent reading, with pacing and supporting evidence suited to the audience"],
    "1.3.3": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new images, Sunburst for edits, and transparent backgrounds now work"],
    "1.3.2": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "1.3.1": ["Canvas dimensions come from contentWidth and contentHeight template params instead of hard-coded 592px figures; duplicate overflow self-check removed"],
    "1.3.0": ["Use GPT Image 2.5 Sunburst for generation and Flare for edits via OpenRouter; image tools require an OpenRouter API key"],
  },
  displayName: {
    en: "Slide",
    "zh-CN": "幻灯片",
    "zh-TW": "投影片",
    ja: "スライド",
    ko: "슬라이드",
    es: "Diapositivas",
    de: "Folien",
  },
  description: {
    en: "HTML presentations with content sets, drag-reorder, presenter mode, and PDF/image export",
    "zh-CN": "支持内容集、拖拽重排、演讲者模式与 PDF / 图片导出的 HTML 演示文稿",
    "zh-TW": "支援內容集、拖曳重排、簡報者模式與 PDF／圖片匯出的 HTML 投影片",
    ja: "コンテンツセット、ドラッグ並べ替え、発表者モード、PDF・画像エクスポートに対応した HTML プレゼンテーション",
    ko: "콘텐츠 세트, 드래그 재정렬, 발표자 모드, PDF/이미지 내보내기를 지원하는 HTML 프레젠테이션",
    es: "Presentaciones HTML con conjuntos de contenido, reordenamiento por arrastre, modo presentador y exportación a PDF/imagen",
    de: "HTML-Präsentationen mit Inhaltssets, Neuordnung per Drag-and-Drop, Präsentationsmodus und PDF-/Bildexport",
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-slide",
    mdScene: `You and the user are building an HTML presentation together inside Pneuma. The user watches a live deck preview as you edit — each slide is a fixed-viewport HTML fragment, and the workspace can hold multiple content sets the user flips between via drag-reorder, presenter mode, or the set switcher. You shape the deck by writing files; the panel re-renders slides as \`slides/*.html\`, \`manifest.json\`, and \`theme.css\` change.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
    },
    sharedScripts: ["generate_image.mjs"],
  },

  viewer: {
    watchPatterns: [
      "**/slides/*.html",
      "**/manifest.json",
      "**/theme.css",
      "**/assets/**/*",
    ],
    ignorePatterns: [],
    serveDir: ".",
  },

  sources: {
    deck: {
      kind: "aggregate-file",
      config: {
        patterns: [
          "**/slides/*.html",
          "**/manifest.json",
          "**/theme.css",
        ],
        load: loadDeck,
        save: saveDeck,
      },
    },
    assets: {
      kind: "file-glob",
      config: { patterns: ["**/assets/**/*"] },
    },
    // Companion file-glob for raw content reads. The `deck` aggregate-file
    // source exposes structural metadata (titles, ordering); this source
    // exposes the raw file contents used by the iframe srcdoc path,
    // theme.css lookup, and slide HTML rendering.
    files: {
      kind: "file-glob",
      config: {
        patterns: [
          "**/slides/*.html",
          "**/manifest.json",
          "**/theme.css",
          "**/assets/**/*",
        ],
      },
    },
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma Slide Mode" skill="pneuma-slide" session="new"></system-info>
The user just opened the workspace. You are ready to assist with presentation creation and editing. Greet the user briefly (1-2 sentences) and mention they can describe a topic to get started.`,
  },

  viewerApi: {
    workspace: {
      type: "manifest",
      multiFile: true,
      ordered: true,
      hasActiveFile: true,
      manifestFile: "manifest.json",
      supportsContentSets: true,
    },
    actions: [
      {
        id: "navigate-to",
        label: "Go to Slide",
        category: "navigate",
        agentInvocable: true,
        params: { file: { type: "string", description: "Slide file path", required: true } },
        description: "Navigate to a specific slide",
      },
      {
        id: "checkContentFit",
        label: "Check Content Fit",
        category: "custom",
        agentInvocable: true,
        params: {
          slides: {
            type: "string",
            description: "JSON array of 1-indexed slide numbers to check (e.g. \"[2,5]\"); omit to check the whole deck",
            required: false,
          },
        },
        description:
          "Measure each slide's content against the fixed canvas and report overflow. The canvas is overflow:hidden, so clipped content is invisible in a screenshot — this is the authoritative overflow check.",
      },
    ],
    scaffold: {
      description: "Initialize workspace with slide scaffolding from a structure spec. When creating a new theme/deck, pass contentSet to avoid overwriting the active content set.",
      params: {
        title: { type: "string", description: "Presentation title", required: true },
        slides: { type: "string", description: "JSON array of {title, subtitle?}", required: true },
        contentSet: { type: "string", description: "Target content set name (e.g. 'my-theme'). If omitted, overwrites the active content set.", required: false },
      },
      clearPatterns: ["slides/*.html", "manifest.json"],
    },
  },

  init: {
    contentCheckPattern: "**/slides/*.html",
    seedFiles: {
      "modes/slide/seed/en-dark/": "en-dark/",
      "modes/slide/seed/en-light/": "en-light/",
      "modes/slide/seed/zh-dark/": "zh-dark/",
      "modes/slide/seed/zh-light/": "zh-light/",
      "modes/slide/seed/in-orbit/": "in-orbit/",
    },
    seeds: [
      {
        id: "en-dark",
        sourceKey: "modes/slide/seed/en-dark/",
        thumbnail: "en-dark.png",
        displayName: {
          en: "English · Dark",
          "zh-CN": "英文 · 深色",
          "zh-TW": "英文 · 深色",
          ja: "英語 · ダーク",
          ko: "영어 · 다크",
          es: "Inglés · Oscuro",
          de: "Englisch · Dunkel",
        },
        description: {
          en: "Ember: warm ink-black with ember-orange accents and an editorial serif. An 11-slide tour of slide mode, from files to live preview to export.",
          "zh-CN": "Ember 深色：暖墨黑底、余烬橙点缀，衬线标题带编辑感。11 页英文稿，从文件、实时预览一路讲到导出。",
        },
        tags: ["English", "Dark"],
      },
      {
        id: "en-light",
        sourceKey: "modes/slide/seed/en-light/",
        thumbnail: "en-light.png",
        displayName: {
          en: "English · Light",
          "zh-CN": "英文 · 浅色",
          "zh-TW": "英文 · 淺色",
          ja: "英語 · ライト",
          ko: "영어 · 라이트",
          es: "Inglés · Claro",
          de: "Englisch · Hell",
        },
        description: {
          en: "Paper: warm cream with vermilion accents, the same 11 slides in daylight. Reads well projected and prints cleanly.",
          "zh-CN": "Paper 浅色：暖米白底、朱红点缀，同一套 11 页英文稿。投影清楚，打印干净。",
        },
        tags: ["English", "Light"],
      },
      {
        id: "zh-dark",
        sourceKey: "modes/slide/seed/zh-dark/",
        thumbnail: "zh-dark.png",
        displayName: {
          en: "Chinese · Dark",
          "zh-CN": "中文 · 深色",
          "zh-TW": "中文 · 深色",
          ja: "中国語 · ダーク",
          ko: "중국어 · 다크",
          es: "Chino · Oscuro",
          de: "Chinesisch · Dunkel",
        },
        description: {
          en: "Ink: warm ink-black, bone-white Chinese serif headings, vermilion selection marks and two generated washi-paper photographs. A 12-slide introduction to slide mode.",
          "zh-CN": "Ink 深色：暖墨黑底、骨白色中文衬线标题、朱砂选中框，配两张生成的和纸照片。12 页中文稿，讲清 slide mode 怎么用。",
        },
        tags: ["中文", "Dark"],
      },
      {
        id: "zh-light",
        sourceKey: "modes/slide/seed/zh-light/",
        thumbnail: "zh-light.png",
        displayName: {
          en: "Chinese · Light",
          "zh-CN": "中文 · 浅色",
          "zh-TW": "中文 · 淺色",
          ja: "中国語 · ライト",
          ko: "중국어 · 라이트",
          es: "Chino · Claro",
          de: "Chinesisch · Hell",
        },
        description: {
          en: "Paper: warm paper-white with ink type and a deeper vermilion; the same 12 Chinese slides and photographs. Prints cleanly.",
          "zh-CN": "Paper 浅色：暖纸白底、墨色正文、深一档的朱砂，同一套 12 页中文稿和配图。打印出来也干净。",
        },
        tags: ["中文", "Light"],
      },
      {
        id: "in-orbit",
        sourceKey: "modes/slide/seed/in-orbit/",
        thumbnail: "in-orbit.png",
        displayName: { en: "In orbit", "zh-CN": "在轨道上" },
        description: { en: "Four illustrated slides explain how a ball can fall all the way around Earth.", "zh-CN": "四页图解，看看一颗球怎样一边下落一边绕地球一周。" },
        tags: ["Physics"],
      },
    ],
    params: [
      { name: "slideWidth", label: "Slide width", description: "pixels", type: "number", defaultValue: 1280 },
      { name: "slideHeight", label: "Slide height", description: "pixels", type: "number", defaultValue: 720 },
      { name: "openrouterApiKey", label: "OpenRouter API Key", description: "for GPT Image 2.6 generation, leave blank to skip", type: "string", defaultValue: "", sensitive: true },
    ],
    deriveParams: (params) => ({
      ...params,
      imageGenEnabled: params.openrouterApiKey ? "true" : "",
      // Content area after the 64px slide padding on each side.
      contentWidth: Number(params.slideWidth) - 128,
      contentHeight: Number(params.slideHeight) - 128,
    }),
  },

  evolution: {
    directive: `Learn the user's presentation style preferences from their conversation history.
Focus on: typography choices (fonts, sizes, weights), color palette tendencies (dark/light,
warm/cool, specific colors), layout density (text per slide, whitespace preferences),
content structure patterns (heading levels, list vs paragraph, code block usage),
and visual element preferences (image frequency, emoji/icon usage, gradient vs flat).
Augment the skill to guide the main agent toward these preferences as defaults
while always respecting the user's explicit instructions.`,
  },
};

export default slideManifest;
