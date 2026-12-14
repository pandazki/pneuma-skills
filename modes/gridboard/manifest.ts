/**
 * GridBoard Mode Manifest — pure data, no React deps.
 * Safely imported by both backend (pneuma.ts) and frontend (pneuma-mode.ts).
 */

import type { ModeManifest } from "../../core/types/mode-manifest.js";

const gridboardManifest: ModeManifest = {
  name: "gridboard",
  version: "0.1.2",
  changelog: {
    "0.1.2": ["Resize tiers are checked with the capture-tile action instead of an imagined screenshot; description and core rules trimmed"],
    "0.1.1": ["Make skill discovery and guidance portable across Claude Code and Codex"],
  },
  displayName: {
    en: "GridBoard",
    "zh-CN": "GridBoard",
    "zh-TW": "GridBoard",
    ja: "GridBoard",
    ko: "GridBoard",
    es: "GridBoard",
    de: "GridBoard",
  },
  description: {
    en: "Interactive dashboard builder with draggable tile grid",
    "zh-CN": "支持拖拽磁贴网格的交互式仪表盘构建器",
    "zh-TW": "支援拖曳磁磚網格的互動式儀表板建構器",
    ja: "ドラッグ可能なタイルグリッドでインタラクティブにダッシュボードを構築",
    ko: "드래그 가능한 타일 그리드로 대시보드를 구축하는 인터랙티브 빌더",
    es: "Constructor interactivo de paneles con cuadrícula de mosaicos arrastrables",
    de: "Interaktiver Dashboard-Builder mit verschiebbarem Kachelraster",
  },
  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="4" rx="1"/><rect x="14" y="11" width="7" height="10" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,

  skill: {
    sourceDir: "skill",
    installName: "pneuma-gridboard",
    mdScene: `You and the user are building a personal dashboard together inside Pneuma. The user watches a draggable tile grid in the preview panel as you create and edit tiles — every file change re-renders live, and they can drag, resize, or open the gallery while you work. You shape the board by writing tile components and keeping board.json in sync; the canvas reflects the result instantly.`,
  },

  layout: "app",
  editing: { supported: true },

  sources: {
    files: {
      kind: "file-glob",
      config: {
        patterns: [
          "board.json",
          "theme.css",
          "tiles/**/*.tsx",
          "tiles/**/*.ts",
          "tiles/**/*.css",
        ],
      },
    },
  },
  window: { width: 1080, height: 800 },

  viewer: {
    watchPatterns: [
      "board.json",
      "theme.css",
      "tiles/**/*.tsx",
      "tiles/**/*.ts",
      "tiles/**/*.css",
    ],
    ignorePatterns: [],
    serveDir: ".",
  },

  proxy: {
    cryptocompare: {
      target: "https://min-api.cryptocompare.com",
      description: "Cryptocurrency price and market data",
    },
    wttr: {
      target: "https://wttr.in",
      description: "Weather forecast data (JSON format)",
    },
    hn: {
      target: "https://hn.algolia.com",
      description: "Hacker News search API",
    },
    bilibili: {
      target: "https://api.bilibili.com",
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      description: "Bilibili API (requires browser UA)",
    },
  },

  agent: {
    permissionMode: "bypassPermissions",
    greeting: `<system-info pneuma-mode="Pneuma GridBoard Mode" skill="pneuma-gridboard" session="new"></system-info>
The user just opened the workspace. You are ready to assist with dashboard creation and editing. Greet the user briefly (1-2 sentences) and mention they can describe the data or metrics they want to visualize to get started.`,
  },

  viewerApi: {
    workspace: {
      type: "all",
      multiFile: true,
      ordered: false,
      hasActiveFile: false,
    },
    actions: [
      {
        id: "navigate-to",
        label: "Go to Tile",
        category: "navigate",
        agentInvocable: true,
        params: { tileId: { type: "string", description: "Tile ID to focus", required: true } },
        description: "Navigate to and highlight a specific tile on the board",
      },
      {
        id: "open-gallery",
        label: "Open Tile Gallery",
        category: "navigate",
        agentInvocable: true,
        params: {},
        description: "Open the tile type gallery for browsing available tile templates",
      },
      {
        id: "lock-tile",
        label: "Lock Tile",
        category: "ui",
        agentInvocable: true,
        params: { tileId: { type: "string", description: "Tile ID to lock", required: true } },
        description: "Show a 'modifying' overlay on a tile while editing its component",
      },
      {
        id: "unlock-tile",
        label: "Unlock Tile",
        category: "ui",
        agentInvocable: true,
        params: { tileId: { type: "string", description: "Tile ID to unlock", required: true } },
        description: "Remove the 'modifying' overlay from a tile after editing is complete",
      },
      {
        id: "capture-tile",
        label: "Capture Tile Screenshot",
        category: "custom",
        agentInvocable: true,
        params: { tileId: { type: "string", description: "Tile ID to screenshot", required: true } },
        description: "Take a screenshot of a specific tile and return it as an image. Use this to visually inspect a tile's current rendering.",
      },
      {
        id: "capture-board",
        label: "Capture Board Screenshot",
        category: "custom",
        agentInvocable: true,
        params: {},
        description: "Take a screenshot of the entire board and return it as an image. Use this to review the overall dashboard layout.",
      },
    ],
    commands: [
      {
        id: "create-tile",
        label: "Create Tile",
        description: "Scaffold a new tile component and register it in board.json",
      },
    ],
  },

  init: {
    contentCheckPattern: "board.json",
    seedFiles: {
      "modes/gridboard/seed/default/": "./",
      "modes/gridboard/seed/offshore/": "./",
    },
    seeds: [
      {
        id: "default",
        sourceKey: "modes/gridboard/seed/default/",
        thumbnail: "default.png",
        displayName: {
          en: "Starter dashboard",
          "zh-CN": "入门面板",
          "zh-TW": "入門面板",
        },
        description: {
          en: "An 8×8 grid with a welcome tile and a weather card — start dragging tiles around or ask the agent for more.",
          "zh-CN": "8×8 网格上一张欢迎卡 + 一块天气磁贴。可以直接拖拽,或让 agent 继续塞磁贴。",
        },
        tags: ["Dashboard"],
      },
      {
        id: "offshore",
        sourceKey: "modes/gridboard/seed/offshore/",
        thumbnail: "offshore.png",
        displayName: { en: "Offshore wind farm", "zh-CN": "海上风电场" },
        description: { en: "Explore a simulated wind farm and rearrange the map and output charts.", "zh-CN": "查看模拟风场，拖动地图和发电曲线，重新安排监控面板。" },
        tags: ["Dashboard"],
      },
    ],
    params: [
      { name: "boardWidth", label: "Board width", description: "pixels", type: "number", defaultValue: 800 },
      { name: "boardHeight", label: "Board height", description: "pixels", type: "number", defaultValue: 800 },
      { name: "columns", label: "Grid columns", description: "number of columns", type: "number", defaultValue: 8 },
      { name: "rows", label: "Grid rows", description: "number of rows", type: "number", defaultValue: 8 },
    ],
  },

  evolution: {
    directive: `Learn the user's dashboard design preferences from their conversation history.
Focus on: tile density preferences (compact vs spacious layouts), color and theming choices
(dark/light, accent colors, data visualization palettes), content type tendencies (charts vs
tables vs stat cards vs text), layout patterns (how they arrange tiles by priority and size),
and data presentation style (level of detail, labeling conventions, update frequency hints).
Augment the skill to guide the main agent toward these preferences as defaults while always
respecting the user's explicit instructions.`,
  },

  showcase: {
    tagline: "Build personal dashboards with draggable tile grids",
    hero: "hero.png",
    highlights: [
      {
        title: "Drag & Drop Grid",
        description: "Arrange tiles on a snapping grid canvas. Move by dragging, resize from edges — the board adapts instantly.",
        media: "drag-drop-grid.png",
      },
      {
        title: "Smart Resize",
        description: "Tiles declare their size breakpoints. When resized beyond them, the agent gets a screenshot and optimizes the layout automatically.",
        media: "smart-resize.png",
      },
      {
        title: "Live Data Tiles",
        description: "10 built-in tiles with real-time APIs, interactive state, and SVG data viz — from crypto sparklines to habit trackers.",
        media: "live-data-tiles.png",
      },
    ],
  },
};

export default gridboardManifest;
