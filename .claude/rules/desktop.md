---
paths:
  - "desktop/**"
---

# Desktop (Electron) Rules

## Baseline

- Stack: Electron 41 + electron-builder + electron-updater. Main-process code in `desktop/src/main/`.
- **`desktop/package.json` version must equal root `package.json`** — `electron-updater` compares the running app against the latest release; a lagging desktop version means users never see the upgrade prompt. Bumping only one of the two is a bug (see Release Process in AGENTS.md).
- **Updates are silent until they land.** `desktop/src/main/updater.ts` owns the whole strategy: a check 15 s after ready, then every 4 h, plus on `powerMonitor` `resume` when the last check is older than 10 min; every scheduled check passes `shouldCheck()` and the `isPlatformAssetReady()` gate first. `autoDownload` pulls the installer in the background with no dialog and no progress UI. Only `update-downloaded` talks: dock badge (`app.setBadgeCount(1)`; Windows gets `setOverlayIcon` on every window, including ones created later), tray `↑` with a first menu item `Restart to Update to v…`, and one notification per version — all three call `restartToInstall()` → `quitAndInstall`. Only "Check for Updates…" still uses dialogs, because the user asked. The schedule gate, the state table and the tray strings are pure in `src/main/update-state.ts` and pinned by `desktop/__tests__/update-state.test.ts` (in `bun run test`; `bunfig.toml` ignores only `desktop/node_modules|dist-electron|release`). **e2e without packaging**: pin `desktop/package.json` to an older version and run `npm run build:main && PNEUMA_DEV_UPDATE=1 npx electron .` from `desktop/` — that flag is the only thing that sets `forceDevUpdateConfig`, which makes electron-updater read `desktop/dev-app-update.yml` (github/pandazki/pneuma-skills). The install step itself cannot be verified this way — an unpackaged dev app is unsigned.

## Gotchas

- **Startup readiness has separate stages.** Open the launcher window on its
  skeleton page (`dist/launcher-skeleton.html`, saved theme) while Bun starts,
  and navigate that same window only to the reported URL; there is no splash
  window. The skeleton is built from `src/components/LauncherSkeleton.tsx`, so
  change the launcher's layout there too. Backend availability must not gate
  opening the launcher; background handoff cold starts open no window. Shell PATH capture
  is bounded and asynchronous, with its completed attempt passed to Bun through
  `PNEUMA_DESKTOP_PATH_READY=1`; the server reuses that environment instead of
  starting another login shell. Preserve fallback directories and observable
  capture failures. `PNEUMA_BOOT_PROFILE=1` logs process-relative milestones;
  window display is not proof of usable local content. See [startup contract](../../docs/reference/project-guide.md#desktop-startup).

- **Viewer popups do not own sessions** (2026-10-27 Electron reproduction): a local content popup used to become a mode window, and closing it killed the original conversation by port. Keep ordinary popups in the system browser. App session/project and export controls use the explicit `AppWindowRequest` bridge; do not restore localhost-based popup routing. The shared handler covers launcher, mode, detached-chat, and export windows, including a launcher that navigates into a session.

- **Release uploads must select `latest*.yml`, never every `*.yml`.** All platform builds emit `builder-debug.yml`. Concurrent `gh release upload --clobber` calls race on that shared name (delete/create is not atomic), returning HTTP 422 before the updater manifest is uploaded. This interrupted the v3.46.3 Windows x64 upload after its installer had already succeeded. Select installer files plus updater manifests explicitly; recover an interrupted upload by rerunning the failed job once the other uploads finish. Windows x64 and ARM64 both emit `latest.yml` and the updater reads one: only x64 uploads it (ARM64 runs the x64 installer under emulation; the reverse cannot run). The v3.66.0 backfill let ARM64's win and pointed x64 users at the ARM64 installer until the file was rewritten by hand.

- **CI host tools are not a contract; Windows runners lost `unzip`** (2026-12-10, v3.66.0): the windows-2025-vs2026 image 20261207 has no `unzip` on cmd.exe's PATH (20261111 did), so `desktop/scripts/download-bun.mjs` failed the Windows ARM64 build after the release had published. Windows hosts now extract with `%SystemRoot%\System32\tar.exe` (bsdtar reads zip), by full path because Git Bash puts a GNU tar first. Recover a failed desktop job after the tag with `gh workflow run Release`, which only backfills missing assets.
- **Background mode**(`pneuma://handoff` 默认):session 跑在隐藏 `BrowserWindow({ show: false, backgroundThrottling: false })`。完成自动揭示:渲染端 `useBackgroundStatusReporter` 经 IPC push `running`/`idle`,`background-sessions.ts` 按 `webContents.id` 关联;首个 `running → idle`(≥1 turn)触发 `revealModeWindow`。容错:60s watchdog 强制 reveal、`did-fail-load` 重试 `loadURL`、renderer crash 也 reveal。逃生口 `&background=0`。服务端零改动——纯桌面表现层。
- **URL 协议**:`pneuma://` 在 `desktop/src/main/index.ts::handlePneumaUrl` 处理;`handoff` case POST 到 launcher 的 `/api/handoffs/external` 再开 mode window。
- **Launcher window 复用**:launcher 经 `window.location.href` 把自己的 `BrowserWindow` 导航成 session 窗口——窗口仍是 `titleBarStyle: "hiddenInset"`,前端 TopBar 的 drag/no-drag 约束因此存在(见 `.claude/rules/frontend.md`)。
- **Mode-window teardown**:桌面 mode-window 追踪所有它导航到过的 URL,关闭时按端口对照 `/api/running` 批量 teardown;`/api/processes/children/:pid/kill` 阶梯式 SIGTERM→SIGKILL。
- **原生桌面 API**(`/api/native/*`)只在 Electron 可用:Server → WS `native_request` → Browser → Electron IPC → result。无浏览器 tab 时 10s 超时;Web 返回 `{ available: false }`。
