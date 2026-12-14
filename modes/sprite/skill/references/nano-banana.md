# Pixel characters in Sprite

Use this route for a two-legged game character with a walk, run, idle or a
matching everyday gesture. The bundle adapts [Pixel Character Craft](https://github.com/cayden970207/nb3-pixel-character-craft)
at 25acf57. Starter and mannequin art is CC0. See `../nb3/LICENSE`.

## Make the creative choices first

Ask only for missing choices together. Resolve view (top-down four ways or
isometric eight), size, appearance (one of the starters or their own design)
and scope (one pilot, a full cycle, several actions). Check whether any
one-sided detail must stay on the same anatomical side. If so, use custom
individually drawn sheets. The canonical cards here require mirroring.

| Cell | Body | Face | Card for one direction |
|---|---|---|---|
| chibi_32 | 23–26 px | dark 1×2 eyes | 104×78 |
| cozy_48 | 34–38 px | dark 1×2 eyes | 140×105 |
| studio_64 | 54–59 px | jewel 2×3 eyes, one white glint | 180×135 |
| heroic_128 | 86–90 px | fine brows and expression | two 256×144 halves |

Use 64 for expressive faces unless a size is already set. Cell size includes
clearance. A 64-pixel cell does not promise a 64-pixel-tall body. Design a
distinct silhouette, 3–4 signature colours, light/dark separation at the
ankles and empty hands for locomotion. Pure magenta and pink-purple glows
get cut away. For coats, ask for a split front hem.

## From identity to a playable pilot

Run from the workspace. These examples use the same character throughout.

```sh
node {SKILL_PATH}/scripts/nb3.mjs catalog
node {SKILL_PATH}/scripts/nb3.mjs plan --arch studio_64 --perspective iso8 --action walk
node {SKILL_PATH}/scripts/nb3.mjs design --dir rue --name Rue --arch studio_64 --starter jp_urban --brief "A harbour baker with russet braids, a navy beret, bright coral neckerchief, white shirt, mint apron and sturdy brown clogs."
```

Inspect the chosen starter card under `nb3/starters` and the returned full
body. The design command initializes a game character and puts that single
1K reference on the rail. Use an existing drawing instead by copying it into
the character's refs and running `sprite-project.mjs add-ref --dir rue --id own
--role custom --file refs/own.png --uploaded` after init. Then add
`--ref own --arch studio_64` to both commands below.

```sh
node {SKILL_PATH}/scripts/nb3.mjs pilot --dir rue --perspective iso8 --action walk
# After review and approval only
node {SKILL_PATH}/scripts/nb3.mjs finish --dir rue --perspective iso8 --action walk --approved
```

**Review both the design and one direction before ordering more.** Use the
user's judgement unless they specifically delegated art approval. Show the
SE pilot (S for top-down) on the stage. Inspect the actual strip enlarged
with nearest-neighbour sampling, frame 4 to 5, frame 8 to 1, head and
shoulders moving together, consistent shoes, and the returning contact.
Check every view after finishing, especially no eyes on N or NE. Read
warnings and QC, including floating feet, head motion, edge contact and
scale. Check visible motion even when QC passes. Do not pin the head or
vertically align by hair. A frozen or wrong-facing row needs a new drawing.
Use the Sprite viewer actions and the game export finish line in SKILL.md.

**Cost and order.** Quote the plan in calls. A starter redesign costs one.
At 32/48/64 a single 4:3 2K card draws 8 frames. A pilot consumes one of the
3 (topdown4) or 5 (iso8) calls per cycle. At 128 a facing costs two 16:9
2K calls. The second takes the first output as its identity reference. Check
both halves. The final sheet mirrors individual cells without reversing
time. Actions use `--action uni_toast_tea` or another catalog ID, omit
`--perspective`. Only studio_64 supports them. They take 1–2 calls for
four poses each, from the separate 128×72 cards. Leave furniture to the
game and attach only the small handheld prop the card allows. The image
service is Nano Banana 3 via OpenRouter. On this route allow roughly
$0.05 for a design and $0.07 per direction card, often tens of seconds per
call. Report returned costs, never promise a price or count a failed call as free.

**One writer at a time per character.** Node, ffmpeg, ffprobe and uv are
needed. uv resolves Pillow and NumPy. Keep every option identical between
pilot and finish, including any `--note` for extra art direction. Keep
`nb3/<view>-<action>-tN/raw`. If assembly stops before registration, repeat
the same command to reuse ready files. For a partially registered redraw,
inspect the target and its mirror before making another request. A failed or pending call stops the job.
Inspect the receipt before another take. A fresh `--take 2` on design
creates `--ref nb3-2`. A new motion take has its own raw directory and
replaces staged rows as it lands. Re-export after changes. Do not mix takes
when judging a complete set.

**Correct one direction** after finishing a complete set. Check the active
reference and use a fresh take. A mirrored direction redraws its source and
refreshes both partners. All other directions reuse their registered cards.
Review the whole sheet and re-export the character after changing a row.

```sh
node {SKILL_PATH}/scripts/nb3.mjs redraw --dir rue --perspective iso8 --action walk --direction NE --take 2 --note "Keep the beret entirely inside each cell and hide the eyes."
node {SKILL_PATH}/scripts/craft-project-io.mjs cost --path rue/project.json
```

**Without an API key** add `--relay` to design, pilot, finish or redraw.
It prints one request or an array for independent remaining cards. Give the
user the exact ordered reference paths, prompt, resolution and shape.
Use Nano Banana 3 in the web app. Save each full download under the printed
stem in a workspace folder and repeat with `--import-dir <folder>` instead
of `--relay`. Imports are recorded as uploads. For HD, import h0 first and use the next printed
request with h0 as Image 1 for h1. Repeat the import with the downloads
until the command returns motion IDs. `awaiting-download` means the next
card still needs to be drawn. Never substitute a different model silently.

**Engine handoff.** The assembled PNG and meta.json live beside raw. Choose
nearest filtering, disable mipmaps and read the actual row order in meta.json.
Use a centered X pivot and ground Y of 27, 40, 58 or 110 respectively
from the top (invert Y for bottom-based origins). Use 9 fps for walking,
12 for running, 6 for idle and 5 for gestures. For Phaser, deliver the
registered whole-character Aseprite JSON + PNG zip. For engines that
require fewer frames, explain any deliberate retiming before conversion.
