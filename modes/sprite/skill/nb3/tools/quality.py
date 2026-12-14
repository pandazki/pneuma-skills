"""Pose diagnostics adapted from stabilize_strip.py and assemble_sheet.py
(cayden970207/nb3-pixel-character-craft@25acf57, MIT, see ../LICENSE).
"""

import numpy as np

HEAD_RATIO = {32: 0.50, 48: 0.52, 64: 0.36, 128: 0.30}


def row_qc(frames, direction, gait):
    """Measure a row of nonempty poses. Only walk and run have heel strikes."""
    cell = len(frames[0])
    ratio = HEAD_RATIO[cell]
    tops, bottoms, heights, foot_spans = [], [], [], []
    tips, widths, heads, torsos = [], [], [], []
    clips = 0
    for frame in frames:
        mask = frame[..., 3] > 0
        ys, xs = np.where(mask)
        top, bottom = int(ys.min()), int(ys.max())
        height = bottom - top + 1
        heights.append(height)
        tops.append(top)
        bottoms.append(bottom)
        if top == 0 or bottom == cell - 1 or xs.min() == 0 or xs.max() == cell - 1:
            clips += 1
        tips.append(float(np.median(np.where(mask[top])[0])))
        widths.append(int(mask[top:top + max(4, round(height * ratio))].sum(axis=1).max()))
        head = mask[top:top + max(4, round(height * min(0.32, ratio)))]
        torso = mask[top + round(height * 0.42):top + round(height * 0.72)]
        heads.append(float(np.median(np.where(head)[1])))
        core = np.where(torso)[1]
        torsos.append(float(np.median(core if len(core) else xs)))
        foot = np.where(mask[max(top, bottom - 3):bottom + 1])[1]
        foot_spans.append(int(foot.max() - foot.min() + 1))

    # Compare the visible head band with frame one, compensating for vertical bob.
    band = max(4, round(heights[0] * ratio))
    ref = frames[0][tops[0]:tops[0] + band]
    boil = []
    for frame, top in zip(frames[1:], tops[1:]):
        cur = frame[top:top + band]
        n = min(len(ref), len(cur))
        a, b = ref[:n].astype(np.int16), cur[:n].astype(np.int16)
        union = (a[..., 3] > 0) | (b[..., 3] > 0)
        changed = (a[..., 3] != b[..., 3]) | (np.abs(a[..., :3] - b[..., :3]).mean(axis=-1) > 16)
        boil.append(float(changed[union].mean() * 100))

    def span(values):
        return round(max(values) - min(values), 2)

    mid = bottoms[4] - bottoms[3] if gait else None
    wrap = bottoms[0] - bottoms[-1] if gait else None
    return {
        "dir": direction, "frames": len(frames), "clipFrames": clips,
        "minH": min(heights), "maxH": max(heights),
        "bobSpanPx": span(tops), "y0PerFrame": tops, "y1PerFrame": bottoms,
        "footPlantF4toF5Px": mid, "footPlantF8toF1Px": wrap,
        "floatingFootAlert": gait and min(mid, wrap) < 0,
        "neckShearSpanPx": span([t - h for t, h in zip(torsos, heads)]),
        "minFootSpanPx": min(foot_spans), "maxFootSpanPx": max(foot_spans),
        "hatTipWobblePx": span(tips), "headWidthJitterPx": span(widths),
        "headCxWobblePx": span(heads), "torsoCxWobblePx": span(torsos),
        "headPixelBoilPct": round(float(np.mean(boil)), 2),
    }


def summary(rows, action):
    metrics = [row_qc(frames, direction, action in ("walk", "run"))
               for direction, frames in rows.items()]
    clips = sum(m["clipFrames"] for m in metrics)
    floating = [m["dir"] for m in metrics if m["floatingFootAlert"]]
    # Torso sway on action cards may be the intended gesture, e.g. a bow.
    wobble = [m["dir"] for m in metrics if m["torsoCxWobblePx"] > 2]
    return {
        "pass": not (clips or floating or (not action.startswith("uni_") and wobble)),
        "totalClipFrames": clips, "totalEmptyFrames": 0, "floatingFootRows": floating,
        "maxBobSpanPx": max(m["bobSpanPx"] for m in metrics),
        "maxNeckShearPx": max(m["neckShearSpanPx"] for m in metrics),
        "maxHatTipWobblePx": max(m["hatTipWobblePx"] for m in metrics),
        "maxHeadCxWobblePx": max(m["headCxWobblePx"] for m in metrics),
        "maxTorsoCxWobblePx": max(m["torsoCxWobblePx"] for m in metrics),
        "maxHeadPixelBoilPct": max(m["headPixelBoilPct"] for m in metrics),
        "perRow": metrics,
    }
