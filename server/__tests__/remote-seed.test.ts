/**
 * Remote seeds end to end against a real session server: a seed whose files
 * live in a pinned archive on a (local) CDN is listed with its download size,
 * fetched and verified on first pick, unpacked into the seed cache, copied
 * into the workspace like a local seed, and served from the cache afterwards.
 * A tampered archive is refused with nothing written anywhere.
 */

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { ModeManifest, RemoteSeedArchive } from "../../core/types/mode-manifest.js";
import { startServer } from "../index.js";
import { seedCacheRoot } from "../remote-seed.js";

const PORT = 19800 + Math.floor(Math.random() * 150);

let base: string;
let ws: string;
let home: string;
let previousHome: string | undefined;
let cdn: ReturnType<typeof Bun.serve>;
let server: Awaited<ReturnType<typeof startServer>>;
let goodPin: RemoteSeedArchive;
let badPin: RemoteSeedArchive;
const hits = new Map<string, number>();

const api = (path: string, init?: RequestInit) => fetch(`http://localhost:${PORT}${path}`, init);
const apply = (sourceKey: string) =>
  api("/api/seeds/apply", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sourceKey }),
  });

beforeAll(async () => {
  base = realpathSync(mkdtempSync(join(tmpdir(), "pneuma-remote-seed-")));
  ws = join(base, "ws");
  home = join(base, "home");
  mkdirSync(ws, { recursive: true });
  mkdirSync(home, { recursive: true });
  previousHome = process.env.HOME;
  process.env.HOME = home;

  // The seed directory as a publisher has it, packed with its files at the
  // archive root (the layout scripts/publish-seed.ts produces; its own test
  // pins that).
  const seedDir = join(base, "pip-src");
  mkdirSync(join(seedDir, "motions", "walk"), { recursive: true });
  writeFileSync(join(seedDir, "project.json"), '{"name":"pip"}\n');
  const frame = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 1, 2, 0xff, 0xfe]);
  writeFileSync(join(seedDir, "motions", "walk", "f0.png"), frame);
  const archivePath = join(base, "pip.tar.gz");
  const tar = Bun.spawnSync(["tar", "czf", archivePath, "-C", seedDir, "."]);
  if (tar.exitCode !== 0) throw new Error(`tar failed: ${tar.stderr}`);
  const bytes = readFileSync(archivePath);
  const packed = { size: bytes.length, sha256: new Bun.CryptoHasher("sha256").update(bytes).digest("hex") };
  // Same size, one flipped byte: passes the size check, fails the SHA-256.
  const tampered = Buffer.from(bytes);
  tampered[tampered.length - 9] ^= 0xff;

  cdn = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch(req) {
      const path = new URL(req.url).pathname;
      hits.set(path, (hits.get(path) ?? 0) + 1);
      if (path === "/pip.tar.gz") return new Response(bytes);
      if (path === "/bad.tar.gz") return new Response(tampered);
      return new Response("missing", { status: 404 });
    },
  });
  const origin = `http://127.0.0.1:${cdn.port}`;
  goodPin = { url: `${origin}/pip.tar.gz`, size: packed.size, sha256: packed.sha256 };
  badPin = { url: `${origin}/bad.tar.gz`, size: packed.size, sha256: packed.sha256.replace(/^./, (c: string) => (c === "0" ? "1" : "0")) };

  const manifest = {
    name: "remote-seed-test",
    version: "0.0.0",
    displayName: "Remote seeds",
    description: "test",
    skill: { sourceDir: "skill", installName: "x" },
    viewer: { watchPatterns: ["**/*.json"], serveDir: "." },
    init: {
      seedFiles: { "modes/x/seed/pip/": "pip/", "modes/x/seed/bad/": "bad/" },
      remoteSeeds: { "modes/x/seed/pip/": goodPin, "modes/x/seed/bad/": badPin },
    },
  } as unknown as ModeManifest;

  server = await startServer({
    port: PORT,
    workspace: ws,
    watchPatterns: ["**/*.json"],
    modeManifest: manifest,
    modeSourceDir: join(base, "mode"),
    // Nothing of either seed exists here: remote seeds need no package files.
    seedBase: join(base, "package"),
    stateDir: join(ws, ".pneuma"),
  });
});

afterAll(() => {
  (server as { server?: { stop?: (force?: boolean) => void } } | undefined)?.server?.stop?.(true);
  cdn?.stop(true);
  if (previousHome === undefined) delete process.env.HOME;
  else process.env.HOME = previousHome;
  rmSync(base, { recursive: true, force: true });
});

const listed = async () =>
  ((await (await api("/api/seeds/list")).json()) as { seeds: { sourceKey: string; downloadBytes?: number }[] }).seeds;

describe("remote seeds", () => {
  test("an uncached remote seed is listed with its download size", async () => {
    const pip = (await listed()).find((s) => s.sourceKey === "modes/x/seed/pip/");
    expect(pip?.downloadBytes).toBe(goodPin.size);
  });

  test("the first pick downloads, verifies and copies the seed byte for byte", async () => {
    const res = await apply("modes/x/seed/pip/");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { files: string[] };
    expect(body.files.sort()).toEqual(["pip/motions/walk/f0.png", "pip/project.json"]);
    expect(readFileSync(join(ws, "pip", "project.json"), "utf-8")).toBe('{"name":"pip"}\n');
    expect([...readFileSync(join(ws, "pip", "motions", "walk", "f0.png"))]).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0, 1, 2, 0xff, 0xfe,
    ]);
    // The cache's completion record sits beside the entry and is not copied.
    const cache = seedCacheRoot(home);
    expect(existsSync(join(cache, goodPin.sha256))).toBe(true);
    expect(existsSync(join(cache, `${goodPin.sha256}.json`))).toBe(true);
    expect(readdirSync(join(ws, "pip")).sort()).toEqual(["motions", "project.json"]);
    expect(hits.get("/pip.tar.gz")).toBe(1);
  });

  test("a cached seed is applied again without downloading and lists no size", async () => {
    rmSync(join(ws, "pip"), { recursive: true, force: true });
    const res = await apply("modes/x/seed/pip/");
    expect(res.status).toBe(200);
    expect(existsSync(join(ws, "pip", "project.json"))).toBe(true);
    expect(hits.get("/pip.tar.gz")).toBe(1);
    const pip = (await listed()).find((s) => s.sourceKey === "modes/x/seed/pip/");
    expect(pip?.downloadBytes).toBeUndefined();
  });

  test("an archive that is not the pinned bytes is refused and leaves nothing", async () => {
    const res = await apply("modes/x/seed/bad/");
    expect(res.status).toBe(502);
    const body = (await res.json()) as { ok: boolean; code: string; error: string };
    expect(body.ok).toBe(false);
    expect(body.code).toBe("checksum-mismatch");
    expect(body.error).toContain("SHA-256");
    expect(existsSync(join(ws, "bad"))).toBe(false);
    const cache = seedCacheRoot(home);
    expect(readdirSync(cache).sort()).toEqual([goodPin.sha256, `${goodPin.sha256}.json`].sort());
  });
});
