/**
 * Rules for `InitConfig.remoteSeeds` — seed directories that live on the CDN
 * as pinned archives instead of inside the mode package.
 *
 * One authority for what a valid pin is, read by the seed apply route before
 * it fetches anything and by the manifest contract test for every first-party
 * mode, so a malformed pin fails in CI rather than when a user clicks a card.
 */

import type { InitConfig, RemoteSeedArchive } from "./types/mode-manifest.js";

const SHA256_RE = /^[0-9a-f]{64}$/;

/** Why this one pin is unusable, or null when it is well-formed. */
export function remoteSeedProblem(
  key: string,
  archive: RemoteSeedArchive,
  seedFiles: Record<string, string> | undefined,
): string | null {
  if (!seedFiles || !(key in seedFiles)) return `remote seed ${key} is not a seedFiles key`;
  if (!key.endsWith("/")) return `remote seed ${key} must be a directory key (ending in "/")`;
  if (key.includes("{{")) return `remote seed ${key} cannot use {{…}} tokens: its archive is one fixed tree`;
  if (seedFiles[key]!.startsWith("_")) return `remote seed ${key} cannot be a framework-managed ("_") seed`;
  let url: URL;
  try {
    url = new URL(archive.url);
  } catch {
    return `remote seed ${key} has an invalid url: ${archive.url}`;
  }
  // Plain http only for a loopback server (tests, local publishing checks).
  const loopback = url.hostname === "127.0.0.1" || url.hostname === "localhost" || url.hostname === "[::1]";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    return `remote seed ${key} must be served over https: ${archive.url}`;
  }
  if (!Number.isSafeInteger(archive.size) || archive.size <= 0) {
    return `remote seed ${key} needs a positive byte size, got ${archive.size}`;
  }
  if (!SHA256_RE.test(archive.sha256)) return `remote seed ${key} needs a lower-case hex sha256`;
  return null;
}

/** Every problem with a manifest's remote seed pins; empty when all are usable. */
export function remoteSeedProblems(init: Pick<InitConfig, "seedFiles" | "remoteSeeds"> | undefined): string[] {
  const problems: string[] = [];
  for (const [key, archive] of Object.entries(init?.remoteSeeds ?? {})) {
    const problem = remoteSeedProblem(key, archive, init?.seedFiles);
    if (problem) problems.push(problem);
  }
  return problems;
}
