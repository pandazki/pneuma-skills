import { opendir, readFile } from "node:fs/promises";
import { basename, isAbsolute, join } from "node:path";
import { isContained } from "./utils.js";
import type { Hono } from "hono";
import { checkBackendAvailability } from "../backends/index.js";
import { normalizePersistedSession, type PersistedSession } from "../bin/pneuma-cli-helpers.js";
import type { RunningSession } from "../bin/running-registry.js";
import { readSessionsFile, type SessionsFile } from "../bin/sessions-registry.js";
import { resolveSessionPaths, type SessionPathInput } from "../core/path-resolver-pneuma.js";
import { isSafeModeName } from "../core/mode-catalog.js";
import { detectWorkspaceKind } from "../core/project-loader.js";
import type { AgentBackendType } from "../core/types/agent-backend.js";
import { parseSessionLinkTarget, sessionLinkKey } from "../core/types/session-link.js";

interface SessionLinkHost {
  registryPath: string;
  readRunning(): RunningSession[];
  launch(params: {
    specifier: string;
    workspace: string;
    backendType: AgentBackendType;
    viewing: boolean;
    skipSkill: boolean;
    project?: string;
    sessionId?: string;
  }): Promise<{ url: string }>;
}

type RegisteredTarget = SessionPathInput & { id: string; mode?: string; editing?: boolean };

async function findTarget(key: string, registry: SessionsFile): Promise<RegisteredTarget | undefined> {
  const recent = registry.sessions.find((s) => typeof s?.id === "string" && sessionLinkKey(s.id) === key);
  if (recent) return recent;
  // The recent-session list is capped. A registered project still owns its older sessions.
  for (const project of registry.projects) {
    if (typeof project?.root !== "string" || !isAbsolute(project.root)) continue;
    try {
      const directory = join(project.root, ".pneuma", "sessions");
      if (!isContained(directory, project.root)) continue;
      const sessions = await opendir(directory);
      for await (const dir of sessions) {
        if (!dir.isDirectory()) continue;
        const id = `${project.root}::${dir.name}`;
        if (sessionLinkKey(id) === key) return { kind: "project", projectRoot: project.root, sessionId: dir.name, id };
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT" && code !== "ENOTDIR") console.warn("[session-link] Unable to list project sessions:", error);
    }
  }
}

export function registerSessionLinkRoute(app: Hono, host: SessionLinkHost): void {
  const opening = new Map<string, Promise<{ url: string }>>();
  app.post("/api/sessions/:target/open", async (c) => {
    const target = parseSessionLinkTarget(c.req.param("target"));
    if (!target) return c.json({ error: "Invalid session link key." }, 400);
    const entry = await findTarget(target.key, await readSessionsFile(host.registryPath));
    if (!entry) return c.json({ error: "This session is no longer registered on this computer." }, 404);

    const workspace = entry.kind === "project" ? entry.projectRoot : entry.workspace;
    if (typeof workspace !== "string" || !isAbsolute(workspace) || await detectWorkspaceKind(workspace) !== entry.kind) {
      return c.json({ error: "The original session workspace is unavailable." }, 410);
    }
    if (entry.kind === "project") {
      const id = entry.sessionId;
      if (typeof id !== "string" || !id || id.startsWith("-") || id !== basename(id) || id === "." || id === "..") {
        return c.json({ error: "Invalid registered project session." }, 410);
      }
    }
    const paths = resolveSessionPaths(entry);
    const file = join(paths.stateDir, "session.json");
    if (!isContained(file, workspace)) return c.json({ error: "The saved session is outside its registered workspace." }, 410);
    let state: PersistedSession;
    try {
      const raw = JSON.parse(await readFile(file, "utf8"));
      if (!raw || typeof raw.mode !== "string" || !isSafeModeName(raw.mode) || (entry.mode !== undefined && raw.mode !== entry.mode) ||
          (entry.kind === "quick" && (typeof raw.sessionId !== "string" || !raw.sessionId))) {
        return c.json({ error: "This workspace no longer contains the original session." }, 410);
      }
      state = normalizePersistedSession(raw);
    } catch {
      return c.json({ error: "The original session state is unavailable." }, 410);
    }
    if (target.createdAt !== null && target.createdAt !== state.createdAt) {
      return c.json({ error: "The original session was replaced in this workspace." }, 410);
    }
    try {
      const live = host.readRunning().find((session) => session.id === entry.id);
      if (live) return c.json({ url: live.url });
      const generation = target.key + "." + state.createdAt;
      let pending = opening.get(generation);
      if (!pending) {
        const viewing = (state.editing ?? entry.editing) === false;
        pending = (async () => {
          if (!viewing) {
            const backend = await checkBackendAvailability(state.backendType);
            if (!backend.available) throw new Error(backend.reason || "The saved agent backend is unavailable.");
          }
          return host.launch({
            specifier: state.mode, workspace, backendType: state.backendType, viewing, skipSkill: true,
            ...(entry.kind === "project" ? { project: workspace, sessionId: entry.sessionId } : {}),
          });
        })().finally(() => opening.delete(generation));
        opening.set(generation, pending);
      }
      const { url } = await pending;
      return c.json({ url });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : "Unable to reopen the session." }, 500);
    }
  });
}
