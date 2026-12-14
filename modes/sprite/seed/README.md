# Tidepost

Choose one character in the Sprite gallery. Each opens as a separate, editable
content set. Pipit is bundled in the mode archive. The other five have
content-addressed downloads pinned in [the manifest](../manifest.ts).

| Character | Grid | Animation | Rows × poses | Atlas |
|---|---|---|---|---|
| Kiri | 64 px | Isometric walk | 8 × 8 | iso8-walk-t1 |
| Pipit | 32 px | Top-down run | 4 × 8 | topdown4-run-t1 |
| Suzu | 64 px | Toast and wave | 4 × 4 and 2 × 4 | action-uni-toast-tea-t1 and action-uni-wave-beckon-t1 |
| Lumen | 64 px | Isometric run | 8 × 8 | iso8-run-t2 |
| Brio | 48 px | Top-down walk | 4 × 8 | topdown4-walk-t1 |
| Vesper | 128 px | Top-down walk | 4 × 8 | topdown4-walk-t2 |

Each character began in an empty Pneuma Sprite workspace with a brief and
the installed skill. Codex ran GPT-6.3-Astra at xhigh, chose a starter and
directed Nano Banana 3 on OpenRouter. The agent inspected a pilot before
ordering additional directions. The supplied [cards and extraction
tools](../NOTICE.md) define the poses, grid and foot pivot. The westward
views mirror the matching eastward poses frame by frame.

Each project retains the design, raw inputs, provenance, individual
transparent frames, GIFs, row atlases, inspection reports and an Aseprite
JSON and PNG export. The combined sheet and its diagnostics live under
`nb3/<atlas>/`. Follow each frame's provenance for its raw input. A
corrected direction can reuse the original cards for the other directions.
The current Lumen and Vesper sheets include corrections to hair clearance
and the east-facing profile respectively.

## What to check in playback

- Kiri's north-facing bag moves with the shoulders. The measured torso
  range is three pixels. Two further takes did not improve that range.
  The first take kept a steadier clasp and brim. Its QC warning is retained.
- Inspect the source slot margins on Brio and Lumen. None of the 248
  delivered cells are blank or touch an outer edge. No gait row triggered
  the floating-foot check.
- Suzu pauses with the cup and Vesper's first two southward poses differ
  very little. The reports keep these near-duplicate warnings. They are
  included at the original timing.

## Publishing a replacement

After reviewing and exporting the character, run the following with an
empty destination path whose final component is the character ID.

```sh
bun modes/sprite/showcase/build-seeds.mjs "$WORKSPACE/kiri" "$STAGING/kiri"
bun scripts/publish-seed.ts "$STAGING/kiri" --mode sprite --dry-run
bun scripts/publish-seed.ts "$STAGING/kiri" --mode sprite
```

Update the corresponding pin, gallery portrait and [showcase](../showcase/README.md).
For Pipit, replace the bundled directory with the staged output. Keep
scratch images, session data and unregistered copies out of both formats.
