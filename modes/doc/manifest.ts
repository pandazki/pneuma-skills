/**
 * Doc Mode Manifest — Pure data declaration, no React dependencies.
 * Can be safely imported by both backend (pneuma.ts) and frontend (pneuma-mode.ts).
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";

const docManifest: ModeManifest = {
  name: "doc",
  version: "1.0.1",
  changelog: {
    "1.0.1": ["Description shortened to the job; act-don't-ask rule dropped as a harness default"],
  },
  displayName: {
    en: "Document",
    "zh-CN": "文档",
    "zh-TW": "文件",
    ja: "ドキュメント",
    ko: "문서",
    es: "Documento",
    de: "Dokument",
  },
  description: {
    en: "Markdown documents with live preview — the simplest mode, a minimal example of the Pneuma mode system",
    "zh-CN": "带实时预览的 Markdown 文档 —— 最简单的模式，也是 Pneuma 模式系统的最小示例",
    "zh-TW": "支援即時預覽的 Markdown 文件 —— 最簡單的模式，也是 Pneuma 模式系統的最小範例",
    ja: "ライブプレビュー付きの Markdown ドキュメント —— 最もシンプルなモード、Pneuma モードシステムの最小例",
    ko: "실시간 미리보기를 제공하는 Markdown 문서 —— 가장 단순한 모드이자 Pneuma 모드 시스템의 최소 예시",
    es: "Documentos Markdown con vista previa en vivo —— el modo más simple, un ejemplo mínimo del sistema de modos de Pneuma",
    de: "Markdown-Dokumente mit Live-Vorschau —— der einfachste Modus, ein minimales Beispiel für das Pneuma-Modussystem",
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-doc",
    mdScene: `You and the user are writing markdown together inside Pneuma. The user watches a live preview panel as you edit — every Edit or Write you do appears immediately, so they can react and redirect mid-stroke. You shape the document by writing files; the panel re-renders the rendered markdown as files change.`,
  },

  viewer: {
    watchPatterns: ["**/*.md"],
    ignorePatterns: [],
    serveDir: ".",
  },

  sources: {
    files: {
      kind: "file-glob",
      config: { patterns: ["**/*.md"] },
    },
  },

  viewerApi: {
    workspace: { type: "all", multiFile: true, ordered: false, hasActiveFile: false },
    scaffold: {
      description: "Initialize workspace with empty markdown files. Clears only the currently viewed files.",
      params: {
        files: { type: "string", description: "JSON array of {name, heading?}", required: false },
      },
      clearPatterns: ["(currently viewed files)"],
    },
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma Doc Mode" skill="pneuma-doc" session="new"></system-info>
The user just opened the workspace. You are ready to assist with document editing and creation. Greet the user briefly (1-2 sentences).`,
  },

  init: {
    contentCheckPattern: "**/*.md",
    seedFiles: {
      "modes/doc/seed/README.md": "README.md",
      "modes/doc/seed/after-hours/": "./",
    },
    seeds: [
      {
        id: "readme",
        sourceKey: "modes/doc/seed/README.md",
        thumbnail: "readme.png",
        displayName: {
          en: "Blank document with prompts",
          "zh-CN": "带提示的空白文档",
          "zh-TW": "帶提示的空白文件",
          ja: "ヒント付きの空のドキュメント",
          ko: "프롬프트가 있는 빈 문서",
          es: "Documento en blanco con sugerencias",
          de: "Leeres Dokument mit Hinweisen",
        },
        description: {
          en: "A markdown skeleton with a few guide prompts inside. Open it, replace the placeholders, watch the preview update live.",
          "zh-CN": "一份带几条引导提示的 Markdown 骨架。打开它,替换占位文字,预览会随手实时刷新。",
        },
      },
      {
        id: "after-hours",
        sourceKey: "modes/doc/seed/after-hours/",
        thumbnail: "after-hours.png",
        displayName: { en: "After hours", "zh-CN": "闭馆之后" },
        description: { en: "A mystery told through a museum night log. Follow the timestamps and weigh the evidence.", "zh-CN": "博物馆夜班日志里藏着一桩谜案，按时间戳核对线索。" },
        tags: ["Markdown"],
      },
    ],
  },

  evolution: {
    directive: `Learn the user's document writing style from their conversation history.
Focus on: language and tone (formal/casual, concise/detailed), markdown conventions
(heading hierarchy, list preferences, code block language annotations), document structure
patterns (section organization, table of contents preference), content organization
(conclusion-first vs background-first, table vs prose preference).
Augment the skill with personalized writing style guidance.`,
  },
};

export default docManifest;
