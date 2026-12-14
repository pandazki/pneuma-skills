# Tidepost in motion

The five silent loops show the [six editable Sprite characters](../seed/README.md).
Every frame comes from a delivered sheet or the installed SE pose guide.
Codex ran GPT-6.3-Astra at xhigh inside Pneuma Sprite to direct the three
original 2K harbour backgrounds with Nano Banana 3 and compose the scenes.
The recorder uses compressed copies of those paintings. Playback adds
integer-scale sprite animation, lighting, ripples, birds and camera motion.
The compass and workbench illustrate the workflow. The viewer has its own
interactive controls.

| Loop | Scene |
|---|---|
| hero | Follow the mail run past the lighthouse |
| directions | Compare Kiri's eight views at the same stride phase |
| poses | Follow the eight southeast poses from mannequin to pixels |
| sizes | Watch 32, 48 and 128 px characters cross the market square |
| tea | Watch Suzu greet a guest and raise her cup at sundown |

## Re-record

Install the six gallery entries into the same workspace. Run from a source
checkout with Node, Chrome, Playwright Core, ImageMagick 7 and FFmpeg with
libvpx-vp9. The recorder accepts a local Playwright module path if it is
installed elsewhere.

```sh
PLAYWRIGHT_CORE=/path/to/playwright-core node modes/sprite/showcase/record.mjs "$WORKSPACE"
```

Append one loop name or `cards` to refresh only that output. Each take is
120 frames at 24 fps, 1376 × 768. The hero poster is frame 36. The six
1280 × 720 portraits sample a pose on its native grid against a cropped
plate. The recorder serves an explicit list of local files over loopback.
No keys or generation requests are needed.
