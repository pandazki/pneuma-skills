// scripts/smoke-papercraft.ts — local end-to-end smoke harness for papercraft in the player.
//
// Materializes a TWO-checkpoint play package from the shipped seeds and serves it
// alongside the player build from ONE origin: the content service worker
// (`public/player-content-sw.js`) only intercepts same-origin `/content/*`, so a
// package served from anywhere else bypasses the layer under test.
//
//   checkpoint 1  Lantern Harbour alone, as `init.seedFiles` lays it out
//                 (`lantern-harbour/`: papercraft.json, spec.md, index.html,
//                 scene.js, harness.js, kit/, three review frames)
//   checkpoint 2  the Autumn Countryside project added beside it
//                 (`countryside/`), so the timeline crosses a project switch
//
// What this exercises that a unit test cannot: the viewer reads papercraft.json
// and spec.md as text, but the stage is an iframe on
// `/content/<project>/index.html` whose harness, kit and scene modules all load
// through the service worker, with three.js from the jsdelivr import map. The
// bridge inside the page has to announce itself and the clock has to answer
// with no server behind it.
//
// Needs: `dist-player/` (bunx vite build --config vite.player.config.ts).
//
// Open: http://localhost:18127/player.html?pkg=/plays/papercraft-smoke
// (PAPERCRAFT_SMOKE_PORT overrides the port.)
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { initShadowGit, enqueueCheckpoint } from "../server/shadow-git.js";
import { materializePlayPackage } from "../server/play-export.js";
import type { CheckpointManifest, PlayPackageIndex } from "../core/types/play-package.js";

/** Repo root, derived from this file rather than cwd, so the harness runs from anywhere. */
const repoRoot = resolve(import.meta.dir, "..");
const PORT = Number(process.env.PAPERCRAFT_SMOKE_PORT ?? 18127);
const PACKAGE_ID = "papercraft-smoke";

const distPlayer = join(repoRoot, "dist-player");
if (!existsSync(join(distPlayer, "player.html"))) {
  console.error(
    "[smoke] dist-player/player.html missing — build the player first:\n" +
      "        bunx vite build --config vite.player.config.ts",
  );
  process.exit(1);
}

const serveRoot = mkdtempSync(join(tmpdir(), "smoke-papercraft-serve-"));
const ws = mkdtempSync(join(tmpdir(), "smoke-papercraft-ws-"));
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  rmSync(serveRoot, { recursive: true, force: true });
  rmSync(ws, { recursive: true, force: true });
}
process.on("exit", cleanup);
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.on(signal, () => {
    cleanup();
    process.exit(0);
  });
}

function fail(message: string): never {
  console.error(`[smoke] ${message}`);
  process.exit(1);
}

mkdirSync(join(serveRoot, "plays"), { recursive: true });
cpSync(distPlayer, serveRoot, { recursive: true });

mkdirSync(join(ws, ".pneuma"), { recursive: true });
await initShadowGit(ws);
cpSync(join(repoRoot, "modes/papercraft/seed/lantern-harbour"), join(ws, "lantern-harbour"), { recursive: true });
await enqueueCheckpoint(ws, 1);
cpSync(join(repoRoot, "modes/papercraft/seed/countryside"), join(ws, "countryside"), { recursive: true });
await enqueueCheckpoint(ws, 2);

writeFileSync(
  join(ws, ".pneuma", "session.json"),
  JSON.stringify({ sessionId: PACKAGE_ID, mode: "papercraft", backendType: "claude-code", createdAt: Date.now() }),
);
const turn = (id: string, user: string, reply: string, at: number) => [
  { type: "user_message", content: user, timestamp: at, id: `u${id}` },
  {
    type: "assistant",
    message: {
      id: `a${id}`,
      role: "assistant",
      content: [{ type: "text", text: reply }],
      model: "fixture",
      stop_reason: "end_turn",
    },
    timestamp: at + 500,
  },
  { type: "result", data: { num_turns: 1 } },
];
writeFileSync(
  join(ws, ".pneuma", "history.json"),
  JSON.stringify([
    ...turn(
      "1",
      "A harbour at dusk where the lanterns come on one by one. A 12-second film, 16:9 and 9:16.",
      "Lantern Harbour is built: the quay rises row by row from 0.9 s, the camera glides to the lighthouse while the light falls from gold to dusk, and the lanterns light left to right from 6.4 s. Three review frames are saved.",
      1000,
    ),
    ...turn(
      "2",
      "Add the upstream countryside example beside it so I can compare.",
      "Autumn Countryside is in its own project folder now; switch between the two from the project picker.",
      2000,
    ),
  ]),
);

const out = join(serveRoot, "plays", PACKAGE_ID);
const res = await materializePlayPackage(ws, {
  output: out,
  title: "Lantern Harbour — a pop-up paper film (papercraft)",
  importUrl: "https://example.invalid/histories/papercraft.tar.gz",
});

const checkpoints = res.index.manifest.checkpoints.filter((c) => c.hash);
if (checkpoints.length !== 2) fail(`expected 2 checkpoints, got ${checkpoints.length}`);
const trees = checkpoints.map(
  (c) => JSON.parse(readFileSync(join(out, "checkpoints", `${c.hash}.json`), "utf8")) as CheckpointManifest,
);
const paths = trees.map((t) => new Set(t.files.map((f) => f.path)));
if ([...paths[0]].some((p) => p.startsWith("countryside/"))) fail("checkpoint 1 already carries countryside/");
for (const p of [
  "lantern-harbour/papercraft.json",
  "lantern-harbour/index.html",
  "lantern-harbour/scene.js",
  "lantern-harbour/harness.js",
  "lantern-harbour/kit/pneuma-bridge.js",
  "lantern-harbour/frames/02-quay.png",
  "countryside/papercraft.json",
  "countryside/scene.js",
]) {
  if (!paths[1].has(p)) fail(`checkpoint 2 is missing ${p}`);
}
console.log(
  "[smoke] papercraft-smoke:",
  res.index.id,
  "supported:",
  res.index.supported,
  "checkpoints:",
  res.checkpointCount,
  `(${trees.map((t) => t.files.length).join(" → ")} files)`,
  "blobs:",
  res.blobCount,
  "bytes:",
  res.totalBytes,
);

// Before papercraft is whitelisted the exporter stamps `supported: false`; the
// shell's `isPackagePlayable` trusts a positive stamp on purpose ("loadMode
// still arbitrates"), so forcing it is the sanctioned way through, as in
// smoke-sticker.ts. Once the mode is in WEB_PLAYER_SUPPORTED_MODES this is skipped.
if (!res.index.supported) {
  const forced: PlayPackageIndex = { ...res.index, supported: true };
  writeFileSync(join(out, "play.json"), JSON.stringify(forced));
  console.log(`[smoke] forced supported:true — "${res.index.mode}" is not in WEB_PLAYER_SUPPORTED_MODES yet`);
}

Bun.serve({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    let p = decodeURIComponent(url.pathname);
    if (p === "/") p = "/player.html";
    if (p.split("/").includes("..")) return new Response("invalid path", { status: 400 });
    const file = Bun.file(join(serveRoot, p));
    if (await file.exists()) return new Response(file);
    if (p.startsWith("/s/")) return new Response(Bun.file(join(serveRoot, "player.html")));
    return new Response("not found", { status: 404 });
  },
});
console.log(`[smoke] package: ${out}`);
console.log(`[smoke] serving http://localhost:${PORT}/player.html?pkg=/plays/${PACKAGE_ID}`);
