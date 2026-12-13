import type { ModeManifest } from "../../core/types/mode-manifest.js";
import { loadStudio, saveStudio } from "./domain.js";

const manifest: ModeManifest = {
  name: "brand",
  version: "0.3.1",
  displayName: "Brand Studio",
  description: "Define a brand through visual rules, core assets and examples others can build on.",
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="12" height="15" rx="2"/><path d="M9 18v3h12V7h-6M6 7h5M6 11h3"/></svg>`,
  changelog: {
    "0.3.1": ["Vector assets always use the measured defaults (Sunburst, medium quality, GPT-6.1 Terra as the author); authors before GPT-6 are refused"],
    "0.3.0": ["Vector assets: icon sets, pictograms, simple geometric marks and pattern tiles as real SVG through GPT Image 2.6 on fal (add a fal.ai key), with a report on raster, lettering and off-palette colours", "The workbench shows artwork on a light ground, so transparent dark-ink icons and marks stay legible; work cards in a row now align at the top", "Before each paid vector request the agent says what it will make and how long it takes, keeps its working previews where the chat can show them, and links to finished work with clickable cards"],
    "0.2.2": ["Images now use GPT Image 2.6 through OpenRouter at the same price: Flare for new images, Sunburst for edits, and transparent backgrounds now work"],
    "0.2.1": ["Prefer OpenRouter with GPT Image 2.5 Flare for new images, Sunburst for edits, and an explicit Sunburst generation upgrade"],
    "0.2.0": ["Export paginated brand books as PDF or PNG with the shared WebCraft export workbench"],
    "0.1.0": ["Living brand books with identity rules, core assets, application examples and reference comparison"],
  },
  skill: {
    sourceDir: "skill", installName: "pneuma-brand",
    mdScene: "You and the user are designing a brand in Pneuma. The brand itself is the deliverable: identity rules, core assets and representative visual applications. Help downstream makers understand and extend the system; application examples illustrate the brand rather than promise finished production materials.",
    // A whitelist, and transitive: generate_svg.mjs drives fal through
    // fal-queue.mjs, so that file is installed although the agent never runs it.
    sharedScripts: ["generate_image.mjs", "edit_image.mjs", "generate_svg.mjs", "fal-queue.mjs"],
    envMapping: { OPENROUTER_API_KEY: "openrouterApiKey", FAL_KEY: "falApiKey" },
  },
  viewer: {
    watchPatterns: ["**/brand.json", "**/*.html", "**/*.htm", "**/*.css", "**/*.js", "**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.webp", "**/*.svg", "**/*.gif", "**/*.avif"],
    ignorePatterns: ["node_modules/**", ".pneuma/**"], serveDir: ".", refreshStrategy: "auto",
  },
  sources: { studio: { kind: "aggregate-file", config: { patterns: ["**/brand.json", "**/*.html", "**/*.htm"], load: loadStudio, save: saveStudio } } },
  artifactExport: { file: "brand-book.html" },
  init: {
    contentCheckPattern: "**/brand.json",
    seedFiles: {
      "modes/brand/seed/morrow/": "morrow/",
      "modes/brand/seed/finch/": "finch/",
    },
    seeds: [
      {
        id: "morrow",
        sourceKey: "modes/brand/seed/morrow/",
        displayName: "Morrow",
      },
      {
        id: "finch",
        sourceKey: "modes/brand/seed/finch/",
        thumbnail: "finch.png",
        displayName: { en: "Finch birding club", "zh-CN": "Finch 观鸟社" },
        description: { en: "See how one bird mark and a small palette carry across a club’s printed materials.", "zh-CN": "从一枚鸟形标志出发，看有限的配色如何贯穿观鸟社的印刷品。" },
        tags: ["Identity"],
      },
    ],
    params: [
      { name: "openrouterApiKey", label: "OpenRouter API Key", description: "Preferred image generation and editing through OpenRouter (Flare / Sunburst).", type: "string", defaultValue: "", sensitive: true },
      { name: "falApiKey", label: "fal.ai API Key", description: "Optional — enables vector (SVG) asset generation: icon sets, pictograms, simple marks and pattern tiles through GPT Image 2.6 on fal. Raster images do not need it.", type: "string", defaultValue: "", sensitive: true },
    ],
  },
  viewerApi: {
    workspace: { type: "manifest", multiFile: true, ordered: true, hasActiveFile: true, manifestFile: "brand.json", supportsContentSets: true },
    actions: [
      { id: "navigate-to", label: "Inspect work", category: "navigate", agentInvocable: true, description: "Open a work or a declared image region.", params: { address: { type: "object", description: "{ contentSet?, item, region? }", required: true } } },
      { id: "compare", label: "Compare reference", category: "ui", agentInvocable: true, description: "Compare a work with its first reference.", params: { address: { type: "object", description: "{ contentSet?, item }", required: true } } },
    ],
    commands: [
      { id: "define", label: "Define brand", description: "Clarify the brand brief and identity rules." },
      { id: "generate", label: "Develop identity", description: "Develop the brand's visual language and core assets using its references." },
      { id: "apply", label: "Explore application", description: "Show how the brand behaves in a chosen context through a representative example." },
      { id: "audit", label: "Review consistency", description: "Review identity consistency and whether examples give downstream makers usable guidance." },
    ],
  },
  agent: { permissionMode: "bypassPermissions" },
  evolution: { directive: "Learn accepted brand invariants, reference choices, composition, density, mascot consistency and fidelity tolerances from explicit feedback; apply them to future brand briefs and reviews." },
  inspiredBy: { name: "Brand-to-interface workflow", url: "https://gwrdluzl9j9.feishu.cn/wiki/ZhfVwvNWCiK2V4kyJS4c3Z9Zn4d" },
};
export default manifest;
