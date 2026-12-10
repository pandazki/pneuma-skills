// server/share.ts
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { tmpdir } from "node:os";
import { homedir } from "node:os";

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicUrl: string;
  /** Base URL of the hosted player site; when set, share returns a /s/<id> link. */
  playerBaseUrl?: string;
}

const R2_CONFIG_PATH = join(homedir(), ".pneuma", "r2.json");

export function getR2Config(): R2Config | null {
  try {
    return JSON.parse(readFileSync(R2_CONFIG_PATH, "utf-8"));
  } catch {
    return null;
  }
}

export function saveR2Config(config: R2Config): void {
  const dir = join(homedir(), ".pneuma");
  mkdirSync(dir, { recursive: true });
  writeFileSync(R2_CONFIG_PATH, JSON.stringify(config, null, 2));
}

export function isR2Configured(): boolean {
  return getR2Config() !== null;
}

// --- API Keys (stored at ~/.pneuma/api-keys.json, values obfuscated) ---

const API_KEYS_PATH = join(homedir(), ".pneuma", "api-keys.json");

// Simple obfuscation — not cryptographic security, but prevents casual exposure.
// The key is derived from the home directory path, so a store written under
// another home (copied from another account or machine) does not decode here.
function obfuscationKey(home: string): number {
  let hash = 0;
  for (let i = 0; i < home.length; i++) {
    hash = ((hash << 5) - hash + home.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function xorWithKey(bytes: Buffer, key: number): Buffer {
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = bytes[i] ^ ((key >> (i % 4) * 8) & 0xff);
  }
  return bytes;
}

/** Decoding cannot fail by itself: base64 plus XOR always yields bytes. A value
 *  counts as a key only if those bytes are well-formed UTF-8 text without
 *  control characters; anything else was written under another key. */
function deobfuscate(value: string, key: number): string | null {
  const bytes = xorWithKey(Buffer.from(value, "base64"), key);
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
  return text.length > 0 && !/[\u0000-\u001f\u007f]/.test(text) ? text : null;
}

export function encodeApiKeys(keys: Record<string, string>, home: string = homedir()): Record<string, string> {
  const key = obfuscationKey(home);
  const encoded: Record<string, string> = {};
  for (const [name, value] of Object.entries(keys)) {
    encoded[name] = xorWithKey(Buffer.from(value, "utf-8"), key).toString("base64");
  }
  return encoded;
}

/** The stored keys this home can read, and the names of those it cannot. An
 *  unreadable entry is absent from `keys`, never handed on as garbage: it would
 *  otherwise show as set in the launcher and be backfilled into workspaces. */
export function decodeApiKeys(
  stored: Record<string, unknown>,
  home: string = homedir(),
): { keys: Record<string, string>; unreadable: string[] } {
  const key = obfuscationKey(home);
  const keys: Record<string, string> = {};
  const unreadable: string[] = [];
  for (const [name, value] of Object.entries(stored)) {
    const decoded = typeof value === "string" ? deobfuscate(value, key) : null;
    if (decoded === null) unreadable.push(name);
    else keys[name] = decoded;
  }
  return { keys, unreadable };
}

const reportedUnreadable = new Set<string>();

export function getApiKeys(): Record<string, string> {
  let stored: unknown;
  try {
    stored = JSON.parse(readFileSync(API_KEYS_PATH, "utf-8"));
  } catch {
    return {};
  }
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};
  const { keys, unreadable } = decodeApiKeys(stored as Record<string, unknown>);
  for (const name of unreadable) {
    if (reportedUnreadable.has(name)) continue;
    reportedUnreadable.add(name);
    console.warn(
      `[pneuma] ${API_KEYS_PATH}: ${name} cannot be read in this home directory (it was written under another one); it counts as unset until it is entered again in the launcher`,
    );
  }
  return keys;
}

export function saveApiKeys(keys: Record<string, string>): void {
  const dir = join(homedir(), ".pneuma");
  mkdirSync(dir, { recursive: true });
  writeFileSync(API_KEYS_PATH, JSON.stringify(encodeApiKeys(keys), null, 2));
}

async function uploadToR2(filePath: string, key: string, config: R2Config): Promise<string> {
  const endpoint = `https://${config.accountId}.r2.cloudflarestorage.com`;
  const client = new Bun.S3Client({
    endpoint,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    bucket: config.bucket,
  });
  const file = Bun.file(filePath);
  const body = await file.arrayBuffer();
  const s3File = client.file(key);
  await s3File.write(body, { type: "application/gzip" });
  return `${config.publicUrl}/${key}`;
}

/** Share Result — just workspace files, no history */
export async function shareResult(
  workspace: string,
  title?: string,
  stateDir: string = join(workspace, ".pneuma"),
): Promise<{ url: string }> {
  const config = getR2Config();
  if (!config) throw new Error("R2 not configured. Please configure R2 credentials first.");

  const timestamp = new Date().toISOString().replace(/[-:T.]/g, "").slice(0, 14);
  const name = basename(workspace);
  const archiveName = `result-${name}-${timestamp}.tar.gz`;
  const archivePath = join(tmpdir(), archiveName);

  // Read session metadata for mode info
  let mode = "unknown";
  try {
    const session = JSON.parse(readFileSync(join(stateDir, "session.json"), "utf-8"));
    mode = session.mode;
  } catch {}

  // Write a lightweight snapshot metadata file so importers can detect the mode
  const snapshotPath = join(workspace, ".pneuma-snapshot.json");
  const hadSnapshot = existsSync(snapshotPath);
  writeFileSync(snapshotPath, JSON.stringify({ mode, createdAt: new Date().toISOString() }));

  // Create tar.gz of workspace files (excluding .pneuma, node_modules, .git, etc.)
  const excludes = [".pneuma", "node_modules", ".git", ".claude", ".agents", "dist", ".DS_Store", ".env"];
  const excludeFlags = excludes.flatMap((e) => ["--exclude", e]);
  await Bun.spawn(
    ["tar", "czf", archivePath, "-C", workspace, ...excludeFlags, "."],
    { stdout: "ignore", stderr: "ignore" },
  ).exited;

  // Clean up the snapshot file if we created it
  if (!hadSnapshot) {
    try { const { unlinkSync } = await import("node:fs"); unlinkSync(snapshotPath); } catch {}
  }

  const key = `shares/${archiveName}`;
  const url = await uploadToR2(archivePath, key, config);

  // Upload metadata alongside
  const metaKey = `shares/${archiveName.replace(".tar.gz", ".meta.json")}`;
  const metaContent = JSON.stringify({
    type: "result",
    title: title ?? `${mode} result`,
    mode,
    workspace: name,
    createdAt: new Date().toISOString(),
    archiveUrl: url,
  });
  const s3Endpoint = `https://${config.accountId}.r2.cloudflarestorage.com`;
  const client = new Bun.S3Client({
    endpoint: s3Endpoint,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    bucket: config.bucket,
  });
  await client.file(metaKey).write(metaContent, { type: "application/json" });

  // Cleanup
  try { const { unlinkSync } = await import("node:fs"); unlinkSync(archivePath); } catch {}

  return { url };
}

export interface ShareProcessResult {
  /** Primary copyable link: the hosted player when available, else the tar.gz. */
  url: string;
  /** Hosted player link (`<playerBaseUrl>/s/<id>`), when configured + materialized. */
  playerUrl?: string;
  /** tar.gz history-package URL — used by the player's "open in local client" badge. */
  importUrl: string;
  /** Whether the hosted player can render this mode (else it shows the local-client card). */
  supported: boolean;
  mode: string;
}

/** Share Process — history + checkpoints + git bundle, plus a materialized
 *  play package for the hosted online player. */
export async function shareProcess(
  workspace: string,
  title?: string,
  stateDir: string = join(workspace, ".pneuma"),
  opts: { id?: string; uploadConcurrency?: number } = {},
): Promise<ShareProcessResult> {
  const config = getR2Config();
  if (!config) throw new Error("R2 not configured. Please configure R2 credentials first.");

  // 1. Export + upload the tar.gz history package (drives the local-client badge).
  const { exportHistory } = await import("./history-export.js");

  const timestamp = new Date().toISOString().replace(/[-:T.]/g, "").slice(0, 14);
  const name = basename(workspace);
  const archiveName = `process-${name}-${timestamp}.tar.gz`;
  const exportPath = join(tmpdir(), archiveName);

  await exportHistory(workspace, { output: exportPath, title, stateDir });

  const key = `shares/${archiveName}`;
  const importUrl = await uploadToR2(exportPath, key, config);

  let mode = "unknown";
  try {
    const session = JSON.parse(readFileSync(join(stateDir, "session.json"), "utf-8"));
    mode = session.mode;
  } catch {}

  // Upload share metadata (legacy importers read this).
  const metaKey = `shares/${archiveName.replace(".tar.gz", ".meta.json")}`;
  const metaContent = JSON.stringify({
    type: "process",
    title: title ?? `${mode} process`,
    mode,
    workspace: name,
    createdAt: new Date().toISOString(),
    archiveUrl: importUrl,
  });
  const s3Endpoint = `https://${config.accountId}.r2.cloudflarestorage.com`;
  const client = new Bun.S3Client({
    endpoint: s3Endpoint,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    bucket: config.bucket,
  });
  await client.file(metaKey).write(metaContent, { type: "application/json" });
  try { const { unlinkSync } = await import("node:fs"); unlinkSync(exportPath); } catch {}

  // 2. Materialize + upload the static play package for the hosted player.
  let playerUrl: string | undefined;
  let supported = false;
  try {
    const { materializePlayPackage, uploadPlayPackage } = await import("./play-export.js");
    const result = await materializePlayPackage(workspace, { title, stateDir, importUrl, id: opts.id });
    supported = result.index.supported;
    await uploadPlayPackage(result.dir, result.index.id, config, config.publicUrl, { concurrency: opts.uploadConcurrency });
    try { await Bun.spawn(["rm", "-rf", result.dir]).exited; } catch {}
    if (config.playerBaseUrl) {
      // Query form (/s/?id=) rather than /s/<id>: /s/ is a real served asset, so
      // it works even when the host serves a catch-all SPA fallback for unknown
      // paths (which would otherwise swallow /s/<id>).
      playerUrl = `${config.playerBaseUrl.replace(/\/$/, "")}/s/?id=${result.index.id}`;
    }
  } catch (err) {
    console.warn("[share] play-package materialization failed; falling back to tar.gz only:", err);
  }

  return { url: playerUrl ?? importUrl, playerUrl, importUrl, supported, mode };
}

/** Download a shared package from URL */
export async function downloadShare(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);

  const archiveName = basename(new URL(url).pathname) || "share.tar.gz";
  const downloadPath = join(tmpdir(), archiveName);
  const data = await response.arrayBuffer();
  await Bun.write(downloadPath, data);
  return downloadPath;
}
