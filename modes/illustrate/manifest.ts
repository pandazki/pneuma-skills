/**
 * Illustrate Mode Manifest — pure data, no React deps.
 * AI-powered illustration studio with row-based canvas and content sets.
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadStudio, saveStudio } from "./domain.js";

const illustrateManifest: ModeManifest = {
  name: "illustrate",
  version: "0.6.4",
  changelog: {
    "0.6.4": ["Mascot candidates share a lower-left composition by default so you can compare silhouettes, colors and expressions across a batch"],
    "0.6.3": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new images, Sunburst for edits, and transparent backgrounds now work"],
    "0.6.2": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "0.6.1": ["Prompt guide drops quality-modifier padding, the icon example follows the identity playbook, manifest row rule matches the row lifecycle"],
    "0.6.0": ["Use GPT Image 2.5 Sunburst for generation and Flare for edits via OpenRouter; image tools require an OpenRouter API key"],
    "0.5.0": [
      "Logo & mascot playbook re-synced against upstream s1dashu/ip-as-logo-skill@acb834c (2026-08-22) — and it now records that pin, so the next sync starts from a known baseline",
      "Composition relaxed to a dominant corner: the subject fills 85–95% of the square out of an assigned lower-left or lower-right corner, the fixed crop prescription is gone, and a batch splits its candidates evenly between the two sides so every direction is seen from each",
      "Depth is asked for in one sentence instead of a percentage; incidental shading inside a color family is a property of the draw now, not a defect to filter or retry",
      "Generation prompts no longer name the use case — the words 'logo', 'app icon' and image-mode terms like 'opaque' push these models toward badges and cut-outs; the logo framing stays in the conversation, the row labels, and the manifest",
      "Identity work runs on gpt-image-2 or gemini-3-pro and nothing cheaper; a missing API key is a reportable blocker, never a reason to hand-draw a stand-in",
    ],
    "0.4.0": [
      "New starting point: IP mascots — six candidates from one identity brief, three directions × two takes, generated with the logo playbook itself",
      "Locator examples now carry a label and the canonical self-closing form, so every card renders with meaningful button text",
      "The canvas now builds image URLs from the content set it actually renders — a fresh session's first batch no longer reads 'Not yet generated' while the files sit on disk, and a transiently failed load retries itself with backoff",
    ],
    "0.3.0": [
      "New logo & mascot genre playbook (references/logo-mascot.md) — complexity budget, thick rounded shape language, exactly-three-semantic-colors rule, 32×32 readability, corner-crop composition, and a fill-in prompt skeleton. Inspired by s1dashu/ip-as-logo-skill",
      "Brand-identity requests now propose three directions (subject — product connection — silhouette) and wait for approval before generating six labeled candidates; simple one-off generations stay confirmation-free",
      "Every identity candidate is inspected against the playbook rubric and reported honestly — non-recommended results are kept and explained, never silently filtered or retried",
      "Large batches may fan generation calls out concurrently; the manifest keeps a single serialized writer, and contact-sheet / grid generations are banned outright",
    ],
  },
  displayName: {
    en: "Illustrate",
    "zh-CN": "插画工坊",
    "zh-TW": "插畫工坊",
    ja: "イラスト",
    ko: "일러스트",
    es: "Ilustración",
    de: "Illustration",
  },
  description: {
    en: "AI illustration studio — describe what you see, generate and curate visual assets in a row-based canvas with content sets",
    "zh-CN": "AI 插画工坊 —— 用语言描述画面，在按行组织的画布与内容集中生成并整理视觉素材",
    "zh-TW": "AI 插畫工坊 —— 用語言描述畫面，在按列組織的畫布與內容集中生成並整理視覺素材",
    ja: "AI イラストスタジオ —— 見たい絵を言葉で伝え、行ベースのキャンバスとコンテンツセットで素材を生成・キュレーション",
    ko: "AI 일러스트 스튜디오 —— 보고 싶은 그림을 말로 설명하고, 행 기반 캔버스와 콘텐츠 세트에서 시각 자산을 생성하고 큐레이션",
    es: "Estudio de ilustración con IA —— describe lo que ves, genera y curaduría de recursos visuales en un lienzo por filas con conjuntos de contenido",
    de: "KI-Illustrationsstudio —— beschreibe, was du siehst, erstelle und kuratiere visuelle Assets auf einer zeilenbasierten Leinwand mit Inhaltssets",
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-illustrate",
    mdScene: `You and the user are creating illustrations together inside Pneuma's workspace. The user watches a row-based canvas update in real time — they can select an image, ask for variations, or scribble a highlight mask on a region they want changed. You generate and edit images by writing files; the canvas re-renders as files change.`,
    envMapping: {
      OPENROUTER_API_KEY: "openrouterApiKey",
    },
    sharedScripts: ["generate_image.mjs", "edit_image.mjs"],
  },

  viewer: {
    watchPatterns: [
      "**/manifest.json",
      "**/images/**/*",
    ],
    ignorePatterns: [],
    serveDir: ".",
  },

  sources: {
    studio: {
      kind: "aggregate-file",
      config: {
        patterns: ["**/manifest.json", "**/images/**/*"],
        load: loadStudio,
        save: saveStudio,
      },
    },
  },

  viewerApi: {
    workspace: {
      type: "manifest",
      multiFile: true,
      ordered: false,
      hasActiveFile: true,
      manifestFile: "manifest.json",
      supportsContentSets: true,
    },
    actions: [
      {
        id: "navigate-to",
        label: "View Image",
        category: "navigate",
        agentInvocable: true,
        params: { file: { type: "string", description: "Image file path", required: true } },
        description: "Navigate to and select a specific image on the canvas",
      },
      {
        id: "fit-view",
        label: "Fit All",
        category: "navigate",
        agentInvocable: true,
        params: {},
        description: "Zoom to fit all content on the canvas",
      },
      {
        id: "zoom-to-row",
        label: "Zoom to Row",
        category: "navigate",
        agentInvocable: true,
        params: { rowId: { type: "string", description: "Row ID to zoom to", required: true } },
        description: "Zoom the canvas to focus on a specific row",
      },
    ],
    scaffold: {
      description: "Initialize workspace with a content set and row structure from a theme description.",
      params: {
        title: { type: "string", description: "Project/content set title", required: true },
        images: { type: "string", description: "JSON array of {title, prompt, aspectRatio?}", required: true },
      },
      clearPatterns: ["**/images/*", "**/manifest.json"],
    },
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma Illustrate Mode" skill="pneuma-illustrate" session="new"></system-info>
The user just opened the illustration workspace. You are ready to assist with AI image generation and curation. Greet the user briefly (1-2 sentences) and mention they can describe what they'd like to create.`,
  },

  init: {
    contentCheckPattern: "**/manifest.json",
    seedFiles: {
      "modes/illustrate/seed/pneuma-brand/": "pneuma-brand/",
      "modes/illustrate/seed/ip-mascots/": "ip-mascots/",
      "modes/illustrate/seed/feature-cards/": "feature-cards/",
      "modes/illustrate/seed/blog-heroes/": "blog-heroes/",
      "modes/illustrate/seed/midnight/": "midnight/",
    },
    seeds: [
      {
        id: "pneuma-brand",
        sourceKey: "modes/illustrate/seed/pneuma-brand/",
        thumbnail: "pneuma-brand.png",
        displayName: {
          en: "Brand exploration",
          "zh-CN": "品牌探索",
          "zh-TW": "品牌探索",
        },
        description: {
          en: "Logo concepts and wordmark explorations for a project's identity. Generate variants, compare, pick a direction.",
          "zh-CN": "Logo 概念图与文字标的多版本探索。生成、对照、选出方向。",
        },
        tags: ["Logo", "Wordmark"],
      },
      {
        id: "ip-mascots",
        sourceKey: "modes/illustrate/seed/ip-mascots/",
        thumbnail: "ip-mascots.png",
        displayName: {
          en: "IP mascots",
          "zh-CN": "IP 吉祥物",
          "zh-TW": "IP 吉祥物",
        },
        description: {
          en: "Six mascot-logo candidates from one identity brief — three directions, two takes each, judged by the logo playbook.",
          "zh-CN": "一份品牌简报长出的六个吉祥物 logo 候选——三个方向各出两版,按 logo playbook 逐张评审。",
        },
        tags: ["Logo", "Mascot"],
      },
      {
        id: "feature-cards",
        sourceKey: "modes/illustrate/seed/feature-cards/",
        thumbnail: "feature-cards.png",
        displayName: {
          en: "Feature illustrations",
          "zh-CN": "功能插画",
          "zh-TW": "功能插畫",
        },
        description: {
          en: "A grid of product-pillar illustrations — pair with copy on a landing page or feature section.",
          "zh-CN": "一整套产品支柱配图,直接拿来贴到 landing page 或功能介绍区块上。",
        },
        tags: ["Marketing"],
      },
      {
        id: "blog-heroes",
        sourceKey: "modes/illustrate/seed/blog-heroes/",
        thumbnail: "blog-heroes.png",
        displayName: {
          en: "Blog hero stack",
          "zh-CN": "文章封面图组",
          "zh-TW": "文章封面圖組",
        },
        description: {
          en: "Cinematic blog hero illustrations — the same scene shaped to fit different stories.",
          "zh-CN": "电影感博客头图组,同一个场景按不同主题展开。",
        },
        tags: ["Editorial"],
      },
      {
        id: "midnight",
        sourceKey: "modes/illustrate/seed/midnight/",
        thumbnail: "midnight.png",
        displayName: { en: "Midnight departures", "zh-CN": "午夜出发" },
        description: { en: "Compare three travel prints side by side and inspect their shared palette.", "zh-CN": "并排比较三幅夜游海报，细看它们共用的色彩。" },
        tags: ["Posters"],
      },
    ],
    params: [
      { name: "openrouterApiKey", label: "OpenRouter API Key", description: "for GPT Image 2.6 generation and editing", type: "string", defaultValue: "", sensitive: true },
    ],
    deriveParams: (params) => ({
      ...params,
      imageGenEnabled: params.openrouterApiKey ? "true" : "",
    }),
  },

  evolution: {
    directive: `Learn the user's visual style preferences from their conversation history.
Focus on: preferred aspect ratios, color palettes (warm/cool, saturated/muted),
illustration styles (realistic, cartoon, watercolor, vector, minimalist),
subject matter patterns, prompt engineering habits (level of detail, negative prompts),
and naming/organization conventions. Augment the skill to guide the main agent
toward these preferences as defaults while respecting explicit user instructions.`,
  },
};

export default illustrateManifest;
