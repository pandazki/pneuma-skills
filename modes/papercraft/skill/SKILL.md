---
name: pneuma-papercraft
description: >-
  Builds handcrafted pop-up papercraft worlds in the browser (three.js or Canvas 2D) for any subject: printed cardstock
  pieces with thin cut edges that fold up on hinges from a printed ground, soft shadows coloured by the world, a
  tilt-shift macro lens, calm hinge motion and soft paper sounds, as dioramas, walkable scenes and films in any frame
  (16:9, a 9:16 Reel, square, 4:5, 4K). Use in the Pneuma papercraft workspace whenever the user asks for a world,
  scene, film or frame made of paper or card (pop-up, papercraft, paper diorama, cut-out, storybook), or to review,
  restyle or export one.
---

# Papercraft (Pneuma)

One style, any subject: a pop-up diorama seen from inside. Illustrated cards, printed with ink on fibrous cardstock
and cut out, stand up from a printed ground on hinges; they rise with a springy overshoot and settle, cast soft
shadows, coloured by the world, on the ground and on each other, and are seen through a long macro lens looking down
into the world, with a shallow tilt-shift focus band, as if a real paper model were photographed. Everything here
comes from a shipped browser game in this style and was paid for in critic rounds and user feedback; the numbers are
starting points that held up, not decoration. The brief always wins over these defaults.

This skill is the upstream papercraft skill (xikhar/papercraft 0.7.0, MIT) running inside Pneuma. Sections 1-3 and 8
are upstream's method as written; the parts above them say how a project lives in this workspace and how you and the
user look at it together. `<skill>` below means the directory this SKILL.md was loaded from.

## The workspace

One project = one top-level directory = one world. The viewer lists projects by their `papercraft.json`.

```text
<project>/                 kebab-case, e.g. lantern-harbour/
  papercraft.json          { "title", "kind": "3d" | "2d", "formats": ["16:9", "9:16"], "film"?: { "duration": 12, "fps": 30 } }
  spec.md                  the paper spec (section 3), every line with numbers; the viewer's Spec panel shows it
  index.html               kit/pneuma-bridge.js FIRST in <head>, then the import map, then scene.js
  scene.js                 YOUR world (split it into more modules beside it when it grows)
  harness.js | harness-2d.js   the fixed upstream harness: never edit
  kit/                     lib/ (+ examples/ when asked for), pneuma-bridge.js, kit.json: never edit
  frames/                  review frames you keep (PNG/JPG); the viewer's strip shows them
```

- `papercraft.json` declares the deliverables: `formats` (authored frame first: "16:9", "9:16", "1:1", "4:5", or an
  exact "1080x1920"); `film` only for a film (seconds on the harness clock, fps 12-60). The viewer's frame buttons and
  scrub range, and the export page's defaults, come from it. Keep it in step with the spec's FORMAT line.
- The harness and `kit/` are verbatim upstream code plus the Pneuma bridge. The world goes in `scene.js` (and your own
  modules); `import ... from 'papercraft/paperkit-3d.js'` resolves to `kit/lib/` through the import map.
- Nothing in a project may depend on wall time or unseeded randomness: every frame anyone looks at is
  `restart(); step(T)` (section 5, step 6), and the exporter encodes the same clock.
- Do not create Python virtualenvs, `node_modules` or other tool installs inside the workspace.

**The script** (Node 20+ or Bun, built-ins only; one JSON object on stdout, `ERROR:` on stderr with exit 1):

```bash
node <skill>/scripts/papercraft.mjs new <dir> [--kind 3d|2d] [--title "Lantern Harbour"] [--examples]
node <skill>/scripts/papercraft.mjs check [<dir> ...]      # defaults: every project under the cwd
node <skill>/scripts/papercraft.mjs sync-kit [<dir> ...]   # restore harness, kit and bridge to this skill's copies
```

`new` scaffolds a project with the harness, `kit/`, a starter `scene.js` (one test card on a printed ground, with
placeholder colours you replace) and a spec skeleton; `--examples` also copies the upstream countryside parts into
`kit/examples/` to READ (never to assemble a new world from). `check` validates `papercraft.json`, the order of
`index.html` (bridge first, import map, module) and reports any harness or kit file that drifted from the skill. Run
it after scaffolding and before you report.

## The stage: what the user sees, and how you look

The viewer plays the project's own page live, letterboxed in the frame shape on stage, and drives its clock through the
bridge. The user can: run / freeze / scrub the clock, replay the rise, fold the page, switch frame shape, light set,
test card and key-light view, open a saved frame, read the spec, point at a spot in the world (you receive its world
coordinates), and open Export. You drive the same stage with three actions:

| Action | Use |
|---|---|
| `navigate-to { address }` | Put the stage where you mean to look. Returns once the page is ready and the clock is applied, with `{ contentSet, aspect, light, diag, still, clock, ready, clockNow, errors }`; refuses an unknown project, a missing frame, or `light` on a 2D page. |
| `capture { address? }` | A PNG of the frame on stage, read off the scene's canvas (not a screenshot of the UI). With an address it navigates first. The reply's note says the clock, frame and light it shows, and warns when the page was not ready or has errors. Read the PNG; that is your review frame. |
| `get-scene-state` | The page's own report: `{ bridge, kind, ready, running, clock, pieces, cards, heroClips, hasHero, buildMs, prints, frame, canvas, fps, errors, errorSources, notes, stage, lastCapture }`. `cards` = standing cards in frame (3D); `heroClips` must be `[]`; `prints.slowest` names what the build spent printing; `errors` holds everything the page threw, failed to load or logged as an error. Call it after every batch of edits. |

**ViewerAddress** (also what `<viewer-context>` hands you as `Address:`; keys left out keep their value):

| Key | Kind | Meaning |
|---|---|---|
| `contentSet` | coarse | the project directory |
| `clock` | coarse | seconds: freezes the world at `restart(); step(clock)` (at the film's fps, else 30: the export's default, so the frame you see is the frame it encodes); `"live"` runs the clock in real time |
| `aspect` | coarse | "16:9", "9:16", "1:1", "4:5" or an exact "1080x1920": reloads the page built for that frame (`?aspect=`) |
| `light` | coarse | "scene" (the scene's own), "day", "golden", "dusk", "night": reloads a 3D page under that light set (`?mood=`) |
| `diag` | coarse | "none", "test" (your test cards, `?test`), "key" (the key light alone, `?diag=key`) |
| `still` | coarse | a saved frame, e.g. "frames/02-quay.png", covers the stage; any other move takes it away |
| `point` | fine | what the user pointed at: `{ screen: [u, v], world: [x, z], y, object?, onGround }`. Read it; never send it |

A changed `aspect` / `light` / `diag` reloads the page and re-seeks a frozen clock. The page also reloads by itself
about 0.7 s after you write any scene file (html, js, css outside `kit/`), so after an edit simply `navigate-to` (or
`capture`) with the clock you want; it waits for the rebuilt page. `world` in a point is in the same units your scene
places pieces with (x across, z toward the camera; the 3D hero is 3.6 tall).

**Review frames.** Shoot `capture { address: { contentSet, aspect, clock } }` for: the settled frame (`clock: 3.2`, the
harness's overview), mid-rise (`clock: 0.8`), each deliverable `aspect`, a film's shots (a clock inside every shot),
`diag: "test"` while proving the material and `diag: "key"` for the shadow check. A capture lands in the session's
capture folder; copy the ones worth keeping into `<project>/frames/` with a numbered name (`01-rise.png`) so the user
sees them in the strip.

**Commands the user can press** (they arrive as a message naming the command and the stage):

- `critique-frame` ("Critique this frame"): capture the stage exactly as the message gives it, judge it against the
  spec and section 8, name the three biggest problems with what you will change, fix them, then capture the same
  address again and show both.
- `check-formats` ("Check every format"): capture every format in `papercraft.json` at the same clock, check each by
  section 8's format line (subject in frame, safe area, far rows filled), fix what fails and report per format.

**Export.** The Export button opens a render window that encodes the project's page frame by frame in the browser
(WebCodecs H.264 MP4 at 1080p, a 9:16 Reel, square, 4:5 or 4K; fps; length from `film`) with the harness's paper
sounds and score mixed by upstream's rules (3D). The frame at `t` in the video is the frame the stage shows at clock
`t`. You cannot press it; when a film is ready, tell the user to press Export. For a film, keep `film.duration` equal
to the cut's real length.

**Upstream tools.** The references mention `scripts/capture.py` and `scripts/measure.py`. In this workspace the stage
replaces capture.py's frames (`navigate-to` + `capture`) and its clip export (the Export page). `measure.py` (frame
metrics: barePct, focusHeight, palette, `--target`) and `ab_sheet.py` stay useful as gates; they need Python 3 with
numpy and Pillow (capture.py also needs Playwright with Chrome and ffmpeg). Check with
`python3 -c "import numpy, PIL"` before relying on them, and say so when they are unavailable rather than installing
anything into the workspace.

## 1. The material model (what makes it read as paper)

Get these right on every run; each line says why. Details and more numbers live in `references/look.md`.

1. **Everything is a flat sheet with thickness.** Form comes only from cutting, folding, layering and slotting, never
   from sculpted volume. Card thickness 1.5-3 % of the hero's height. A zero-thickness plane reads as a sticker, a
   thick one as foam board. Every piece is one of a few STRUCTURE TYPES, or a composition of them
   (`structures.md`): a card, layered cards, the cross family (full, half, quarter, V-fold), a folded volume (a box
   or a prism on any plan), a stepped stack of die-cut layers (a relief, an emblem), a laminated cutout of
   transparent art, built ground, the printed page. Extend them, combine them, or define your own when the project
   needs one (`structures.md` section 11). Volume comes from crossing and folding: anything upright and round
   (trees, palms, cacti, posts, tents) is two printed planes slotted at 90 deg; buildings are folded volumes, never
   a flat standee where a 3D structure belongs; low things (grass, bushes, rocks) are single or layered cards facing
   the camera.
2. **Dead matte.** Diffuse light only, soft terminator (wrap ~0.3), no specular, no reflections, no gloss. Clipped
   pixels under ~1 % (only small lit panes may clip). Any sheen at grazing angles reads as plastic or wet.
3. **One low key from the side, soft coloured shadows.** The key (warm by day) comes 45-65 degrees off the camera
   axis and 45-55 degrees up (20-35 only at golden hour and dusk), a little toward the camera, so shadows fall
   sideways and behind, where the camera sees them. A frontal fill at ~1/4-1/3 of the key keeps camera-facing cards
   from going grey. Shadows are crisp where a card meets the ground and widen with the gap (penumbra ~0.2-0.3 x
   gap). Their hue comes from the world: a warm amber on warm ground by day, lilac-blue on snow, a deep teal under
   water, navy at night. Never grey or black shadows, never a coloured fog or filter over the frame. Every standing
   piece visibly touches the ground (contact darkening); check the shadows with the key alone (`look.md` section 8b;
   on the stage: `diag: "key"`).
4. **Every print is a small layered paper collage.** Inside each chunky silhouette: 3-5 inks in 3+ value steps plus
   one ornament, laid as cut layers back to front on a base sheet with one quiet fibre (never plush felt or a weave):
   structure first (limbs, tiers, shingle rows, frames, panels, a band), then bold motifs that CONTRAST with the base
   (leaves and petals, rivets and panel lines, scales, scallops, stripes, windows). Every layer drops a short soft
   warm shadow on what lies under it and shows a thin pale lip on its lit edges; big layers also an even pale cut
   edge. That pair is what reads as layered paper instead of a vector fill. Nothing bare, thin or spiky: no line
   under ~2-3 % of the piece, motifs big and countable (a tree crown: 15-25 leaves, each ~1/7 of its width). Printed
   illustration was the source project's biggest quality jump. Kit: `P.layer`, `P.parts`, `drawnPiece`, `P.marks`,
   `P.rim`.
5. **The cut edge.** A thin dark-brown line right at the silhouette (the card's thickness and printed outline,
   ~1.5-2.5 px on screen), and a pale highlight just inside it only on the edges that face the light. Never an even
   pale or white band all round (a sticker halo), never glowing, never torn. A fold is not a cut: hinge bases and
   panel joins get no edge. No card is ever seen edge-on as a knife-thin sliver. (Both harnesses cut the edge of a
   popup or piece themselves; do not add `P.rim` to those prints.)
6. **A macro lens looking down into the world.** Long lens (24-32 degree vertical FOV), camera 40-55 degrees down, and
   the printed ground runs past every edge of the frame: no horizon, sky, backdrop, book edge or table in view (unless
   the brief is literally a book or a page inside a UI). One sharp band across the subject's scene (~36-45 % of the
   frame looks crisp; `measure.py` focusHeight reads ~0.55-0.75, the source game's frames 0.67-0.72), blur growing
   above and below to 12-18 px radius at 1080p, driven by depth as well as screen height. Big blurred pieces
   overlapping the bottom edge sell the miniature scale. These numbers are for 16:9; any other frame (a 9:16 Reel, a
   square post, 4K) keeps the lens on its short side and the harness reframes it (`formats.md`).
7. **The brief's own palette, built the paper way.** Derive the colours from your subject, mood and time of day
   (`palettes.md` section 3): never the example scene's or the gallery's hexes as they are (blind tests copied
   the example's roofs and greens into a space station). What stays: one lead family the pieces carry, on a pale,
   muted ground (~0.16-0.22 brighter and ~0.16-0.25 less saturated than the cards; a dark floor the brief names,
   black sand or night water, is darker instead, with the pieces lighter than it), so the pieces carry the
   colour; every piece has one or two accents that contrast with its base (cream rivets on a rust dome, red leaves on
   an orange tree), never tone-on-tone. Muted paper greens (the gallery's spring ground is a fresh yellow-green, its
   forest a deep moss), never saturated video-game green; cream instead of white, a dark ink instead of black.
   Saturation follows the world: ~0.55-0.75 in a colourful brief, far lower for snow, mist or fog (the gallery's
   snow measures ~0.15). The grade warms written colours: author grounds and water a step bluer and greyer and check
   the frame (`measure.py --palette`).
8. **Dense, chunky, readable.** A full model world, not props on a plain: 100-250 pieces of ~20 kinds in frame (a
   crossed tree or a stacked bush is one piece; the source game's gameplay frames hold ~270-320 standing CARDS:
   `get-scene-state` `cards` counts yours in 3D) in tight groups of 4-8 DIFFERENT pieces (a reef: a coral head,
   sponges, kelp, a fish; a station: crates, a pipe run, a lamp, a robot), at most ~3 identical props in view, the
   sharp band packed (`measure.py` barePct <= ~55) and the open ground mostly outside it (its leading line and a few
   clearings; water only if the brief has it). The ground stays flat: height comes from nested parallel cards (3-5
   curved sails stepped ~10-15 % in value: hills, dunes, banks, drifts) and outcrops, never a raised block of terrain
   (`mechanisms.md` section 8). The hero is the scale figure (3.6 units in 3D, ~3.2 in 2D), 6-10 % of a 16:9 frame's
   height; a diorama, a scrolling page or a film may have none (the 3D harness runs without `setHero()`; the 2D one
   needs a hero). When there is one: a small 3D paper MODEL (~10-20 cards) that reads from every side and turns to
   face the way it walks, limbs swinging with the distance walked, never one flat card; a readable face, costume
   detail, toy proportions, colours that contrast with the ground, in the sharp band; no card of him cuts into
   another, standing or walking (`mechanisms.md` section 12, `motion.md` section 8; in 2D a puppet of cards that
   mirrors to turn). Pieces are chunky against him (`worlds.md` sections 8-9); tall landmarks are layered flats cut
   by the top edge, unless their top is the point (a crater, a spire): then nearer and toy-scale, top in frame. The
   dressing comes from what the place would hold; counts the brief gives hold ("a few" = 2-4).
9. **What is walked on, under or into is BUILT in 3D, never a standing flat.** A standing card is only for things
   seen from the front and walked around (bushes, props, critters, far backdrop hills; trees are crosses, law 1).
   Walkable height is an OPEN construction: a deck on posts, ramps with a crown panel between leaning sides, thin
   treads on stepped stringers (rise <= ~1/8 of the hero), never a solid block for natural terrain. Anything entered
   is a box fold with an opening; floors, water and regions are printed into the page. The walk logic reads the same
   construction: feet on the deck; rails, walls and water stop the hero (`WalkField`, `mechanisms.md` section 14).
10. **Paper moves by rotating about creases.** Rise fast with 8-15 % overshoot and a 2-3 cycle quiver, still by ~1 s;
   fall softer with one small slap on the ground; stagger parts 0.05-0.1 s; nothing scales, stretches or fades in.
   Continuous motion (idle sway, walk bob) stays subtle: users cut critic-requested bob by 2-3x.
11. **Sound, if any, is soft, warm, low and sparse.** Noise-based flaps, one per gesture, at least ~0.5 s apart, and
   quiet footsteps under a walking hero. Where there is music it leads (paper peak 16-20 dB below it; the kit's felt
   piano in `lib/paper-music.js`, or the project's own): `sound.md`.
12. **The world is alive, with the brief's own life.** Choose 3-5 kinds from the environment and the time of day:
   its weather (leaves, snow, petals, rain and mist, dust and gusts, bubbles), its flyers (birds crossing above the
   trees, butterflies at flowers, fireflies over water at night), smoke curling from chimneys, cloud shadows, and
   creatures with a behaviour (they graze, peck and scatter, bound away from the hero, float, perch). All of it paper,
   small and slow, moving while the hero stands still (`motion.md` section 12, `lib/paper-life.js`).

## 2. Setting the direction: from the brief, or from references

There are two ways in, and most projects mix them. From the brief alone, the paper spec (section 3) is the target:
the palette, the pieces and their prints come from the subject, and every frame is judged against the spec.
References are the other way: images of how the world should look, from the user or, when the user asks, from an
image tool. Where a reference speaks, it sets the direction for the look and the elements, and the spec records what
you took from it; where it is silent, the brief and section 1 decide. Either way you build the world in paper as
section 1 says: a reference steers what you build and is never pasted in as a backdrop or a card (unless it is the
user's own art and they say so).

**References the user gives.** Look at every one before you plan and note what it gives: palette, materials and
motifs, silhouettes and proportions, density, light and shadow colour, motion (`gallery.md` section 1). Then use it
by its kind:

- **Already papercraft** (a photo of a pop-up book or a paper model, a papercraft render or game, a frame from an
  earlier build): it shows the craft as well as the subject, so it can be the look target itself. Take its craft;
  take its subjects only where the brief wants them. Read how its pieces are built (structure types, layers per
  print, the cut edges, the light, the focus band), map them onto the kit, and hold your test card and frames against
  it (`scripts/measure.py --target`, `scripts/ab_sheet.py`). Where it departs from section 1, decide whether that is
  the point (a white paper world, torn edges, a lower camera: follow it, it is the brief) or an accident of the photo
  (a table, hands, a page border, room light, phone blur or glare: keep the law); ask when you cannot tell, or note
  your reading in the spec.
- **A collage of concepts** (photos of a place, concept art, sketches, swatches, costumes, products, a brand guide, a
  still from a game or film, or only its name): it gives the idea, the theme and the designs, not the craft. Take its
  subjects, motifs, shapes, palette and mood, and translate each element into paper: a structure type for its form, a
  layered print for its surface (gradients become a few inks in value steps, gloss goes matte, fine detail becomes a
  few big motifs), this world's light for its lighting. Keep what makes the user's own designs recognisable (a
  character, a product, a brand: its exact colours, proportions and signature marks).
- **The user's own logo or mark,** built in paper, keeps its exact silhouette and holes: never add rings, halos,
  borders or ornaments nobody asked for, and run `P2.validateOutline()` on hand-made curves so no contour crosses
  itself or spikes.
- **A mixed board:** sort it first (this image gives the colours, that one the buildings, a third the craft), and
  settle conflicts between references, or with the prompt, before you build (`process.md` section 2).
- Never copy third-party characters, logos, text or whole compositions, and never ship third-party images (keep
  references in a folder outside the project). The gallery stays the quality bar, never a reference for content.

**Image generation, only when the user asks for it.** {{#imageGenEnabled}}An OpenRouter key is configured: use
`node <skill>/scripts/generate_image.mjs` (GPT Image 2.6 Flare; `--image-urls` for style inputs, `--aspect-ratio`,
`--output-dir <project>/refs`) and `edit_image.mjs` (Sunburst) for edits; both print JSON with the saved paths.{{/imageGenEnabled}}
Without a key, say so if they asked, and stay procedural. Never wait on it: if a call fails, stay procedural;
everything in this skill is reachable without it. It makes references that set the direction; it does not replace
the build (`image-gen.md` goes medium by medium):

- **What to make:** a few direction frames of the project in this style, at the camera the work will use (a scene at
  its play camera, a page flat and frontal, the key shots of a video), for the user to choose from (the chosen one
  becomes the target); designs for single elements (a hero, a landmark, a creature, a family of props, a page
  ornament) drawn as cut paper, which you then build in code with their own prints. Generated images go inside the
  work only if the user wants them.
- **How to ask:** one style description in this skill's words for the whole set (matte card, crisp cut edges lit on
  one side, layered printed pieces, soft shadows coloured by the world, the medium's camera, the ground or page past
  every edge), one subject line per image with its palette and light from the brief, and what must not appear (sky
  or horizon, a table or page edge, gloss, text). Always attach 2-3 gallery stills (`<skill>/assets/gallery/`) as
  style inputs, craft only (words alone return sculpted felt toys: `image-gen.md` section 4), and reject any frame
  that is not thin printed cards. Give each input a role (style, layout, palette and mood) and say what to take from
  it.
- **How to judge:** look at every output, regenerate sparingly and keep a short log (prompt, inputs, verdict). Reject
  the usual drifts: soft, felt-like paper, deckled sheets where the work wants crisp card, a glossy CG render, a page
  on a table, flat vector art, a pale sticker rim round every piece, one ornament on everything. A target generated
  from your own build's screenshots ("this world, in this visual language, but better") stays reachable; frames made
  from words alone are idealised: steer by them, but never make "a critic cannot tell them apart" the finish line.

## 3. Before code: write the paper spec

Write this block into the project's `spec.md` (`papercraft.mjs new` leaves the skeleton) and fill every line with
numbers. Then audit it: "would I write this exact spec for any similar prompt?" If yes, push the palette, printed
motifs and silhouettes toward the subject's own world (a Mars dome: rust and oxide cards with printed rivets; a reef:
coral and kelp with scalloped edges). Everything changes with the subject (silhouettes, prints, palette, light,
structure types, what the hero walks on, layout, life, sounds) except laws 1-12. `gallery.md` takes five briefs
through it. Keep the labels as they are: the viewer's Spec panel reads them, and its swatches are the PALETTE hexes.

```text
BRIEF      the prompt's place, culture, season, weather, time, scale and mood words; must-haves and must-nots; each
           reference (the user's, or generated when asked), its kind (papercraft or concepts) and what it gives
           (palette, materials, motifs, light, density, motion)
SUBJECT    the world and its twist (what only this project has), and what the reader looks at first
STOCK      paper per layer (cardstock / kraft / watercolour / construction / tissue / corrugated), fibre amount
PALETTE    8-12 hex DERIVED from this brief (palettes.md section 3), with roles: ground light/dark, lead family,
           2 contrasting accents, ink, shadow tint, haze; none copied from the example
LIGHT      key colour + direction (azimuth / elevation deg), frontal fill ratio, shadow tint, night / practical lights
LENS       fov, pitch (40-55), sharp band % of frame, max blur px@1080, what overlaps the bottom edge
FORMAT     every deliverable: aspect and size (1920x1080, a 1080x1920 Reel, 1080x1350...), fps and length, the
           platform and its safe area (formats.md); the view is authored for 16:9
GROUND     what this world's floor is made of and its own features (deck plates, sand ripples, snow drifts, moss,
           tiles); water only if the brief has it
LAYOUT     the subject's own leading line (a lane, a corridor, a current, a ski run, a channel), landmarks, hero
           position, groups and clearings, kinds of pieces (15-25)
MOTION     mechanisms used, rise / fall timing, stagger, idle sway amplitude, camera behaviour
LIFE       3-5 kinds from the environment (weather, flyers, smoke, creatures and their behaviours), day / night
TYPES      the structure types this world uses for each kind of piece, and any it extends, combines or defines
SOUND      none | flaps + steps (+ music); levels
BANNED     the tells (`look.md` section 12) + anything this piece must not become
QA         the frames / sizes you will capture and what each must show
```

## 4. Pick the build path

Read only what the task needs, when it needs it (all files in `<skill>/references/`). The minimum before the first frame:

- **3D scene, diorama or walking game:** `papercraft.mjs new <dir>` (the 3D harness as is + your own `scene.js`;
  `H.setHero()` only if someone walks). Read `gallery.md` 1, `structures.md` 0-4, `three-js.md` 1, 3, 8,
  `procedural-art.md` 3, `look.md` 8b, 11, `palettes.md` 3, and for a walking hero `mechanisms.md` 12, 14.
- **A 3D world you scroll or travel through** (a showcase, a product reveal): the same 3D path with the camera on a
  controller (`motion.md` section 11: `H.setCameraController`, `roam`, `glideSchedule`). Never flatten a brief for a
  3D world into HTML cards.
- **Film, trailer, Reel or any video:** the 3D path plus `motion.md` section 11 (the film wiring: `autoOpen: false`,
  `H.cue`, `H.fold`, the camera controller, `checkContinuity`, light over time with `H.mixMood`; and how a film
  differs from the game: a moving camera, a bigger subject, more going on), `formats.md` and `sound.md`. Set `film`
  in `papercraft.json`; review a still of every shot with `capture { clock }`; the user renders it with Export.
  The 2D path films only a walking hero's world, with no scripted camera and no sound.
- **2D scene, illustration, side-scroller:** `papercraft.mjs new <dir> --kind 2d` (`harness-2d.js` as is + your own
  `scene.js`; it needs a hero); the same reading with `web-2d.md` sections 2-3 instead of `three-js.md`.
- **Web page or app UI in paper, or a non-browser engine:** the stage plays and captures harness scenes only. Say so;
  build such a page only when the user still wants it here (`paper-ui.md`, `web-2d.md` 4-5, `engines.md`), and
  review it some other way.

Then, as questions come up:

| Question | Read | Kit |
|---|---|---|
| Your pieces: props, characters, buildings, creatures, machines, plants | `procedural-art.md` | `printCard` + `P.layer` / `P.parts`, `drawnPiece`; outlines: `shape.*`, `validateOutline` |
| Which structure type builds a thing (trees, rocks, buildings, logos, cutouts, water, domes...) | `structures.md` | `structures.html` sampler in `<skill>/assets/templates/popup-3d/`; `crossCard`, `fanCard`, `boxFold`, `prismFold`, `extrudedLayerStack`, `imageCard`, `H.stack`, `H.dome`, `water` |
| Your constructions in detail: crosses, box folds, platforms, layered flats, bridges, piers, stairs | `mechanisms.md` (14: built ground) | `hinge`, `crossCard`, `layeredCard`, `boxFold`, `platform`, `WalkField` |
| Timing, springs, puppets, the camera; films and scripted cameras | `motion.md` (11: film wiring) | `FlapSpring`, `windSway`, `FixedClock`, `glideSchedule`, `polarCameraPos`, `checkContinuity`; `H.cue`, `H.fold`, `H.setCameraController` |
| Endless worlds, a camera that follows the hero, composition | `worlds.md` | `walkArea` / `camBox`, `H.inReach`, `H.printed`; the countryside `scene.js` in `<skill>/assets/templates/popup-3d/` |
| Seeing the range; turning a prompt and references into a world | `gallery.md`, section 2 | `<skill>/assets/gallery/*.jpg` |
| Another frame: 9:16, square, 4:5, 4K, ultrawide; platform sizes, safe areas | `formats.md` | the stage's `aspect`; `?size=` `?aspect=` `?safe=` |
| References and cutout sheets made with an image tool (only when asked) | section 2, then `image-gen.md` | `scripts/extract_cutouts.py`, `imageCard`, `scripts/measure.py --target` |
| Weather, flyers, smoke, bursts, creatures that move | `motion.md` (12: a living world) | `lib/paper-life.js` |
| Colour; paper sounds and music | `palettes.md`; `sound.md` | `<skill>/assets/lights.json`; `lib/paper-sound.js`, `lib/paper-music.js` |
| Planning, measuring, critiquing, finishing | `process.md` | `scripts/measure.py`, `scripts/ab_sheet.py` |

**Write your own pieces.** `kit/lib/` is plumbing to import: the structure types' constructors take YOUR outlines and
prints. Every THING in your world you design for your subject. The examples and the countryside scene are one world:
read them to see how a recipe becomes code, never assemble a new subject from those parts; replace the scene, keep the
harness. (The workspace may hold the countryside seed as a project; it is the same world, never a palette to reuse.)

## 5. Workflow

1. **Brief, references, spec.** Read the prompt and every reference the user gave, each by its kind (section 2),
   look at the gallery world closest to it and one far from it, then write `spec.md` and the deliverables in
   `papercraft.json`. Ask only what the brief cannot settle (the subject, a must-have, the format); otherwise decide
   and note it in the spec.
2. **Prove the material on one test card** before building content: `papercraft.mjs new`, then one printed card
   standing on a printed ground under the final light and lens (make the scene branch on `H.flags.TEST` and look with
   `capture { address: { contentSet, diag: "test", clock: 2.5 } }`: `three-js.md` section 1). Check: matte, a contact
   shadow in the world's colour, the cut edge (dark line + lit-side highlight), fibre visible but quiet, sharp band
   and blur where expected. Fix here; every later asset inherits it.
3. **Design and build your pieces, then the world.** List the 15-25 kinds of piece your subject needs and design each:
   silhouette (chunky, convex lobes, flat base), structure type (`structures.md` section 0) and print (law 4,
   `procedural-art.md` section 3); the hero, if there is one, as in law 8. Prove two or three kinds on the test card,
   then landmarks and the leading line by hand, then the fill of groups and clearings (law 8). Build what is walked
   on, under or into first (law 9) and wire its walk surface (`WalkField`) before dressing around it. Use the user's
   points (`world: [x, z]`) when they point at where something should go.
4. **Motion.** Hinges and springs from `motion.md`. Rise in flat-stack order: the card lying on top when folded rises
   first (3D cards fold back, so the nearest first; 2D cards fold forward, so the farthest first), staggered; closing
   is the exact reverse.
5. **Sound** (optional) from `sound.md`; keep it quieter and sparser than feels necessary.
6. **Capture deterministically.** Seed every random choice and drive motion from the harness's fixed-step clock, never
   wall time. Every review frame is `restart(); step(T)`: on the stage that is `clock: T`, never a grab of the running
   loop. Capture the settled frame, a mid-rise frame and a wide frame, at every deliverable's own `aspect`.
7. **Check, then critique.** After each batch of edits: `get-scene-state` (no `errors`, `heroClips` empty, `cards` and
   `buildMs` sane; a build over ~5 s: trim the slowest prints, `three-js.md` sections 8-10), then capture and LOOK
   at the frames at full size. Judge by section 8 and `look.md` sections 11-12 (and against a target with
   `measure.py --target` / `ab_sheet.py` where available), fix the top three problems, and repeat at most three
   rounds. Refine rather than add. With a time box, reach the first full frame by half of it and spend the rest on
   these rounds (stopping at the first frame left stamped clones, straight ground edges and an empty middle).
8. **Report honestly** what was verified (with the frames, kept in `frames/`) and what was not. Finish with the stage
   on the frame you are proud of (`navigate-to`), and for a film tell the user how to export it.

## 6. Fake-paper tells (ban list)

The tells that make a frame read as CG instead of paper, each with the fix that worked, are in one list:
`references/look.md` section 12. Read it before the first review round and again before you report.

## 7. Starting values

Every number that held up (thickness, print layers, step sizes, light, shadow tint, lens, grade, flap timing, sway,
sound) is in one table: `references/look.md` section 11; density and sizes against the hero are in
`references/worlds.md` sections 8-9.

## 8. Check the render

After every visual change, capture the same frames (same addresses) and look at them at full size and in crops:

- [ ] Ground past every edge; no sky, horizon, table or book edge; the camera 40-55 degrees down.
- [ ] Every deliverable format captured at its own `aspect`: the same world, the subject in frame (in a 9:16 frame
      inside the platform's safe area: `?safe=all`), the far rows of a tall frame filled (`formats.md`).
- [ ] A full model world: groups of different chunky pieces, the sharp band packed (barePct <= ~55), open ground
      mostly outside it, a leading line, the subject off-centre, big blurred pieces at the bottom edge.
- [ ] Upright round things are slotted crosses, both planes printed, none edge-on; low things are single cards facing
      the camera.
- [ ] No stamped repeats: 4-6 seeded variants per kind (outline, size +-15 %, print), twins 3+ piece-widths apart,
      no open patch over ~1/6 of the frame without a group.
- [ ] Palette, ground and leading lines are this brief's (and its references'): no colour from the example or the
      gallery, no river or wash formula unless the subject has them (a renamed river is the same leak), one leading
      line unless it has two routes; muted paper greens, cream whites, dark inks, no colour fog.
- [ ] No straight ground edge over ~15 % of the frame width: leading lines bend twice in frame, region borders are
      torn with a pale fibrous fringe; the middle gets volume from nested landforms (3-5 cards stepped in value).
- [ ] If there is a hero: a 3D paper model that reads from every side and turns to face the way it walks (striding
      limbs, a readable face, costume detail, toy proportions, colours that contrast with the ground), and no card of
      him cuts into another, standing or walking (`get-scene-state` `heroClips` is `[]`).
- [ ] No card cuts into another in any moving construction, at a few poses (`cardClips`); no flicker where two cards
      overlap (`mechanisms.md` sections 1 and 12).
- [ ] Nothing glossy; under ~1 % clipped pixels; the darkest 20 % take the world's shadow colour, never neutral grey.
- [ ] A contact shadow under every standing piece; cast shadows where the camera sees them (`diag: "key"`);
      camera-facing cards not grey.
- [ ] Cut edges: a thin dark line and a pale highlight on the lit side only; no halo, no edge-on slivers, no
      stair-stepped edges, nothing along folds.
- [ ] Every print a layered collage (3+ values, lip + short shadow, an ornament, a contrasting accent) designed for
      this subject; never a flat fill, a thin ink drawing or a fill with noise, never a countryside example.
- [ ] Everything walked on, under or into is built open; if there is a hero, he walks it: feet on the surface,
      never inside a rail or floating; water and walls stop him.
- [ ] One sharp band across the subject (law 6), top and bottom blurred; nothing important blurred, the hero (if
      any) always inside it.
- [ ] Motion: hinge rotation only; one overshoot, settled by ~1 s; nothing pops in; a scripted camera or actor passes
      `checkContinuity()` (no teleports). Sound (if any): never constant; with music, the music leads (paper peak
      16-20 dB below it) and the paper is warm (>= ~80 % of its energy under 1.5 kHz).
- [ ] A user's logo or mark keeps its exact proportions, with nothing added round it, and passes `validateOutline()`.
- [ ] The world is alive with its own life: 3-5 kinds from this environment (weather, flyers, smoke, creatures with
      a behaviour), small and slow, never filling the air; a still frame shows a few of them.
- [ ] With a target or reference frame: each review frame beside it (and `measure.py frame --target target` where
      Python is available); the subject's size in the frame, the brightness, the saturation and the sharp band
      within reach of the target's. Passing gates do not show this (`process.md` section 6).
- [ ] A film: a still of every shot (`clock`) checked as above; a camera move in every shot unless the brief asks
      for a locked frame; holds of 2-3 s at most; at clocks 0.5 s apart no two neighbours alike (`motion.md`
      section 11).
- [ ] `papercraft.mjs check` passes; `get-scene-state` shows no `errors`.

## 9. Gotchas

- **Clock, fps, build cost:** clamp the real-time step to [0, 0.05] s (a negative step runs every spring
  backwards); measure fps in the live loop, never by timing `step()`; a print costs pixels times layers (most 2-8 ms,
  a big many-layered one 50-100 ms: `three-js.md` sections 8-10, `web-2d.md` section 3).
- **The bridge comes first.** `kit/pneuma-bridge.js` must be a classic script before the import map: it asks WebGL for
  a readable drawing buffer and records errors from the first line. Without it the stage cannot seek, capture or
  report (it says "no bridge"); `papercraft.mjs check` names the fix.
- **The world is built for the frame it opens with.** The harness reads `?aspect` / `?size` once; never rebuild on
  resize yourself. A different frame is a reload (`aspect`), which the stage does for you.
- **A page that throws shows nothing new.** A syntax error in `scene.js` leaves an empty or half-built page;
  `get-scene-state` `errors` and the stage's error chip say why. Read them before guessing.
- **Wall time breaks review.** `Date.now()`, `performance.now()` or `Math.random()` in motion or layout makes
  `restart(); step(T)` differ from run to run and from the export; use the harness clock and seeded generators.
- **Taste comes from a human.** Metrics and critics push toward more (more bob, more sound, more detail); the owner
  of the source project kept asking for calmer, quieter, subtler in the game. When in doubt there, take something
  away. Calm is not empty: the same owner rejected a film for a small, sparse, slow scene and asked for "a dynamic
  scene with things going on, cinematic camera motions". The brief and the user's word set the level.
