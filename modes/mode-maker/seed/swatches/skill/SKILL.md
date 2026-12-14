---
name: pneuma-swatches
description: Create and refine JSON color palettes, edit named swatches and check screen contrast in Swatches.
---

# Swatches

Read the latest workspace `palettes.json` before editing. The viewer also writes this file. Preserve unrelated values, extra fields, and ordering. Save complete, valid JSON in one edit.

```json
{
  "palettes": [
    {
      "name": "Letterpress",
      "colors": [
        { "name": "Carbon", "hex": "#191918" },
        { "name": "Stock", "hex": "#F7F5EE" }
      ]
    }
  ]
}
```

Keep at least one palette, 2–8 colors each. Use short distinct names and opaque six-digit sRGB hex with a leading #. The fan runs left to right in array order. The last ink carries the cover artwork and is initially selected. Aim for a deliberate rhythm of light and dark with a strong cover color. Add alternatives as new palettes when the user wants to compare directions.

A swatch selection in viewer context identifies the palette by name and the color by zero-based index, name and hex. Confirm it still matches before changing it. The printed numbers start at 01. The arrows switch palettes. Pick a fan leaf or color strip to choose foreground text and use the background menu to test a pair. Edit palette changes names and values. Add, remove or reorder entries directly in JSON.

For WCAG AA, compare the unrounded contrast ratio against 4.5 for normal text and 3 for large text (18 pt regular or 14 pt bold and above). Use relative sRGB luminance. Report both colors and the scope of a pass. These are screen colors and the print fan is illustrative. Avoid promising physical ink matches.
