---
name: ffmpeg
description: Using FFmpeg and FFprobe in Remotion
metadata:
  tags: ffmpeg, ffprobe, video, trimming
---

## FFmpeg in Remotion

`ffmpeg` and `ffprobe` do not need to be installed. They are available via the `bunx remotion ffmpeg` and `bunx remotion ffprobe`:

```bash
bunx remotion ffmpeg -i input.mp4 output.mp3
bunx remotion ffprobe input.mp4
```

### Trimming videos

Keep the source intact when only the composition needs a shorter clip.
For example, use frames `5 * fps` through `10 * fps` (exclusive) as
`trimBefore` and `trimAfter` on a 4.0.438 media component. See
[videos.md](videos.md) for the playback and export targets.

For a standalone file starting at five seconds and lasting five seconds,
re-encode so the cut can start between source keyframes:

```bash
bunx remotion ffmpeg -ss 5 -i public/input.mp4 -t 5 -c:v libx264 -c:a aac public/trimmed.mp4
```

### Find silence before trimming a recording

Measure the audio stream, then use the measured `input_thresh` from the
JSON output as the noise threshold. For example, if the value is `-42`:

```bash
bunx remotion ffmpeg -i public/input.mp4 -map 0:a:0 -af loudnorm=print_format=json -f null -
bunx remotion ffmpeg -i public/input.mp4 -map 0:a:0 -af silencedetect=noise=-42dB:d=0.5 -f null -
```

The bundled FFmpeg includes both filters. Inspect the detected
intervals alongside the file duration. Trim a leading or trailing interval
only if it reaches that edge and the pause can be removed. Keep internal
pauses unless the edit calls for removing them.
