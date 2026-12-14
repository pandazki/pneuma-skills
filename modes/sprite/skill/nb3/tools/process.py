"""Turn one set of Nano Banana 3 cards into native Sprite rows and a sheet.

Adapted from cayden970207/nb3-pixel-character-craft@25acf57 (MIT, see
../LICENSE). Inputs stay in raw/. A pilot produces only its canonical strip.
"""

import argparse
import json
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

from extract import extract
from quality import summary

CARDS = Path(__file__).resolve().parents[1] / "mannequins"
MIRROR = {"NW": "NE", "W": "E", "SW": "SE"}


def plan(args, catalog):
    archetype = catalog["archetypes"][args.archetype]
    if args.perspective == "action":
        actions = json.loads((CARDS / "actions" / "ACTIONS_CATALOG.json").read_text(encoding="utf8"))
        if args.archetype != actions["baseArchetype"]:
            raise ValueError(f"action cards require {actions['baseArchetype']}")
        entry = next((a for a in actions["actions"] if a["id"] == args.action), None)
        if not entry:
            raise ValueError(f"unknown action card {args.action}")
        # The 64px action cards use a different grid from the locomotion cards.
        return (["SE", "SW", "NE", "NW"][:entry["dirs"]], ["action"], [128, 72])
    if args.action not in ("walk", "idle", "run"):
        raise ValueError(f"{args.perspective} requires walk, idle or run")
    directions = [d["code"] for d in catalog["perspectives"][args.perspective]["dirs"]]
    if archetype["nb3Grid2x4"]:
        return directions, ["2x4"], archetype["nb3Grid2x4"]
    return directions, ["h0", "h1"], archetype["nb3Grid"]


def source(raw, stem):
    matches = [p for p in raw.iterdir()
               if p.stem == stem and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")]
    if not matches:
        raise ValueError(f"missing raw/{stem} (.png, .jpg, .jpeg or .webp)")
    if len(matches) > 1:
        raise ValueError(f"ambiguous raw/{stem}: keep one file for this card")
    path = matches[0]
    if not path.is_file() or path.is_symlink():
        raise ValueError(f"expected regular file at {path}")
    return path


def process(args, catalog):
    dirs, parts, grid = plan(args, catalog)
    if args.pilot:
        dirs = ["S" if args.perspective == "topdown4" else "SE"]
    archetype = catalog["archetypes"][args.archetype]
    cell, foot_y = archetype["cell"], archetype["footY"]
    raw = args.dir / "raw"
    strips = args.dir / "strips"
    if not raw.is_dir() or raw.is_symlink() or strips.is_symlink():
        raise ValueError("expected local raw/ and strips/ directories")
    sources = {d: [source(raw, f"{d}_{part}") for part in parts] for d in dirs if d not in MIRROR}
    rows, inputs, warnings = {}, [], []
    for direction in dirs:
        if direction in MIRROR:
            # Mirror inside each cell. Flipping the whole row reverses time.
            rows[direction] = [fr[:, ::-1] for fr in rows[MIRROR[direction]]]
            continue
        rows[direction] = []
        for path in sources[direction]:
            try:
                frames, stats = extract(path, grid, cell, foot_y, args.perspective == "action")
            except (ValueError, OSError) as exc:
                raise ValueError(f"{path.name}: {exc}") from exc
            rows[direction].extend(frames)
            inputs.append(stats)
            if stats["leak_pct"] > 2.5 or stats["var_score"] > 3:
                warnings.append(f"{path.name}: inspect soft edges or mixed pixel sizes")
            if stats["pitch"] < 10:
                warnings.append(f"{path.name}: less than 10 source pixels per virtual pixel")
            if stats["slotEdgeFrames"]:
                warnings.append(f"{path.name}: check slot edges on poses {stats['slotEdgeFrames']}")

    qc = summary(rows, args.action)
    if qc["totalClipFrames"]:
        warnings.append("Check poses touching a cell edge")
    if qc["floatingFootRows"]:
        warnings.append(f"Check foot contact on {', '.join(qc['floatingFootRows'])}")
    if args.perspective != "action" and qc["maxTorsoCxWobblePx"] > 2:
        warnings.append("Check torso drift over the cycle")
    cols = len(rows[dirs[0]])
    report = {
        "archetype": args.archetype, "perspective": args.perspective, "action": args.action,
        "pilot": args.pilot, "grid": grid, "cellSize": [cell, cell], "footY": foot_y,
        "cols": cols, "rows": dirs, "canonicalDirsUsed": list(sources),
        "autoMirroredDirs": [d for d in dirs if d in MIRROR],
        "inputs": inputs, "qc": qc, "warnings": warnings,
    }
    # Validate and encode every card before replacing previously working files.
    strips.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.dir) as temp:
        stage = Path(temp)
        images = []
        for d, frames in rows.items():
            row = Image.fromarray(np.concatenate(frames, axis=1))
            images.append(row)
            row.save(stage / f"{d}.png")
        if not args.pilot:
            sheet = Image.new("RGBA", (cols * cell, len(dirs) * cell))
            for i, row in enumerate(images):
                sheet.paste(row, (0, i * cell))
            sheet.save(stage / "sheet.png")
            report["sheetSize"] = list(sheet.size)
            (stage / "meta.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf8")
        for d in dirs:
            (stage / f"{d}.png").replace(strips / f"{d}.png")
        if not args.pilot:
            for name in ("sheet.png", "meta.json"):
                (stage / name).replace(args.dir / name)
    return report


def main():
    catalog = json.loads((CARDS / "MANNEQUIN_CATALOG.json").read_text(encoding="utf8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, required=True)
    parser.add_argument("--archetype", required=True, choices=list(catalog["archetypes"]))
    parser.add_argument("--perspective", required=True, choices=["topdown4", "iso8", "action"])
    parser.add_argument("--action", required=True, help="idle, walk, run or an action catalog id")
    parser.add_argument("--pilot", action="store_true", help="only the S (top-down) or SE (other) strip")
    print(json.dumps(process(parser.parse_args(), catalog)))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, Image.DecompressionBombError) as error:
        sys.exit(f"NB3 extraction failed: {error}")
