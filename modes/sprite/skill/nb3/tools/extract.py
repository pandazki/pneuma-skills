"""Recover virtual pixels on NB3 cards. Adapted from extract_nb3_strip.py
(cayden970207/nb3-pixel-character-craft@25acf57, MIT, see ../LICENSE).
"""

import numpy as np
from PIL import Image

# V5.2 card origins in virtual pixels, from export_nb3_cards. Unlike the
# eight-pose layouts, one-row cards center the crop rather than the pivot.
CENTERS_AND_BASELINES = {
    32: ([14, 39, 64, 89], [35, 73]),
    48: ([18, 53, 88, 123], [48, 100]),
    64: ([23, 68, 113, 158], [60, 127]),
    128: ([33, 96, 160, 223], [127]),
}


def magenta(rgb):
    r, g, b = rgb.astype(np.int16).transpose(2, 0, 1)
    strong = (r > 155) & (b > 145) & (g < np.minimum(r, b) - 48)
    soft = (r > 135) & (b > 125) & (g < np.minimum(r, b) - 30) & (np.abs(r - b) < 75)
    return strong, soft


def sample_slot(arr, grid, x0, x1, y0, y1):
    """Search a 10×10 phase window independently in each pose. Compare
    both diagonals across the core of each block, then sample a 3×3 median.
    """
    gw, gh = grid
    height, width = arr.shape[:2]

    def samples(start, stop, size, count, shift, gap):
        frac = np.arange(start, stop) + 0.5 + shift
        return [np.clip(np.round((frac + d) * (size / count)).astype(int), 0, size - 1)
                for d in (-gap, 0, gap)]

    offsets = [s * 0.05 for i in range(1, 10, 2) for s in (-i, i)]
    xs = [samples(x0, x1, width, gw, s, 0.12) for s in offsets]
    ys = [samples(y0, y1, height, gh, s, 0.12) for s in offsets]
    score = float("inf")
    for v in ys:
        for u in xs:
            a, b, c, d = (arr[np.ix_(y, x)].astype(np.int16)
                          for y in (v[0], v[2]) for x in (u[0], u[2]))
            error = np.mean(np.abs(a - d) + np.abs(b - c))
            if error < score:
                score, best_x, best_y = float(error), u, v
    patch = np.stack([arr[np.ix_(y, x)] for y in best_y for x in best_x])
    rgb = np.median(patch, axis=0).astype(np.uint8)
    foreground = ~magenta(rgb)[0]
    if not np.any(foreground):
        raise ValueError("empty pose")
    deviation = np.abs(patch.astype(np.int16) - rgb).mean(axis=(0, 3))
    leak = 100 * float(np.mean(deviation[foreground] > 18))
    return rgb, leak, score


def components(mask, diagonal):
    """Yield components and whether they meet the edge, without wraparound."""
    height, width = mask.shape
    remaining = mask.copy()
    steps = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    if diagonal:
        steps.extend([(-1, -1), (-1, 1), (1, -1), (1, 1)])
    for y, x in zip(*np.where(mask)):
        if not remaining[y, x]:
            continue
        queue = [(int(y), int(x))]
        remaining[y, x] = False
        edge = False
        for row, col in queue:
            if row in (0, height - 1) or col in (0, width - 1):
                edge = True
            for dy, dx in steps:
                r, c = row + dy, col + dx
                if 0 <= r < height and 0 <= c < width and remaining[r, c]:
                    remaining[r, c] = False
                    queue.append((r, c))
        yield queue, edge


def keyed_crop(rgb):
    """Flood the soft key only from the border. Strong magenta can also
    occupy enclosed holes between bent arms and the torso.
    """
    strong, soft = magenta(rgb)
    if not (strong[0].any() or strong[-1].any() or strong[:, 0].any() or strong[:, -1].any()):
        raise ValueError("expected a #FF00FF background around each pose")
    bg = strong.copy()
    for points, edge in components(strong | soft, diagonal=False):
        if edge:
            bg[tuple(zip(*points))] = True

    r, g, b = rgb.astype(np.int16).transpose(2, 0, 1)
    for threshold, excess, distance in ((105, 22, 75), (95, 26, 65)):
        pad = np.pad(bg, 1)
        border = pad[1:-1, :-2] | pad[1:-1, 2:] | pad[:-2, 1:-1] | pad[2:, 1:-1]
        bg |= border & (r > threshold) & (b > 95) & (g < np.minimum(r, b) - excess) & (np.abs(r - b) < distance)

    # A cape or ribbon can spill over from a neighboring pose.
    parts = list(components(~bg, diagonal=True))
    largest = max((len(p) for p, _ in parts), default=0)
    for points, edge in parts:
        if len(points) <= 2 or (edge and len(points) < max(40, int(largest * 0.12))):
            bg[tuple(zip(*points))] = True
    ys, xs = np.where(~bg)
    if not len(ys):
        raise ValueError("empty pose after keying")
    foreground = np.zeros((*bg.shape, 4), dtype=np.uint8)
    foreground[~bg, :3] = rgb[~bg]
    foreground[~bg, 3] = 255
    x, y = int(xs.min()), int(ys.min())
    touches = x == 0 or y == 0 or xs.max() == bg.shape[1] - 1 or ys.max() == bg.shape[0] - 1
    return foreground[y:ys.max() + 1, x:xs.max() + 1], x, y, bool(touches)


def extract(path, grid, cell, foot_y, action):
    centers, bases = ([17, 48, 79, 110], [58]) if action else CENTERS_AND_BASELINES[cell]
    gw, gh = grid
    with Image.open(path, formats=["PNG", "JPEG", "WEBP"]) as image:
        width, height = image.size
        if getattr(image, "is_animated", False) or width * height > 20_000_000:
            raise ValueError("expected one still card of at most 20 megapixels")
        if abs(width * gh / (height * gw) - 1) > 0.03:
            aspect = "4:3" if len(bases) == 2 else "16:9"
            raise ValueError(f"expected a {aspect} card, got {width}×{height}")
        if width < gw or height < gh:
            raise ValueError(f"card smaller than the {gw}×{gh} virtual grid")
        arr = np.array(image.convert("RGB"))
    # Use half-open slots. The 105 and 135 pixel grids have an odd height.
    bounds = [i * gw // 4 for i in range(5)]
    if cell == 128:
        bounds = [0] + [(a + b) // 2 for a, b in zip(centers, centers[1:])] + [gw]
    frames, scores, leaks, seams = [], [], [], []
    for row, base in enumerate(bases):
        y0, y1 = row * gh // len(bases), (row + 1) * gh // len(bases)
        for col, cx in enumerate(centers):
            try:
                # A hand in the NE argument card reaches two pixels into the
                # preceding slot. Include that overlap on action cards and let
                # the detached-fragment pass remove the neighboring pose.
                overlap = 2 if action else 0
                x0 = max(0, bounds[col] - overlap)
                x1 = min(gw, bounds[col + 1] + overlap)
                rgb, leak, score = sample_slot(arr, grid, x0, x1, y0, y1)
                crop, left, top, touches = keyed_crop(rgb)
            except ValueError as exc:
                raise ValueError(f"pose {len(frames) + 1}: {exc}") from exc
            h, w = crop.shape[:2]
            if h > cell or w > cell:
                raise ValueError(f"pose {len(frames) + 1} exceeds its {cell}px cell ({w}×{h})")
            if len(bases) == 2:
                tx = bounds[col] + left - cx + cell // 2
            else:
                # The upper torso resists the pull of a swinging cape or stride.
                start = round(h * 0.38)
                core = crop[start:max(start + 4, round(h * 0.70)), :, 3]
                xs = np.where(core > 0)[1]
                tx = round(cell / 2 - (float(np.median(xs)) if len(xs) else w / 2))
            # Keep the card's vertical offsets. Re-anchoring each head would
            # lift planted feet and erase the natural bob.
            ty = y0 + top - base + foot_y
            tx = max(0, min(cell - w, tx))
            # The lying pose reaches the 64px lower boundary. Keep a
            # consistent one-pixel margin on the four-pose action cards.
            margin = 1 if action and h <= cell - 2 else 0
            ty = max(margin, min(cell - h - margin, ty))
            frame = np.zeros((cell, cell, 4), dtype=np.uint8)
            frame[ty:ty + h, tx:tx + w] = crop
            frames.append(frame)
            scores.append(score)
            leaks.append(leak)
            if touches:
                seams.append(len(frames))
    return frames, {
        "input": path.name, "size": [width, height],
        "pitch": round(min(width / gw, height / gh), 2),
        "var_score": round(float(np.mean(scores)), 2),
        "leak_pct": round(float(np.mean(leaks)), 2),
        "slotEdgeFrames": seams,
    }
