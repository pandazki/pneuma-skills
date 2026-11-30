import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdir, mkdtemp, rename, rm, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Hono } from "hono";
import { sessionLinkKey } from "../../core/types/session-link.js";
import { registerSessionLinkRoute } from "../session-link-route.js";
import type { RunningSession } from "../../bin/running-registry.js";

let root: string;
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), "session-links-")); });
afterEach(async () => { await rm(root, { recursive: true, force: true }); });

async function fixture(project: boolean) {
  const workspace = join(root, "设计 work");
  const stateDir = project ? join(workspace, ".pneuma/sessions/original") : join(workspace, ".pneuma");
  const id = workspace + (project ? "::original" : "::doc");
  const entry = {
    id, mode: "doc", displayName: "My document", backendType: "claude-code", editing: true,
    ...(project ? { kind: "project", projectRoot: workspace, sessionId: "original" } : { kind: "quick", workspace }),
  };
  const registryPath = join(root, "sessions.json");
  const stateFile = join(stateDir, "session.json");
  await mkdir(stateDir, { recursive: true });
  if (project) await writeFile(join(workspace, ".pneuma/project.json"), "{}");
  await writeFile(stateFile, JSON.stringify({ sessionId: "original", mode: "doc", editing: false, backendType: "codex" }));
  await writeFile(registryPath, JSON.stringify({ sessions: [entry] }));
  const launches: unknown[] = [];
  const running: RunningSession[] = [];
  const url = "http://localhost:17996/?session=original&mode=doc";
  const app = new Hono();
  registerSessionLinkRoute(app, {
    registryPath, readRunning: () => running,
    launch: async (params) => { launches.push(params); await Bun.sleep(10); return { url }; },
  });
  const open = (key = sessionLinkKey(id)) => app.request(`/api/sessions/${key}/open`, { method: "POST" });
  return { open, launches, url, id, workspace, running, stateFile, registryPath };
}

for (const project of [false, true]) {
  test(`reopen a ${project ? "project" : "quick"} session once, preserving its saved backend and viewing state`, async () => {
    const f = await fixture(project);
    const responses = await Promise.all([f.open(), f.open()]);
    for (const result of responses) expect(await result.json()).toEqual({ url: f.url });
    expect(f.launches).toEqual([{
      specifier: "doc", workspace: f.workspace, viewing: true, skipSkill: true, backendType: "codex",
      ...(project ? { project: f.workspace, sessionId: "original" } : {}),
    }]);
    f.running.push({
      kind: project ? "project" : "quick", id: f.id, displayName: "My document", workspace: f.workspace,
      sessionDir: f.workspace, mode: "doc", pid: 42, startedAt: 1, backendType: "codex", url: f.url,
    });
    expect(await (await f.open()).json()).toEqual({ url: f.url });
    expect(f.launches).toHaveLength(1);
  });
}

test("unknown, moved, and superseded sessions never start a replacement", async () => {
  const f = await fixture(false);
  expect((await f.open("a".repeat(64))).status).toBe(404);
  await writeFile(f.stateFile, JSON.stringify({ mode: "slide", sessionId: "other" }));
  expect((await f.open()).status).toBe(410);
  await rm(f.workspace, { recursive: true });
  expect((await f.open()).status).toBe(410);
  expect(f.launches).toEqual([]);
});

test("a registered project's original directory remains resumable after it leaves recent sessions", async () => {
  const f = await fixture(true);
  await writeFile(f.registryPath, JSON.stringify({ sessions: [], projects: [{ root: f.workspace }] }));
  await writeFile(f.stateFile, JSON.stringify({ sessionId: "legacy-backend-id", mode: "doc", editing: false, backendType: "codex" }));
  expect(await (await f.open()).json()).toEqual({ url: f.url });
  expect(f.launches).toEqual([{
    specifier: "doc", workspace: f.workspace, project: f.workspace, sessionId: "original",
    backendType: "codex", viewing: true, skipSkill: true,
  }]);
  await writeFile(f.stateFile, JSON.stringify({ mode: "github:owner/repo", editing: false }));
  expect((await f.open()).status).toBe(410);
  await writeFile(f.registryPath, JSON.stringify({ sessions: [], projects: [] }));
  expect((await f.open()).status).toBe(404);
  expect(f.launches).toHaveLength(1);
});

test("a saved-state link outside the registered workspace cannot be resumed", async () => {
  const f = await fixture(false);
  const external = join(root, "external.json");
  await rename(f.stateFile, external);
  await symlink(external, f.stateFile);
  expect((await f.open()).status).toBe(410);
  expect(f.launches).toEqual([]);
});

for (const project of [false, true]) {
  test(`a generation-pinned ${project ? "project" : "quick"} link refuses a replacement at the same path, even while live`, async () => {
    const f = await fixture(project);
    const key = sessionLinkKey(f.id);
    const state = { mode: "doc", sessionId: "original", backendType: "codex", editing: false };
    await writeFile(f.stateFile, JSON.stringify({ ...state, createdAt: 100 }));
    expect((await f.open(key + ".100")).status).toBe(200);
    await writeFile(f.stateFile, JSON.stringify({ ...state, createdAt: 200 }));
    f.running.push({
      kind: project ? "project" : "quick", id: f.id, displayName: "Replacement", workspace: f.workspace,
      sessionDir: f.workspace, mode: "doc", pid: 43, startedAt: 200, backendType: "codex", url: f.url,
    });
    expect((await f.open(key + ".100")).status).toBe(410);
    expect((await f.open(key + ".200")).status).toBe(200);
    expect((await f.open(key)).status).toBe(200);
    expect(f.launches).toHaveLength(1);
  });
}
