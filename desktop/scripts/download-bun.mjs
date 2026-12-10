#!/usr/bin/env node
/**
 * Download Bun binary for a target platform/arch.
 * Used during electron-builder packaging to bundle the correct Bun binary.
 *
 * Usage:
 *   node scripts/download-bun.mjs --platform darwin --arch arm64
 *   node scripts/download-bun.mjs --platform win32 --arch x64
 *   node scripts/download-bun.mjs --platform linux --arch x64
 *
 * Or auto-detect current platform:
 *   node scripts/download-bun.mjs
 */

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, chmodSync, copyFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const BUN_VERSION = "1.4.0";

// Parse args
const args = process.argv.slice(2);
let platform = process.platform;
let arch = process.arch;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--platform") platform = args[++i];
  if (args[i] === "--arch") arch = args[++i];
}

// Normalize platform names
const platformMap = {
  darwin: "darwin",
  mac: "darwin",
  win32: "windows",
  win: "windows",
  linux: "linux",
};

const archMap = {
  arm64: "aarch64",
  x64: "x64",
};

const bunPlatform = platformMap[platform];
const bunArch = archMap[arch];

if (!bunPlatform || !bunArch) {
  console.error(`Unsupported platform/arch: ${platform}/${arch}`);
  process.exit(1);
}

// electron-builder uses different platform names
const electronPlatform = {
  darwin: "darwin",
  windows: "win32",
  linux: "linux",
}[bunPlatform];

const targetDir = resolve(
  import.meta.dirname,
  "..",
  "resources",
  `bun-${electronPlatform}-${arch}`
);

// Skip if already downloaded
const bunBinaryName = bunPlatform === "windows" ? "bun.exe" : "bun";
const targetBinary = join(targetDir, bunBinaryName);

if (existsSync(targetBinary)) {
  console.log(`✓ Bun binary already exists at ${targetBinary}`);
  process.exit(0);
}

// Determine download URL
// Bun release naming: bun-{platform}-{arch}.zip
const archiveName =
  bunPlatform === "windows"
    ? `bun-windows-${bunArch}.zip`
    : `bun-${bunPlatform}-${bunArch}.zip`;

const downloadUrl = `https://github.com/oven-sh/bun/releases/download/bun-v${BUN_VERSION}/${archiveName}`;

console.log(`Downloading Bun v${BUN_VERSION} for ${bunPlatform}-${bunArch}...`);
console.log(`  URL: ${downloadUrl}`);

const tmpDir = join(tmpdir(), `bun-download-${Date.now()}`);
mkdirSync(tmpDir, { recursive: true });
mkdirSync(targetDir, { recursive: true });

try {
  const archivePath = join(tmpDir, archiveName);

  // Download
  execSync(`curl -fSL -o "${archivePath}" "${downloadUrl}"`, {
    stdio: "inherit",
  });

  // Extract. A Windows host does not reliably have `unzip` on cmd.exe's PATH
  // (the windows-2025-vs2026 image 20261207 dropped it; 20261111 had it), but
  // every Windows 10+ host ships bsdtar, which reads zip. Call it by full path:
  // under the Git Bash job shell a GNU tar, which cannot, comes first on PATH.
  if (archiveName.endsWith(".zip")) {
    if (process.platform === "win32") {
      const bsdtar = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe");
      execSync(`"${bsdtar}" -xf "${archivePath}" -C "${tmpDir}"`, { stdio: "inherit" });
    } else {
      execSync(`unzip -o "${archivePath}" -d "${tmpDir}"`, { stdio: "inherit" });
    }
  }

  // Find the bun binary in extracted contents
  // Bun archives contain a directory like bun-darwin-aarch64/bun
  const extractedDir = join(
    tmpDir,
    `bun-${bunPlatform}-${bunArch}`
  );
  const extractedBinary = join(extractedDir, bunBinaryName);

  if (!existsSync(extractedBinary)) {
    throw new Error(`Binary not found at ${extractedBinary}`);
  }

  // Copy to target (copyFile instead of rename to avoid EXDEV across drives)
  copyFileSync(extractedBinary, targetBinary);
  unlinkSync(extractedBinary);

  // Make executable (Unix)
  if (bunPlatform !== "windows") {
    chmodSync(targetBinary, 0o755);
  }

  console.log(`✓ Bun binary installed to ${targetBinary}`);
} catch (err) {
  console.error(`✗ Failed to download Bun:`, err.message);
  process.exit(1);
} finally {
  // Cleanup
  try {
    const { rmSync } = await import("node:fs");
    rmSync(tmpDir, { recursive: true, force: true });
  } catch {}
}
