/**
 * The seed cache is shared by every session server on the machine, so it has
 * to stay correct when several processes fill the same entry at once — and a
 * download must stop at the pinned size even when the server sends no
 * Content-Length.
 *
 * The concurrency case runs real child processes: the in-process dedupe in
 * `ensureRemoteSeed` cannot see another process, and the original
 * record-beside-the-directory design failed here with ENOTEMPTY / EEXIST and
 * with one process deleting an entry another had just returned.
 */

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { PinnedArchiveError } from "../../core/pinned-archive.js";
import type { RemoteSeedArchive } from "../../core/types/mode-manifest.js";
import { ensureRemoteSeed } from "../remote-seed.js";

const MODULE = resolve(import.meta.dir, "../remote-seed.ts");
const FILES = 400;

let base: string;
let cdn: ReturnType<typeof Bun.serve>;
let pin: RemoteSeedArchive;
let floodPin: RemoteSeedArchive;

beforeAll(() => {
  base = realpathSync(mkdtempSync(join(tmpdir(), "pneuma-seed-cache-")));
  const seedDir = join(base, "src");
  mkdirSync(seedDir, { recursive: true });
  // Enough files that extraction and the rename window are not instantaneous.
  for (let i = 0; i < FILES; i++) writeFileSync(join(seedDir, `f${i}.txt`), `file ${i}\n`.repeat(50));
  const archivePath = join(base, "seed.tar.gz");
  const tar = Bun.spawnSync(["tar", "czf", archivePath, "-C", seedDir, "."]);
  if (tar.exitCode !== 0) throw new Error(`tar failed: ${tar.stderr}`);
  const bytes = readFileSync(archivePath);

  cdn = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/seed.tar.gz") return new Response(bytes);
      if (path === "/flood.tar.gz") {
        // Chunked: no Content-Length, and far more than the pin allows.
        let sent = 0;
        return new Response(
          new ReadableStream({
            pull(controller) {
              if (sent >= 64) return controller.close();
              sent++;
              controller.enqueue(new Uint8Array(1 << 20));
            },
          }),
        );
      }
      return new Response("missing", { status: 404 });
    },
  });
  const origin = `http://127.0.0.1:${cdn.port}`;
  pin = { url: `${origin}/seed.tar.gz`, size: bytes.length, sha256: new Bun.CryptoHasher("sha256").update(bytes).digest("hex") };
  floodPin = { url: `${origin}/flood.tar.gz`, size: 1000, sha256: "b".repeat(64) };
});

afterAll(() => {
  cdn?.stop(true);
  rmSync(base, { recursive: true, force: true });
});

describe("seed cache across processes", () => {
  test("several processes filling one entry at once all get a complete directory", async () => {
    for (let round = 0; round < 4; round++) {
      const cacheRoot = join(base, `cache-${round}`);
      const script = `
        const { ensureRemoteSeed } = await import(${JSON.stringify(MODULE)});
        const { readdirSync } = await import("node:fs");
        const dir = await ensureRemoteSeed({ mode: "t", key: "s/" }, ${JSON.stringify(pin)}, { cacheRoot: ${JSON.stringify(cacheRoot)} });
        // Read it the way the copier would, right after it was returned.
        console.log(readdirSync(dir).length);
      `;
      const procs = Array.from({ length: 3 }, () =>
        Bun.spawn([process.execPath, "-e", script], { stdout: "pipe", stderr: "pipe" }),
      );
      const results = await Promise.all(
        procs.map(async (p) => ({
          code: await p.exited,
          out: (await new Response(p.stdout).text()).trim(),
          err: (await new Response(p.stderr).text()).trim(),
        })),
      );
      for (const r of results) expect({ code: r.code, out: r.out, err: r.err }).toEqual({ code: 0, out: String(FILES), err: "" });
      // One entry, no staging debris.
      expect(readdirSync(cacheRoot)).toEqual([pin.sha256]);
      expect(readdirSync(join(cacheRoot, pin.sha256)).length).toBe(FILES);
    }
  }, 60_000);

  test("an entry another process committed first is kept, not replaced", async () => {
    const cacheRoot = join(base, "cache-kept");
    // As if another process won the rename while this one was still extracting.
    const theirs = join(cacheRoot, pin.sha256);
    mkdirSync(theirs, { recursive: true });
    writeFileSync(join(theirs, "marker"), "theirs");
    const dir = await ensureRemoteSeed({ mode: "t", key: "s/" }, pin, { cacheRoot });
    expect(dir).toBe(theirs);
    expect(readFileSync(join(theirs, "marker"), "utf-8")).toBe("theirs");
    expect(readdirSync(cacheRoot)).toEqual([pin.sha256]);
  });
});

describe("pinned size", () => {
  test("a chunked response that runs past the pin stops at the pin, not at the end of the stream", async () => {
    const cacheRoot = join(base, "cache-flood");
    let error: unknown;
    try {
      await ensureRemoteSeed({ mode: "t", key: "flood/" }, floodPin, { cacheRoot });
    } catch (err) {
      error = err;
    }
    expect(error).toBeInstanceOf(PinnedArchiveError);
    expect((error as PinnedArchiveError).code).toBe("size-mismatch");
    expect((error as PinnedArchiveError).message).toContain("more than the 1000 bytes");
    // Nothing left behind, and the 64 MiB never reached the disk.
    expect(existsSync(cacheRoot) ? readdirSync(cacheRoot) : []).toEqual([]);
    expect(existsSync(join(cacheRoot, floodPin.sha256)) && statSync(join(cacheRoot, floodPin.sha256)).isDirectory()).toBe(false);
  });
});
