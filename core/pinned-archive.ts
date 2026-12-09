/**
 * Pinned archives — fetch a `.tar.gz` whose URL, byte size and SHA-256 are
 * pinned by something that ships inside this package, and unpack it only
 * after proving it is that archive and a plain file tree.
 *
 * Two pinners use it today, with the same rules:
 *
 * - the mode catalog (`modes/catalog.json` → `core/mode-catalog.ts`), for a
 *   catalog mode's package;
 * - a mode manifest's `init.remoteSeeds` (→ `server/remote-seed.ts`), for seed
 *   content too large to travel inside the mode package.
 *
 * The pipeline is download → verify size and SHA-256 → screen member names →
 * extract → screen the extracted tree. Each step throws a
 * {@link PinnedArchiveError} whose code names a different fix; callers map
 * it onto their own error type and own every cleanup and completion record.
 *
 * An archive is untrusted input, including one served from our own CDN: the
 * SHA-256 pin proves the bytes are the ones the pinner names, not that a
 * publisher built them from this repository. So member names are checked
 * before `tar` is allowed to act on them, and the extracted tree is checked
 * before any code follows a path inside it.
 */

import { lstatSync, readdirSync, type Stats } from "node:fs";
import { join } from "node:path";

/** Where an archive lives and which bytes it must be. */
export interface PinnedArchive {
  /** Absolute `https:` URL (tests serve `http://127.0.0.1`). */
  url: string;
  /** Exact byte size of the `.tar.gz`. */
  size: number;
  /** Lower-case hex SHA-256 of the `.tar.gz`. */
  sha256: string;
}

/** The archive-level failures. Each code names a different fix. */
export type PinnedArchiveErrorCode =
  /** The request never produced a response (offline, DNS, TLS). */
  | "network"
  /** The server answered with a non-2xx status. */
  | "http"
  /** The caller's `AbortSignal` fired. */
  | "aborted"
  /** Declared size and received bytes disagree — truncated or replaced archive. */
  | "size-mismatch"
  /** The bytes arrived intact but are not the archive the pinner names. */
  | "checksum-mismatch"
  /** `tar` refused the archive. */
  | "extract-failed"
  /**
   * A member that is absolute, walks up with `..`, is a symlink, a hard link,
   * a device node, carries a name the caller reserves, or cannot be inspected.
   */
  | "unsafe-archive";

export class PinnedArchiveError extends Error {
  readonly code: PinnedArchiveErrorCode;
  readonly url: string;

  constructor(code: PinnedArchiveErrorCode, message: string, url: string) {
    super(message);
    this.name = "PinnedArchiveError";
    this.code = code;
    this.url = url;
  }
}

/** How the messages name the archive and who pinned it. */
export interface PinnedArchiveSubject {
  /** Short name, quoted in messages: `"sprite"`, `"pip"`. */
  name: string;
  /** What the pin is for: `sprite@0.8.2`, `sprite seed "pip"`. */
  pin: string;
  /** Who pins it: `this release's catalog`, `the sprite manifest`. */
  pinnedBy: string;
  /** Sentence subject for what the archive should be: `A mode package`. */
  kind: string;
  /**
   * File names the caller writes into the unpacked tree itself (its
   * completion record); an archive carrying one at any depth is refused.
   */
  reservedNames?: readonly string[];
}

export interface PinnedArchiveProgress {
  /** Bytes downloaded so far. */
  received: number;
  /** Total bytes, from the pin (not from the response headers). */
  total: number;
}

export interface DownloadOptions {
  signal?: AbortSignal;
  onProgress?: (p: PinnedArchiveProgress) => void;
}

function errText(err: unknown): string {
  if (err instanceof Error) {
    const cause = (err as { cause?: unknown }).cause;
    const causeText = cause instanceof Error ? ` (${cause.message})` : "";
    return `${err.message}${causeText}`;
  }
  return String(err);
}

function isAbort(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
}

/**
 * Stream `archive.url` to `archivePath`, refusing it unless its size and
 * SHA-256 are the pinned ones. A failure may leave a partial file at
 * `archivePath`; the caller removes it.
 */
export async function downloadPinnedArchive(
  subject: PinnedArchiveSubject,
  archive: PinnedArchive,
  archivePath: string,
  opts: DownloadOptions = {},
): Promise<void> {
  const { name, pin, pinnedBy } = subject;
  const { url, size, sha256 } = archive;

  let response: Response;
  try {
    response = await fetch(url, opts.signal ? { signal: opts.signal } : {});
  } catch (err) {
    if (isAbort(err, opts.signal)) {
      throw new PinnedArchiveError("aborted", `Download of "${name}" was cancelled (${url}).`, url);
    }
    throw new PinnedArchiveError(
      "network",
      `Could not reach ${url} to download "${name}": ${errText(err)}`,
      url,
    );
  }

  if (!response.ok) {
    throw new PinnedArchiveError(
      "http",
      `${url} returned HTTP ${response.status} ${response.statusText}. ` +
        `${capitalize(pinnedBy)} pins ${pin}; the archive is missing or unreadable at that URL.`,
      url,
    );
  }

  // Cheapest possible mismatch check: refuse before streaming a body whose
  // declared length already disagrees with the pin.
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > 0 && declared !== size) {
    throw new PinnedArchiveError(
      "size-mismatch",
      `${url} is ${declared} bytes but ${pinnedBy} pins ${size} for ${pin}. ` +
        `The archive was replaced or truncated; nothing was installed.`,
      url,
    );
  }

  const hasher = new Bun.CryptoHasher("sha256");
  const writer = Bun.file(archivePath).writer();
  let received = 0;
  try {
    const body = response.body;
    if (!body) {
      throw new PinnedArchiveError("network", `${url} returned an empty body.`, url);
    }
    for await (const chunk of body as unknown as AsyncIterable<Uint8Array>) {
      received += chunk.byteLength;
      // Without a Content-Length (a chunked response) the early check above
      // never ran; stop at the first byte past the pin instead of writing
      // whatever the server keeps sending to disk.
      if (received > size) {
        throw new PinnedArchiveError(
          "size-mismatch",
          `${url} sent more than the ${size} bytes ${pinnedBy} pins for ${pin}. ` +
            `The archive was replaced; nothing was installed.`,
          url,
        );
      }
      hasher.update(chunk);
      writer.write(chunk);
      opts.onProgress?.({ received, total: size });
    }
    await writer.end();
  } catch (err) {
    try {
      writer.end();
    } catch {
      /* writer already failed */
    }
    if (err instanceof PinnedArchiveError) throw err;
    if (isAbort(err, opts.signal)) {
      throw new PinnedArchiveError(
        "aborted",
        `Download of "${name}" was cancelled after ${received} of ${size} bytes (${url}). Nothing was installed.`,
        url,
      );
    }
    throw new PinnedArchiveError(
      "network",
      `Download of "${name}" failed after ${received} of ${size} bytes (${url}): ${errText(err)}`,
      url,
    );
  }

  if (received !== size) {
    throw new PinnedArchiveError(
      "size-mismatch",
      `Downloaded ${received} bytes but ${pinnedBy} pins ${size} for ${pin} (${url}). ` +
        `The download was truncated; nothing was installed.`,
      url,
    );
  }

  const digest = hasher.digest("hex");
  if (digest !== sha256) {
    throw new PinnedArchiveError(
      "checksum-mismatch",
      `SHA-256 of ${url} is ${digest}, expected ${sha256} for ${pin}. ` +
        `The archive is not the one ${pinnedBy} names; nothing was installed.`,
      url,
    );
  }
}

/**
 * Refuse an archive whose member names would put a file anywhere but under
 * the destination directory, before `tar` is asked to act on them.
 *
 * Listing costs one decompression pass over an archive we just spent a
 * download on, which is the price of not depending on `tar`'s own opinion
 * of a hostile name: GNU tar and bsdtar disagree about whether such a member
 * is an error or a silent rewrite. A member name that is not valid UTF-8 or
 * that contains a newline splits into extra lines here; every line is
 * checked, so the split can only add rejections, never hide one.
 *
 * Names only, deliberately: this does not cap how much the archive expands.
 * The bytes are already pinned by size and SHA-256 by a file that ships
 * inside the package, so an oversized archive means a publisher who can
 * rewrite that pin — and that publisher can ship code the host runs.
 */
export async function screenArchiveMembers(
  subject: PinnedArchiveSubject,
  archivePath: string,
  url: string,
): Promise<void> {
  const proc = Bun.spawn(["tar", "tzf", archivePath], {
    stdout: "pipe",
    stderr: "pipe",
  });
  const [listing, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (exitCode !== 0) {
    throw new PinnedArchiveError(
      "extract-failed",
      `tar could not read the "${subject.name}" archive (exit ${exitCode}): ${stderr.trim() || "no output"}. Source: ${url}`,
      url,
    );
  }

  for (const line of listing.split("\n")) {
    const member = line.trim();
    if (!member) continue;
    const reason = unsafeMemberReason(member, subject.reservedNames ?? []);
    if (reason) {
      throw new PinnedArchiveError(
        "unsafe-archive",
        `The "${subject.name}" archive contains ${JSON.stringify(member)}, which ${reason}. ` +
          `${subject.kind} is a plain file tree under its own root; nothing was extracted. Source: ${url}`,
        url,
      );
    }
  }
}

/** Why this member name must never be unpacked, or null when it is ordinary. */
function unsafeMemberReason(member: string, reserved: readonly string[]): string | null {
  if (member.startsWith("/") || /^[A-Za-z]:[\\/]/.test(member)) {
    return "is an absolute path";
  }
  // Both separators, because a Windows `tar` and a hand-built archive can
  // disagree about which one a member name uses.
  const parts = member.split(/[\\/]/);
  if (parts.includes("..")) return 'walks out of the archive root with ".."';
  for (const name of reserved) {
    if (parts.includes(name)) {
      return `is named ${name}, the record this installer writes to mark an install complete`;
    }
  }
  return null;
}

/** `tar xzf` into an existing directory. */
export async function extractPinnedArchive(
  subject: PinnedArchiveSubject,
  archivePath: string,
  destDir: string,
  url: string,
): Promise<void> {
  const proc = Bun.spawn(["tar", "xzf", archivePath, "-C", destDir], {
    stdout: "pipe",
    stderr: "pipe",
  });
  // Drained concurrently with the exit, never after it: a tar that says
  // enough on stderr to fill the pipe blocks until someone reads it, and
  // waiting for exit first is that someone never arriving.
  const [stderrText, exitCode] = await Promise.all([
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (exitCode !== 0) {
    const stderr = stderrText.trim();
    throw new PinnedArchiveError(
      "extract-failed",
      `tar could not extract the "${subject.name}" archive (exit ${exitCode}): ${stderr || "no output"}. Source: ${url}`,
      url,
    );
  }
}

/**
 * Refuse an extracted tree that is anything other than plain files and
 * directories.
 *
 * Publishers stage regular files only, so this rejects nothing a real
 * archive contains — and it is what keeps every later step honest. A symlink
 * survives into the unpacked tree, where later readers (the seed copier
 * among them) read through it; a hard link ties a file in the tree to a file
 * the archive does not own. Neither has a legitimate use here, so both are
 * refused by type rather than by target: a target check would have to
 * re-derive what "outside" means at every step that resolves a path.
 */
export function screenExtractedTree(subject: PinnedArchiveSubject, root: string, url: string): void {
  const reserved = new Set(subject.reservedNames ?? []);
  const unsafe = (member: string, reason: string): PinnedArchiveError =>
    new PinnedArchiveError(
      "unsafe-archive",
      `The "${subject.name}" archive unpacked ${JSON.stringify(member)}, which ${reason}. ` +
        `${subject.kind} is plain files and directories; nothing was installed. Source: ${url}`,
      url,
    );

  const walk = (dir: string, prefix: string): void => {
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch (err) {
      // A directory the archive made unreadable (mode 000, say). Untested on
      // purpose: the condition does not exist for a root user, which is how
      // CI containers run.
      throw unsafe(prefix || ".", `cannot be inspected (${errText(err)})`);
    }
    for (const entry of entries) {
      const absolute = join(dir, entry);
      const member = prefix ? `${prefix}/${entry}` : entry;
      // lstat, not stat: the question is what the entry *is*, not what it
      // points at.
      const stats = lstatSync(absolute);
      if (stats.isDirectory()) {
        walk(absolute, member);
        continue;
      }
      if (stats.isSymbolicLink()) throw unsafe(member, "is a symbolic link");
      if (!stats.isFile()) throw unsafe(member, describeEntryKind(stats));
      if (stats.nlink > 1) throw unsafe(member, "is a hard link to another file");
      if (reserved.has(entry)) {
        throw unsafe(member, `is named ${entry}, which only this installer writes`);
      }
    }
  };

  walk(root, "");
}

/** Reads as the tail of "…, which <reason>". */
function describeEntryKind(stats: Stats): string {
  if (stats.isBlockDevice()) return "is a block device";
  if (stats.isCharacterDevice()) return "is a character device";
  if (stats.isFIFO()) return "is a named pipe";
  if (stats.isSocket()) return "is a socket";
  return "is not a regular file";
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
