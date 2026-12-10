/**
 * The mounted stage's frame renderer, registered by `PapercraftPreview` and answered through
 * `ViewerContract.captureViewport`.
 *
 * The framework's generic capture would be wrong twice: it would shoot the whole pane (toolbar, transport, strip),
 * and a WebGL canvas inside the scene iframe rasterizes black under DOM snapshotting. Only the scene's bridge can hand
 * back the frame, so the stage registers here. Its own module so the viewer and `pneuma-mode.ts` do not import each
 * other.
 */

import type { ViewportCapture } from "../../../core/types/viewer-contract.js";

type StageCapture = () => Promise<ViewportCapture | null>;

const seam: { current: StageCapture | null } = { current: null };

export function setStageCapture(capture: StageCapture | null): void {
  seam.current = capture;
}

export function captureStage(): Promise<ViewportCapture | null> {
  return seam.current ? seam.current() : Promise.resolve(null);
}
