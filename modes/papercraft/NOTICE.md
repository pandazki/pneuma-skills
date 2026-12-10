# NOTICE

This mode borrows content from an upstream project. This file pins what we
took, what we adapted, what we dropped, and tracks the upstream version so
future updates can be diff-merged.

## Upstream

- **Name**: papercraft (xikhar/papercraft)
- **URL**: https://github.com/xikhar/papercraft
- **License**: MIT (copy in `skill/assets/LICENSE.upstream`)
- **Version pinned**: skill version 0.7.0, commit `30e9aaff8aa244e2237f3ea8921952dcd2e8cda8` (2026-11-28)
- **Synced at**: 2026-12-10

## What we borrowed

| Pneuma file | Upstream source | Note |
|---|---|---|
| `skill/references/*.md` (16 files) | `references/*.md` | Verbatim. The Pneuma mapping of `capture.py` / `measure.py` lives in `skill/SKILL.md` ("Upstream tools"), not in the references |
| `skill/assets/lib/*.js` | `assets/lib/*.js` | Verbatim; copied into each project's `kit/lib/` by `papercraft.mjs new`, checked for drift by `check` |
| `skill/assets/examples/`, `skill/assets/templates/` | `assets/examples/`, `assets/templates/` | Verbatim; the harnesses are copied as each project's `harness.js` / `harness-2d.js` |
| `skill/assets/gallery/`, `skill/assets/lights.json` | `assets/gallery/`, `assets/lights.json` | Verbatim (the quality bar and the light sets) |
| `skill/scripts/{capture,measure,ab_sheet,extract_cutouts,paper_textures}.py` | `scripts/*.py` | Verbatim; optional in Pneuma (need Python 3 with numpy and Pillow; capture.py also Playwright, Chrome and ffmpeg) |
| `skill/SKILL.md` sections 1-3, 6-8, part of 9 | `SKILL.md` | The material model, direction, paper spec, ban list, starting values and render checklist as written; tool references mapped to the stage (see below) |
| `seed/countryside/scene.js` | `assets/templates/popup-3d/scene.js` | Verbatim: the upstream worked example, kept as a reference seed |
| `export/index.html` (audio mix) | `scripts/capture.py` `encode_mp4` | The mix rules re-expressed in browser JS: music leads, paper peak 18 dB under it, one gain to -16 LUFS capped at -1.5 dBFS, fade min(1, max(0.2, 0.15 x clip)), paper alone at the kit's level, one-pole 1750 Hz low-pass for a bright paper stem |

## What we adapted

- Upstream's project folder → one Pneuma content set per world
  (`<project>/papercraft.json`, `spec.md`, `index.html`, `scene.js`, the
  harness, `kit/`, `frames/`), scaffolded and checked by
  `skill/scripts/papercraft.mjs`.
- Upstream's Playwright capture (`capture.py shot:time=…`) → the scene bridge
  (`skill/assets/pneuma/pneuma-bridge.js`) answering the viewer, plus the
  framework's `capture` and the mode's `navigate-to { clock, aspect, light, diag }`.
  Review frames stay `restart(); step(T)`; a film's clock steps at its own fps
  (upstream's `step(1/fps, fps)`), so scrubbed and exported frames match.
- Upstream's clip export (`capture.py clip:timeline=… --audio`, WebCodecs in
  Playwright + ffmpeg mux) → the in-browser Export page, WebCodecs through
  mediabunny (H.264 + AAC MP4). Upstream's colour-range calibration frame and
  ffmpeg BT.709 re-tagging are not reproduced: the browser encoder tags its own
  output. The low-frequency check uses an 8th-order low-pass split instead of
  an FFT bin sum.
- The paper spec block → `spec.md`, read by the viewer's Spec panel (labels and
  PALETTE swatches).
- Image generation → the shared OpenRouter scripts (`generate_image.mjs`,
  `edit_image.mjs`), only when the user asks, as upstream requires.

## What we dropped

- `SKILL.md` section 4's "web page or app UI" and "non-browser engine" paths as
  first-class flows: the stage plays and captures harness scenes only. The
  references (`paper-ui.md`, `engines.md`) remain for a user who asks anyway.
- Upstream's README, CHANGELOG and `tests/` pages (repository plumbing).

## Original to Pneuma

- `seed/lantern-harbour/` — an original world (subject, palette, pieces,
  prints) authored for this mode on the upstream method; no upstream pieces.
- The viewer, the bridge, `papercraft.mjs` and the Export page.

## License excerpts

```
MIT License

Copyright (c) 2026 Shikhar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
