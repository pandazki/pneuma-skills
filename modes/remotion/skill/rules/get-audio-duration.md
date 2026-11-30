---
name: get-audio-duration
description: Getting the duration of an audio file in seconds with Mediabunny
metadata:
  tags: duration, audio, length, time, seconds, mp3, wav
---

# Getting audio duration with Mediabunny

Mediabunny can extract the duration of an audio file. It works in browser, Node.js, and Bun environments.

Pneuma compositions take the measured values as input. Run the helper in
a preparation script or in standalone Studio with Mediabunny installed
(`bunx remotion add mediabunny` in the seed project).

```ts
import { ALL_FORMATS, Input, type Source, UrlSource } from "mediabunny";

export async function getAudioDuration(source: Source | string) {
  const input = new Input({
    formats: ALL_FORMATS,
    source: typeof source === "string" ? new UrlSource(source) : source,
  });
  try {
    return await input.computeDuration();
  } finally {
    input.dispose();
  }
}
```

For a local path in Bun or Node, import `FilePathSource` from `mediabunny`
and pass `new FilePathSource("public/audio.mp3")`. In a browser, pass a URL
or wrap an uploaded `File` in `new BlobSource(file)` from the same package.
