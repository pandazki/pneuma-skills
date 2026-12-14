<p align="center">
  <img src="docs/images/pneuma-logo-helix_2.png" alt="Pneuma" width="120" />
</p>

<h1 align="center">Pneuma Skills</h1>
<p align="center"><strong>Co-creation Infrastructure for Humans × Code Agents</strong></p>
<p align="center">Visual environment, skills, continuous learning, and distribution — <br>everything humans and agents need to build content together.</p>

<p align="center"><strong>Works with</strong></p>
<table align="center"><tr>
  <td align="center" width="160">
    <a href="https://docs.anthropic.com/en/docs/claude-code">
      <img src="docs/images/backends/claude-code.png" alt="Claude Code" width="72" height="72" />
      <br /><strong>Claude Code</strong>
    </a>
    <br /><sub>by Anthropic</sub>
  </td>
  <td align="center" width="160">
    <a href="https://github.com/openai/codex">
      <img src="docs/images/backends/codex.png" alt="Codex" width="72" height="72" />
      <br /><strong>Codex</strong>
    </a>
    <br /><sub>by OpenAI</sub>
  </td>
  <td align="center" width="160">
    <a href="https://moonshotai.github.io/kimi-code/">
      <img src="docs/images/backends/kimi.png" alt="Kimi" width="72" height="72" />
      <br /><strong>Kimi</strong>
    </a>
    <br /><sub>by Moonshot AI</sub>
  </td>
</tr></table>

<p align="center">
  <a href="https://www.npmjs.com/package/pneuma-skills"><img src="https://img.shields.io/npm/v/pneuma-skills.svg" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/pneuma-skills"><img src="https://img.shields.io/npm/dm/pneuma-skills.svg" alt="npm downloads" /></a>
  <a href="https://github.com/pandazki/pneuma-skills/releases"><img src="https://img.shields.io/github/v/release/pandazki/pneuma-skills?label=desktop" alt="Desktop release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="README.zh.md">中文</a> · <a href="#built-in-modes">Modes</a> · <a href="#getting-started">Getting started</a> · <a href="#projects-30">Projects</a> · <a href="#pneuma-base">Pneuma Base</a>
</p>

<p align="center">
  <img src="docs/images/slide-mode-screenshot.png" alt="Pneuma Slide Mode" width="800" />
</p>

<pre align="center">bunx pneuma-skills slide --workspace ./my-first-pneuma-slide</pre>

---

> **"pneuma"** — Greek *pneuma*, meaning soul, breath, life force.

When humans and code agents co-create content, they need more than a chat window — they need shared infrastructure. Pneuma's bet is simple: **coding agents already do the work; what's missing is a way for people to watch them and participate at the right moments**. Agents live in files on disk — that's their native habitat and we don't try to abstract it away. Instead, we give each task a live player that renders the work in domain terms (a deck of slides, a board of tiles, a project) and let humans drop in direct edits or structured suggestions without breaking the agent's flow. Four pillars for **isomorphic collaboration**, built atop mainstream code agents. Choose Claude Code, Codex or Kimi Code when starting a session; each backend provides its supported capabilities through the shared runtime.

| Pillar | What it does |
|--------|-------------|
| **Visual Environment** | Agent works directly in files on disk — its native surface. Viewers are live players for agent output rendered in domain terms, with optional human participation directly in the UI. |
| **Skills** | Domain-specific knowledge and seed templates injected per mode. Sessions persist across runs — the agent picks up where it left off |
| **Continuous Learning** | Persistent preferences carry your aesthetics, collaboration style and mode habits across sessions. Evolution Agent proposes evidence-backed additions and removals to skill guidance for your review |
| **Distribution** | Build custom modes with AI via Mode Maker, publish to the marketplace, share with `pneuma mode add` |

## Pneuma Base

**Pneuma Base is our pick for the best place to keep the things your agents make.** For *Letters from the Moon*, Codex made a six-slide exhibition pitch, two websites and three looping animations across four Skills sessions. In Base they share one project folder. A week later you can find the slide you want to change, see who made it and pick up the conversation that produced it.

1. **Choose what to collect.** In Base, open **Settings → Pneuma Skills**. Follow a project to collect its existing work and new sessions, or pick a single session. Each library starts with collection off.
2. **Browse the work in place.** Select the pitch to flip through all six slides. Select a website to switch between the two sites and their pages, or select the animation set to play each loop.

![Pneuma Base showing the exhibition project and an archived slide, with the control for reopening the original Skills session](docs/images/base-project-preview.webp)

3. **Go from a slide back to its authoring session.** Hover over the toolbar icons. **Continue in Pneuma Skills** reopens the deck in its original session. For a Codex-backed work with a recorded thread, **Open the original conversation in Codex** takes you to that conversation. Edits saved in Skills are collected while the Base library is open.

![The exhibition deck reopened in its original Pneuma Skills session with Codex](docs/images/skills-original-session.webp)

[Get Pneuma Base on GitHub](https://github.com/pandazki/pneuma-base)

## Built-in Modes

In an empty workspace, pick an example from the gallery to open an editable copy. Try **Homecoming** in Papercraft to play a 12-second film, or **Find the red dinosaur** in ELI5 to see how one explanation changes for three audiences.

| Mode | What it does |
|------|-------------|
| **webcraft** | Live web development with [Impeccable](https://impeccable.style) AI design intelligence — 22 design commands, four visitor modes, responsive preview, export |
| **clipcraft** | AI-orchestrated video production on [@pneuma-craft](https://github.com/pandazki/pneuma-craft) — assets, composition with tracks/clips, provenance DAG, scenes; canvas preview + 3D timeline + dive panels; image / video / TTS / BGM generation scripts |
| **kami** | Paper-canvas typesetting — locked paper size (A4/A5/A3/Letter/Legal × portrait/landscape), Scroll / Focus / Book views, fit-discipline feedback loop, PDF / PNG / HTML export. Design language adapted from [tw93/kami](https://github.com/tw93/kami) |
| **slide** | HTML presentations — content sets, drag-reorder, presenter mode, PDF/image export. Skill design guidelines informed by [frontend-slides](https://github.com/zarazhangrui/frontend-slides) |
| **doc** | Markdown documents with live preview — the simplest mode, a minimal example of the mode system |
| **draw** | Diagrams and visual thinking on an [Excalidraw](https://excalidraw.com) canvas |
| **diagram** | Professional [draw.io](https://www.drawio.com) diagrams — flowcharts, architecture, UML, ER, with streaming render and sketch style |
| **illustrate** | AI illustration studio — generate and curate images on a row-based canvas, or compare mascot candidates with consistent framing |
| **brand** | Brand visual systems — define identity rules, core assets (including scalable SVG icon sets and simple marks) and representative application examples; export a paginated PDF or PNG brand book, share or deploy it for downstream makers |
| **remotion** | Compose [Remotion](https://www.remotion.dev) animations with Codex or Claude Code, preview frame by frame, and export MP4/WebM via WebCodecs |
| **gridboard** | Interactive dashboards — draggable tile grid on a fixed canvas, JIT-compiled React tiles via `defineTile()`, agent-driven redesign on resize |
| **cosmos** | Project any content — code, prose, research, business — into a structured cosmos: an interactive graph that lays its inner shape bare. Schema and dashboard tech borrow from [Lum1104/Understand-Anything](https://github.com/Lum1104/Understand-Anything) (MIT) |
| **wordtaste** | Human-in-the-loop Chinese long-form writing — plan the piece as verbatim-guarded JSON, compose every prompt by code so no machine-written Chinese reaches the writer (OpenRouter sonnet by default, CLI fallback), write sequential units that continue the draft, cross-check with a fresh model family, and finish through finite repair with human gates |
| **bansho** | Board-writing explainer — write the lecture as plain markdown and the board performs it: handwriting flows in, emphasis becomes hand-drawn ink, charts and formulas draw themselves as the narration reaches them, scrubbable like a replayed lecture |
| **eli5** | Explain anything to anyone — one topic climbs an audience ladder, from a five-year-old to the engineer on call, and every rung is its own page whose typography, vocabulary and pacing are tuned to whoever is reading it. Audience taxonomy adapted from [DreambigOu/ELI5](https://github.com/DreambigOu/ELI5) (MIT) |
| **plotwise** | Custom-tailored learning videos — a visual-novel course shot scene by scene on MiniMax H3 Max ahead of you: continue, take the detour, or ask a question; every fact grounded by code-rendered figures, cited evidence and word-for-word narration QA |
| **sprite** | Motion assets for people, animals, props, icons, effects and abstract animation, organised by what you are making — a game's worth of art from one character, your own picture brought to life, a looping animation for a page, or a mascot for an app. For a game: a whole move set at one quoted price, eight directions from one facing sheet and one clip (each facing checked against its drawing before it is cut), props in one visual language, outfit variants, motions borrowed from a library or your own video (Kling Motion Control) or restyled frame for frame, storyboarded custom moves, cutscenes, and a rigged 3D model with library animations (Meshy). Design a character once (or start from your image), then make each motion from a reference-guided sheet, a clip shot on chroma green, or — fastest, for outlined and cel-shaded characters — an animated GIF drawn in about 20 seconds with every frame already in register: poses are sliced by their ink, aligned on the feet (a jump keeps its height), keyed with an un-mixing keyer, and packed into `atlas.json` or an Aseprite-format sheet for Phaser and PixiJS. Diagnostics distinguish observations from artistic judgment; optional edge-protected alpha cleanup and final PNG/atlas/GIF comparison write isolated evidence without adopting candidates. A breathing idle from one still needs no model call; pixel art stays on its lattice with a pinned palette and colourways; four-direction sets mirror a side or draw it. Seamless transparent UI loops export as WebP, APNG, WebM and Lottie, any motion as MP4, MOV, WebM, APNG, Lottie or a PNG sequence, and a whole character as one Rive file. The empty workspace offers the showcase characters as examples, each downloaded when picked. Keying, cycle detection, pixel lattices, ink slicing and breathing are ported from [aldegad/sprite-gen](https://github.com/aldegad/sprite-gen) |
| **lucid** | A closed loop between a picture and a program — the agent dreams a target screenshot with image generation, locks it, builds a static Three.js scene toward it, and a fresh-context judge scores composition, lighting, materials and details every round until the live frame matches; Blender and image-to-3D sit on the asset ladder. Ported from [achimala/dream-loop](https://github.com/achimala/dream-loop) (MIT) |
| **papercraft** | Pop-up paper worlds for any subject — printed cardstock pieces fold up on hinges from a printed ground under a tilt-shift macro lens, with soft shadows coloured by the world, calm hinge motion and soft paper sounds. The agent writes the world on a fixed three.js or Canvas 2D harness; the stage plays it live, scrubs its clock frame by frame (the same frame the exporter encodes), switches 16:9 / 9:16 / 1:1 / 4:5 and golden / dusk / night light, and hands the agent the world coordinates of a spot you point at. Export renders the film to MP4 in the browser with its paper sounds and score mixed in. Ported from [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT) |
| **backlot** | From an idea to a finished cut — screenplay, character and set bible, storyboard frames, 3D greybox previz, model-rendered takes, dialogue and music; the creator approves every stage before the next one starts, and the greybox stage is what fixes space, action and camera before any video model paints the look. Practice adapted from [modengsir/blender-video-workflows](https://github.com/modengsir/blender-video-workflows) (MIT) |
| **anime-series** | A cartoon series that stays itself across episodes — a pinned bible wall of characters, groups, places and style, each with its design sheet and lock version; one desk per episode where the shot strip is the storyboard, the shot list and the timeline at once. Storyboard grids and Seedance takes are assembled from the bible by script, never written by hand; frames sampled from each take are checked shot by shot against the sheets, so a drift is named and a few seconds are re-shot instead of the whole episode. Method adapted from [10291124jcjc-dotcom/ai-anime-series](https://github.com/10291124jcjc-dotcom/ai-anime-series) |
| **sticker** | Animated chat stickers from one photo or character — the character is redrawn once as a flat outlined sticker figure, then every sticker is one GPT Image 2.6 GIF drawn from that picture with its caption lettered in and a white die-cut border so it reads on dark chats too. The panel plays every take on light and dark chat backgrounds, frame by frame on request, with a chat preview of the whole pack. One export makes what each store asks for — 240-pixel GIFs for WeChat with cover, icon and banner, 512-pixel VP9 video stickers for Telegram, APNGs with main and tab images for LINE — each with a checklist from that platform's official rules, the listing text to paste and an upload zip. Rights are asked before anything is paid for; submitting stays yours |
| **mode-maker** | Create custom modes with AI — fork, play-test, publish |

> Each mode versions independently. Per-mode versions surface in the launcher and on the mode marketplace — they're not duplicated here to avoid drift.

> A few of these ship inside the package; the rest arrive on first use. Their card in the launcher shows the download size, and opening one fetches it and then starts as usual. Which modes are which is a property of the release (`modes/distribution.json`), not of the mode — so a mode can move between the two without anything changing for the person using it.

Image tools across modes use GPT Image 2.6 through OpenRouter: Flare for new images (including reference-guided generation), Sunburst for edits; both can return a transparent background. Pass `--model sunburst` to `generate_image.mjs` to upgrade generation; `edit_image.mjs` defaults to Sunburst. Configure an OpenRouter API key to enable them. Animated GIFs (sprite, sticker) and SVG vector assets (brand) come from GPT Image 2.6 on fal.ai; modes with those, video, speech, background removal, or image-to-3D tools may also need a fal.ai key.

## First Run — Pneuma Walks You Through It

Create a project and Pneuma greets you on the way in. A hidden `project-onboard` mode auto-runs the first time you open a fresh project: it reads your README, package manifest, and visual assets, then drafts a Discovery Report — what your project is, what's already there, and two concrete next moves you can pick with one click.

<p align="center">
  <img src="modes/project-onboard/viewer/illustrations/04-auto-discovery.png" alt="Pneuma reading a fresh project, anchor cards filling in" width="720" />
</p>

While the onboarding agent works (~30–60s), the loading slot becomes a 10-frame carousel introducing what Pneuma actually is — agents working in real files, modes sharing one shell, sessions that share a project's brain. By the time the report lands, you already have the map.

For projects that are nearly empty (just a `test.txt` or a stub README), the agent draws a small **welcome egg** — a paper lantern in the dusk, a notebook with constellations being sketched — and writes a short greeting that matches your tone. Projects with content but no logo get an auto-generated cover so the launcher tile stops showing the dotted-letter placeholder. Both gestures only fire when an OpenRouter API key is configured; otherwise the report still renders, just without the gift.

Prefer to set things up by hand? The Create Project dialog's chevron menu offers **Create without discovery** — you can still trigger discovery later via ProjectPanel's **Re-discover** affordance.

## Getting Started

### Desktop App (recommended)

Session windows and browser tabs display the current session title and project name; detached chat windows are marked “Chat”. Titles refresh after refinements or renames, preserving manually chosen names.

Viewer links that open a new window use your system browser, including local preview URLs. Session, project, and export controls keep their desktop windows; closing a preview link does not stop the conversation.

A `pneuma://session/<key>.<createdAt>` link opens its registered Skills session on this computer. If the session is running, its window comes to the front. [Session link format](docs/reference/project-guide.md#desktop-window-navigation)

Download the latest release for your platform:

| Platform | Download |
|----------|----------|
| macOS (Apple Silicon) | [`.dmg`](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Windows x64 | [`.exe` installer](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Windows ARM64 | [`.exe` installer](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Linux x64 | [`.AppImage`](https://github.com/pandazki/pneuma-skills/releases/latest) / [`.deb`](https://github.com/pandazki/pneuma-skills/releases/latest) |

The desktop app bundles Bun. You can browse projects, view saved sessions and watch replays before installing an agent CLI. When you start editing, Pneuma checks the selected Claude Code, Codex or Moonshot Kimi backend.

### CLI

```bash
# Prerequisites: Bun >= 1.3.14, plus one or more of: Claude Code CLI, Codex CLI, Kimi Code CLI

# Open the Launcher (marketplace UI)
bunx pneuma-skills

# Start a mode with a fresh workspace
bunx pneuma-skills slide --workspace ./my-first-pneuma-slide

# Explicit backend selection at startup
bunx pneuma-skills doc --backend claude-code

# Or use the current directory
bunx pneuma-skills doc
```

<details>
<summary><strong>Install from source</strong></summary>

```bash
git clone https://github.com/pandazki/pneuma-skills.git
cd pneuma-skills
bun install
bun run dev doc --workspace ~/my-notes
```

</details>

## CLI Usage

```
pneuma-skills [mode] [options]

Modes:
  (no argument)                Open the Launcher (marketplace UI)
  webcraft                     Web design with Impeccable.style
  clipcraft                    AI-orchestrated video production
  kami                         Paper-canvas typesetting
  slide                        HTML presentations
  doc                          Markdown with live preview
  draw                         Excalidraw canvas
  diagram                      draw.io diagrams
  illustrate                   AI illustration studio
  brand                        Brand identity and application examples
  remotion                     Code-driven video composition
  gridboard                    Interactive tile dashboards
  cosmos                       Turn any content into a structured star map
  wordtaste                    Chinese long-form writing loop
  bansho                       Board-writing explainer
  eli5                         Explain anything to anyone
  plotwise                     Custom-tailored learning videos
  sprite                       Game characters, living pictures, UI loops and Rive mascots
  lucid                        Dream a screenshot, build it in Three.js
  backlot                      From an idea to a finished cut
  anime-series                 Cartoon series that stay on model
  sticker                      Animated chat sticker packs for WeChat, Telegram and LINE
  papercraft                   Pop-up paper worlds, dioramas and films
  mode-maker                   Create custom modes with AI
  evolve                       Launch the Evolution Agent
  /path/to/mode                Load from a local directory
  github:user/repo             Load from GitHub
  https://...tar.gz            Load from URL

Options:
  --workspace <path>   Target workspace directory (default: cwd)
  --port <number>      Server port (default: 17996)
  --backend <type>     Agent backend to launch (claude-code | codex | kimi-cli)
  --project <path>     Run as a session inside the project at <path>
  --session-id <id>    Resume a project session by id (with --project)
  --session-name <s>   Custom session display name
  --viewing            Start in viewing mode (no agent, no skill install)
  --no-open            Don't auto-open the browser
  --no-prompt          Run without interactive prompts
  --skip-skill         Skip skill installation (silent resume)
  --debug              Enable debug mode
  --dev                Force dev mode (Vite)

Environment:
  PNEUMA_WATCHER=native|chokidar   File-watcher backend (default: native on macOS, chokidar elsewhere)

Subcommands:
  mode add <url>           Install a remote mode (single → ~/.pneuma/modes/; library → ~/.pneuma/libraries/)
  mode list                List published modes on R2
  mode publish             Publish current workspace as a mode
  library init <name>      Scaffold a new mode library locally; --github user/repo creates + pushes
  library link <source>    Alias for `mode add` when the source is a library
  library list             List linked libraries
  library sync <id>        Refresh a library from source
  library publish <mode>   Copy a local mode into a linked library; --to <id> --push
  library push <id>        Push the library's local clone to its remote
  library unlink <id>      Remove a library and its on-disk clone
  evolve <mode>            Analyze history, propose skill improvements
  plugin add <source>      Install a plugin from path/github/URL
  plugin list              List builtin + external plugins
  plugin remove <name>     Remove an external plugin
  history export [--out]   Export this session as a shareable .tar.gz
  history share [--title]  Export + upload to R2, return a link
  history open <path|url>  Download / prepare a replay package
  project add <path>       Register an existing project into the session registry
  snapshot push / pull     Upload / download workspace snapshot
```

External modes installed under `~/.pneuma/modes/` can be reopened from recent
sessions. If a viewer dependency download fails, Pneuma retries transient network
errors up to three times. Persistent errors appear in the viewer with a **Retry
loading viewer** button; recovery keeps the agent session and chat draft open.
TLS certificate verification stays enabled.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Desktop / Launcher                                     │
│  Browse → Discover → Launch → Resume                    │
├─────────────────────────────────────────────────────────┤
│  Layer 4: Mode Protocol                                 │
│  ModeManifest — skill + viewer config + agent prefs     │
├─────────────────────────────────────────────────────────┤
│  Layer 3: Content Viewer                                │
│  ViewerContract — render, select, agent-callable actions│
├─────────────────────────────────────────────────────────┤
│  Layer 2: Agent Runtime                                 │
│  Backend registry + protocol bridge + normalized state  │
├─────────────────────────────────────────────────────────┤
│  Layer 1: Runtime Shell                                 │
│  HTTP, WebSocket, PTY, File Watch, Frontend             │
└─────────────────────────────────────────────────────────┘
```

Three core contracts in `core/types/`:

| Contract | Responsibility | Extend to... |
|----------|---------------|-------------|
| **ModeManifest** | Skill, viewer config, agent preferences, init seeds | New modes (mindmap, canvas, etc.) |
| **ViewerContract** | Preview component, context extraction, action protocol | Custom renderers, viewport tracking |
| **AgentBackend** | Launch, resume, kill, capability declaration | Other agents (Aider, etc.) |

The backend contract is intentionally split in two layers:

- Process lifecycle: `AgentBackend` owns launch, resume, exit, and capability declaration.
- Session/UI contract: the browser consumes normalized session state (`backend_type`, `agent_capabilities`, `agent_version`) rather than backend-specific wire details.

That means backend-specific protocols stay in `backends/<name>/`, while the UI and most server code depend on a stable session model.

## User Preferences

Pneuma agents remember who you are. Every mode ships with a built-in preference skill that lets the agent build and maintain a persistent portrait of your tastes and habits:

```
~/.pneuma/preferences/
├── profile.md        ← cross-mode: aesthetics, language, collaboration style
├── mode-slide.md     ← slide-specific: layout density, color tendencies, font choices
├── mode-webcraft.md  ← webcraft-specific: design patterns, component preferences
└── ...
```

**How it works:**

- The agent reads your preferences before making design or style decisions — silently, without asking
- When it notices a stable pattern or you state a preference, it updates the files — silently, without announcing
- Hard constraints (e.g. "never use dark backgrounds") are marked as **critical** and auto-injected into every session startup
- A changelog at the end of each file lets the agent do incremental refreshes instead of re-analyzing everything

**Three layers of understanding:**

1. **Observable** — language, aesthetics, collaboration style (a few sessions)
2. **Deep profile** — value anchors, latent patterns, contradictions (many sessions, evidence-required)
3. **Per-mode** — concrete habits in each mode, with explicit user-stated vs. agent-observed distinction

The preference files are living documents — full rewrites, not append-only logs. Contradictions are preserved, not resolved. Everything is deletable. The agent builds understanding over time, not a label database.

**Quick start tip:** If you already have a history of working with Claude Code, try asking the agent in any mode: *"Do a full preference refresh from my session history."* The agent will scan your past Pneuma sessions, extract your patterns and preferences, and build your profile in one pass — you might be surprised by what it picks up. Works with Claude Code, Codex, and Kimi backends.

## Projects (3.0)

Pneuma supports an optional Project layer above sessions — a way to anchor *one ongoing thing* across many sessions in many modes, with shared preferences and a shared project atlas.

<p align="center">
  <img src="modes/project-onboard/viewer/illustrations/06-project-layer.png" alt="A project hub orbited by sessions across modes, all connected to a shared brain" width="720" />
</p>

A project is any user directory marked by `<root>/.pneuma/project.json`. Inside one you can:

- **Run multiple sessions in different modes** (doc + webcraft + kami + …) — all targeting the same project root, all sharing the same atlas and preferences
- **Smart Handoff between modes** — choose a target mode and agent backend, let the source agent prepare a brief, then review its intent, suggested files, key decisions and selected backend. Confirm to launch the new session with that backend and the brief in its startup instructions
- **Project-scoped preferences** at `<root>/.pneuma/preferences/`, orthogonal to your global `~/.pneuma/preferences/` — both inject into every session's startup prompt
- **Auto-onboarding** the first time you enter a fresh project (see [First Run](#first-run--pneuma-walks-you-through-it) above)

Quick (project-less) sessions remain fully supported — projects are opt-in. Create one from the launcher's "+ Create Project" button. The full design lives at [`docs/archive/proposals/2026-04-27-pneuma-projects-design.md`](docs/archive/proposals/2026-04-27-pneuma-projects-design.md) (3.0 project layer) and [`2026-04-28-handoff-tool-call.md`](docs/archive/proposals/2026-04-28-handoff-tool-call.md) (handoff protocol).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Bun](https://bun.sh) >= 1.3.14 |
| Server | [Hono](https://hono.dev) 4.7 |
| Frontend | React 19 + [Vite](https://vite.dev) 7 + [Tailwind CSS](https://tailwindcss.com) 4 + [Zustand](https://zustand.docs.pmnd.rs) 5 |
| Desktop | [Electron](https://www.electronjs.org) 41 + electron-builder + electron-updater |
| Terminal | [xterm.js](https://xtermjs.org) 6 + Bun native PTY |
| Drawing | [Excalidraw](https://excalidraw.com) 0.18 |
| Diagramming | [draw.io](https://www.drawio.com) viewer-static (CDN) + [rough.js](https://roughjs.com) 4.6 |
| Video | [Remotion](https://www.remotion.dev) 4.0 + @remotion/player + @babel/standalone |
| Canvas | [@xyflow/react](https://reactflow.dev) 12 (Illustrate mode) |
| File Watching | One watch per workspace root: Bun's recursive `fs.watch` on macOS, [chokidar](https://github.com/paulmillr/chokidar) 5 on Linux and Windows |
| Agent | Claude Code CLI via stdio stream-json (`-p --input-format/--output-format stream-json`); Codex CLI via app-server stdio JSON-RPC; Moonshot Kimi Code CLI via ACP JSON-RPC over stdio (`kimi acp`) |

## Backend Model

- Backend is selected once at launch with `--backend` or in the launcher modal.
- The selected backend is persisted in `<workspace>/.pneuma/session.json` and `~/.pneuma/sessions.json`.
- Existing workspaces are backend-locked. Pneuma resumes the same backend for the lifetime of that workspace session instead of switching mid-stream.
- Frontend features now read `agent_capabilities` from session state. Claude-only features such as Schedules and backend-reported session cost tracking are hidden for non-Claude backends. Mode-specific asset costs, such as Lucid's OpenRouter image receipts, are tracked separately.
- While an agent is working, a queued user message can join the active turn without interrupting it when the selected backend supports steering. Claude Code and Codex support this today; Kimi's ACP connection leaves the control disabled instead of emulating it with cancel-and-resend.

## Project collaboration (Beta)

Collaboration is in Beta, with Webcraft as the first supported mode. Share a
workspace for live viewing and feedback while each participant keeps their own
files and private Agent conversation.

Open a Webcraft Session inside a Project and choose **Collaborate → Share**.
Enter your name and choose **Start collaboration** to use your local network,
then **Share this workspace** to publish the selected site. In Share, choose
**View only** or **Comment & chat** and create an invitation; links expire in one
hour by default, with expiry and management under expandable options. Use
**Comments** and **Chat** for discussion. The shared viewer supports independent
navigation, following, pointers, and anchored comments. The settings gear opens
**Collaboration settings** for public access, members and permissions, and
references; **Advanced** contains cloud-host and reconnection controls. To join
an existing Project, expand **Join with a link** in Share. Administrators manage
members; readers cannot change shared state. Guest links grant access to one room.

While sharing, View, Select, and Annotate show the last complete published
snapshot, including its images and styles. Local changes appear after publishing.
**Edit locally** switches to your local files and pauses shared comments and
presence until you return to View, Select, or Annotate; guests keep viewing the
accepted publication. Existing discussion can still be sent to your private AI.

Hold **Control** and click a viewer element to start a comment, then release it
to return to the current tool. Comment references show a captured preview when
available; click one to locate and highlight its target. In the owning Session,
**Send to AI** attaches a chat message or comment thread above the private Agent
input. Add instructions or send the feedback directly; attaching it never sends
it automatically.

Anchored comments remain tied to the revision captured when they were created.
Later edits can make their targets unavailable; comments are not automatically
re-anchored to revised content. Preserve the existing Project and collaboration
state when upgrading so its comments, chat, members, invitations, and references
remain available.

For a locally hosted Project, **Collaboration settings → Public access** adds
an Internet link alongside its LAN link. The default uses a free temporary
Cloudflare Tunnel; you can also configure your existing named Tunnel. `cloudflared` must be installed. Public
access stops on request or after ten minutes with no connected public
participants, even if the settings tab is closed, and stays off after a restart.
LAN access continues. Temporary links change when reopened; Quick Tunnels have
no uptime guarantee. Your host computer and the shared workspace must stay online.
After a temporary address changes, existing members can paste the host's new
Project URL into **Collaboration settings → Advanced → Reconnect to Project**
to retain their membership and workspace.

**Settings → Collaboration setup** guides the host through each connection option,
checks whether `cloudflared` is available, and offers a setup request to copy into
Claude Code or Codex. The request points to instructions shipped with the app;
copying it does not enable sharing or send an Agent message. The same guide is
available inside the private collaboration panel.

**Collaboration settings → References** pins another workspace's published
address and revision. Opening a reference requires current source access and an
online host. **Import a local copy** explicitly creates an attributed copy for
your own Agent to work on.
The host's Session tab and publisher must stay online; participants must rejoin
after a host disconnects. Other rooms in the Project can remain online.

Webcraft is the first supported mode. LAN and cloud use the same mode viewer and
collaboration contract. Cloud hosting currently uses a separately configured
Cloudflare deployment and provisioned member credentials; account login and a
hosted SaaS service are not included. See the [authority contract](docs/reference/project-collaboration-authority.md)
and [import behavior](docs/reference/collaboration-reference-import.md).
The standalone `bun run dev:collab` and `dev:collab:cloud` harnesses remain available
for experiments; their setup and measurements are in the
[experiment guide](docs/reference/project-collaboration-experiment.md).

## Developing with Claude Code or Codex

Open this repository in either harness and start with [AGENTS.md](AGENTS.md).
Both use the same domain rules and development procedures in [.agents/skills/](.agents/skills/).
Claude keeps `/create-mode`, `/dev-workflow`, `/bump`, `/showcase`, and `/create-adr`;
Codex exposes the same procedures as `$create-mode`, `$dev-workflow`, `$bump`,
`$showcase`, and `$create-adr` (also available through `/skills`).

After editing guidance, run `bun run check:guidance` to check metadata, shared
entry points, and the startup instruction budget. Architecture details live in
[Project Guide](docs/reference/project-guide.md) and load only when needed.

`bun run test` runs ordinary checks without expensive media pipelines or live
backend calls. Releases use `bun run test:release` to select common checks and
affected modes from the previous release; add `--dry-run` to inspect its choice.
Use `bun run test:media --timeout 60000` for media pipelines, or
`bun run test:all --timeout 60000` for every tier. Selection rules and conservative
fallbacks are documented in the [testing rules](.claude/rules/testing.md).

## License

[MIT](LICENSE)

---

<p align="center">
  <a href="https://github.com/pouyashahrdami/github-pulse">
    <img
      src="https://github-pulse-topaz.vercel.app/r/pandazki/pneuma-skills?size=wide&color=f97316&bg=09090b&text=fafafa&accent=f97316&muted=71717a&border=27272a&gradient=fb923c,f97316,ea580c"
      alt="Pneuma Skills repository pulse — a live EKG of commit activity on main"
      width="830"
    />
  </a>
</p>
<p align="center">
  <a href="https://github.com/pouyashahrdami/github-pulse">
    <img
      src="https://github-pulse-topaz.vercel.app/report/pandazki?color=f97316&bg=09090b&text=fafafa&accent=f97316&muted=71717a&border=27272a&gradient=fb923c,f97316,ea580c"
      alt="Cardiology report — a year of commit vitals for @pandazki, who maintains Pneuma Skills"
      width="830"
    />
  </a>
</p>
