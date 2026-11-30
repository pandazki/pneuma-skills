---
name: get-video-dimensions
description: Getting the width and height of a video file with Mediabunny
metadata:
  tags: dimensions, width, height, resolution, size, video
---

# Getting video dimensions with Mediabunny

Mediabunny can extract the width and height of a video file. It works in browser, Node.js, and Bun environments.

Pneuma compositions take the measured values as input. Run the helper in
a preparation script or in standalone Studio with Mediabunny installed
(`bunx remotion add mediabunny` in the seed project).

```ts
import { ALL_FORMATS, Input, type Source, UrlSource } from "mediabunny";

export async function getVideoDimensions(source: Source | string) {
  const input = new Input({
    formats: ALL_FORMATS,
    source: typeof source === "string" ? new UrlSource(source) : source,
  });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("The file has no video track");
    return { width: track.displayWidth, height: track.displayHeight };
  } finally {
    input.dispose();
  }
}
```

For a local path in Bun or Node, import `FilePathSource` from `mediabunny`
and pass `new FilePathSource("public/video.mp4")`. In a browser, pass a URL
or wrap an uploaded `File` in `new BlobSource(file)` from the same package.
