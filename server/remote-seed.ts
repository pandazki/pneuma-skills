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
 *       .tmp-<sha12>-<token>/      ← staging, removed on every exit path
 *
 * The rename of a fully extracted and screened staging directory to
 * `<sha256>/` is the commit: a directory under that name was complete when it
 * appeared, so its existence is the whole completion signal and nothing ever
 * deletes or replaces it. That is what makes the cache safe across processes —
 * every session runs its own server, and two of them may fill the same entry
 * at once. Whichever rename lands first wins; the other process finds the
 * name taken, discards its own staging copy and uses the winner's, which holds
 * the same bytes because the name is their SHA-256. A new seed version is a
 * new pin and a new directory. Old entries are not pruned — each is one
 * seed's size and is reused by every later session.
 */

import { mkdirSync, renameSync, rmSync, statSync } from "node:fs";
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

/** `~/.pneuma/seed-cache`, reading HOME at call time (Bun caches `homedir()`). */
export function seedCacheRoot(home?: string): string {
  const base = home ?? process.env.HOME ?? process.env.USERPROFILE ?? homedir();
  return join(base, ".pneuma", "seed-cache");
}

/** The cache entry for this pin when it exists (and so is complete), else null. */
export function cachedRemoteSeed(archive: RemoteSeedArchive, cacheRoot = seedCacheRoot()): string | null {
  const dir = join(cacheRoot, archive.sha256);
  return statSync(dir, { throwIfNoEntry: false })?.isDirectory() ? dir : null;
}

export interface EnsureRemoteSeedOptions {
  /** Defaults to {@link seedCacheRoot}. */
  cacheRoot?: string;
  signal?: AbortSignal;
}

/** One download per archive at a time within this process (across processes, see the header). */
const inFlight = new Map<string, Promise<string>>();

/**
 * The directory holding this seed's files — from the cache when it is
 * already there, otherwise downloaded, verified and unpacked first.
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
  const token = `${process.pid.toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const staging = join(cacheRoot, `.tmp-${archive.sha256.slice(0, 12)}-${token}`);
  const archivePath = `${staging}.tar.gz`;
  const finalDir = join(cacheRoot, archive.sha256);

  try {
    await downloadPinnedArchive(subject, archive, archivePath, signal ? { signal } : {});
    await screenArchiveMembers(subject, archivePath, archive.url);
    mkdirSync(staging, { recursive: true });
    await extractPinnedArchive(subject, archivePath, staging, archive.url);
    screenExtractedTree(subject, staging, archive.url);

    try {
      renameSync(staging, finalDir);
    } catch (err) {
      // Another process committed the same pin first (POSIX: ENOTEMPTY /
      // EEXIST; Windows: EPERM). Its entry is these bytes; ours is discarded
      // in `finally`. Any other rename failure is a real error.
      if (cachedRemoteSeed(archive, cacheRoot)) return finalDir;
      throw err;
    }
    return finalDir;
  } finally {
    discard(archivePath);
    discard(staging);
  }
}

/** Remove a temp path, never letting the removal become the reported failure. */
function discard(path: string): void {
  try {
    rmSync(path, { recursive: true, force: true });
  } catch {
    /* cleanup must not mask the error it runs after */
  }
}
