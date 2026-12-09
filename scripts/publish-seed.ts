#!/usr/bin/env bun
/**
 * publish-seed — pack one seed directory as a content-addressed archive,
 * upload it to the CDN, and print the `init.remoteSeeds` pin for it.
 *
 *   bun scripts/publish-seed.ts <seed dir> --mode sprite --name pip [--dry-run] [--out <dir>]
 *
 * The archive holds the directory's files relative to the directory itself
 * (`./project.json`, `./motions/…`), staged with fixed mtimes and a zeroed
 * gzip timestamp so the same tree packs to the same bytes. Its key carries
 * the SHA-256 — `official/seeds/<mode>/<name>-<sha256>.tar.gz` — so a key is
 * never overwritten with other bytes: an existing key is skipped, and a
 * changed seed is a new key and a new pin. Unlike catalog archives, seed
 * archives are not tied to a core release and stay valid across them.
 *
 * Paste the printed pin into the mode manifest:
 *
 *   init.remoteSeeds["modes/sprite/seed/pip/"] = { url, size, sha256 }
 *
 * Uploads need ~/.pneuma/r2.json.
 */

import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

import type { RemoteSeedArchive } from "../core/types/mode-manifest.js";
import { checkR2KeyExists, loadCredentials, uploadToR2 } from "../snapshot/r2.js";
import {
  clearGzipTimestamp,
  DEFAULT_PUBLIC_BASE_URL,
  normalizeDirTimes,
  OFFICIAL_PREFIX,
  sha256OfFile,
  stageTree,
} from "./publish-modes.js";

const SAFE_SEGMENT = /^[a-z0-9][a-z0-9._-]*$/;

export function seedArchiveKey(mode: string, name: string, sha256: string): string {
  return `${OFFICIAL_PREFIX}/seeds/${mode}/${name}-${sha256}.tar.gz`;
}

export interface PackedSeed {
  archivePath: string;
  size: number;
  sha256: string;
  /** Bytes of the staged files. */
  unpackedSize: number;
}

/** Stage `seedDir` (no symlinks, no dev leftovers) and pack it deterministically. */
export async function packSeed(seedDir: string, outPath: string): Promise<PackedSeed> {
  const stage = mkdtempSync(join(tmpdir(), "pneuma-seed-stage-"));
  try {
    const unpackedSize = stageTree(seedDir, stage, new Set());
    normalizeDirTimes(stage);
    const proc = Bun.spawn(["tar", "czf", outPath, "-C", stage, "."], { stdout: "pipe", stderr: "pipe" });
    const [stderr, code] = await Promise.all([new Response(proc.stderr).text(), proc.exited]);
    if (code !== 0) throw new Error(`tar czf failed (exit ${code}): ${stderr.trim()}`);
    clearGzipTimestamp(outPath);
    return { archivePath: outPath, size: statSync(outPath).size, sha256: await sha256OfFile(outPath), unpackedSize };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

interface Args {
  dir?: string;
  mode?: string;
  name?: string;
  out?: string;
  baseUrl?: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`${arg} needs a value`);
      return value;
    };
    if (arg === "--mode") args.mode = next();
    else if (arg === "--name") args.name = next();
    else if (arg === "--out") args.out = next();
    else if (arg === "--base-url") args.baseUrl = next();
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg.startsWith("--")) throw new Error(`unknown argument: ${arg}`);
    else if (!args.dir) args.dir = arg;
    else throw new Error(`unexpected argument: ${arg}`);
  }
  return args;
}

export async function main(argv: string[]): Promise<number> {
  let args: Args;
  try {
    args = parseArgs(argv);
  } catch (error) {
    console.error(`[publish-seed] ${(error as Error).message}`);
    return 2;
  }
  if (!args.dir || !args.mode) {
    console.error("Usage: bun scripts/publish-seed.ts <seed dir> --mode <mode> [--name <name>] [--dry-run] [--out <dir>]");
    return 2;
  }
  const dir = resolve(args.dir);
  const name = args.name ?? basename(dir);
  if (!SAFE_SEGMENT.test(args.mode) || !SAFE_SEGMENT.test(name)) {
    console.error(`[publish-seed] mode and name must match ${SAFE_SEGMENT}`);
    return 2;
  }
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
    console.error(`[publish-seed] not a directory: ${dir}`);
    return 2;
  }

  const outDir = resolve(args.out ?? mkdtempSync(join(tmpdir(), "pneuma-seed-")));
  const packed = await packSeed(dir, join(outDir, `${name}.tar.gz`));
  const key = seedArchiveKey(args.mode, name, packed.sha256);
  const baseUrl = (args.baseUrl ?? DEFAULT_PUBLIC_BASE_URL).replace(/\/$/, "");
  const pin: RemoteSeedArchive = { url: `${baseUrl}/${key}`, size: packed.size, sha256: packed.sha256 };
  const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;
  console.error(`[publish-seed] ${args.mode}/${name}: ${mb(packed.unpackedSize)} → ${mb(packed.size)} (${packed.archivePath})`);

  if (!args.dryRun) {
    const creds = loadCredentials();
    if (!creds) {
      console.error("[publish-seed] no R2 credentials at ~/.pneuma/r2.json — use --dry-run to only pack");
      return 1;
    }
    if (await checkR2KeyExists(key, creds)) {
      console.error(`[publish-seed] ${key} already holds these bytes — skipped`);
    } else {
      await uploadToR2(packed.archivePath, key, creds);
      console.error(`[publish-seed] uploaded ${pin.url}`);
    }
  }
  console.log(JSON.stringify(pin, null, 2));
  return 0;
}

if (import.meta.main) {
  process.exit(await main(process.argv.slice(2)));
}
