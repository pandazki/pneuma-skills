// Render the exact published cast from six installed content sets. No API calls.
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const [seedDir, requested] = process.argv.slice(2);
if (!seedDir) throw Error("node record.mjs <workspace> [cards|hero|directions|poses|sizes|tea]");
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const root = fileURLToPath(new URL(".", import.meta.url));
const source = join(root, "source");
const cast = {
  kiri: "iso8-walk-t1", lumen: "iso8-run-t2", pipit: "topdown4-run-t1",
  brio: "topdown4-walk-t1", vesper: "topdown4-walk-t2",
  "suzu-tea": "action-uni-toast-tea-t1", "suzu-wave": "action-uni-wave-beckon-t1",
};
const files = new Map();
function serve(url, path, type) { files.set("/" + url, { body: readFileSync(path), type }); }
for (const [id, key] of Object.entries(cast)) {
  const dir = resolve(seedDir, id.split("-")[0], "nb3", key);
  serve("cast/" + id + ".png", join(dir, "sheet.png"), "image/png");
  serve("cast/" + id + ".json", join(dir, "meta.json"), "application/json");
}
serve("cast/poses.png", join(root, "../skill/nb3/mannequins/studio_64/iso8/walk.png"), "image/png");
serve("", join(source, "index.html"), "text/html");
serve("showcase.js", join(source, "showcase.js"), "text/javascript");
for (const name of ["01-packet-quay.webp", "02-eight-winds.webp", "03-last-ferry.webp"]) {
  serve(name, join(source, name), "image/webp");
}
const server = createServer((req, res) => {
  const file = files.get(req.url);
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": file.type }).end(file.body);
});
function run(tool, args, input) {
  const r = spawnSync(tool, args, { input, stdio: ["pipe", "inherit", "inherit"] });
  if (r.error || r.status !== 0) throw r.error || Error(tool + " failed");
}
function still(data, path) {
  run("magick", ["png:-", "-strip", "-dither", "FloydSteinberg", "-colors", "256", "PNG8:" + path], data);
}

const browser = await chromium.launch({ channel: "chrome" });
const frames = mkdtempSync(join(tmpdir(), "tidepost-"));
try {
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  const page = await browser.newPage({ viewport: { width: 1376, height: 768 } });
  await page.goto("http://127.0.0.1:" + server.address().port);
  if (!requested || requested === "cards") {
    await page.addScriptTag({ path: join(source, "cards.js") });
    for (const id of new Set(Object.keys(cast).map(key => key.split("-")[0]))) {
      const data = await page.evaluate(key => window.portrait(key), id);
      still(Buffer.from(data, "base64"), join(root, "../seed-gallery", id + ".png"));
    }
  }
  for (const view of ["hero", "directions", "poses", "sizes", "tea"]) {
    if (requested && view !== requested) continue;
    for (let i = 0; i < 120; i++) {
      const data = await page.evaluate(async ([key, t]) => {
        await window.render(key, t);
        return document.querySelector("canvas").toDataURL().split(",")[1];
      }, [view, i / 24]);
      const png = Buffer.from(data, "base64");
      writeFileSync(join(frames, i + ".png"), png);
      if (view === "hero" && i === 36) still(png, join(root, "hero.png"));
    }
    run("ffmpeg", ["-v", "error", "-y", "-framerate", "24", "-i", join(frames, "%d.png"),
      "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "20", "-pix_fmt", "yuv420p",
      "-row-mt", "1", "-threads", "4", "-speed", "3", join(root, "highlight-" + view + ".webm")]);
    console.log(view);
  }
} finally {
  await browser.close();
  server.close();
  rmSync(frames, { recursive: true, force: true });
}
