#!/usr/bin/env node
/**
 * papercraft.mjs: the mechanics of a Papercraft project, so the agent spends its judgement on the world.
 *
 *   node papercraft.mjs new <dir> [--kind 3d|2d] [--title "..."] [--examples]
 *   node papercraft.mjs check [<dir> ...]      (no dir: every project in the working directory)
 *   node papercraft.mjs sync-kit [<dir> ...]   (refresh kit/, the harness and the bridge from this skill)
 *
 * A project is one directory (a content set in the viewer):
 *
 *   papercraft.json   { title, kind: "3d" | "2d", formats: ["16:9", ...], film?: { duration, fps } }
 *   spec.md           the paper spec (SKILL.md section 3)
 *   index.html        the page: the bridge first, then the import map ("papercraft/" -> ./kit/), then scene.js
 *   scene.js          the world: the only code the agent designs
 *   harness.js        (3d) or harness-2d.js (2d): the fixed harness, a verbatim copy of the skill's template
 *   kit/              lib/ (and examples/ only when the scene imports one), pneuma-bridge.js, kit.json
 *
 * Contract: every command prints exactly one JSON object on stdout and exits 0; a refusal prints one `ERROR: ...` line
 * on stderr and exits 1, leaving the disk as it was. `check` reports problems in its JSON and still exits 0, so a
 * caller reads the verdict instead of a status code. Zero dependencies: Node 20+ (or Bun) built-ins only.
 */

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(HERE, '..', 'assets');
const PNEUMA = join(ASSETS, 'pneuma');

/** Pinned upstream: what kit/ was copied from. Keep in step with NOTICE.md. */
export const KIT = { upstream: 'xikhar/papercraft', version: '0.7.0', commit: '30e9aae', bridge: 1 };

export const KINDS = /** @type {const} */ (['3d', '2d']);
export const HARNESS = { '3d': { file: 'harness.js', template: join(ASSETS, 'templates', 'popup-3d', 'harness.js') }, '2d': { file: 'harness-2d.js', template: join(ASSETS, 'templates', 'popup-2d', 'harness-2d.js') } };
const HINT = { '3d': 'click to fold the world flat - drag to look around', '2d': 'arrows / WASD to walk - click to fold the world flat' };

/** "16:9", "9:16", "1:1", "4:5", "21:9" or an exact size "1080x1920". */
export const FORMAT_RE = /^(\d{1,2}(?:\.\d+)?:\d{1,2}(?:\.\d+)?|\d{3,4}x\d{3,4})$/;

function fail(message) {
  process.stderr.write(`ERROR: ${message}\n`);
  process.exit(1);
}

function out(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n');
}

function sha(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) for (const f of listFiles(p)) files.push(join(entry, f));
    else files.push(entry);
  }
  return files.sort();
}

/**
 * Validate a parsed papercraft.json. Returns a list of problems (empty = valid). The viewer's domain reads the same
 * fields; a field it cannot read is a problem here, not a silent default there.
 */
export function validateProjectJson(json) {
  const problems = [];
  if (!json || typeof json !== 'object' || Array.isArray(json)) return ['papercraft.json is not an object'];
  if (typeof json.title !== 'string' || !json.title.trim()) problems.push('title: a non-empty string is required');
  if (!KINDS.includes(json.kind)) problems.push(`kind: "3d" or "2d" is required (got ${JSON.stringify(json.kind)})`);
  if (!Array.isArray(json.formats) || json.formats.length === 0) problems.push('formats: a non-empty list like ["16:9", "9:16"] is required (the first is the authored frame)');
  else for (const f of json.formats) if (typeof f !== 'string' || !FORMAT_RE.test(f)) problems.push(`formats: ${JSON.stringify(f)} is not "W:H" or "WxH"`);
  if (json.film !== undefined && json.film !== null) {
    const { duration, fps } = json.film;
    if (!(typeof duration === 'number' && duration > 0 && duration <= 600)) problems.push('film.duration: seconds, 0 < duration <= 600');
    if (fps !== undefined && !(Number.isInteger(fps) && fps >= 12 && fps <= 60)) problems.push('film.fps: an integer from 12 to 60');
  }
  return problems;
}

/** What index.html must contain for the viewer to drive it. Returns problems. */
export function checkIndexHtml(html, kind) {
  const problems = [];
  const bridge = /<script\s+src=["']\.\/kit\/pneuma-bridge\.js["']\s*>\s*<\/script>/i.exec(html);
  if (!bridge) problems.push('index.html: the bridge is missing; add <script src="./kit/pneuma-bridge.js"></script> (a classic script, not type="module") first in <head>');
  const firstModule = html.search(/<script[^>]*type=["'](?:module|importmap)["']/i);
  if (bridge && firstModule !== -1 && bridge.index > firstModule) problems.push('index.html: the bridge must come before the import map and every module script (it patches WebGL and records errors from the start)');
  const map = /<script[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (!map) problems.push('index.html: no import map');
  else {
    let imports = null;
    try { imports = JSON.parse(map[1]).imports || {}; } catch { problems.push('index.html: the import map is not valid JSON'); }
    if (imports) {
      if (imports['papercraft/'] !== './kit/') problems.push(`index.html: the import map must map "papercraft/" to "./kit/" (got ${JSON.stringify(imports['papercraft/'])})`);
      if (kind === '3d' && typeof imports.three !== 'string') problems.push('index.html: a 3d project maps "three" in its import map');
    }
  }
  if (!/<script[^>]*type=["']module["'][^>]*src=["']\.\/scene\.js["']/i.test(html)) problems.push('index.html: <script type="module" src="./scene.js"></script> is missing');
  return problems;
}

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch (e) { return { __error: e.message }; }
}

function projectDirs(args) {
  if (args.length) return args.map((a) => resolve(a));
  const cwd = process.cwd();
  const dirs = [];
  if (existsSync(join(cwd, 'papercraft.json'))) dirs.push(cwd);
  for (const entry of readdirSync(cwd)) {
    const p = join(cwd, entry);
    if (entry.startsWith('.') || !statSync(p).isDirectory()) continue;
    if (existsSync(join(p, 'papercraft.json'))) dirs.push(p);
  }
  return dirs;
}

/** Compare a project's copies against this skill's; returns { drift: [...], missing: [...] } as project-relative paths. */
function kitDrift(dir, kind) {
  const drift = [], missing = [];
  const pairs = [[join(dir, HARNESS[kind].file), HARNESS[kind].template], [join(dir, 'kit', 'pneuma-bridge.js'), join(PNEUMA, 'pneuma-bridge.js')]];
  for (const f of listFiles(join(ASSETS, 'lib'))) pairs.push([join(dir, 'kit', 'lib', f), join(ASSETS, 'lib', f)]);
  if (existsSync(join(dir, 'kit', 'examples'))) for (const f of listFiles(join(ASSETS, 'examples'))) pairs.push([join(dir, 'kit', 'examples', f), join(ASSETS, 'examples', f)]);
  for (const [mine, theirs] of pairs) {
    const rel = relative(dir, mine);
    if (!existsSync(mine)) missing.push(rel);
    else if (sha(mine) !== sha(theirs)) drift.push(rel);
  }
  return { drift, missing };
}

function checkProject(dir) {
  const problems = [], warnings = [];
  const json = readJson(join(dir, 'papercraft.json'));
  let kind = null;
  if (json.__error) problems.push(`papercraft.json: ${json.__error}`);
  else { problems.push(...validateProjectJson(json)); if (KINDS.includes(json.kind)) kind = json.kind; }
  if (!existsSync(join(dir, 'index.html'))) problems.push('index.html is missing');
  else problems.push(...checkIndexHtml(readFileSync(join(dir, 'index.html'), 'utf8'), kind));
  if (!existsSync(join(dir, 'scene.js'))) problems.push('scene.js is missing');
  else {
    const scene = readFileSync(join(dir, 'scene.js'), 'utf8');
    if (/from\s+['"]papercraft\/examples\//.test(scene) && !existsSync(join(dir, 'kit', 'examples'))) problems.push('scene.js imports papercraft/examples/ but kit/examples/ is missing (new --examples, or sync-kit after copying)');
    if (kind && !scene.includes(`./${HARNESS[kind].file}`)) warnings.push(`scene.js does not import ./${HARNESS[kind].file}`);
  }
  if (!existsSync(join(dir, 'spec.md'))) warnings.push('spec.md is missing: write the paper spec before building (SKILL.md section 3)');
  let drift = [], missing = [];
  if (kind) ({ drift, missing } = kitDrift(dir, kind));
  for (const m of missing) problems.push(`${m} is missing (sync-kit restores it)`);
  if (drift.length) warnings.push(`differs from this skill's copy: ${drift.join(', ')} (keep the kit and the harness as they are; sync-kit restores them)`);
  return { dir: relative(process.cwd(), dir) || '.', title: json.title ?? null, kind, ok: problems.length === 0, problems, warnings };
}

function copyKit(dir, kind, { examples }) {
  mkdirSync(join(dir, 'kit'), { recursive: true });
  cpSync(join(ASSETS, 'lib'), join(dir, 'kit', 'lib'), { recursive: true });
  if (examples) cpSync(join(ASSETS, 'examples'), join(dir, 'kit', 'examples'), { recursive: true });
  cpSync(join(PNEUMA, 'pneuma-bridge.js'), join(dir, 'kit', 'pneuma-bridge.js'));
  cpSync(HARNESS[kind].template, join(dir, HARNESS[kind].file));
  writeFileSync(join(dir, 'kit', 'kit.json'), JSON.stringify(KIT, null, 2) + '\n');
}

const SPEC = `# Paper spec

Fill every line with numbers before building (SKILL.md section 3), then audit it: would I write this exact spec for
any similar prompt? If yes, push it toward this subject's own world.

\`\`\`text
BRIEF
SUBJECT
STOCK
PALETTE
LIGHT
LENS
FORMAT
GROUND
LAYOUT
MOTION
LIFE
TYPES
SOUND
BANNED
QA
\`\`\`
`;

function cmdNew(args) {
  const opts = { kind: '3d', title: null, examples: false };
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--kind') opts.kind = args[++i];
    else if (a === '--title') opts.title = args[++i];
    else if (a === '--examples') opts.examples = true;
    else if (a.startsWith('--')) fail(`unknown option ${a}`);
    else rest.push(a);
  }
  if (rest.length !== 1) fail('new takes exactly one project directory: papercraft.mjs new <dir> [--kind 3d|2d] [--title "..."]');
  if (!KINDS.includes(opts.kind)) fail(`--kind must be 3d or 2d (got ${opts.kind})`);
  const dir = resolve(rest[0]);
  const name = basename(dir);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) fail(`the project directory name "${name}" must be kebab-case (it becomes the content set's name)`);
  if (existsSync(dir) && readdirSync(dir).length) fail(`${relative(process.cwd(), dir)} already exists and is not empty`);
  const title = opts.title || name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  const ground = '#d6cdb2';
  mkdirSync(dir, { recursive: true });
  copyKit(dir, opts.kind, { examples: opts.examples });
  const html = readFileSync(join(PNEUMA, `index-${opts.kind}.html`), 'utf8')
    .replaceAll('{{title}}', title.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;')))
    .replaceAll('{{ground}}', ground)
    .replaceAll('{{hint}}', HINT[opts.kind]);
  writeFileSync(join(dir, 'index.html'), html);
  cpSync(join(PNEUMA, `starter-${opts.kind}.js`), join(dir, 'scene.js'));
  writeFileSync(join(dir, 'papercraft.json'), JSON.stringify({ title, kind: opts.kind, formats: ['16:9'] }, null, 2) + '\n');
  writeFileSync(join(dir, 'spec.md'), SPEC);
  out({ created: relative(process.cwd(), dir), kind: opts.kind, title, files: listFiles(dir).filter((f) => !f.startsWith('kit/lib/') && !f.startsWith('kit/examples/')), kit: KIT });
}

function cmdCheck(args) {
  const dirs = projectDirs(args);
  if (!dirs.length) fail('no project here: run it in the workspace, or name a project directory (one with papercraft.json)');
  const projects = dirs.map(checkProject);
  out({ ok: projects.every((p) => p.ok), projects });
}

function cmdSyncKit(args) {
  const dirs = projectDirs(args);
  if (!dirs.length) fail('no project here: name a project directory (one with papercraft.json)');
  const synced = [];
  for (const dir of dirs) {
    const json = readJson(join(dir, 'papercraft.json'));
    if (json.__error || !KINDS.includes(json.kind)) fail(`${relative(process.cwd(), dir)}: papercraft.json must name kind "3d" or "2d" before the kit can be synced`);
    const before = kitDrift(dir, json.kind);
    copyKit(dir, json.kind, { examples: existsSync(join(dir, 'kit', 'examples')) });
    synced.push({ dir: relative(process.cwd(), dir) || '.', restored: [...before.missing, ...before.drift] });
  }
  out({ synced, kit: KIT });
}

const isMain = !!process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'new') cmdNew(args);
  else if (cmd === 'check') cmdCheck(args);
  else if (cmd === 'sync-kit') cmdSyncKit(args);
  else fail('usage: papercraft.mjs new <dir> [--kind 3d|2d] [--title "..."] [--examples] | check [<dir> ...] | sync-kit [<dir> ...]');
}
