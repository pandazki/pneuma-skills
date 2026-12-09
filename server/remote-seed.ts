/**
 * Remote seeds — make a CDN-hosted seed directory (`init.remoteSeeds`)
 * available on disk so the ordinary seed copier can apply it.
 *
 * The archive is fetched through the same pinned-archive pipeline as a
 * catalog mode (size + SHA-256, member-name screen, plain-file-tree screen)
 * and unpacked into a cache shared by every session:
 *
 *     ~/.pneuma/seed-cache/
 *       <sha256>/                  ← the seed directory's files, copied as-is
 *       <sha256>.json              ← completion record, written LAST
 *       .tmp-<sha12>-<token>/      ← staging, removed on every exit path
 *
 * The record sits beside the directory, not in it, because the seed copier
 * copies everything inside. The directory name is the archive's SHA-256, so a cache entry can never
 * describe other bytes: a new seed version is a new pin and a new directory.
 * Only the record marks an entry complete; a directory without one (an
 * interrupted install) is replaced, never read. Old entries are not pruned —
 * each is one seed's size and is reused by every later session.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import {
  downloadPinnedArchive,
  extractPinnedArchive,
  type PinnedArchiveSubject,
  screenArchiveMembers,
  screenExtractedTree,
} from "../core/pinned-archive.js";
import type { RemoteSeedArchive } from "../core/types/mode-manifest.js";

interface SeedCacheRecord {
  sha256: string;
  url: string;
  installedAt: string;
}

/** `~/.pneuma/seed-cache`, reading HOME at call time (Bun caches `homedir()`). */
export function seedCacheRoot(home?: string): string {
  const base = home ?? process.env.HOME ?? process.env.USERPROFILE ?? homedir();
  return join(base, ".pneuma", "seed-cache");
}

/** The cache entry for this pin when it is complete, else null. */
export function cachedRemoteSeed(archive: RemoteSeedArchive, cacheRoot = seedCacheRoot()): string | null {
  const dir = join(cacheRoot, archive.sha256);
  try {
    const record = JSON.parse(readFileSync(recordPath(cacheRoot, archive), "utf-8")) as SeedCacheRecord;
    return record.sha256 === archive.sha256 && existsSync(dir) ? dir : null;
  } catch {
    return null;
  }
}

export interface EnsureRemoteSeedOptions {
  /** Defaults to {@link seedCacheRoot}. */
  cacheRoot?: string;
  signal?: AbortSignal;
}

/** One download per archive at a time within this process. */
const inFlight = new Map<string, Promise<string>>();

/**
 * The directory holding this seed's files — from the cache when it is
 * already complete, otherwise downloaded, verified and unpacked first.
 *
 * `label` only names the seed in error messages (`sprite seed "pip/"`).
 * Throws `PinnedArchiveError` for every archive-level failure; nothing
 * partial is left in the cache.
 */
export function ensureRemoteSeed(
  label: { mode: string; key: string },
  archive: RemoteSeedArchive,
  opts: EnsureRemoteSeedOptions = {},
): Promise<string> {
  const cacheRoot = opts.cacheRoot ?? seedCacheRoot();
  const cached = cachedRemoteSeed(archive, cacheRoot);
  if (cached) return Promise.resolve(cached);

  const flightKey = join(cacheRoot, archive.sha256);
  const pending = inFlight.get(flightKey);
  if (pending) return pending;
  const run = installRemoteSeed(label, archive, cacheRoot, opts.signal).finally(() => {
    inFlight.delete(flightKey);
  });
  inFlight.set(flightKey, run);
  return run;
}

async function installRemoteSeed(
  label: { mode: string; key: string },
  archive: RemoteSeedArchive,
  cacheRoot: string,
  signal?: AbortSignal,
): Promise<string> {
  const subject: PinnedArchiveSubject = {
    name: label.key,
    pin: `${label.mode} seed ${JSON.stringify(label.key)}`,
    pinnedBy: `the ${label.mode} manifest`,
    kind: "A seed archive",
  };
  mkdirSync(cacheRoot, { recursive: true });
  const token = Math.random().toString(36).slice(2, 10);
  const staging = join(cacheRoot, `.tmp-${archive.sha256.slice(0, 12)}-${token}`);
  const archivePath = `${staging}.tar.gz`;
  const finalDir = join(cacheRoot, archive.sha256);

  try {
    await downloadPinnedArchive(subject, archive, archivePath, signal ? { signal } : {});
    await screenArchiveMembers(subject, archivePath, archive.url);
    mkdirSync(staging, { recursive: true });
    await extractPinnedArchive(subject, archivePath, staging, archive.url);
    screenExtractedTree(subject, staging, archive.url);

    // Another process may have completed the same pin meanwhile; its entry
    // is the same bytes, so keep it. An entry without a record is debris.
    const raced = cachedRemoteSeed(archive, cacheRoot);
    if (raced) return raced;
    rmSync(recordPath(cacheRoot, archive), { force: true });
    rmSync(finalDir, { recursive: true, force: true });
    renameSync(staging, finalDir);

    const record: SeedCacheRecord = {
      sha256: archive.sha256,
      url: archive.url,
      installedAt: new Date().toISOString(),
    };
    // Created, never overwritten: the record is what marks the entry complete.
    writeFileSync(recordPath(cacheRoot, archive), `${JSON.stringify(record, null, 2)}\n`, {
      encoding: "utf-8",
      flag: "wx",
    });
    return finalDir;
  } catch (err) {
    // A rename that landed without its record must not look installed later.
    if (existsSync(finalDir) && !cachedRemoteSeed(archive, cacheRoot)) {
      discard(finalDir);
    }
    throw err;
  } finally {
    discard(archivePath);
    discard(staging);
  }
}

function recordPath(cacheRoot: string, archive: RemoteSeedArchive): string {
  return join(cacheRoot, `${archive.sha256}.json`);
}

/** Remove a temp path, never letting the removal become the reported failure. */
function discard(path: string): void {
  try {
    rmSync(path, { recursive: true, force: true });
  } catch {
    /* cleanup must not mask the error it runs after */
  }
}
