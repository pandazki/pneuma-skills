# Project Guide

Architecture and runtime reference for Pneuma Skills. Start with [AGENTS.md](../../AGENTS.md) for development rules and skill entry points. Update this document alongside contract changes; it is the canonical contract directory.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Bun >= 1.3.14 |
| Server | Hono 4.7 |
| Frontend | React 19 + Vite 7 + Tailwind CSS 4 + Zustand 5 |
| Terminal | xterm.js 6 + Bun native PTY |
| File Watching | `server/watch/` layer: Bun recursive `fs.watch` (macOS default) / chokidar 5 (Linux, Windows, fallback) |
| Drawing | @excalidraw/excalidraw 0.18 |
| Diagramming | draw.io viewer-static.min.js (CDN) + rough.js 4.6 |
| Video | remotion 4.0 + @remotion/player + @remotion/web-renderer + @babel/standalone |
| 3D | three 0.182 (backlot's greybox player) |
| Desktop | Electron 41 + electron-builder + electron-updater |
| Agent | Claude Code CLI stdio stream-json; Codex CLI `app-server` stdio JSON-RPC; Moonshot Kimi Code CLI ACP stdio JSON-RPC (`kimi acp`) — all via `node:child_process` |

## CLI Commands

```bash
# Development
bun run dev              # Launcher UI (no mode arg)
bun run dev doc          # Doc Mode (cwd as workspace)
bun run dev doc --workspace ~/notes --port 17996 --backend claude-code --no-open --debug
bun run build            # Production app and collaboration viewer assets
bun run build:collaboration # Rebuild packaged public collaboration assets
bun run typecheck        # tsc --noEmit
bun run test             # Routine suite; expensive media and live tiers are opt-in
bun run test:frontend    # src/ + modes/            bun run test:server   # core bin server snapshot plugins
bun run test:modes       # modes/                   bun run test:backends # backends/ with live CLI tests
bun run test:release     # Local and CI release gate: common checks + affected modes and tiers
bun run test:release --dry-run # Inspect baseline, changed files, selected modes and fallback reasons
bun run test:media --timeout 60000 # Real media pipelines; does not opt into live backend tests
bun run test:all --timeout 60000 # Explicit full suite, including media and live tiers
PNEUMA_TEST_MEDIA=sprite bun test modes/sprite --timeout 60000 # One mode's media checks
bun test modes/bansho    # Cheap path-scoped checks while iterating

# Skill evolution
pneuma evolve <mode>

# Mode management
pneuma mode add <url>        # Install remote mode (single → ~/.pneuma/modes/; library → ~/.pneuma/libraries/)
pneuma mode list             # List published modes on R2
pneuma mode publish          # Publish workspace as mode

# Mode libraries (multi-mode GitHub repos)
pneuma library init <name> [--github user/repo] [--private]
pneuma library link <github:user/repo>           # Alias for `mode add`
pneuma library list
pneuma library sync <id>                         # Pull latest (git fetch + checkout)
pneuma library publish <mode> [--to id] [--as name] [--push]
pneuma library push <id>                         # `git push origin HEAD`
pneuma library activate|deactivate <id> <mode>
pneuma library unlink <id>                       # Remove library + clone

# Project recovery / plugins / snapshot / history
pneuma project add <path>                        # Register existing project into ~/.pneuma/sessions.json
pneuma plugin add|list|remove <source>           # Install to ~/.pneuma/plugins/
pneuma snapshot push|pull                        # R2 workspace snapshot
pneuma history export [--output FILE]            # Session as .tar.gz
pneuma history share [--title NAME]              # Export + upload to R2
pneuma history open <path-or-url>                # Prepare replay package

# Agent command distribution (3.10.0)
pneuma agent-command status [--backend claude-code|codex|all] [--json]
pneuma agent-command install [--backend claude-code|codex|all] [--force] [--json]
pneuma agent-command uninstall [--backend claude-code|codex|all] [--force] [--json]
pneuma agent-command update [--backend claude-code|codex|all] [--json]
pneuma mode list --local [--json]                # bundled + catalog (with `installed`) + ~/.pneuma/modes + activated library modes
pneuma handoff-from-external --intent <text> --mode <name> [--cwd <path>] \
    [--init-project|--quick] [--source-agent claude-code|codex] [--json] [--dry-run]
```

Installed single-mode packages can also be launched by their directory name
under `~/.pneuma/modes/` (for example, `pneuma owner-repo`). Session resume uses
this name to resolve the existing local package without fetching GitHub again.
Bundled and catalog names take precedence over names in the install cache.
For an arbitrary local checkout outside that cache, use its explicit path.

### CLI Flags

| Flag | Description |
|------|-------------|
| `--workspace <path>` | Workspace directory (default: cwd) |
| `--port <n>` | Server port (default: 17996 in production, 17007 in dev; advances if busy) |
| `--backend <type>` | Startup backend selection (`claude-code` / `codex` / `kimi-cli`; locked for session) |
| `--no-open` | Don't open browser |
| `--no-prompt` | Non-interactive (used by launcher) |
| `--skip-skill` | Skip skill installation (session resume) |
| `--debug` | Enable debug mode |
| `--dev` | Force dev mode (Vite) |
| `--replay <path>` | Load replay package on startup (replay mode) |
| `--replay-source <path>` | Source workspace for existing-session replay |
| `--session-name <name>` | Custom display name (default: `{mode}-{timeTag}`) |
| `--viewing` | Viewing mode (`editing: false` — skip skill install + agent spawn) |
| `--project <path>` | Run as session inside the project at `<path>` |
| `--session-id <id>` | Resume project session (requires `--project`) |

Environment: `PNEUMA_WATCHER=native|chokidar` overrides the workspace watcher's backend (default: `native` on macOS, `chokidar` elsewhere). The choice and the watcher's ready time are logged as `[watcher] <backend> ready in <n>ms`.

## Ports

- **17996** — Vite dev server / production server
- **17007** — Hono backend in dev mode
- Dev: 浏览器走 Vite,WebSocket 直连 backend,绕开 Vite WS proxy
- Launcher 派生子进程时端口自动递增;详细拓扑见 `docs/reference/network-topology.md`
- A taken server port moves to the next one, 10 attempts (`server/bind-port.ts`); when all are taken `startServer` rejects and the CLI exits 1. A dev Vite that exits before printing its `Local:` port fails startup the same way

## Project Structure

```
pneuma-skills/
├── bin/                       # CLI entry — mode resolution, agent launch, session registry
├── core/
│   ├── types/                 # Contracts (ModeManifest, ViewerContract, AgentBackend, SharedHistory, PluginManifest, LibraryManifest)
│   ├── mode-loader.ts         # Mode discovery & loading
│   ├── mode-resolver.ts       # Source resolution (builtin/catalog/local/github/url → disk); single-vs-library detection at install
│   ├── mode-catalog.ts        # Catalog modes: read modes/catalog.json, install/verify into ~/.pneuma/catalog/<name>/
│   ├── pinned-archive.ts      # Shared download → size/SHA-256 → member screen → extract → tree screen (catalog modes, remote seeds)
│   ├── remote-seeds.ts        # Validity rules for init.remoteSeeds pins
│   ├── library-registry.ts    # ~/.pneuma/libraries/<id>/ CRUD (consume side)
│   ├── library-publish.ts     # Author side: initLocalLibrary, publishModeToLibrary, pushLibrary
│   ├── plugin-registry.ts     # Plugin discovery, lifecycle, route mounting
│   ├── hook-bus.ts            # Waterfall hook event bus (soft error)
│   └── settings-manager.ts    # Plugin settings persistence
├── plugins/                   # Builtin plugins (vercel/, cf-pages/)
├── modes/{webcraft,doc,slide,draw,diagram,illustrate,remotion,gridboard,kami,clipcraft,mode-maker,evolve,…}/
├── modes/_shared/skills/      # Global skills for all modes (e.g. pneuma-preferences)
├── modes/_shared/scripts/     # Shared scripts opted in via SkillConfig.sharedScripts, copied per-mode at install
├── backends/
│   ├── index.ts               # Pure registry over per-backend manifests
│   ├── __tests__/lifecycle-harness.ts   # Shared 6-scenario harness reused by every backend
│   ├── claude-code/{manifest.ts,README.md,…}    # stdio stream-json
│   ├── codex/{manifest.ts,README.md,…}          # stdio JSON-RPC
│   └── kimi-cli/{manifest.ts,README.md,…}       # ACP JSON-RPC over stdio (kimi acp)
├── server/
│   ├── index.ts               # Hono server + launcher endpoints + WS routing
│   ├── collaboration/         # LAN authority, private Session publishing, ingress and durable state
│   ├── routes/                # Export routes, deploy UI
│   ├── library-routes.ts      # /api/libraries/* (launcher-scope)
│   ├── agent-command-routes.ts # /api/agent-commands/* + /api/handoffs/external + /api/cli/* (launcher-scope)
│   ├── ws-bridge*.ts          # WS bridge to browsers (JSON); per-backend BridgeBackends in ws-bridge-{kimi,codex}.ts
│   ├── ws-bridge-backend.ts   # BridgeBackend interface
│   ├── skill-installer.ts     # Skill copy + template engine + instructions injection
│   ├── watch/                 # Workspace watcher layer: one watch per root, native (macOS) / chokidar backends
│   ├── file-watcher.ts        # content_update + proxy.json consumers of the session watcher
│   └── shadow-git.ts          # Shadow git, per-turn checkpoint capture, bundle export
├── src/                       # React frontend (Vite)
│   ├── App.tsx                # Root layout, dynamic viewer loading
│   ├── collaboration/         # Public shared-viewer shell, discussion and references
│   ├── store/                 # Zustand store (protocol-aligned slices)
│   ├── hooks/                 # Reusable hooks (useFavorites, useThumbnailCapture, …)
│   ├── ws.ts                  # WebSocket client
│   └── components/            # Chat, permissions, launcher, replay, context panels
├── cloud/collaboration/       # Optional cloud authority: Project Durable Object, R2 and public assets
├── desktop/                   # Electron client
├── web/                       # Landing page (CF Pages)
├── snapshot/                  # Snapshot export, R2 push/pull, public viewer asset builds, launcher skeleton build
├── vendor/                    # Vendored third-party bundles (dom-to-pptx)
├── scripts/                   # Repo scripts — player deploy, reseed, smoke
├── public/ + dist-player/     # Static assets + built online-player output
├── .agents/                   # Shared development skills and role guidance (Codex-native discovery)
├── .claude/                   # Shared rules/ and topic references/ + native Claude adapters
└── docs/                      # Supplementary docs (reference/, adr/, archive/, …) — see docs/README.md
```

## Architecture

```
Layer 4: Mode Protocol     — ModeManifest (skill + viewer + agent config)
Layer 3: Content Viewer    — ViewerContract (render, select, agent-callable actions)
Layer 2: Agent Runtime     — AgentBackend + normalized session state + protocol bridge
Layer 1: Runtime Shell     — WS Bridge, HTTP, File Watcher, Session, Frontend
```

### Core Contracts

`ModeManifest.artifactExport` optionally declares one self-contained HTML file
relative to a content set. Mode scripts assemble the deliverable and inline its
assets and own its print layout; the runtime registers `/export/<mode>` plus
`/export/<mode>/file` and `/export/<mode>/zip`. WebCraft and declared artifacts
share `server/routes/html-pages-export.ts`: viewport preview, Print / Save PDF,
PNG capture, HTML/source-ZIP download, and existing deployment providers. PDF
uses the browser print dialog; PNG captures the complete document. Both wait for
images and fonts, and failed captures refuse partial output. Missing output returns 404;
invalid declarations and escaping paths are rejected. This does not generate or
publish anything automatically. Brand Studio is the first consumer.

`ModeManifest.exportPage` instead declares a mode-owned export tool: one
self-contained `.html` file in the mode package (relative to the mode directory).
`server/routes/mode-export-page.ts` serves it unchanged at `/export/<mode>`, the
URL `onExport` and the desktop export window open; the page reads `?contentSet=`
and loads the content set itself from `/content/…`. The runtime adds no export
logic, so a catalog mode's renderer stays in the mode. It is exclusive with
`artifactExport` (both own the route); a missing page returns 404, a page that
links out of the package 403. Papercraft is the first consumer (in-browser
WebCodecs video render of the project's own page).

每一个契约都有:定义文件(design)→ 实例化点 → 消费端。这张表是 design → implementation 的目录;语义与 action space 完整展开在 `docs/reference/viewer-agent-protocol.md`,磁盘状态全景见 `docs/reference/controlled-state-surface.md`。

| Contract | Defined in | Instantiated | Consumed by |
|----------|------------|--------------|-------------|
| **ModeManifest** + `ViewerApiConfig` / `SkillConfig` / `InitConfig` / `SeedDescriptor` / `ProxyRoute` | `core/types/mode-manifest.ts` | Each mode's `modes/<name>/manifest.ts` (no React imports — read by both backend and frontend) | `core/mode-loader.ts::loadModeManifest()` → `server/skill-installer.ts` (skills + instructions assembly) + `core/source-registry.ts` (sources) + `server/index.ts` (proxy routes) + `server/seed-installer.ts::resolveSeedCatalog` (gallery cards from `init.seeds[]`, auto-derive from directory-shaped `seedFiles` when absent) + `server/remote-seed.ts` (`init.remoteSeeds`: a directory `seedFiles` key whose files are a CDN archive pinned by `RemoteSeedArchive` url + size + SHA-256; rules in `core/remote-seeds.ts`, gated at release by `scripts/verify-mode-catalog.ts`) |
| **InitParam** + `InitParamOption` / `InitParamOptionsSource` | `core/types/mode-manifest.ts` | Each mode's `manifest.init.params[]`. `type: "select" \| "multi-select"` takes `options` (bare strings still valid, or `{ value, label, description, group, exclusive }`); `optionsSource` declares options **resolved at launch time** — the manifest names *what kind of thing* to look for, never how to find it | `core/init-param-resolver.ts` (the only place discovery happens; `directory-scan` walks `roots × path`, requires `markerFile`, reads `displayName`/`name`/`description` out of it, and yields `[]` for anything unreadable) → `server/init-params.ts::prepareInitParams` (both `/api/launch/prepare` routes: API-key auto-fill + resolved options on one pass) → `src/components/InitParamForm.tsx` (chips) and `bin/pneuma.ts::promptInitParams` (clack). Selection algebra + wire format (`,`-joined, declared order, never empty) in `core/init-param-options.ts`, shared by both renderers |
| **HTML artifact export** (`ModeManifest.artifactExport`) | `core/types/mode-manifest.ts` | Mode declares a self-contained `.html` file; its scripts assemble it | `server/index.ts` passes the manifest to `registerExportRoutes`; `server/routes/html-artifact-export.ts` exposes preview/download and existing deploy UI at `/export/<mode>` |
| **Mode export page** (`ModeManifest.exportPage`) | `core/types/mode-manifest.ts` | Mode ships one self-contained `.html` in its package | `server/index.ts` passes `modeSourceDir` to `registerExportRoutes`; `server/routes/mode-export-page.ts` serves it at `/export/<mode>` (test: `server/__tests__/mode-export-page.test.ts`) |
| **ModeDefinition** = `{ manifest, viewer }` | `core/types/mode-definition.ts` | Each mode's `modes/<name>/pneuma-mode.ts` default export — binds manifest + ViewerContract | Frontend `core/mode-loader.ts` dynamic-imports it; the React tree mounts `viewer.PreviewComponent`. Split from `manifest.ts` so the latter can be loaded by the Bun backend (which has no React). |
| **ViewerContract** + `ViewerPreviewProps` | `core/types/viewer-contract.ts` | Each mode's `modes/<name>/viewer/<Name>Preview.tsx` (referenced from `pneuma-mode.ts`) | `core/mode-loader.ts` dynamic import → `src/App.tsx` mounts `PreviewComponent` with props injected from `src/store/`; viewers await `onExport` and report dispatch failures. `captureViewport` answers a `ViewportCapture` (image + optional `note`, `{ error }` refusal, or `null` decline) to `src/utils/viewer-capture.ts` and `src/hooks/useThumbnailCapture.ts` |
| **ModeCatalog** + `ModeCatalogEntry` / `ModeArchiveRef` / `ModeInstallRecord` / `ModePackageStamp` / `ModeInstallState` | `core/types/mode-catalog.ts` | `scripts/publish-modes.ts` 每次 release 生成 `modes/catalog.json`(不手写、不入库):`modes/distribution.json` 没 bundle 的每个 mode 都经 `snapshot/mode-build.ts` 就地构建、打上 `pneuma-package.json` stamp、去掉 `__tests__/` `harness/` `showcase/` 打包、传到 `official/v<core>/<name>-<modeVersion>.tar.gz`,并用 size + SHA-256 钉死;`displayName` / `description` / `icon` 由 `core/utils/manifest-parser.ts::parseManifestTs` 从 manifest 抄出 | `core/mode-catalog.ts`(读 catalog、装/校验/记录,判断 `installed` / `stale` / `not-installed`)→ `core/mode-resolver.ts`(`catalog` 源)、`core/local-modes.ts`(`installed` 标记)、`server/catalog-routes.ts`(`/api/catalog*`)、launcher 卡片;`scripts/verify-mode-catalog.ts` 是 release job 建 tag 前的闸门(先拿这个 checkout 的 catalog mode 全集与 catalog 对账——缺、多、或条目版本与树里 manifest 不符都算失败——再 HEAD 每个钉住的 archive);`package.json` 的 `files` 与 `desktop/electron-builder.yml` 只装 bundled 集合加 catalog(同样从 `distribution.json` 派生,由 `scripts/__tests__/release-packaging.test.ts` 守住)。不变量钉在 `core/__tests__/mode-distribution.test.ts` |
| **PublishedMode** + **PublishedRegistryStatus** | `core/types/mode-registry.ts` | `server/registry-cache.ts` maintains the community-published list independently of local registry buckets; `GET /api/registry` adds `publishedStatus` | Launcher shows local modes immediately, polls while the published list is loading, and offers `refreshPublished=1` after failure. Last successful published entries remain available during refresh or failure. |
| **Mode viewer host ABI** — `HOST_ABI_VENDOR_URLS` / `HOST_ABI_EXTERNALS` / `HOST_ABI_VENDOR_SHIMS` + `hostAbiImportMap()` / `resolveHostAbiExternal()` | `snapshot/mode-build.ts` | 一张数据表:外部 mode viewer 唯一可以向宿主借的东西 —— React、ReactDOM、两个 JSX runtime、宿主 Zustand store、i18next 与 react-i18next。externals 由 URL 表派生,shim 源码与它同表,所以「标成 external 的」「importmap 里写的」「server 真 serve 的」三者不会漂。React / react-dom(含 react-dom/client)/ 两个 JSX runtime / react-i18next 的 shim 导出名**从宿主实际安装的包读出**,不手写;`hostAbiExportNames()` 给出每个 specifier 可 import 的名字,`findUnresolvedHostAbiImports()` 据此检查产物,`buildModeViewer` 遇到 shim 不提供的名字直接构建失败 | `snapshot/mode-build.ts::buildModeViewer` 是**唯一** builder(`server/mode-viewer-routes.ts` 在会话内构建/恢复外部 mode、`scripts/publish-modes.ts` 发布 catalog mode、`snapshot/mode-publish.ts` 与 `server/mode-maker-routes.ts` 的 publish 路径都调它);`server/index.ts` 用 `HOST_ABI_VENDOR_SHIMS` serve `/vendor/*`、用 `hostAbiImportMap()` 往 index.html 注入 importmap;`src/renderer.tsx` 在挂载视图、加载任何 mode bundle 之前挂好 `window.__PNEUMA_*`。Bun 1.4.0 的两个坑与不变量钉在 `snapshot/__tests__/mode-host-abi.test.ts` |
| **ModeInfo** + **ModeViewerBuildState** + `modeViewerAssetUrl()` | `core/types/mode-viewer.ts` | `server/mode-viewer-routes.ts` owns each session's production viewer build (`building` / `failed` / `ready`); `snapshot/mode-build.ts` remains the sole builder | `GET /api/mode-info` reports state; `POST /api/mode-viewer/retry` starts or joins recovery for this session's mode. `src/utils/load-session-mode.ts` polls, loads CSS and uses fresh module URLs; `src/App.tsx` retries only viewer initialization, preserving the agent connection and chat draft. Missing/building/failed assets never fall through to HTML. |
| **ModeShowcase** | `core/types/mode-manifest.ts` (declared); actual content in `modes/<name>/showcase/showcase.json` (sibling file, not inline in manifest) | Each mode's `showcase/showcase.json` + `hero.png` + `highlight-*` images or videos (`mediaType`) | `server/index.ts` serves via `GET /api/modes/:name/showcase/*`; launcher gallery cards consume |
| **Craft project file** (`pneuma-craft/project/v1`) — `CraftProjectFile` / `CraftAsset` / `CraftProvenanceEdge` / `CraftCost` / `CraftFailure` | `core/types/craft-project.ts` | `modes/_shared/scripts/craft-project-io.mjs` (atomic load/save, probing, `runRegistered`, CLI `init/validate/reserve/land/fail/drop/show/cost`) plus each mode's sidecar key | Mode viewers through the pure, browser-safe `modes/_shared/scripts/craft-project.mjs` (`readProjectFile`, `indexAssets`, `summarizeCosts`, `resolveAssetUri`); clipcraft hydrates the same format (`modes/clipcraft/persistence.ts`). Invariants, lifecycle and cost/failure rules in [craft-project-file.md](craft-project-file.md); upstream mapping and every seed pinned by `core/__tests__/craft-project.test.ts` |
| **ViewerAddress** | `core/types/viewer-contract.ts` | Each mode's SKILL.md defines its vocabulary (`{slide}` / `{page,anchor,selector}` / …) | Viewer selection produces (⑥); `<viewer-locator>` + `capture` + `navigateRequest` consume (⑤) |
| **Viewer comment selection** | `ViewerPreviewProps.commenting` in `core/types/viewer-contract.ts` | Private and public collaboration shells supply availability, explicit selection state, and a dedicated callback | Webcraft supports temporary Control-click selection without changing the underlying tool or selecting for the Agent; current iframe document identity remains required. See [viewer boundary](viewer-agent-protocol.md#collaboration-viewer-boundary). |
| **Comment preview and private forwarding** | `CollaborationAnchor.preview` in `core/types/collaboration.ts`; `core/collaboration/comment-preview.ts` | Selection display metadata is bounded and preserved by LAN/cloud authorities; private Session stages host-chosen feedback in the Agent composer | Draft/saved references share previews and address navigation. Forwarding retains quoted feedback and location until the host explicitly sends; public viewers have no Agent composer capability. See [authority contract](project-collaboration-authority.md). |
| **ViewerActionDescriptor** + `ViewerActionRequest` / `Result` | `core/types/viewer-contract.ts` | Mode `manifest.viewerApi.actions[]` | `server/skill-installer.ts` injects into `<!-- pneuma:viewer-api:* -->`; `server/ws-bridge-viewer.ts` dispatches; `src/store/viewer-slice.ts` 派发 to viewer; `src/hooks/useCaptureAction.ts` is the built-in `capture` implementation |
| **ViewerCommandDescriptor** | `core/types/viewer-contract.ts` | Mode `manifest.viewerApi.commands[]` | Runtime injects into `props.commands`; viewer renders command menu; click → `onNotifyAgent` → `server/ws-bridge.ts` |
| **ViewerSelectionContext** + `extractContext()` | `core/types/viewer-contract.ts` | Each viewer implements `extractContext` | `src/ws.ts` prefixes every ordinary `user_message` with the `<viewer-context>` block (and `<user-actions>`), and `server/ws-bridge.ts::prepareIncomingUserMessage` folds queued `<pneuma:env>` tags in front. A slash command (`core/utils/slash-command.ts::isSlashCommandMessage`) is exempt on both layers and travels verbatim — backends resolve commands by the first characters of the turn, and a command turn never reaches the model as prose; the held-back context rides the next ordinary message |
| **ViewerNotification** | `core/types/viewer-contract.ts` | Viewer calls `props.onNotifyAgent()` | `server/ws-bridge.ts` buffers; flushes as system message on agent idle |
| **ViewerLocator** | `core/types/viewer-contract.ts` | Agent emits `<viewer-locator>` chat tag | `src/components/MessageBubble.tsx` renders card; click → `store::setNavigateRequest` (returns a `seq`) → `navigateRequest`; the viewer's verdict returns through `onNavigateComplete(result?)` as `navigateOutcome`, and a failure is shown beside the card that was pressed. `src/store/navigate-plan.ts` owns the `contentSet` half — an address naming a board this workspace lacks is refused, never redirected to the open one |
| **Source\<T\>** + `SourceEvent<T>` + `SourceProvider` + `SourceContext` + `FileChannel` + `FileChangeEvent` + `SourceDescriptor` | `core/types/source.ts` | `core/source-registry.ts` picks provider by `kind` from `manifest.sources` | Built-in providers in `core/sources/{file-glob,json-file,aggregate-file,memory}.ts` (all extend `core/sources/base.ts` which enforces the four invariants); viewer subscribes via `src/hooks/useSource.ts` |
| **AgentBackend** + `AgentCapabilities` + `AgentSessionInfo` + `AgentLaunchOptions` | `core/types/agent-backend.ts` | Each backend's `manifest.ts::createBackend(port)` | `bin/pneuma.ts` boots one per session; `server/ws-bridge*.ts` drives lifecycle; `AgentCapabilities.steer` gates the queued-message steer-in affordance and maps to each backend's native in-flight input protocol (see `docs/reference/steer-in.md`) |
| **AgentProtocolAdapter** _(reserved/unused — see `BridgeBackend` row for the real seam)_ | `core/types/agent-backend.ts` | — (no production implementor) | — (no production consumer) |
| **BackendModule** (incl. the optional install-seam fields `commandsDir` / `workflowsDir`) | `core/types/agent-backend.ts` | One per backend: `backends/{claude-code,codex,kimi-cli}/manifest.ts` | `backends/index.ts` is a pure registry — no `if (type === ...)` outside this file; `server/skill-installer.ts` gates the session-command and workflow-script install steps on the FIELDS being defined. The availability route awaits `checkRequirements()` only for the requested backends and returns `BackendOptions` to the launcher and ProjectPanel. |
| **BridgeBackend** | `server/ws-bridge-backend.ts` | `BackendModule.createBridgeBackend()` per non-Claude backend | `server/ws-bridge.ts` central bridge dispatches; Claude legacy NDJSON path returns `null` here |
| **ToolFileRef** | `backends/tool-file-ref.ts` | `BackendModule.toolFileRef(toolName, input)` | `server/file-ref.ts::stampFileRefs` decorates `tool_use` blocks; front-end `FilePreview` + `ToolFileActions` (open / editor / reveal via `/api/system/*`) consume |
| **Reasoning effort + session token usage** — `ModeManifest.agent.reasoningEffort` → `AgentLaunchOptions.reasoningEffort` → codex `turn/start.effort` (`thread/start` has no such field); `SessionState.token_usage` (cumulative input / cached / output / reasoning, raw and unpriced) on `session_update`, filled by the Codex adapter from `thread/tokenUsage/updated.total` | `core/types/mode-manifest.ts`, `core/types/agent-backend.ts`, `server/session-types.ts` | `bin/pneuma.ts` passes the manifest's effort at launch; `backends/codex/codex-adapter.ts` sends it per turn and reports usage | `src/components/ContextPanel.tsx` shows the tokens; a mode prices them itself (`modes/lucid/skill/scripts/costs.mjs` → the cost panel) |
| **SubagentInfo** + `subagent_update` + `BackendModule.subagentSpawn`(归属键是 envelope 上的 `parent_tool_use_id` = 派出该 agent 的 `tool_use.id`,主 agent 为 `null`) | `server/session-types.ts`(roster 快照 + browser envelope)、`core/types/agent-backend.ts`(`SubagentSpawnRef` + 可选方法) | Codex 侧 `backends/codex/codex-adapter.ts` 按 `threadId` 认线程、自己发 roster;Claude 侧 `server/ws-bridge.ts` 用 `subagentSpawn` 认出 `Task`/`Agent` 调用并以那个块的 id 建条目。两条 bridge 都先压进 `messageHistory` 再广播 | `src/store/subagent-slice.ts`(快照整条替换 + 缺条目兜底派生);`src/components/ChatPanel.tsx` / `SubagentCard.tsx` 渲染卡片、strip 与 agent view;`src/replay-engine.ts` 折叠回放。子代理永不结束主 turn(无 `result` / 无主 `status_change` / 不动主上下文仪表) |
| **EvolutionConfig** | `core/types/mode-manifest.ts` | Mode `manifest.evolution` | `server/evolution-routes.ts` + Evolution mode |
| **SharedHistoryPackage** | `core/types/shared-history.ts` | `pneuma history export/share` produces | `pneuma history open` + replay flow consumes |
| **PluginManifest** | `core/types/plugin.ts` | Each plugin's `manifest.ts` (`plugins/<name>/`) | `core/plugin-registry.ts` (discovery + lifecycle), `core/hook-bus.ts` (waterfall events), `core/settings-manager.ts` (settings) |
| **Registered session link** | `core/types/session-link.ts` | First-party apps generate `pneuma://session/<key>` from a local registry entry | Desktop asks the launcher to reopen the matching session and focuses its owning window. See [Desktop window navigation](#desktop-window-navigation). |
| **AppWindowRequest** + **DesktopWindowBridge** | `core/types/desktop-window.d.ts` | App controls call `src/utils/window-navigation.ts::openAppWindow()` with explicit `session` or `export` intent | The preload forwards `pneuma:open-app-window`; main validates the sender and destination, then uses the existing owning-session or non-owning-export constructor. Ordinary viewer popups open in the system browser. |
| **SessionInfo** + `resolveSessionTitle()` | `core/types/session-info.ts` | `GET /api/session` reads the current session metadata and registry; manual registry `sessionName` wins over persisted `sessionName`, persisted `displayName`, then registry `displayName` | Session shell metadata (`sessionId`, nullable `title`, `workspace`, nullable project context and watcher health), separate from backend `SessionState`. Names are trimmed to one line; missing or malformed metadata yields a fallback or null. The renderer uses this response for window titles and Session state placement. `core/session-state.ts` classifies runtime-owned paths for Gallery emptiness and the file tree, scoped to that placement; nested user files remain content. Pinned by `core/__tests__/session-info.test.ts`, `server/__tests__/session-watcher.test.ts`, and `src/__tests__/workspace-content.test.ts`. |
| **WatcherHealth** + `WatcherBackendKind` / `parseWatcherBackendKind` (`PNEUMA_WATCHER`) | `core/types/workspace-watcher.ts` | `server/watch/index.ts` — the watcher layer (`createWorkspaceWatcher`: ignore on every notice, `lstat` classification, 200 ms write stability, a file index taken at creation and reconciled after ready, overflow rescan, a reconcile after any other registration on macOS, chokidar fallback) reports `health()`; `resolveWatcherBackend()` picks native on macOS, chokidar elsewhere, unless `PNEUMA_WATCHER` names one | `GET /api/session` → `watcher: { backend, ready, degraded, lastEventAt }` (null without a workspace watcher); `bin/pneuma.ts` primes the project cache (`primeRegisteredProjects`), then creates the session watcher before `startServer` and logs its backend and ready time; `startFileWatcher` / `startProxyWatcher` / `server/projects-cache.ts` subscribe. Pinned by `core/__tests__/workspace-watcher.test.ts`, `server/__tests__/watch-contract.test.ts`, `server/__tests__/session-watcher.test.ts` |
| **HandoffRequestInput** + **HandoffProposalPayload** | `core/types/handoff.ts` | ProjectPanel saves the selected backend and target with `POST /api/handoffs/request`; the server owns one correlated proposal through preparation and confirmation | `bin/handoff-cli.ts` preserves `request_id`; `server/handoff-routes.ts` fills the brief and launches with the saved backend. The shared payload reaches `server/session-types.ts`, the project store and HandoffCard. Pinned by core, server, CLI and rendered UI tests. |
| **ProjectManifest** | `core/types/project-manifest.ts` | `<projectRoot>/.pneuma/project.json` | `core/project-loader.ts::detectWorkspaceKind()`; `server/handoff-routes.ts`; ProjectPanel / EmptyShell on front-end |
| **Project collaboration authority** — membership, owned workspaces, running-instance rooms, discussion, presence and hosting | `core/types/collaboration.ts`, `core/types/collaboration-workspace.ts`, `core/collaboration/authority-domain.ts` | LAN: `server/collaboration/host.ts` + SQLite; cloud: one Project Durable Object in `cloud/collaboration/src/`; private Session binding in `server/collaboration/session-routes.ts` | Normal Session collaboration panel and `src/collaboration/` public shell. Stable IDs are independent of local paths and runtime placement. One selected authority accepts shared state; each room requires its own live publisher and owner view. See [authority contract](project-collaboration-authority.md). |
| **Optional public ingress and authority continuity** | `core/types/collaboration-access.ts`, `CollaborationAuthorityIdentity` in `core/types/collaboration-workspace.ts` | Detached LAN service owns dual listeners, access controller and supervised Tunnel; private Session verifies pinned origin-bound identity before reconnect | Private collaboration panel controls access and selects LAN/public links with unchanged credentials. Public access expires after ten idle minutes and restarts off; accepted state stays with the same LAN authority. Package/catalog identity gates detached-process reuse; authenticated idle retirement preserves LAN origin and authority key. See [access lifecycle](project-collaboration-authority.md#lan-authority-with-optional-internet-access). |
| **Private collaboration setup guidance** | `CollaborationSetupStatus` in `core/types/collaboration-setup.ts` | `server/collaboration/setup-routes.ts` exposes fresh executable detection and the packaged `server/collaboration/SETUP.md` on private launcher/Session servers | Settings and the private collaboration panel offer connection-specific steps and a copyable local-agent setup request. Detection does not run the executable, read credentials, or enable access; public authorities expose neither route. See [setup guidance](project-collaboration-authority.md#configuration-guidance). |
| **Viewer collaboration declaration, binding and permissions** | `core/types/viewer-collaboration.ts`; `ViewerPreviewProps` | Pure `manifest.viewerApi.collaboration` plus one mounted adapter per `ViewerCollaborationRuntime`; Webcraft is the first implementor | Private Session and public `PublishedViewer` supply the same Source/FileChannel, resource resolver, semantic view, pointer and address-projection boundary. Viewers have no LAN/cloud branch. See [viewer protocol](viewer-agent-protocol.md#collaboration-viewer-boundary). |
| **Public publication and viewer compatibility** | `core/types/collaboration-publication.ts`, `core/types/collaboration-session.ts` | Mode publication adapter projects public Sources and explicit resources; `server/collaboration/publisher.ts` accepts whole revisions; `snapshot/collaboration-build.ts` assembles assets through `buildModeViewer` | Authorities enforce revision, schema and ownership; `src/collaboration/published-sources.ts` exposes read-only data; `viewer-assets.ts` requires exact core/mode/schema/artifact identity. Public runtime assets are separate from authorized room resources. Complete viewer upgrades force a new revision and retire older viewer revisions with explicit 410; room/discussion/invitation/reference identities persist. See [publication upgrades](project-collaboration-authority.md#publishers-and-complete-revisions). |
| **Private viewer instance** | `core/types/private-viewer.ts` | Each private preview mount registers a UUID on its Session socket | `server/ws-bridge-viewer.ts` dispatches to one registered instance; results must match socket, instance and request. `src/hooks/useCaptureAction.ts` preserves request ownership. Tab-local viewer state is separate from shared presence. |
| **Pinned collaboration reference** | `core/types/collaboration-reference.ts` | Authority reference endpoints bind an owned destination workspace to a source Project/workspace/room, immutable revision and `ViewerAddress` | Reference resolution rechecks source access and hosting; retention protects the pinned revision. Reference metadata contains neither source bytes nor a permission grant. See [authority contract](project-collaboration-authority.md). |
| **Private reference operation continuity** | `SessionCollaborationStatus.connection.referenceOperationAuthority` in `core/types/collaboration-session.ts` | Private Session projects the pinned LAN identity or strict origin scope; browser recovery records preserve operation IDs across verified entry changes | Exact trusted-binding migration precedes reference actions on the new connection; unrelated authority scopes stay isolated and storage conflicts remain visible without disabling public-access shutdown. See [authority continuity](project-collaboration-authority.md#lan-authority-with-optional-internet-access). |
| **Explicit local reference copy** — `ImportCollaborationReference` + `CollaborationReferenceImportReceipt` | `core/types/collaboration-reference-import.ts` | Private `server/collaboration/reference-import.ts` resolves the authorized pinned revision, verifies manifest bytes, atomically commits the copy with attribution, and recovers request receipts | Private References UI consumes workspace-relative paths; no Agent notification or other workspace writes. A completed copy survives subsequent source revocation. See [import contract](collaboration-reference-import.md). |
| **`BorrowDispatchPayload` + `BorrowResult` + `BorrowLink`** (round-trip cross-mode handoff — see ADR-015) | `core/types/borrow.ts` (`isBorrowResult` guard + `normalizeBorrowScope` + `MAX_CONCURRENT_BORROWS_PER_SESSION`) | dispatch built by `bin/borrow-cli.ts` (`pneuma borrow`) → `server/borrow-routes.ts` `/api/borrows/dispatch` writes `<Bdir>/.pneuma/borrow-brief.json` + records `BorrowLink` in the per-session `Map<borrow_id, BorrowLink>`; result written atomically by `bin/borrow-return-cli.ts` to `<Bdir>/borrow-result.json`, then signaled to the host server at `/api/borrows/return` | `server/skill-installer.ts` (brief → B's `pneuma:handoff` block); `bin/env-tag.ts` (`reason="borrow"` start signal); `server/ws-bridge.ts` (queued `<pneuma:borrow-returned>` return tag, idle-flush); `pneuma-project` skill (semantic layer, both sides). |

### Plugin System

为 deploy workflow、metadata 注入、未来扩展提供的开放架构。

- **核心:** `PluginRegistry`(discovery + lifecycle)、`HookBus`(waterfall events)、`SettingsManager`(config 持久化)
- **来源:** builtin(`plugins/`)、external(`~/.pneuma/plugins/`,`pneuma plugin add`)
- **四类扩展点(全部 opt-in):**
  - **Hooks**:`deploy:before/after`、`session:start/end`、`export:before/after` —— waterfall payload 突变
  - **Slots**:`deploy:pre-publish`、`deploy:provider` —— UI 注入
  - **Routes**:Hono sub-app 挂到 `/api/plugins/{name}/*`
  - **Settings**:schema-driven,自动渲染,持久化到 `~/.pneuma/settings.json`
- **Soft error**:plugin 任何环节失败都被捕获 + 日志,主流程不挂

### Communication

- **浏览器 ↔ Server**:`/ws/browser/:sessionId`(JSON)
- **Server ↔ Backend**:所有后端跑 stdio(Claude 是 stdio NDJSON,Codex 是 stdio JSON-RPC,Kimi 是 ACP stdio JSON-RPC);浏览器 ↔ backend 桥接走 `BridgeBackend` 实现
- **文件变化**:workspace watcher(`server/watch/`:每个根一个 watch,macOS 用原生 recursive `fs.watch`,其余平台 chokidar)→ WS push 到浏览器,事件携 `origin: "self" | "external"`(服务端 `pendingSelfWrites` 在源头标记)
- **Session init**:携 `backend_type` / `agent_capabilities` / `agent_version`,前端据此 feature-gate
- **`tool_use` 带 `fileRef`**:服务端 `stampFileRefs`(`server/file-ref.ts`)通过 `BackendModule.toolFileRef` 归一化为 `{ path, kind }`;Chat 渲染 `FilePreview` + `ToolFileActions`(open/editor/reveal via `/api/system/*`),零 tool-name 知识
- **跨模式 chat-tag 信号**:`<pneuma:request-handoff>` / `<pneuma:handoff-cancelled>`(goto 交接)与 `<pneuma:request-borrow>` / `<pneuma:borrow-returned>`(往返借用,见 Borrow)都走同一条 chat-tag 注入管道;`borrow-returned` 是**排队**通知(rides `pendingNotifications`,A idle 时 flush,绝不打断 A 某一轮中间)

`/ws/cli/:sessionId` 是历史 Claude WS transport,保留供 legacy 调用——现役所有 backend 都跑 stdio。

## Mode Lifecycle

1. **Resolve** — 把 specifier(builtin / catalog / local / github / url)映射到含 `manifest.ts` 的磁盘路径(`core/mode-resolver.ts`);catalog mode 在这一步按需下载校验(仓库 checkout 走本地源码,不联网)
2. **Load manifest** — `loadModeManifest()` → ModeManifest
3. **Session** — load or create `<stateDir>/session.json`. Quick sessions use `sessionDir = workspace`, `stateDir = workspace/.pneuma`; project sessions use `sessionDir = stateDir = <project>/.pneuma/sessions/<id>/`. Skills and instructions are installed under `sessionDir` (the agent CWD).
4. **Skill install** — 把 `modes/<mode>/skill/` 复制到 backend-appropriate 目录,应用 `{{key}}` / `{{#key}}…{{/key}}` 模板,拼装 marker blocks 写到指令文件
5. **Server start** — the workspace watcher is created first (one watch on the workspace root for the life of the process; backend per platform or `PNEUMA_WATCHER`; `[watcher] … ready in …ms`), then Hono HTTP + WebSocket + backend transport bridge
6. **Backend selection** — startup-only、workspace-locked
7. **Agent launch** — stdio per backend
8. **Frontend** — `mode-loader.ts` 动态 import;外部 mode 走 `registerExternalMode()` → `Bun.build()` → import map
9. **Preview loop** — Agent 编辑 → workspace watcher → WS → 浏览器 → viewer 渲染;用户选择 → `<viewer-context>` → agent

无 mode 参数 → Launcher(marketplace UI、Recent Sessions,子进程通过 `/api/launch` 派生)。

## Mode System

### Mode Sources(`core/mode-resolver.ts` 解析)

| 类型 | Specifier | 落盘路径 |
|------|-----------|---------|
| **builtin** | `webcraft`、`slide`、`kami` …(`modes/distribution.json` 的 `bundled`) | `modes/<name>/`,随包发布 |
| **catalog** | `doc`、`sprite`、`bansho` …(第一方但**不随包发布**) | 仓库里是 `modes/<name>/` 源码;正式包里下载到 `~/.pneuma/catalog/<name>/`(见下) |
| **local** | `/abs/path`、`./rel` | as-is |
| **github 单 mode** | `github:user/repo`,根目录有 `manifest.ts` | `~/.pneuma/modes/<user>-<repo>/` |
| **github library** | `github:user/repo`,根目录有 `pneuma.library.json` 或 N 个子目录每个含 `manifest.ts` | `~/.pneuma/libraries/<user>-<repo>/` |
| **url** | `https://….tar.gz` | `~/.pneuma/modes/<name>/`(或 libraries 若包是 library) |
| **catalog**(第一方、不进包) | `backlot`、`doc`、`sprite` …(和 builtin 一样是裸名字) | `~/.pneuma/catalog/<name>/` |

一个 mode 包必含 `manifest.ts` 导出 `ModeManifest`。Library 检测发生在 **clone/extract 后**——不像 library 的 repo 走单 mode 路径,二者字节一致。

### Catalog Modes(`core/mode-catalog.ts`)

`modes/distribution.json` 的 `bundled` 是**唯一权威**:在里面 = 进 npm 包与桌面安装包(`core/mode-loader.ts` 的 builtin registry 只列它,因此也只有它进 `dist/` 的 viewer bundle);不在里面 = catalog mode,包里只留 `showcase/` 与生成的 `modes/catalog.json` 条目,首次使用时从 CDN 取。

两种形态走**同一条代码路径**(`registerExternalMode` + 绝对路径),差别只在目录来自哪里:

| 场景 | mode 目录 | seedBase(`init.seedFiles` 键的根) |
|------|-----------|-----------------------------------|
| Repository checkout, by name or exact local path | `modes/<name>/` source, offline | Package root |
| Other local paths, even with the same name | External mode directory | That directory |
| 正式包,已安装且 sha 与 catalog 一致 | `~/.pneuma/catalog/<name>/modes/<name>/` | `~/.pneuma/catalog/<name>/` |
| 正式包,未安装或 sha 不符(核心升级过) | 下载校验后同上 | 同上 |

安装根 `~/.pneuma/catalog/<name>/` 扮演包根:除 `modes/<name>/` 外,安装器还把**正在运行的这个包**的 `modes/_shared/`(去掉 `__tests__`)复制到 `modes/_shared/`,因此 server 直接 import 的 mode 源码(`manifest.ts` 及它引入的 `domain.ts` 等)可以像在包里一样用相对路径 `../_shared/scripts/…`。archive 只含 mode 目录本身,archive 自带的 `modes/_shared` 会被包的副本替换;每个 core release 都重建全部 archive,升级必然重装,所以副本不会过期。3.60.3 的 anime-series 就是缺了这一步:`domain.ts` 引用 `../_shared/scripts/craft-project.mjs`,下载后启动即报 `Cannot find module`。

安装根之上没有任何 `node_modules`,所以 manifest import 图里的 npm 包由发布侧负责:`scripts/publish-modes.ts::vendorServerDependencies` 用 Bun 的 metafile 追踪 `manifest.ts` 的 import 图,把其中的裸包连同依赖闭包从仓库(lockfile 钉死的)`node_modules` 按原有相对布局复制进 archive 的 `node_modules/`(`createModeArchive(..., { keepNodeModules: true })`,否则 tar 的 `--exclude node_modules` 会在任意深度把它丢掉)。同一步**拒绝发布**:相对 import 落在 `modes/<name>/` 与 `modes/_shared/` 之外(例如从 `../../core/` 值导入),或 `_shared` 文件导入裸包(镜像里没有 node_modules)。3.60.3 的 wordtaste(`mdast-util-from-markdown`)就是靠 Bun 运行时 auto-install 才跑起来的——启动时联网、取最新版本、上层目录有 `node_modules` 时直接失败。`scripts/__tests__/catalog-install-layout.test.ts` 用发布与安装两侧的同一组函数搭出安装布局,逐个 import 每个 catalog mode 的 `manifest.ts`,作为回归闸门。

安装顺序是契约:**下载 → 校验 size 与 SHA-256 → 解压到临时同级目录 → 镜像包的 `_shared` → 原子 rename → 最后写 `.pneuma-install.json`**。记录写在最后,所以"有目录没记录"= 未完成,直接删掉重取;失败(404 / 校验不符 / 中断 / 解压失败 / `unsafe-archive` / `core-version-mismatch` / `record-write-failed`)各有独立 `ModeInstallError.code`,且不留半个安装、绝不回退到别的核心版本构建的旧包。**archive 是不可信输入**:解压前先 `tar tzf` 列表,拒绝绝对路径、`..` 和叫 `.pneuma-install.json` 的成员;解压后遍历暂存树,拒绝一切非普通文件/目录(symlink、hard link、设备节点);记录用 `wx` 创建而不是写入,所以谁都无法把它重定向到安装根之外。stamp 的 `coreVersion` 与 catalog 的比对,是「这批字节确实是这个 release 造的」唯一的现场证据。`~/.pneuma/catalog/` 与 `~/.pneuma/modes/`(用户装的、evolve 出来的)彼此独立,不会在 launcher 里出现两次。

发布侧:`scripts/publish-modes.ts` 构建 + vendor manifest 依赖 + 打包 + 上传 + 生成 catalog(凭证用 `~/.pneuma/r2.json`),`scripts/verify-mode-catalog.ts` 在 release job 建 tag 前 HEAD 校验每个 archive。预构建的 viewer bundle 内联了这个 core 的 `src/`/`core/` 辅助代码、依赖宿主的 React / store / Tailwind,**只在造出它的那个 core 上有效**,所以 archive 逐 core 版本发布、按 SHA-256 钉死,覆盖规则见 `.agents/skills/bump/references/release-process.md` 6b。

设计:`docs/proposals/2026-09-22-mode-distribution.md`

### Remote Seeds(`server/remote-seed.ts`)

Seed content too large for a mode package lives on the CDN. `init.remoteSeeds` maps a directory-shaped `seedFiles` key (no `{{…}}` tokens, not `_`-prefixed) to a `RemoteSeedArchive` `{ url, size, sha256 }`; the package needs no files under that key. On first apply the archive goes through the same pipeline as a catalog mode (`core/pinned-archive.ts`: size + SHA-256, member-name screen, extract, plain-file-tree screen) (a download also stops at the first byte past the pinned size, so a chunked response cannot fill the disk) into a staging directory, which is then renamed to `~/.pneuma/seed-cache/<sha256>/`. That rename is the commit: a directory under the SHA-256 name was complete when it appeared, so nothing ever deletes or replaces one, and when several session servers fill the same entry at once the first rename wins and the others use it. The ordinary seed copier then copies from that directory, so containment and binary handling are unchanged. Entries are content-addressed and shared by every session and core release.

Publishing: `scripts/publish-seed.ts <dir> --mode <m>` stages the directory (regular files only, fixed mtimes, zeroed gzip timestamp), uploads `official/seeds/<mode>/<name>-<sha256>.tar.gz` (skipped when the key exists, since the key names the bytes) and prints the pin. Seed archives are not per-core-release. `scripts/verify-mode-catalog.ts` also HEAD-checks every pinned seed archive in the checkout and refuses malformed pins, so a release cannot ship a card whose download cannot succeed. Mode forks rewrite `remoteSeeds` keys with the `seedFiles` keys (both are quoted `modes/<mode>/…` strings).

### Mode Libraries

多 mode GitHub repo。`pneuma mode add` 把整个 repo clone 到 `~/.pneuma/libraries/<id>/`;每个 mode 独立 activate、独立版本追踪,在 Mode Gallery 与 Quick Start 分别露出。

- `<id>` 默认为 `<user>-<repo>`
- `~/.pneuma/libraries/<id>/.library.json` 是消费侧 sidecar,保存版本、activation、installedVersion
- `<repo-root>/pneuma.library.json` 是可选作者侧 index;缺失时 resolver 自动扫描子目录

入口 API(`core/library-registry.ts`):`linkLibrary` / `syncLibrary`(reconcile 而非自动接受更新)/ `setModeActivated` / `acceptModeUpdate` / `unlinkLibrary` / `getLibraryModePath`。作者侧(`core/library-publish.ts`):`initLocalLibrary` / `publishModeToLibrary` / `pushLibrary`;`--github` on `library init` 委托 `core/github-cli.ts::createRepo`。

**Mode Gallery 呈现:** Libraries 排在 Local 与 Published 之间,每个 library 一条 identity 行(display name、source chip、last-synced)+ inline Sync / Publish / Unlink,然后展开 activated modes + 折叠 "N inactive modes"。Library-activated modes 在 Quick Start 通过 `/api/registry` `local[]` 出现,标记 `librarySource: { id, name, displayName? }`。

### Pneuma version 兼容(3.9.0)

外部 mode 作者在 `manifest.ts` 声明 `pneumaVersion`(semver range,例 `"^3.8.0"`)。Launcher 通过 `core/version-compat.ts::checkCompat` 预算每个 local 条目的兼容情况:

- **major-drift** → Gallery card 暗化 + 红 "Incompatible" chip + 二次确认;QuickStartTile 同样降级
- **minor-drift** → 琥珀色 chip(非阻塞)
- **match** / **unknown**(未声明)→ 原样渲染;机制 opt-in

`/api/registry` 上每个条目带 `compat: { level, declared, runtime, reason? }`;builtins 永不带 compat。解析优先级:per-mode `pneumaVersion` > sidecar cache > library-level fallback。

### Favorites(3.7.0)

`~/.pneuma/favorites.json`——所有 picker 把 favorites 排到最前。`src/hooks/useFavorites.ts` 提供 `useFavorites()`、`sortFavoritesFirst(...)`。原子写,optimistic toggle 带 write-sequence guard。

### Local Modes

`~/.pneuma/modes/` 下的外部 mode 通过 `pneuma mode add <url>` 安装;Launcher 扫描并展示在 "Local Modes" 下。`core/utils/manifest-parser.ts::parseManifestTs()` 用正则抽 metadata,不需 TS 求值。

## Sessions, Projects, State

完整的"Pneuma 在磁盘上管了什么"图谱见 [`docs/reference/controlled-state-surface.md`](controlled-state-surface.md)。下面只列契约层关键点。

### Session Registry

`~/.pneuma/sessions.json`(single source of truth;不自动扫盘)。Schema 3.0:`{ projects: ProjectRegistryEntry[], sessions: SessionRegistryEntry[] }`。每条 session 有 `kind: "quick" | "project"`。Legacy 2.x 数组格式读时自动升级。每次 launch / project create upsert;sessions 与 projects 各 cap 200(`upsertSession` / `upsertProject` 默认 `cap = 200`,prepend 后 slice)。Project 若掉出 registry,恢复路径有两条:(a) Create Project on same path → Open-or-Create 探测 `<root>/.pneuma/project.json`;(b) `pneuma project add <path>`。3.4.0 起去除了 `~/pneuma-projects/` 自动扫描——**registry 显式优于隐式恢复**。

### Running-Session Registry(3.5.1)

`~/.pneuma/running/`——pid-file,一进程一份(`bin/running-registry.ts`)。每个进程启动时写入、退出时清掉;读者裁掉死 PID / gone workspace。系统级"哪些 session 还活着"的真相,与 launcher 的 `childProcesses` map(只知道它自己派生的)正交——`/api/running` 读这个,所以 project 切换内部 mode 后 Continue surface 仍能反映当前 mode。

### User Preferences

Agent 维护的持久偏好。两个 scope 同一 schema:

- **个人**:`~/.pneuma/preferences/`(跨项目)
- **项目**:`<projectRoot>/.pneuma/preferences/`(仅项目内 session)
- **文件**:`profile.md`(跨 mode)+ `mode-{name}.md`(per-mode)
- **Marker**:`<!-- pneuma-critical:start/end -->`(hard constraint)+ `<!-- changelog:start/end -->`(更新日志)
- **注入**:个人 critical → `<!-- pneuma:preferences:start/end -->`;项目 critical → `<!-- pneuma:project:start/end -->`
- **Skill**:`pneuma-preferences`(所有 mode 全局);`pneuma-project`(额外用于项目 session);源在 `modes/_shared/skills/`

### Desktop startup

The desktop opens the launcher window at once on the launcher skeleton
(`dist/launcher-skeleton.html`, in the theme saved in `~/.pneuma/settings.json`)
while its Bun launcher service starts. The same window navigates only after the
service reports its actual URL, and the launcher's first paint is that same
skeleton, so startup is one window filling in. Background handoff cold starts
create no launcher window. Agent installation is checked through the
launcher's backend capabilities rather than a Claude-only gate before the
window opens.

The skeleton has one definition, `src/components/LauncherSkeleton.tsx`. The
build (`snapshot/launcher-skeleton.ts`) renders it into `index.html`, where a
boot script shows it on launcher URLs before any bundle runs, and into the
desktop's pre-start page. React's first commit replaces the static copy with
the launcher, whose sections keep their skeletons until their own resource
arrives; failures show an error with Retry instead. `main.tsx` loads the
renderer and the requested launcher, project, or session view in parallel.
The launcher commits over the skeleton as soon as its view is ready. English
fallback resources ship with the entry point; other languages load on demand.
Browsing the launcher and mode gallery starts no agent capability checks.

Protocol URLs received before service readiness are queued in arrival order and
all dispatched after startup. Only a queue containing exclusively background
handoffs suppresses the launcher; any foreground request retains its window.

Desktop resolves the user's shell PATH once through a bounded asynchronous
capture. Its child environment carries `PNEUMA_DESKTOP_PATH_READY=1` to mean
that this attempt completed, including a logged fallback after capture failure.
`server/path-resolver.ts` reuses the validated inherited PATH and appends its
usual fallback directories. After a binary lookup miss, it checks for newly
created fallback directories without repeating shell capture, allowing standard
agent installations to be discovered while the launcher remains open.
This internal marker does not assert that an agent
is installed or authenticated. Direct CLI launches without the marker retain
their shell discovery behavior.

`PNEUMA_BOOT_PROFILE=1` enables structured `[boot-profile]` log lines for main
process, shell discovery, service readiness, navigation, and window display.
Times are milliseconds since the Electron process started. Window display and
DOM/load events are separate from usable launcher content or agent readiness;
do not report any one of them as the others.

### Desktop window navigation

Other local applications can open an existing session with `pneuma://session/<key>`.
The key is the lowercase hexadecimal SHA-256 of the exact UTF-8 `id` in
`~/.pneuma/sessions.json`, including the original case and path spelling.
Quick-session IDs are `workspace::mode`. Project-session IDs are
`projectRoot::sessionId`. Use the stored ID when generating the link.
For a link to the specific work that produced an artifact, append a period
and the positive integer `createdAt` (Unix milliseconds) from its `session.json`:
`pneuma://session/<key>.<createdAt>`. Resume preserves that timestamp. A link to
a superseded generation reports the replacement, including when it is running.
Plain keys still open the current session at the registered location.
When a project session falls out of the capped
recent-session list, the launcher can still match its directory name under a
registered project. A missing registration or superseded workspace
produces a native error without creating a replacement. A live session reuses
its server and foregrounds its owning window. A stopped session resumes with
its saved backend and viewing/editing state.

Ordinary `window.open(url)` and `target="_blank"` links in launcher, mode, detached-chat, and export windows open in the system browser. This includes loopback URLs from viewer iframes. The desktop never grants session ownership from a popup URL or referrer.

App controls call `openAppWindow({ kind: "session", url })` for session and project windows, or use `kind: "export"` for the existing export window. The frontend resolves relative URLs. In a browser it opens a normal tab; in Electron it invokes the preload bridge. IPC errors reach the calling control instead of falling back to a browser tab.

Main accepts these requests from a top-level loopback app shell. Session destinations must be loopback HTTP(S) roots; export destinations must use `/export/`. Background session requests retain the existing hidden-borrow behavior. Closing a real session window still stops the sessions it hosted; closing chat or export windows does not.

The popup handler accepts HTTP, HTTPS, mailto, and tel URLs. Other schemes are refused. A blank-first popup followed by writes to its returned `WindowProxy` cannot transfer to a system browser; callers must open the destination URL directly. Browser-open failures are logged and shown in a native error dialog.

### Per-Session State

| File | Purpose |
|------|---------|
| `session.json` | sessionId、agentSessionId、mode、backendType、createdAt;可选 `displayName`/`description`/`refinedAt` |
| `history.json` | 消息历史(5 秒自动保存) |
| `config.json` | Init 参数 |
| `skill-version.json` | `{ mode, version }`——已装 skill 版本(用于更新检测) |
| `skill-dismissed.json` | `{ version }`——用户 dismiss 的更新 |
| `shadow.git/` | bare git,跟踪 workspace 每轮变化 |
| `checkpoints.jsonl` | 每行 `{ turn, ts, hash }` |
| `evolution/` | Evolution 提案、备份、CLAUDE.md 快照 |
| `deploy.json` | Deploy 绑定,按 contentSet 索引 |

### Session-meta refine(3.6.0)

每个 session 在 Recent Sessions 有一行;默认是 `"<Mode> session"` + 首条用户消息预览。`pneuma session refine --json '{...}'` 让 agent 在内容沉淀后重写 displayName + description;`pneuma-session` skill 教它 topic 维度而非 work-done 维度的措辞、并用 Task subagent 做异步非阻塞 refine。Route `POST /api/session/refine` 原子重写 session.json、同步 registry、广播 `session_meta_updated`。

`GET /api/session` resolves `title` from current metadata on every request, so refinement reaches open windows without a server restart. Manual registry renames take precedence over persisted names and agent refinements. `session_meta_updated` may name a sibling session, and launcher renames do not broadcast it; consumers refresh this response instead of assigning every event's `displayName` to the active window. `src/hooks/useWindowTitle.ts` refreshes on metadata updates, window focus and a 30-second interval. It includes project context and a chat-window marker, falling back to the workspace name before a session has a title.

### Skill Installation & Update Detection

Skills 复制到 backend-appropriate 目录。每个 backend 的 `manifest.ts` 直接暴露 `skillsDir` 与 `instructionsFile` 字段(属于 `BackendModule` 顶层);server 端通过 `backends/index.ts::getInstallConventions(backendType)` 取到该 backend 的 `BackendModule` 实例,再读这两个字段:

- Claude:`.claude/skills/<installName>/` + `CLAUDE.md`
- Codex:`.agents/skills/<installName>/` + `AGENTS.md`
- Kimi:`.kimi-code/skills/<installName>/` + `AGENTS.md`(Kimi Code 读 `AGENTS.md`,不读 `CLAUDE.md`;旧 `.kimi/skills/` 新 binary 不读)

**Session-scoped slash commands**:`BackendModule` 多了一个可选的 `commandsDir`。Claude Code 把 `<cwd>/.claude/commands/*.md` 当原生 `slash_commands` 在 `system.init` stream-json 事件里上报,因此 installer 会把 `templates/session-commands/{borrow,handoff}.md` 复制到 `<installTarget>/.claude/commands/`——它们在 in-session chat 输入框里以 `/borrow` 与 `/handoff` 出现(quick + project session 都装)。两条都放在这里而非只写进 `pneuma-project` skill,是因为那个 skill 只在 project session 装,quick session 的 agent 否则无从得知这两个原语存在——机制挂着却没人能触发。Codex 把它的 *skills*(非 project command 文件)映射成 slash_commands、Kimi(ACP `available_commands_update` 上报的是它自己的命令与 skills,不读 project command 文件),所以两者 `commandsDir` 留空、installer 这一步直接跳过。**Gate 在 `commandsDir` 字段而非 backend 条件判断**——没有 `if (backendType === ...)`。
这一步由 `installSessionCommands(installTarget, backendType)` 单独承担,`installSkill()` 调它,`bin/pneuma.ts` 在**跳过 skill 安装的那条腿上也调它**(resume 时选「保留当前技能版本」、replay、viewing)。两条命令随 pneuma 发版(源在 `templates/`),不随 mode skill 发版,所以「这个 session 有没有 `/handoff`」不能由一个关于 *mode skill* 的决定来定——3.43.0 就是这样让一个 resume 过的 session 挂着交接机制却没有入口。紧邻的 workflow scripts **不能照抄这个提升**:它们来自 `modeSourceDir`、随 mode skill 发版,拒绝技能更新时保留旧脚本才是对的。

**Session-scoped workflow scripts**:同一条缝往上一层——`BackendModule` 另有可选的 `workflowsDir`(Claude Code = `.claude/workflows`,Codex / Kimi 留空)。Installer 发现 `<modeSourceDir>/workflows/*.js` 就复制到 `<installTarget>/<workflowsDir>/`,由 Claude Code 的 `Workflow` 工具按名调用。**来源是发现而非声明**(mode 不必在 manifest 里列),**gate 在 `workflowsDir` 字段**——server 端零 mode 知识、零 backend 条件判断。Workflow 与 slash command 的分工:command 是给用户的入口,workflow 是**强制一段工作顺序**(fan out → 评判 → 产出 → 批评),用在"prose 只能请求、脚本才能强制"的地方。先例是 `modes/bansho/workflows/plan-lecture.js`(讲稿动笔前先出设计)。铁律:**策略本身必须同时写在 mode 的 SKILL.md 里**——没有 workflow runner 的 backend 只剩那份散文,策略只活在脚本里就等于没给它们。

模板变量替换后(`applyTemplateParams` 只做两件事:`{{key}}` 填入 init / derived param 的值,`{{#key}}…{{/key}}` 按该值是否非空保留或删掉整段;没有反向段),指令文件由一组**命名 marker block** 拼装(`<!-- pneuma:start/end -->` 主体 + `<!-- pneuma:viewer-api:* -->` + `<!-- pneuma:preferences:* -->` + `<!-- pneuma:project:* -->`(项目 only)+ `<!-- pneuma:project-atlas:* -->`(项目 only,pointer 而非 inline)+ `<!-- pneuma:handoff:* -->`(quick + project)+ `<!-- pneuma:evolved:* -->`(Evolution 写入)+ `<!-- pneuma:resumed:* -->`(replay 续档))。Mode 版本写到 `skill-version.json`,resume 时与 manifest 比对,不同且未 dismiss 即 inline 提示 "Skill update: X → Y"。

## Project Lifecycle (3.0)

Project 是用户目录,由 `<root>/.pneuma/project.json` 标记。多个 session 在不同 mode 下共享 `<root>/.pneuma/preferences/`,通过 Smart Handoff 协作。

### Detection

`core/project-loader.detectWorkspaceKind(workspace)` 看 `<workspace>/.pneuma/project.json` 是否存在;否则当 quick session。`--project <path>` 强制 project mode 并指定/创建 session id。

### Fresh-project onboarding(`project-onboard`)

用户打开 project URL(`?project=<root>`)若 sessions 为空且无 `onboardedAt`,`EmptyShell` 自动拉起隐藏的 `project-onboard`。Agent 挖掘目录(README、package manifest、视觉资产)后写一份 `proposal.json` 到 `<sessionDir>/onboard/`,Discovery Report viewer 渲染 hero + anchors + open questions + 两个 task card。`POST /api/projects/onboard/apply` 落盘 `project.json`(含 `onboardedAt`)、`project-atlas.md`、`cover.{png,jpg,jpeg,webp,svg}`。点击 task card 同步 mint target session、stage `inbound-handoff.json`、spawn target mode。Auto-trigger 一项目一次;`ProjectPanel` 的 **Re-discover** 可重跑。

### Environment Variables

每个 session 注入:`PNEUMA_SESSION_DIR`(agent CWD;当前 backend 的 skill 目录、`CLAUDE.md` 或 `AGENTS.md`、state 文件都在这)、`PNEUMA_HOME_ROOT`(project session 为 project root,quick 为 workspace)、`PNEUMA_SESSION_ID`。项目 session 额外注入 `PNEUMA_PROJECT_ROOT`。

### Cross-Mode Handoff Protocol

Smart Handoff first posts `HandoffRequestInput` to `/api/handoffs/request` on the source session's server. The server validates and saves the target, intent and selected backend in its existing proposal map (`preparing`), then dispatches a chat tag with `request_id`. The id is also the eventual `handoff_id`. The agent returns that id through `pneuma handoff --json`; only brief fields are filled in, and the proposal becomes `pending`. Confirming from any browser uses the server's saved backend. The review card shows that backend.

The map is process-local, with a 30-minute TTL checked on route access and by the timer. New UI requests supersede preparing and pending proposals. Missing, mismatched, expired, cancelled and superseded request ids produce explicit errors instead of falling back to a default backend. A legacy agent-only emit is still accepted when there is no active UI-owned request. Dispatch failures retain a cancelled record so a late response cannot revive the request; accepting a request is not an acknowledgment from the agent. Existing quick handoffs continue inheriting their workspace's backend.

源 agent 调 `pneuma handoff --json '{...}'`(CLI 经 `PNEUMA_SERVER_URL` POST 到 `/api/handoffs/emit`);server 把 proposal 存进内存 `Map<handoff_id, HandoffProposal>`(30-min TTL),通过 WS 广播 `handoff_proposed` 到源浏览器。HandoffCard 渲染 intent / summary / files / decisions / open questions。

- **Confirm**:server 原子写 `<targetSessionDir>/.pneuma/inbound-handoff.json`、best-effort kill 源 backend、记录 `switched_out` / `switched_in` 事件、spawn target。**源是 quick session 时走另一条腿**(3.43.0):`resolveSource` 返回 `{ kind: "quick", workspace, backendType }`,confirm 把这个 workspace 交给一个新的 quick session——不写 `project.json`、不迁移旧状态、不记 `switched_out`(那份 history 马上被新会话覆盖)、不预先 mint session id(quick 的 id 由会话自己在启动时生成),唯一痕迹是新 `session.json` 里一个没人追的 `sourceSessionId`。启动侧由 `startsOverPersistedSession` 判定:带着 staged inbound 启动的 quick session 不 resume 上一个 mode 的对话。**需要互相共享的两个会话是 project 的职责,别把 project 语义塞进 quick。**Target 的 skill installer 把 inbound JSON 装到 `pneuma:handoff` block;target agent 第一轮读完并 `rm`。
- **Cancel**:server 派一条 `<pneuma:handoff-cancelled reason="..." />` synthetic user message 回源 agent。

完整设计见 [`docs/archive/proposals/2026-04-28-handoff-tool-call.md`](../archive/proposals/2026-04-28-handoff-tool-call.md);项目层全貌见 [`docs/archive/proposals/2026-04-27-pneuma-projects-design.md`](../archive/proposals/2026-04-27-pneuma-projects-design.md)。

### Borrow (round-trip cross-mode handoff)

Borrow delegates a bounded task to a background mode session while the host
session stays alive and in the foreground. Handoff transfers control to another
session. The contracts in `core/types/borrow.ts` define `BorrowDispatchPayload`
(the brief), `BorrowResult` (deliverables and change notes), and `BorrowLink`
(the host server's in-memory link).

The implementation is in `bin/borrow-cli.ts`, `bin/borrow-return-cli.ts`, and
`server/borrow-routes.ts`: dispatch stages `<Bdir>/.pneuma/borrow-brief.json` before
launch; the installer renders it into B's `pneuma:handoff` block. On completion,
`pneuma borrow-return` atomically writes `<Bdir>/borrow-result.json`, then posts
the completion signal directly to the **host** server. The host validates the
file and queues a `<pneuma:borrow-returned>` pointer for its agent's idle boundary.

The defaults from ADR-015 remain: `scope: "return"` lets the host apply the
result; explicit `in-place` targets allow direct edits; B inherits the host's
backend; one active borrow per host is allowed, with additional work queued.
Results persist on disk, but live links and queues are process-local. The
automatic boot reconciliation described in ADR-015 is not implemented by the
current routes; an unknown borrow id returns 404 after the host loses its link.
Do not infer automatic recovery from the existence of a durable result file.

## Agent Command Distribution (3.10.0)

`handoff-pneuma` 是 Pneuma 安装到其他 code agent(Claude Code、Codex)里的 user-level 入口——让 agent 在 CC/Codex 内就能把工作交给 Pneuma,用户全程不打开 launcher。Claude Code 里是 `/handoff-pneuma` slash command;Codex 里是 `$handoff-pneuma` skill(显式 `/skills` 菜单或 `$handoff-pneuma`,也可按 description 隐式触发)。

**安装位置:** Claude Code `~/.claude/commands/handoff-pneuma.md`(slash command,源模板 `templates/agent-commands/handoff-pneuma.md`);Codex `~/.agents/skills/handoff-pneuma/SKILL.md`(skill,源模板 `templates/agent-commands/handoff-pneuma.skill.md`)。`BackendDescriptor.kind: "command" | "skill"` 区分两者;`loadBundledTemplate(backend)` 按 backend 取模板。Per-install state 在 `~/.pneuma/agent-commands.json`。Marker / legacy-prompt 细节见 `.claude/rules/backends.md`。

**两条路径:**
1. **CLI 路径** —— `command -v pneuma` 成功 → `pneuma handoff-from-external --intent ... --mode ...`。CLI 验 mode、按需写 `<cwd>/.pneuma/project.json`、mint session id、stage inbound handoff、挑空闲端口、`spawn pneuma <mode> --no-prompt --project <cwd> --session-id <id> --port <p>` detached、打印 URL。
2. **URL 协议路径** —— CLI 缺失但 macOS 桌面应用在 → agent 发 `open "pneuma://handoff?intent=...&mode=...&cwd=..."`。Electron 在 `desktop/src/main/index.ts::handlePneumaUrl` 处理 `handoff` case:POST 到 `<launcherUrl>/api/handoffs/external`,再开新 mode window。

两条路径最终都汇到 launcher 的同一个 Bun route,包装 `runHandoffFromExternal`(`bin/handoff-from-external-cli.ts`)—— stage + spawn 的 single source of truth。

**Inbound payload** schema 与 Smart Handoff 同(`InboundHandoffPayload`)。External handoff 设 `source_session_id = "external:<sourceAgent>"`、`source_mode = "external"`。Skill installer 把它注入 `pneuma:handoff` block;target agent 第一轮 read + rm。

**生命周期 UI:** Launcher boot 时 `bootstrapAgentCommandAutoUpdate` 静默 re-stamp 已装的过时文件(除非用户关 autoUpdate)。First-launch banner `<AgentCommandBanner />` 在 `promptDismissed=false && installed=empty` 时显示。设置面板 `<AgentCommandSettings />` 管理 install/update/uninstall + CLI symlink。

### Background Mode (3.12.0)

桌面专属。`pneuma://handoff` 默认在**隐藏 Electron 窗口**里运行 session,完成后自动揭示(首个 `running → idle` 触发 `revealModeWindow`,系统 Notification 辅助)。从 CC / Codex 来的 handoff 因此变成 fire-and-forget。watchdog / 容错 / 逃生口(`&background=0`)细节见 `.claude/rules/desktop.md`。服务端无任何变化——只是桌面端表现层差异。

## Launcher

无 mode 参数时启动(`bun run dev` / `pneuma`)。Marketplace UI:Recent Sessions、Recent Projects、Built-in Modes、Local Modes、Published Modes、Backend Picker。入口在 `server/index.ts` launcher block 与 `src/components/Launcher.tsx`。

The launcher loads registry buckets, sessions, running instances, and projects
independently. Browsing these lists or returning to them leaves agent CLIs idle.
The launcher and ProjectPanel verify the default agent when a new-session picker
opens and check another agent when the user selects it. While it is open, returning focus or retrying refreshes the choices.
Launch and Smart Handoff wait for a verified choice. Saved-session resumes
check the saved backend even when hidden from new-session pickers. Viewing
a saved session skips that check.

Both private servers serve `GET /api/backends`. The unqualified request used by
Settings checks every registered backend and includes each user's disable flag.
`?scope=enabled` lists enabled choices, checks the default and stops at the
first usable fallback. With `&preferred=<backend>` it checks that enabled
choice. Other choices omit `available` until selected. `?type=<backend>` checks a single
backend, and `?type=default` resolves the registry default for legacy records.
All three return the same `{ backends, defaultBackendType }` shape, including
the reason for each unavailable option. The catalog can be read without loading
any agent transport. Each backend factory loads its own runtime when launching.
Viewing an existing session or replay requires no installed CLI. Switching to
editing or continuing a replay verifies the selected CLI first.

`GET /api/registry` returns local builtins, the pinned release catalog, and
installed/library modes without waiting for the community directory. The
`publishedStatus` field distinguishes `loading`, `ready` (including an empty
list), and `error` with a diagnostic. Consumers of `published` poll while loading;
`refreshPublished=1` explicitly retries a terminal failure. Refreshes preserve
the last successful list. Local snapshots retain per-locale stale-while-revalidate
caching; mutations invalidate in-flight generations as well as cached values so
an older read cannot restore stale installation or library state.

## Server Routes

主路由在 `server/index.ts`;export 在 `server/routes/export.ts`;mode-specific 在 `server/{evolution,mode-maker}-routes.ts`;launcher-scope 路由在 `server/{library,agent-command}-routes.ts`。

WebSocket:`/ws/browser/:sessionId`(JSON)、`/ws/cli/:sessionId`(NDJSON,legacy 兼容)、`/ws/terminal/:terminalId`(binary)。三个 backend 都跑 stdio,不直接走 WS。

Key endpoints:

- `GET /api/session` — `SessionInfo`: the id of the session this server serves (the live agent connection's, else `session.json`'s, so `--viewing` has one too), the current resolved `title` (or null), project paths/name, workspace, and `watcher` health (`WatcherHealth`: backend, ready, degraded, lastEventAt; a probe write must advance lastEventAt).
- `GET /api/file?path=<abs>` — workspace-contained file reads(chat 图片预览)
- `GET /api/running` — 系统级所有 running sessions(每条带 current mode + optional `thumbnailUrl`)
- `POST /api/handoffs/request` — save a project Smart Handoff target and backend before dispatching the request tag; returns `request_id`. `POST /api/handoffs/emit` fills its correlated brief; `POST /api/handoffs/:id/confirm` launches the saved choice, and `/cancel` rejects it.
- `POST /api/session/thumbnail` — base64 PNG → `<stateDir>/thumbnail.png`
- `GET/POST /api/favorites` — pinned-modes
- `GET /api/github/status` — `{ installed, authenticated, username?, version?, hint? }` from `gh` probe
- `/api/catalog` + `POST /api/catalog/install`(launcher-only)—— 列出本版本**不随包发布**的 mode 及其 `ModeInstallState`;install 返回 NDJSON 流:`{"event":"progress","received","total"}` … `{"event":"done","version"}` 或 `{"event":"error","message","code"}`。流一旦开始状态码就是 200,失败在 body 里,消费者必须读到终止事件;断开连接即取消下载
- `/api/libraries/*`(launcher-only)—— CRUD library + 广播 `libraries_updated`,使 library-activated mode 在 Quick Start 即时生效
- `/api/agent-commands/*` + `/api/handoffs/external` + `/api/cli/*`(launcher-only)—— 见 Agent Command Distribution
- `GET /api/seeds/list` + `POST /api/seeds/apply` + `GET /api/mode/seed-gallery/*` —— per-session gallery endpoints (seed catalog, copy one or many entries from `init.seedFiles`, serve thumbnail assets). `apply` body accepts `sourceKey: string | string[]` so a single card can copy a multi-file bundle. Copy logic in `server/seed-installer.ts::copySeedEntry`. A key pinned in `init.remoteSeeds` is first fetched into the seed cache (see Remote Seeds); `list` reports its not-yet-cached archive bytes as `downloadBytes`, and an archive failure answers 502 with the `PinnedArchiveError` `code`, nothing written.
- `POST /api/contentsets/delete` —— removes a top-level content-set subdir under the workspace with traversal + `_`-prefix guards.
- 原生桌面 API(`/api/native/*`)只在 Electron 可用:Server → WS `native_request` → Browser → Electron IPC → result → WS `native_result`。Web 返回 `{ available: false }`。
