import { BrowserWindow, shell, screen, dialog } from "electron";
import path from "node:path";
import { parseExternalPopupUrl } from "./window-policy.js";
import { logEntry } from "./logger.js";
import { getLauncherUrl } from "./bun-process.js";
import { markBoot } from "./boot-profile.js";
import { LAUNCHER_BACKGROUND, launcherSkeletonPage, resolveLauncherTheme } from "./launcher-skeleton.js";

let launcherWindow: BrowserWindow | null = null;
const modeWindows: Set<BrowserWindow> = new Set();

// Track URL → window for reuse, and window → URL for cleanup
const urlToWindow = new Map<string, BrowserWindow>();

const PRELOAD_PATH = path.join(__dirname, "..", "preload", "index.js");

function installPopupHandler(win: BrowserWindow): void {
  win.webContents.setWindowOpenHandler(({ url }) => {
    void openPopupInBrowser(url);
    return { action: "deny" };
  });
}

async function openPopupInBrowser(url: string): Promise<void> {
  try {
    await shell.openExternal(parseExternalPopupUrl(url));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logEntry("error", "window-manager", `Unable to open popup ${url}: ${message}`);
    dialog.showErrorBox("Unable to open link", message);
  }
}

// ── Launcher Window ──────────────────────────────────────────────────────────

let launcherNavigationStarted = false;
let launcherNavigationSequence = 0;
let launcherSkeletonRequested = false;

/** Allocate Chromium while Bun starts; no page, focus, or reveal is requested yet. */
export function prepareLauncherWindow(): BrowserWindow {
  if (launcherWindow && !launcherWindow.isDestroyed()) return launcherWindow;

  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(Math.round(screenW * 0.8), 1600);
  const height = Math.min(Math.round(screenH * 0.8), 1000);
  const win = new BrowserWindow({
    width,
    height,
    minWidth: 800,
    minHeight: 500,
    backgroundColor: LAUNCHER_BACKGROUND[resolveLauncherTheme()],
    show: false,
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 16, y: 18 },
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });
  launcherWindow = win;
  launcherNavigationStarted = false;
  launcherSkeletonRequested = false;
  markBoot("launcher-window-created");

  const reveal = () => {
    // A prepared about:blank window has nothing to show; the skeleton page or
    // the launcher itself is the first paint worth revealing.
    if (win.isDestroyed() || !(launcherNavigationStarted || launcherSkeletonRequested) || !/^(https?|file):/.test(win.webContents.getURL())) return;
    win.removeListener("ready-to-show", reveal);
    markBoot(launcherNavigationStarted ? "launcher-ready-to-show" : "launcher-skeleton-ready-to-show");
    win.show();
  };
  win.on("ready-to-show", reveal);
  win.once("show", () => markBoot("launcher-window-shown"));
  const markDocumentReady = () => {
    if (!launcherNavigationStarted || !/^https?:/.test(win.webContents.getURL())) return;
    win.webContents.removeListener("dom-ready", markDocumentReady);
    markBoot("launcher-dom-ready");
  };
  const markLoadComplete = () => {
    if (!launcherNavigationStarted || !/^https?:/.test(win.webContents.getURL())) return;
    win.webContents.removeListener("did-finish-load", markLoadComplete);
    markBoot("launcher-load-complete");
  };
  win.webContents.on("dom-ready", markDocumentReady);
  win.webContents.on("did-finish-load", markLoadComplete);
  installPopupHandler(win);

  win.webContents.on("will-navigate", (event, navUrl) => {
    if (!navUrl.startsWith("http://localhost:") && !navUrl.startsWith("http://127.0.0.1:")) {
      event.preventDefault();
      shell.openExternal(navUrl);
    }
  });
  win.on("closed", () => {
    if (launcherWindow === win) {
      launcherWindow = null;
      launcherNavigationStarted = false;
      launcherSkeletonRequested = false;
    }
  });
  return win;
}

/**
 * Open the prepared launcher window right away on the launcher's skeleton
 * while the service starts. The same window then navigates to the launcher,
 * whose first paint is that same skeleton, so startup is one window filling in.
 */
export function showLauncherSkeleton(): void {
  const win = launcherWindow;
  if (!win || win.isDestroyed() || launcherNavigationStarted || launcherSkeletonRequested) return;
  launcherSkeletonRequested = true;
  const page = launcherSkeletonPage();
  if (!page) {
    // No production build in this checkout: the themed window is still immediate feedback.
    logEntry("warn", "window-manager", "No built launcher skeleton page; opening the launcher window without it");
    win.show();
    return;
  }
  void win.loadFile(page, { query: { theme: resolveLauncherTheme() } }).catch((error: Error & { code?: string }) => {
    // The launcher navigation replaces this page as soon as the service is ready.
    if (win.isDestroyed() || launcherNavigationStarted || error.code === "ERR_ABORTED") return;
    logEntry("warn", "window-manager", `Launcher skeleton page failed to load: ${error.message}`);
    if (!win.isVisible()) win.show();
  });
}

/** Reuse the prepared singleton, navigating it once the service URL is known. */
export function createLauncherWindow(url: string, options: { navigate?: boolean } = {}): BrowserWindow {
  const win = prepareLauncherWindow();
  if (!launcherNavigationStarted || options.navigate) {
    launcherNavigationStarted = true;
    const sequence = ++launcherNavigationSequence;
    markBoot("launcher-navigation-start");
    void win.loadURL(url).catch((error: Error & { code?: string }) => {
      // A deep link can replace the initial navigation before its load finishes.
      if (win.isDestroyed() || sequence !== launcherNavigationSequence || error.code === "ERR_ABORTED") return;
      logEntry("error", "window-manager", `Launcher navigation failed: ${error.message}`);
      markBoot("launcher-navigation-failed");
      dialog.showErrorBox("Unable to open Pneuma", error.message);
      win.destroy();
    });
  }
  // On macOS a minimized window reports isVisible() === false. Restore it
  // before testing visibility, while leaving a prepared, unshown window hidden.
  if (win.isMinimized()) win.restore();
  if (win.isVisible()) {
    win.focus();
  }
  return win;
}

export function getLauncherWindow(): BrowserWindow | null {
  if (launcherWindow && !launcherWindow.isDestroyed()) return launcherWindow;
  return null;
}

// ── Mode Session Windows ─────────────────────────────────────────────────────

/** A session runs on its own origin, including after in-window navigation or a handoff. */
export function findSessionWindow(url: string): BrowserWindow | undefined {
  const origin = URL.parse(url)?.origin;
  if (!origin || origin === "null") return undefined;
  const exact = urlToWindow.get(url);
  if (exact && !exact.isDestroyed()) return exact;
  const windows = launcherWindow ? [launcherWindow, ...modeWindows] : [...modeWindows];
  return windows.find((win) => {
    if (win.isDestroyed()) return false;
    const current = win.webContents.getURL();
    return URL.parse(current)?.origin === origin;
  });
}

// Debounce to prevent rapid double-opens
let lastOpenUrl = "";
let lastOpenTime = 0;

export function createModeWindow(
  url: string,
  options?: { pid?: number; title?: string; background?: boolean }
): BrowserWindow {
  // Debounce: ignore same URL within 2s
  const now = Date.now();
  if (url === lastOpenUrl && now - lastOpenTime < 2000) {
    const existing = urlToWindow.get(url);
    if (existing && !existing.isDestroyed()) {
      if (existing.isMinimized()) existing.restore();
      existing.focus();
      return existing;
    }
  }
  lastOpenUrl = url;
  lastOpenTime = now;

  // Reuse existing window for the exact same URL (same session)
  const existingWin = urlToWindow.get(url);
  if (existingWin && !existingWin.isDestroyed()) {
    if (existingWin.isMinimized()) existingWin.restore();
    existingWin.focus();
    return existingWin;
  }

  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: "#09090b",
    show: false,
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
      // A hidden (background) renderer must keep processing WebSocket
      // messages and timers; Electron otherwise throttles offscreen pages.
      ...(options?.background ? { backgroundThrottling: false } : {}),
    },
  });

  // Background windows stay hidden — keep them out of the taskbar and tag
  // them so callers (and `revealModeWindow`) can tell the two apart.
  if (options?.background) {
    win.setSkipTaskbar(true);
    (win as any).__background = true;
  }

  // Store PID and URL references
  if (options?.pid) {
    (win as any).__pid = options.pid;
  }
  (win as any).__url = url;
  urlToWindow.set(url, win);

  // Every URL this window navigates to. A project shell window bounces
  // through `?project=…` → `?session=onboard` → `?session=webcraft` (handoff);
  // each session server is a separate process the launcher can't reliably tear
  // down on its own (the handoff target is spawned by *another* session server
  // and may end up reparented to init). On close we kill all of them.
  const visitedUrls = new Set<string>([url]);

  // Background windows must stay hidden until explicitly revealed.
  if (!options?.background) {
    win.once("ready-to-show", () => {
      win.maximize();
      win.show();
    });
  }

  installPopupHandler(win);
  win.loadURL(url);

  // External links → system browser
  win.webContents.on("will-navigate", (event, navUrl) => {
    if (!navUrl.startsWith("http://localhost:") && !navUrl.startsWith("http://127.0.0.1:")) {
      event.preventDefault();
      shell.openExternal(navUrl);
    }
  });

  // Track in-app navigations (the project shell → session, handoff → next
  // session) so close-on-window tears down whatever session(s) this window
  // ended up hosting — and keep `__url` / `urlToWindow` pointing at the
  // current page.
  win.webContents.on("did-navigate", (_event, navUrl) => {
    if (!navUrl.startsWith("http://localhost:") && !navUrl.startsWith("http://127.0.0.1:")) return;
    visitedUrls.add(navUrl);
    const prev = (win as any).__url as string | undefined;
    if (prev && prev !== navUrl) urlToWindow.delete(prev);
    (win as any).__url = navUrl;
    urlToWindow.set(navUrl, win);
  });

  modeWindows.add(win);
  win.on("closed", () => {
    modeWindows.delete(win);
    const winUrl = (win as any).__url as string | undefined;
    if (winUrl) urlToWindow.delete(winUrl);

    // Tear down every session server this window hosted.
    void killSessionsByUrls(visitedUrls);
  });

  return win;
}

// ── Tear-off Chat Window ───────────────────────────────────────────────────

// A standalone window showing only the agent conversation (`?surface=chat`) for
// the SAME session as the main window — so the user can drag the chat to
// another screen. Unlike createModeWindow it is small, never maximizes, and
// NEVER kills the session on close: the conversation belongs to the main
// window; this is just a second live view of it.
const chatWindows = new Map<string, BrowserWindow>();

export function createChatWindow(url: string, owner?: Electron.WebContents): BrowserWindow {
  const existing = chatWindows.get(url);
  if (existing && !existing.isDestroyed()) {
    if (existing.isMinimized()) existing.restore();
    existing.focus();
    return existing;
  }

  const win = new BrowserWindow({
    width: 460,
    height: 760,
    minWidth: 360,
    minHeight: 420,
    backgroundColor: "#09090b",
    show: false,
    title: "Pneuma — Chat",
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  chatWindows.set(url, win);
  win.once("ready-to-show", () => win.show());
  installPopupHandler(win);
  win.loadURL(url);

  // External links → system browser (same policy as mode windows).
  win.webContents.on("will-navigate", (event, navUrl) => {
    if (!navUrl.startsWith("http://localhost:") && !navUrl.startsWith("http://127.0.0.1:")) {
      event.preventDefault();
      shell.openExternal(navUrl);
    }
  });

  win.on("closed", () => {
    chatWindows.delete(url);
    // Tell the main window the conversation should return to its sidebar.
    if (owner && !owner.isDestroyed()) {
      owner.send("pneuma:chat-window-closed", url);
    }
  });

  return win;
}

/** Raise the torn-off chat window to the front (reopening it if it's gone). */
export function focusChatWindow(url: string, owner?: Electron.WebContents): void {
  const win = chatWindows.get(url);
  if (win && !win.isDestroyed()) {
    if (win.isMinimized()) win.restore();
    win.focus();
    return;
  }
  createChatWindow(url, owner);
}

/**
 * Promote a hidden (background) mode window to a normal visible window:
 * show, maximize, focus, and re-enable the taskbar entry. Idempotent —
 * safe to call on an already-visible window.
 */
export function revealModeWindow(win: BrowserWindow): void {
  if (win.isDestroyed()) return;
  (win as any).__background = false;
  win.setSkipTaskbar(false);
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.maximize();
  win.focus();
}

/**
 * When a mode window closes, kill the session process(es) it hosted by asking
 * the launcher server. Sessions are matched by port (each session server has
 * its own). Queries the system-wide running registry first so sessions
 * spawned by *other* servers (handoff targets) are covered; falls back to the
 * launcher's own children. The kill endpoint escalates SIGTERM→SIGKILL, so a
 * wedged session still goes down.
 */
async function killSessionsByUrls(urls: Iterable<string>) {
  const ports = new Set<string>();
  for (const u of urls) {
    try { const p = new URL(u).port; if (p) ports.add(p); } catch {}
  }
  if (ports.size === 0) return;
  try {
    const launcherUrl = getLauncherUrl();
    if (!launcherUrl) return;
    const launcherOrigin = new URL(launcherUrl).origin;

    let procs: Array<{ pid: number; url: string }> = [];
    try {
      const r = await fetch(`${launcherOrigin}/api/running`);
      if (r.ok) procs = (await r.json() as { processes?: Array<{ pid: number; url: string }> }).processes ?? [];
    } catch {}
    if (procs.length === 0) {
      try {
        const r = await fetch(`${launcherOrigin}/api/processes/children`);
        if (r.ok) procs = (await r.json() as { processes?: Array<{ pid: number; url: string }> }).processes ?? [];
      } catch {}
    }

    for (const proc of procs) {
      let procPort = "";
      try { procPort = new URL(proc.url).port; } catch {}
      if (procPort && ports.has(procPort)) {
        try { await fetch(`${launcherOrigin}/api/processes/children/${proc.pid}/kill`, { method: "POST" }); } catch {}
      }
    }
  } catch (err) {
    console.error("[window-manager] Failed to kill session(s):", err);
  }
}

/**
 * Open an export/utility page in a lightweight window that does NOT
 * kill the session process when closed.
 */
export function openExportWindow(url: string): BrowserWindow {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    backgroundColor: "#ffffff",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  win.once("ready-to-show", () => {
    win.maximize();
    win.show();
  });

  installPopupHandler(win);
  win.loadURL(url);

  // External links → system browser
  win.webContents.on("will-navigate", (event, navUrl) => {
    if (!navUrl.startsWith("http://localhost:") && !navUrl.startsWith("http://127.0.0.1:")) {
      event.preventDefault();
      shell.openExternal(navUrl);
    }
  });

  return win;
}

export function getAllModeWindows(): BrowserWindow[] {
  return Array.from(modeWindows).filter((w) => !w.isDestroyed());
}

export function focusModeWindowByPid(pid: number): boolean {
  for (const win of modeWindows) {
    if (!win.isDestroyed() && (win as any).__pid === pid) {
      if (win.isMinimized()) win.restore();
      win.focus();
      return true;
    }
  }
  return false;
}

export function closeModeWindowByUrl(url: string): void {
  try {
    const targetPort = new URL(url).port;
    for (const win of modeWindows) {
      if (win.isDestroyed()) continue;
      const winUrl = (win as any).__url as string | undefined;
      if (winUrl && new URL(winUrl).port === targetPort) {
        win.close();
      }
    }
  } catch {}
}
