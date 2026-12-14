// Run with an empty output root. Only ship registered media and the reports
// for the active takes, even if the original workspace has several drafts.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { loadProject, saveProject, toProjectUri } from "../../_shared/scripts/craft-project-io.mjs";

const [source, out] = process.argv.slice(2);
if (!source || !out) throw Error("Usage: bun build-seeds.mjs <character directory> <empty destination>");
const src = resolve(source, "project.json");
const dst = resolve(out, "project.json");
const project = loadProject(src, { sidecarKey: "sprite" });
if (!project.sprite.exports?.aseprite) throw Error("Export the whole character first");
mkdirSync(dirname(dst));

function copy(rel) {
  const file = resolve(source, rel);
  toProjectUri(src, file);
  const target = resolve(out, rel);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(file, target);
}
for (const asset of project.assets) {
  if (asset.status !== "ready") throw Error("Incomplete asset " + asset.id);
  copy(asset.uri);
}

const takes = new Map();
for (const m of project.sprite.motions) {
  if (!m.nb3 || m.status !== "ready") throw Error("Incomplete row " + m.id);
  const { action, direction, perspective } = m.nb3;
  if (perspective !== "action") m.label = action[0].toUpperCase() + action.slice(1) + " · " + direction;
  const folder = join("motions", m.id);
  copy(join(folder, "frames/align.json"));
  const report = join(folder, "inspect.json");
  const data = JSON.parse(readFileSync(join(source, report), "utf8"));
  for (const key of ["motionDir", "framesDir", "cellsDir", "inspectPath"]) delete data[key];
  writeFileSync(join(out, report), JSON.stringify(data, null, 2) + "\n");
  if (m.nb3.mirroredFrom) continue;
  const edge = project.provenance.find(e => e.toAssetId === m.frames[0]);
  const raw = project.assets.find(a => a.id === edge.fromAssetId);
  const [, key, take] = raw.uri.match(/^nb3\/(.+)-t(\d+)\/raw\//);
  takes.set(key, Math.max(takes.get(key) ?? 0, Number(take)));
}
for (const [key, take] of takes) {
  const dir = "nb3/" + key + "-t" + take;
  copy(join(dir, "sheet.png"));
  copy(join(dir, "meta.json"));
}
saveProject(dst, project);
