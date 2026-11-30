<!--
  Adapted from tw93/kami (MIT) — references/design.md.
  Source: https://github.com/tw93/kami/blob/main/references/design.md
  Credit retained per MIT License; see ../../NOTICE.md.
-->

# Design System

## Principles

kami's aesthetic compresses into one sentence: **warm parchment canvas, ink-blue accent, type and whitespace carry hierarchy, no cool grays, no shadows, no decorative lines**.

This is not a UI framework. It is a constraint system for print, designed to keep pages stable, clear, and readable.

**The ten invariants** (each has a real cost, think before overriding):

1. Default page background parchment `#f5f4ed`; the opt-in white-paper print recipe (§6) is the one explicit exception
2. Single accent: ink-blue `#1B365D`, no second chromatic color
3. All grays warm-toned (yellow-brown undertone), no cool blue-grays
4. One serif per page, every language — `--sans` aliases `--serif`. Mono only for code and technical labels
5. Serif weight locked at 500, no bold
6. Line-heights: tight headlines 1.1-1.3, dense body 1.4-1.45, reading body 1.5-1.55
7. Body tracking follows the face: Kai 0.3pt, Source Han Serif SC 0.1pt, English 0
8. Tag backgrounds must be solid hex, never rgba — alpha over padding vs glyph areas prints as a visible double rectangle
9. Surfaces are flat by default. No decorative ticks, short rules, or side accents: every line must encode separation, state, or a relationship. A whisper shadow is reserved for a real floating screenshot
10. **No italic anywhere**. No `font-style: italic` in any template or demo. No italic @font-face declarations needed

This system is a fusion of Anthropic's visual language and real Chinese / English resume iteration. Details below.

### A choice, not the default

Anthropic's `frontend-design` skill lists "a warm cream background with a high-contrast serif display and a terracotta accent" first among the looks AI-generated design falls into, followed by hairline broadsheet layouts and template chrome (an all-caps eyebrow over every heading, `A · B · C` meta strings, numbered markers). Kami overlaps that list on purpose, so each overlap has to earn its place:

- **Paper tone.** Kami's output is a page that gets printed or read as a PDF, and parchment is the color of the page, not a mood for a screen. The white-paper print recipe (§6) exists for when the sheet itself is white.
- **Ink-blue, never clay.** The single accent is `#1B365D`, kept under 5% of the surface and spent on numbers and distinctive phrases. Terracotta and warm clay are not in the palette, and no second accent is added for warmth.
- **Serif for reading length.** Documents are read top to bottom at length, which is what the serif and the 500 weight are for. Display contrast stays modest; hierarchy comes from size and space, not a fashion display face.
- **Rules separate data.** A hairline appears only where it divides rows, regions, or states («Subtractive rule»); a broadsheet frame for its own sake is out.
- **No chrome without information.** One eyebrow on a cover at most, never one over every heading. Numbering only for real sequences (chapters, slides, steps). A middle dot only between data fields of one line (author and date, phone and email), never as a decorative joiner. To test an eyebrow, cover it: if the title alone still says what the section is, cut it; keep one that adds what the title lacks (a version, a date, an error code, the slide's place in a sequence). To test a middle dot, swap its two sides: if both keep their meaning in either order they are parallel facts and take ` · `; otherwise write one phrase. A list item's name reads with its qualifier. A heading can pair a name with a distinct qualifier, and can drop a translation that merely repeats the name.
- **Few sizes, few rungs.** Sizes come from the pt scale in §2. Text takes two colour rungs to read (primary, secondary), one for meta and one for disabled or decoration. Hierarchy comes from weight, rung and space before a new size.
- **Concentric corners.** A rounded shape inside another shares its centre: inner radius = outer radius - the inset between them. Radius follows role (page card, row, tag), so a new radius means a new role.

When a brief asks for a different direction, follow it; when it asks for a look Kami does not do (dark, futurist, saturated multi-color), say so instead of bending the system.

---

## 1. Color

**Single accent, warm neutrals only, zero cool tones** - this is the core.

### Brand

```css
--brand:       #1B365D;   /* Ink Blue - the only chromatic color. Accents, key labels, emphasized numbers. */
--brand-light: #2D5A8A;   /* Ink Light - brighter variant, for links on dark surfaces. */
```

**Rule**: ink-blue covers ≤ **5% of document surface area**. More than that is ornament, not restraint.

### Surface

```css
--parchment:    #f5f4ed;   /* Page background - warm cream, the emotional foundation */
--ivory:        #faf9f5;   /* Quiet filled container - brighter than parchment */
--warm-sand:    #e8e6dc;   /* Button default / interactive surface */
--dark-surface: #30302e;   /* Dark-theme container - warm charcoal */
--deep-dark:    #141413;   /* Dark-theme page background - not pure black, slight olive undertone */
```

**Never**: `#ffffff` pure white as page background. `#f8f9fa` / `#f3f4f6` or any cool-gray surface.

### Text

```css
--near-black:  #141413;   /* Primary text - deepest but not pure black, warm olive undertone */
--dark-warm:   #3d3d3a;   /* Secondary text, table headers, links */
--olive:       #504e49;   /* Subtext - descriptions, captions. JA/KO override: #4d4c48 (YuMincho / Myeongjo thin strokes need darker text) */
--stone:       #6b6a64;   /* Tertiary - dates, metadata */
```

Four levels: near-black (primary) > dark-warm (secondary) > olive (subtext) > stone (tertiary). No fifth level needed.

**Mnemonic**: every gray has a **yellow-brown undertone**. In `rgb()`, warm gray is R ≈ G > B (or R > G > B with small gaps). Cool gray is R < G < B or R = G = B (neutral).

### Border

```css
--border:      #e8e6dc;   /* Primary border - section dividers, table rules */
--border-soft: #e5e3d8;   /* Secondary border - row separators, subtle dividers */
```

### Translucent -> Solid conversion (TAGS MUST BE SOLID)

**Why**: alpha compositing over padding vs glyph areas can produce a visible double rectangle in PDF output; solid pre-blended hex prints identically everywhere.

Ink Blue `#1B365D` over parchment `#f5f4ed` resolves to exactly two tokens, and
those two are the only tints the design system has:

| Token | Hex | Use |
|---|---|---|
| `--tag-bg` | `#E4ECF5` | the default tag swatch, and any filled brand chip |
| `--brand-tint` | `#EEF2F7` | the lightest fill — a tag that must recede, a focal node in a diagram |

Both are declared in `_shared/styles.css`. Use the token, never a hand-mixed
`rgba()` and never a third value: a tint outside these two is drift, not a new
idea. If a document genuinely needs one, define it once next to these and reuse
it everywhere, rather than inlining a one-off hex on the element.

---

## 2. Typography

### Stacks

```css
/* Single serif per page. --sans always equals var(--serif). */

/* English */
font-family: Charter, Georgia, Palatino,
             "Times New Roman", serif;

/* Personal Simplified Chinese documents */
font-family: "TsangerJinKai02",
             "Source Han Serif SC", "Source Han Serif CN",
             "Noto Serif CJK SC", "Noto Serif SC",
             "Songti SC", "STSong", "SimSun",
             Georgia, serif;

/* Japanese */
font-family: "YuMincho", "Yu Mincho",
             "Hiragino Mincho ProN",
             "Noto Serif CJK JP", "Source Han Serif JP",
             "TsangerJinKai02",
             Georgia, serif;

/* Korean (best-effort, like Japanese — visual QA before shipping) */
font-family: "Source Han Serif K", "Source Han Serif KR",
             "Noto Serif CJK KR", "Noto Serif KR",
             "AppleMyungjo", "Nanum Myeongjo",
             "TsangerJinKai02",
             Georgia, serif;

/* Mono, with CJK fallback for comments and labels */
font-family: "JetBrains Mono", "SF Mono", "Fira Code",
             Consolas, Monaco,
             "TsangerJinKai02", "Source Han Serif SC",
             monospace;
```

**Chinese documents.** Set the document's root language and put the chosen
font rules in its own stylesheet, after the shared sheet. Use the personal
Kai stack above for Simplified Chinese resumes, cover letters and personal
portfolios. For a document published by a company or meant for commercial
use, choose Source Han Serif SC. For Traditional Chinese, choose a Ming
face with centered full-width punctuation, including in a personal letter.

```css
/* Company publication with <html lang="zh-CN" data-serif="source-han"> */
html[data-serif="source-han"]:is(:lang(zh-CN), :lang(zh-Hans), :lang(zh-SG)) {
  --serif: "Source Han Serif SC", "Source Han Serif CN",
           "Noto Serif CJK SC", "Noto Serif SC", serif;
}
html[data-serif="source-han"]:is(:lang(zh-CN), :lang(zh-Hans), :lang(zh-SG)) body {
  letter-spacing: 0.1pt;
}

/* Traditional Chinese in any document genre */
html:is(:lang(zh-Hant), :lang(zh-TW), :lang(zh-HK), :lang(zh-MO)) {
  --serif: "Source Han Serif TC", "Noto Serif CJK TC", "Noto Serif TC",
           "Songti TC", "PMingLiU", serif;
}
```

Headings and body text use `font-family: var(--serif)`. Replace hard-coded
Kai declarations in the content set. Keep Latin code in mono and give its
stack the selected Chinese serif as the CJK fallback. For inline diagrams
and charts, set the prose label font in the page stylesheet, e.g.
`svg text[font-family*="TsangerJinKai02"]:not([font-family*="Mono"]) { font-family: var(--serif); }`
for Kai prose labels. Preserve a technical label's mono face. Styling labels
in the page leaves generated chart markup reproducible. An external SVG
loaded through an image element needs its own font rules.

Only Kai and JetBrains Mono ship with the mode. Confirm the actual face for
a Chinese text run in the browser's rendered-fonts inspector. If the
requested Source Han or Noto serif is missing, install the corresponding
regional face or use a licensed font supplied for the document. Recheck
punctuation in a capture and reread the page fit after a font change.
Bundled Kai requires a separate license for commercial use.

Any font-family that may render Chinese, Japanese, or Korean must include a CJK fallback, including `@page` footer text, `pre`, `code`, and SVG labels. A pure mono stack can render missing glyph boxes in print.

**CJK families lead, Latin faces trail.** Write the stack so
one family draws the whole label. A Latin serif in front is not wrong for a
page of English, but on a mixed line it hands every ideograph off separately,
and a two-character word can come back set in two different faces. Same rule
inside inline SVG, where a diagram is the usual place this shows up.

**Family names differ by system for the same font.** `Source Han Serif SC` also
registers as `Source Han Serif CN`, `Noto Serif CJK SC` as `Noto Serif SC`,
`Source Han Serif K` as `Source Han Serif KR`. Keep both spellings in the chain;
they cost nothing and are the difference between the intended face and a
substitution nobody notices, because a substituted CJK serif produces no
fallback boxes — the page still reads, just heavier and flatter than the
parchment metrics were tuned for.

### Size scale (pt for print A4, px for screen)

**Print:**

| Role | Size | Weight | Line-height | Use |
|---|---|---|---|---|
| Display | 36pt | 500 | 1.10 | Cover title, one-pager hero |
| H1 Section | 22pt | 500 | 1.20 | Chapter titles |
| H2 | 16pt | 500 | 1.25 | Subsection |
| H3 | 13pt | 500 | 1.30 | Item titles |
| Body Lead | 11pt | 400 | 1.55 | Intro paragraphs |
| Body | 10pt | 400 | 1.55 | Reading body |
| Body Dense | 9.2pt | 400 | 1.42 | Dense body (resume, one-pager) |
| Caption | 9pt | 400 | 1.45 | Notes, figure captions |
| Label | 9pt | 500 | 1.35 | Small labels, corner tags |
| Tiny | 9pt | 400 | 1.40 | Footer, minor metadata |

**Screen (px)** ≈ pt × 1.33 (9pt ≈ 12px, 18pt ≈ 24px).
**Minimum floor**: web text >= 12px, print body text and labels >= 9pt. Named dense exceptions may go to 8-8.5pt: `.compact` tables, running footers, and dense resume timelines.

**Slide caption floor**: slides 上 caption 至少 24px (不是 12px)。Print 9pt 在投影距离不可读，slide caption 用 pt x 2.67。

**Ladder discipline**: sizes must land ON the scale, never between its steps. Components that each pick their own size drift into 12.5 / 13.5 / 14.5 / 17.5 neighbours; a reader cannot tell a 13.5 from a 14, so the difference registers as noise instead of hierarchy. Audit a stylesheet with `grep 'font-size:' <file> | sort | uniq -c`: every value should be a scale step, and the smallest floor should carry only uppercase micro-labels and badges, never prose.

**Serif sets larger than sans at the same number**: a tall x-height serif at 15px already reads bigger than 15px sans. Do not raise a serif body size to fix perceived readability; check the ladder step first.

### Weight

- **Serif body**: 400 (W04 font file)
- **Serif headings**: 500 (W05 font file, real bold, not synthetic)
- **Sans body**: 400 default
- **Sans labels / small titles**: 500 or 600
- **Forbidden**: 900 black, 100 thin

**Design principle**: Serif uses only two weights (400/500), no synthetic bold (600/700), maintaining restrained typography.

- `strong { font-weight: 500 }` in long-doc templates locks bold to W05, preventing browsers from synthesizing 700 on top of W05
- **Web only**: W04 covers weight 400-500 (single `font-weight: 400 500` declaration); W05 is the real bold face for print, where synthetic bold is not available

### Line-height

Print documents are **tighter** than English web body. English web typically runs 1.6-1.75; in print at pt sizes that feels loose and floats.

| Tier | Value | Use |
|---|---|---|
| Tight headline | 1.10-1.30 | Display, H1, H2 |
| Dense body | 1.40-1.45 | Resume, one-pager, dense information |
| Reading body | 1.50-1.55 | Long-doc chapters, letters |
| Label / caption | 1.30-1.40 | Small labels, multi-line metadata |
| CJK screen body | 1.55-1.65 | 中日文 serif 在 slide scale (27-33px) 下比 print x1.33 更需松行高 |

**Forbidden**:
- 1.60+ on a print body - loose feel, web rhythm, not print. The CJK screen-body row above is the one exception, and only at slide scale
- 1.00-1.05 - lines collide except at extreme display sizes

### Letter-spacing

- Body text: **0**
- Chinese and Japanese body text with TsangerJinKai02: **0.3pt** — the baseline `_shared/styles.css` sets on `body`; section titles and Mincho samples: **0**
- Chinese lede text (14–22pt) with TsangerJinKai02: **0.03–0.06em** to open up large-body paragraphs without breaking density; EN and JA lede: **0** (only TsangerJinKai02 needs density compensation)
- Source Han Serif SC body **0.1pt**, ledes **0**. Keep the existing line-height and check the page fit after switching.
- Chinese and Japanese display text (24pt+): **0.2–1pt** optical spacing for visual breathing room at large sizes; scale with font size
- English headings may use subtle optical tightening when needed; keep it localized, never inherited by body copy
- Small labels (< 10pt): +0.2 to +0.5pt for readability
- All-caps overlines: +0.5 to +1pt mandatory
- **Slide-specific**: halve the print value for *display* tracking — eyebrow max 3px (not 8px), display titles -0.5pt. Wide tracking falls apart at slide scale; body letter-spacing stays at the print baseline

### External principles cross-check

A calibration read of Pierrick Calvez, "A Five-Minute Guide to Better Typography" (external, not reprinted here). Where it agrees with kami it sharpens a rule already stated above; where it conflicts, the kami invariant wins. Use it to resist "improving" a kami page toward habits that suit a multi-weight Western editorial page but break this system.

**Agrees with kami (apply):**

- **Set blocks, not glyphs.** Judge a paragraph as a shape and an even gray field, not one admirable character at a time. That is why measure, line-height, and tracking are pinned per context rather than tuned per word.
- **Optical alignment beats mathematical alignment.** Text is aligned when it looks aligned. Nudge the optical edge back when a quotation mark, a bullet, a large display cap, or a hanging figure pushes a line visually past the margin. It is an eyeball pass on the `capture`, not a token.
- **Reading measure: about 40 to 70 characters per line.** Wider and the eye loses the next line's start; narrower and the rhythm breaks. The page margins hold this on a portrait sheet; on a landscape sheet or a wide single column, cap the reading block instead of letting it run edge to edge.
- **Line-spacing scales with length.** Short blocks read fine near 1.2x; long passages want about 1.5x. Map that onto the locked tiers above (tight 1.10-1.30, dense 1.40-1.45, reading 1.50-1.55). It is not a licence for 1.6+ on a print body.
- **Hierarchy comes from contrast, not ornament.** Separate levels with size, weight, and space: take the next registered size step and the 400/500 pair, never an in-between size («Ladder discipline») and never a decorative rule («Subtractive rule»).
- **Left-align body; centre only short display lines.** Ragged-right gives the eye a stable return edge. Centring is for a cover title, a short subtitle, or a single pinned line, never for paragraphs or lists.
- **Kerning and tracking are for large and small type.** Spend them on display sizes and uppercase labels, exactly where the letter-spacing rules above allow it. Do not track body copy for effect.

**Conflicts with kami (do not import):**

- **Multi-weight families.** The guide orchestrates Light / Regular / Medium / Bold. The kami serif is 400 body and 500 headings, and that is the whole range: no 700, no Light. Emphasis is size, space, and ink blue.
- **Ornamental punctuation.** Editorial English leans on the em dash and decorative marks. Kami constrains both deliberately: see `anti-patterns.md` #28 and «Lists» (no faux dash bullets).

---

## 3. Spacing

### Base unit: 4pt (4px on screen)

| Tier | Value | Use |
|---|---|---|
| xs | 2-3pt | Inline adjacent elements |
| sm | 4-5pt | Tag padding, dense layout |
| md | 8-10pt | Component interior |
| lg | 16-20pt | Between components / card padding |
| xl | 24-32pt | Section-title margins |
| 2xl | 40-60pt | Between major sections |
| 3xl | 80-120pt | Between chapters (long docs) |

**Proximity law (a heading belongs to what follows)**: the gap UNDER a section head must be clearly smaller than the gap ABOVE it, ideally by 2x or more. Get this backwards (generous below, tight above) and the head reads as the tail of the previous section, no matter how large its type is. A page runs on three steps and nothing else: inside a block, head-to-content, section-to-section.

**A cramped head is an internal problem**: when a heading block feels dense, the cause is usually its own internals (eyebrow-to-title, title-to-lede), not the section gaps. Open those by a few points before touching the macro rhythm.

**Two-column rows: cap both tracks, justify to the edges.** In an image-plus-copy row, let the copy column grow freely (`1fr`) and the text strands itself against an empty far edge. Cap both tracks and push the slack into the gutter instead: both outer edges stay aligned to the container, and the copy sits at its natural measure.

**A repeated row is no place for ornament.** A connector line, a badge, or an index number that looks charming once becomes noise on the fifth repetition. Empty space between the two columns is the answer, not a graphic that fills it.

### Page margins (A4)

| Document | Top | Right | Bottom | Left |
|---|---|---|---|---|
| Resume (dense) | 11mm | 13mm | 11mm | 13mm |
| One-Pager | 15mm | 18mm | 15mm | 18mm |
| Long Doc | 20mm | 22mm | 22mm | 22mm |
| Letter | 25mm | 25mm | 25mm | 25mm |
| Portfolio | 12mm | 15mm | 12mm | 15mm |

**Rule**: denser = smaller margins, more formal (letter) = larger margins.

### Slide-scale spacing

Print uses mm/pt; slides (screen) use px. The scale relationships differ:

```css
--slide-pad: 80px;   /* slide four-side padding baseline */
```

**Key rules**:
- Slide padding-top: 72-80px (print is 96-120px; slides are more compact)
- Macro scale (font size, padding): multiply print pt values by ~1.6
- Micro scale (display tracking, border, radius): halve the print value. Body letter-spacing is not a micro value here — it stays at the print baseline

---

## 4. Components

### Cards / Containers

```css
.card {
  background: var(--ivory);
  border-radius: 4pt;
  padding: 16pt 20pt;
}
```

A filled surface is carried by its fill, not by an outline: `--ivory` against
`--parchment` is the whole gesture. Do not close a hairline border around it —
below 1pt a closed border plus a radius renders as a double ring. When a card
needs more weight than its fill gives, strengthen its label or its opening
sentence. Do not add an accent edge, and do not ring all four sides.

Print radii stay within 2-6pt and follow physical scale, from compact chips to
large media frames. Larger steps (8pt and up) belong to screen surfaces; on a
printed page they read as a web component dropped into a document. Do not use
radius alone to create emphasis.

### Subtractive rule

A line earns its place only when it separates content regions, encodes state,
or carries a data relationship. Decorative eyebrow ticks, short cover rules,
contact rules, heading side bars, quotation side bars, and callout accent edges
do none of those jobs and do not ship.

Establish hierarchy with type scale, labels, alignment, whitespace, and ivory
fills. Keep table hairlines, chart axes, diagram connectors, full-width region
separators, and current-state indicators. Apply the deletion test: if hiding a
line preserves meaning, state, grouping, and navigation, delete it and restore
any needed pause with spacing, not with another ornament.

### Buttons (on-screen surfaces only)

Printed documents have no buttons. For the rare on-screen surface:

```css
/* Primary - brand-colored */
.btn-primary {
  background: var(--brand);
  color: var(--ivory);
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--brand);
}

/* Secondary - warm-sand */
.btn-secondary {
  background: var(--warm-sand);
  color: var(--dark-warm);
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--border);
}
```

### Tags

Two tiers, both on registered tokens.

**Default**:
```css
.tag {
  background: var(--tag-bg);       /* #E4ECF5 */
  color: var(--brand);
  font-size: 9pt;
  font-weight: 600;
  padding: 1pt 6pt;
  border-radius: 4pt;
  letter-spacing: 0.4pt;
  text-transform: uppercase;
}
```

**Recede** (dense pages, or several tags in one row):
```css
.tag {
  background: var(--brand-tint);   /* #EEF2F7 */
  color: var(--brand);
  padding: 1pt 5pt;
  border-radius: 2pt;
}
```

**The test**: if the reader's eye lands on the tag's background shape before the
text inside it, the tag is too strong. That is why there is no third, richer
tier — a gradient tag is safe engineering-wise (the whole chip rasterizes as one
bitmap, no alpha compositing), but at tag size it oversells every time.

Inside an already filled passage (a callout, an analyst box), do not stack a
filled tag on the fill. Use a text-only ink-blue label; it names the passage
without becoming a second color block.

**Never**: `background: rgba(27, 54, 93, 0.18)` — alpha over padding vs glyph
areas is the double-rectangle bug. Solid tokens only.

### Lists

Use native list markers, brand-colored: ordered lists carry numbers, unordered
lists carry a disc. Do not fake a bullet with a `::before` en-dash or short bar;
a dash marker reads like AI default output, and a custom bar is decoration
disguised as list structure.

```css
ul, ol {
  padding-left: 16pt;
  line-height: 1.55;
}
ul li::marker { color: var(--brand); }
ol li::marker { color: var(--brand); font-weight: 500; }
```

### Quote

```css
.quote {
  margin: 12pt 16pt;               /* indentation, not a side bar */
  padding: 4pt 0;
  color: var(--olive);
  line-height: 1.55;
}
```

A quotation needs only indentation, olive text, and reading space. A callout
needs only its ivory fill, padding, and type. Neither carries an accent edge.

### Code

```css
.code-block {
  background: var(--ivory);
  border-radius: 4pt;              /* fill only; no border, see «Cards» */
  padding: 10pt 14pt;
  font-family: var(--mono);
  font-size: 9pt;
  line-height: 1.5;
}
```

### Section Title

```css
.section-title {
  font-family: var(--serif);
  font-size: 14pt;
  font-weight: 500;
  color: var(--near-black);
  margin: 24pt 0 10pt 0;
}
```

Type scale and margin carry a section title; it takes no leading tick, side bar,
or short rule. Resume templates are the one place a heading carries a line: a
quiet full-width bottom rule, because it separates major content regions.

### Table (kami-table)

Unified table component across all templates. Base class applies to bare `<table>` or `.kami-table`.

```css
table, .kami-table {
  width: 100%; border-collapse: collapse;
  font-size: 9.5pt; margin: 12pt 0; break-inside: avoid;
}
table th, .kami-table th {
  text-align: left; font-weight: 500; color: var(--dark-warm);
  padding: 6pt 8pt; border-bottom: 0.6pt solid var(--border);
}
table td, .kami-table td {
  padding: 5pt 8pt; border-bottom: 0.25pt solid var(--border);
  vertical-align: top;
}
table.compact th, .kami-table.compact th {
  padding: 3pt 6pt; font-size: 8pt;
}
table.compact td, .kami-table.compact td {
  padding: 2.5pt 6pt; font-size: 8pt; line-height: 1.4;
}
table:not(.striped) :is(th, td):first-child { padding-inline-start: 0; }
table:not(.striped) :is(th, td):last-child { padding-inline-end: 0; }
table .total td, .kami-table .total td {
  font-weight: 500; border-top: 0.6pt solid var(--border);
  border-bottom: none; color: var(--near-black);
}
```

**Variants** (combine freely on the same element):

| Class | Purpose |
|---|---|
| `.compact` | 8pt font, 3pt header and 2.5pt cell vertical padding. Use for 5+ columns, 8+ body rows, or a verified page-fit constraint — not by reflex. |
| `.financial` | Right-align all columns except the first, enable `tabular-nums`. For revenue, pricing, metrics. |
| `.striped` | Optional neutral `var(--ivory)` fill on even rows. Only for 8+ body rows when row tracking is still hard at normal viewing size. |

**Total row**: add `.total` to the final `<tr>` for a bold summary row with the
same `0.6pt` neutral rule as the header. A total gains hierarchy from weight and
placement, not from a second color.

**Acceptance rule**: every table rule uses `var(--border)`. Header and total
rules are `0.6pt`; body rules are `0.25pt` — if the line is noticed before the
values, it is too heavy. Normal tables keep at least `6pt` header and `5pt` cell
vertical padding; a fixed-length one-pager or resume may step down once to
`5pt` / `4pt` after the fit loop proves it needs to; `.compact` never goes below
`3pt` / `2.5pt`. Start without striping. No category-colored values, brand-colored
rules, tinted headers, vertical grid, or framed table: row separation comes from
whitespace before line weight.

```html
<table class="kami-table financial">
  <thead><tr><th>Category</th><th>Q1</th><th>Q2</th></tr></thead>
  <tbody>
    <tr><td>Revenue</td><td>$12.4M</td><td>$14.1M</td></tr>
    <tr class="total"><td>Total</td><td>$12.4M</td><td>$14.1M</td></tr>
  </tbody>
</table>
```

### Metric

Key numbers side-by-side (one-pager header, resume top, portfolio cover):

```css
.metrics { display: flex; gap: 24pt; }
.metric  { flex: 1; display: flex; align-items: baseline; gap: 6pt; }
.metric-value {
  font-family: var(--serif);
  font-size: 16pt;
  font-weight: 500;
  color: var(--brand);
  font-variant-numeric: tabular-nums;   /* align digits in columns */
}
.metric-label { font-size: 9pt; color: var(--olive); white-space: nowrap; }
.metric-suffix {                        /* the × in 10×, a unit after a numeral */
  margin-left: 0.06em;
  font-size: 0.58em;
  font-weight: 400;
  vertical-align: 0.08em;
}
```

Treat a multiplication sign in a display value as a suffix, not a second digit.
In `10×`, keep the true multiplication sign, set it near 60% of the numeral size,
and align it optically to the numeral body. A full-size `×` reads like a letter
and steals attention from the value.

This inline, baseline-shared form is the print one, and it holds only because
print labels are fixed short strings. A label that wraps to a second line dangles
below the shared baseline and reads broken, so set `white-space: nowrap` and let
an over-long label surface as overflow during the fit loop instead of silently
wrapping. Fix it by shortening the words, not by allowing the wrap.

Stack instead (`flex-direction: column`) whenever a label genuinely can wrap —
translated copy, a metric strip along the bottom of a slide, anything where one
multi-line label among three columns would break the row. Stacked, every number
sits on one top edge and a wrap only extends its own column downward.

### Section Header (`.kami-section-header`)

Lightweight, text-only section opener for content slides.

```css
.kami-section-header {
  margin-bottom: 36px;
}
.kami-section-header .eyebrow {
  font-family: var(--sans);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--stone);
  margin-bottom: 14px;
}
.kami-section-header h1 {
  font-family: var(--serif);
  font-size: 38px;
  font-weight: 500;
  line-height: 1.1;
  color: var(--near-black);
}
```

**Spacing rule**: keep 14-20px between eyebrow and H1, then let the section's outer margin create the larger pause. Do not insert a short rule or dot to manufacture hierarchy.

### Code Card (`.kami-code-card`)

For displaying pseudocode or code snippets in slides. More structured than a plain code block.

```css
.kami-code-card {
  background: var(--ivory);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 20px 24px;
  overflow: hidden;
}
.kami-code-card pre {
  font-family: var(--mono);
  font-size: 13px;                 /* 14px for larger slides */
  line-height: 1.55;
  color: var(--near-black);
  margin: 0;
  white-space: pre;
}
/* Syntax colors: existing tokens only, no new colors */
.kami-code-card .k { color: var(--brand); }    /* keyword / string */
.kami-code-card .c { color: var(--stone); }    /* comment */

/* Optional line numbers: 1px left divider */
.kami-code-card.numbered {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0 16px;
}
.kami-code-card .line-nums {
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1.55;
  color: var(--stone);
  text-align: right;
  border-right: 1px solid var(--border-soft);
  padding-right: 12px;
  user-select: none;
}
```

**Content philosophy**: use pseudocode style. Comments should outnumber code lines. The reader sees logic, not syntax.

### Syntax Highlighting

Code blocks with `class="language-*"` on the `<code>` element get tokenized syntax highlighting. The palette uses existing tokens only:

| Token | Hex | Token var |
|---|---|---|
| Keyword | `#1B365D` | `--brand` |
| Comment | `#6b6a64` | `--stone` |
| String | `#504e49` | `--olive` |
| Number | `#3d3d3a` | `--dark-warm` |
| Function/Class | `#141413` | `--near-black` |

```html
<pre><code class="language-python">def analyze(data):
    """Transform raw data."""
    return transform(data)</code></pre>
```

Blocks without `class="language-*"` stay monochrome. Pneuma renders in a browser, so highlighting runs client-side — load highlight.js or Prism and bind the same five tokens above to the kami CSS vars instead of using the library's default theme.

### Glance Grid

Four key-number cells, placed after the TOC or on a chapter-opening page of a long-doc / proposal.

```html
<div class="glance-grid">
  <div class="glance-cell">
    <div class="glance-label">REPORTING PERIOD</div>
    <div class="glance-value">Q1 2026</div>
    <div class="glance-note">Three core themes</div>
  </div>
  <!-- 4 cells total -->
</div>
```

```css
.glance-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14pt;
  margin: 18pt 0;
}
.glance-cell {
  padding: 12pt 0 10pt 0;
}
.glance-label {
  font-family: var(--mono);
  font-size: 8.5pt;
  color: var(--brand);
  letter-spacing: 1pt;
  text-transform: uppercase;
  font-weight: 500;
}
.glance-value {
  font-size: 18pt;
  font-weight: 500;
  color: var(--near-black);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5pt;
}
.glance-note {
  font-size: 9pt;
  color: var(--olive);
  line-height: 1.4;
}
```

### Module Block

Proposal A / B / C structure: each module gets a brand-colored letter, a Chinese title, and an uppercase English subtitle.

```html
<div class="module">
  <div class="module-head">
    <div class="module-letter">A</div>
    <div class="module-title">模块标题</div>
    <div class="module-sub">MODULE SUBTITLE</div>
  </div>
  <p>...</p>
  <ul>...</ul>
</div>
```

Visual recipe: letter at 28pt brand, title at 17pt, English subtitle at 10pt mono brand `letter-spacing: 2pt`, head separated from body by a 0.3pt warm-gray hairline (not brand color).

### Module Note (group explanation)

A short note that explains the relationship between two or more modules. Same family as `.callout`, lighter weight, no decorative bar.

```html
<div class="module-note">
  <div class="module-note-label">ABOUT B + C</div>
  <p>B 是上游能力建设，C 是下游验证。两者构成一个最小闭环。</p>
</div>
```

ivory background + 4pt radius + `module-note-label` at 8.5pt brand uppercase mono.

### Position Table

Three-column industry-comparison table whose final row highlights the current project / subject.

```html
<table class="position-table">
  <thead>
    <tr><th>Direction</th><th>Reference project</th><th>Approach</th></tr>
  </thead>
  <tbody>
    <tr><td>...</td><td>...</td><td>...</td></tr>
    <tr class="highlight"><td><strong>本项目</strong></td>...</tr>
  </tbody>
</table>
```

`.highlight` row: ivory fill + brand text. Do not bold the entire row; let the `<strong>` carry the emphasis.

### Pricing Card

Headline-figure price block. Eyebrow + price + short note.

```html
<div class="pricing-card">
  <div class="pricing-eyebrow">PROJECT TERM</div>
  <div class="pricing-price">
    <span class="currency">¥</span>
    <span class="amount">XXX,XXX</span>
    <span class="unit">/ term</span>
  </div>
  <div class="pricing-note">Paid by milestone</div>
</div>
```

Digits: serif 500, 44pt, `tabular-nums`, `letter-spacing: 0.5pt`. Without the letter-spacing, large digits crowd each other and read as too dense.

For the without-price variant (see writing.md "Proposal voice"), drop the `.pricing-price` block and follow the eyebrow with the Value Anchors list below.

### Value Anchors

Replaces pricing line-item breakdowns with a short list of capability anchors. Pairs with Pricing Card or stands alone in the without-price variant.

```html
<ul class="value-anchors">
  <li><strong>能力锚点 A</strong>：一句具体说明能力来源的事实陈述</li>
  <li><strong>能力锚点 B</strong>：一句具体说明锚点稀缺性的事实陈述</li>
  <!-- 4-6 items -->
</ul>
```

```css
.value-anchors {
  list-style: disc;
  padding-left: 16pt;
  margin: 12pt 0 18pt 0;
}
.value-anchors li {
  padding: 9pt 0;
  border-bottom: 0.3pt solid var(--border-soft);
  line-height: 1.55;
  font-size: 10.5pt;
}
.value-anchors li:last-child { border-bottom: none; }
.value-anchors li::marker { color: var(--brand); }
.value-anchors li strong {
  color: var(--brand);
  font-weight: 500;
  margin-right: 6pt;
}
```

Use the native disc marker. A custom short bar is decoration disguised as list structure.

### Decoration density: subtractive by default

Long-doc and proposal layouts use one rule: decoration does not create structure.

Brand color appears in text, digits, labels, and intentional fills. Containers use
ivory fill and restrained radius. Lines stay neutral and appear only when they
separate content regions, encode state, or show a data relationship.

Do not layer a brand line, fill, radius, and border onto the same component. If
removing a line leaves the same meaning and grouping, the line was ornament.

---

## 5. Depth & Separation

**Core rule**: the default surface is flat. Establish hierarchy with type,
alignment, whitespace, one quiet fill, or one neutral hairline. Do not stack a
fill, border, radius, and shadow on the same component.

Reserve a whisper shadow (`0 4pt 24pt rgba(0, 0, 0, 0.05)`) for a real product
screenshot or another element that physically floats above the page; never use
it to make an ordinary card look more important. The sheet itself sits on the
desk with the `--ring-warm` ring in `_shared/styles.css` — that is the paper's
edge, not a component style to copy onto content.

**Forbidden**: `box-shadow: 0 2px 8px rgba(0,0,0,0.3)` and relatives.

---

## 6. Print & Pagination

### break-inside protection

```css
.card, .metric, .project-item, .quote, .code-block, figure, .callout,
.takeaway, .module, .module-note, .glance-grid, .pricing-card,
table.compact {
  break-inside: avoid;
}

/* Headings should never sit alone at the bottom of a page */
h1, h2, h3 { break-after: avoid; }

/* Widow / orphan minimums for body text */
body { widows: 3; orphans: 3; }
p    { widows: 2; orphans: 2; }
```

CSS alone cannot prevent "the last two lines of a chapter pushed onto a fresh page". For long-doc / proposal output, follow up with the fit loop: read `.pneuma/kami-fit.json` and act on `sparse` pages (see `cmd-fit.md`).

**Cascading break-inside**: when two `break-inside: avoid` blocks sit next to each other and the first would split, both get pushed to the next page together. A chapter with more than two `break-inside: avoid` blocks (quote + table + callout, etc.) near a page boundary is at high risk of leaving 40-80mm of trailing whitespace on the previous page. Fix by splitting the chapter, or downgrade one block (allow the table to break with a repeating header `<thead>`). Browser print engines honor `break-inside: avoid` widely, so the same cascade applies in Pneuma's iframe-to-print path.

### Force break

```css
.page-break { break-before: page; }
```

### Page background extending past margins

```css
@page {
  size: A4;
  margin: 20mm 22mm;
  background: #f5f4ed;   /* extends past margin area, prevents printed white edges */
}
```

### Print / white-paper variant (opt-in)

Parchment is the default and keeps shipping. Override to white only when a single
document is **headed for a home / office printer**: a full-page `#f5f4ed` tint
bands unevenly and burns toner, where white paper prints clean. This is the one
sanctioned exception to invariant #1 ("never pure white"), and it is opt-in per
document, never the default render.

White is not a one-line background swap. Parchment also serves as the surface that
`--ivory` cards, code blocks, and striped rows lift *off* of (they are "brighter
than parchment"). Flip the page to white and those surfaces, only 1.5% lighter than
white, vanish. So relocate the warmth instead of deleting it: sink parchment down
into the lift surface. Three edits on the document's own stylesheet (never on
`_shared/styles.css` — this is a per-document recipe):

```css
@page      { background: #ffffff; }   /* was #f5f4ed */
html, body { background: #ffffff; }   /* was var(--parchment) */
:root      { --ivory: #f5f4ed; }      /* parchment becomes the card/code/table lift */
```

Everything else is unchanged: ink-blue accent, warm text grays, and `--border`
hairlines all read fine on white. Leave the `--parchment` token itself alone (any
`var(--parchment)` section fill then reads as an intentional warm band on white).

This is the one place the fill-only card rule («Cards») bends. On parchment,
ivory against the page *is* the lift; on white the two are close enough that a
card can dissolve. Where that happens, add a `0.5pt solid var(--border)` edge to
that document's card, code, and table surfaces — inside this recipe, in this
document's own stylesheet, and only for the surfaces that actually lost their
edge. It is a print concession, not a new default.

Notes:
- Page-fit contracts are unaffected; `kami-fit.json` reads the same. Still inspect
  (via the live preview or a `capture`) that cards, code, and tables read on white
  before the user prints.
- The viewer keeps rendering the sheet at the locked paper size; the white
  variant flows through the same Export menu as any other document.

---

## 7. Quick decisions

When you're not sure "what should I use":

The answer is almost always a component one of the seed documents already ships.
Open the closest one, copy that block, and edit its content. Assembling a fresh
container out of a recipe is how a page ends up carrying three unrelated
emphasis languages at once.

| Need | Use |
|---|---|
| Big headline | serif 500, size by level, line-height 1.10-1.30 |
| Reading body | serif 400, 9.5-10pt, line-height 1.55. Every language: `--sans` aliases `--serif`, so one page carries one typeface |
| Emphasize a number | `color: var(--brand)`, no bold |
| Raise a passage above body text | `.callout`: ivory fill + 3pt radius, no accent edge. One raised form per page, reused — not a new shape each time |
| Quote someone | Indented olive text with reading space, **no fill and no side rule** |
| Start a section | `.section-title`: serif scale and margin only; no leading tick, side bar, or short rule |
| Show code | ivory fill, 4pt radius, mono. No border |
| Show key figures | `.metric`: baseline row, transparent, no container. Numbers carry themselves; a filled card around them is the most common drift |
| Mark out one item in a list | Ivory fill, a stronger label, or a short lead sentence. No accent edge, never a full ring |
| Cover page | Display-size heading + right-aligned author/date + heavy whitespace |
| Separate two regions | Spacing first; one neutral full-width hairline only when the boundary must be explicit |
| Primary vs secondary button | Primary = brand fill + ivory text; Secondary = warm-sand + dark-warm. Printed documents have no buttons — this is for the rare on-screen surface |

Nothing here fits -> return to first principles: **type size carries hierarchy,
spacing carries grouping, ink-blue carries emphasis**. Then add the smallest thing
that works, and prefer an existing class over a new one.

---

## 8. Deck Recipe

A deck here is HTML paper pages in the viewer — one `<div class="page">` per
slide, at the paper size locked for the workspace. Read `deck-preflight.md`
before drafting; this section owns the visual grammar once drafting starts.

### Page size

There is no slide-size decision to make. The workspace's locked paper size *is*
the slide, and a Landscape workspace is what makes a deck read as a deck. So the
usual escape hatch — "shrink the page until the content fits" — does not exist:
a slide that overruns gets its content cut or split, never its geometry changed.
`kami-fit.json` is the referee, exactly as for any other document.

### Typography

Global parameters for the slide body:

```css
body {
  font-size: 13pt;
  line-height: 1.65;
  letter-spacing: 0.3pt;   /* Kai body tracking; use 0.1pt for Source Han Serif SC */
}
```

Heading scale (a slide is read from across a room, so body type sits near 13pt and the title well above it, not the 9-11pt of a printed page):

| Element | Size | Weight | Notes |
|---|---|---|---|
| `h2` | 32pt | 500 | Page title; `margin-bottom: 16pt` |
| `h3` | 18pt | 500 | Section heading; `color: var(--brand)` |
| `.eyebrow` | 10pt | 400 | Mono, `letter-spacing: 2pt`, `color: var(--stone)` |
| `.lead` | 16pt | 400 | Below `h2`; `color: var(--olive)` |

Content element scale:

| Class | Size | Notes |
|---|---|---|
| `.mt` | 19pt | Module title, used with `.ml` |
| `.ml` | 28pt | Large letter prefix in `var(--brand)`, paired with `.mt` |
| `.ms` | 9pt mono | Module sub-label; `border-bottom` separator |
| `.mb` | 13pt | Module body description |
| `.mi` | 13pt | Module line item; `padding: 8pt 0` |
| `.mc` | 11pt | Delivery rhythm or cadence note; `border-top` |
| `.co` | 14pt bold | Bottom callout; `position: absolute; bottom: 22mm`, clear of any running footer |

### Layout patterns

**Two-column (`.c2`)**: CSS Grid, `grid-template-columns: 1fr 1fr; gap: 22pt`. Use for side-by-side modules with independent heights.

**2×2 aligned (`.t2x2`)**: HTML `<table>`, not CSS Grid. Grid does not guarantee row alignment across cells; table rows share height naturally.

```html
<table class="t2x2">
  <tr>
    <td> <!-- top-left --> </td>
    <td> <!-- top-right --> </td>
  </tr>
  <tr>
    <td> <!-- bottom-left --> </td>
    <td> <!-- bottom-right --> </td>
  </tr>
</table>
```

**Pinned callout (`.co`)**: `position: absolute; bottom: 22mm; left: 20mm; right: 20mm`, clear of any running footer. Valid only when it adds a real relationship, constraint, or conclusion; then the whitespace above it is intentional. Never pin one to fill trailing whitespace.

### Table styles

```css
table.data td {
  padding: 8pt;
  border-bottom: 0.25pt solid var(--border);
  font-size: 11pt;
}
table.data td:first-child {
  font-weight: 500;
  color: var(--dark-warm);   /* hierarchy without a second table color */
}
```

### SVG constraints

- `viewBox` width fixed at `920`; adjust height to content
- `max-height: 105mm` on `svg` element to prevent overflow
- No `fill="url(#gradient)"` and no CSS Grid inside SVG — kami has no gradients, and grid inside SVG does not survive export
- Draw arrowheads as explicit `<path>` elements; a rotated `marker-end` does not survive every export path

### Content rules

| Rule | Detail |
|---|---|
| No section divider slides | Use `.eyebrow` for section numbering instead; saves one slide per section |
| No CJK parentheses | Replace `（...）` with `·` or `,` |
| One line per bullet | Trim until each item fits on one line; never let it wrap |
| Empty space ≥50% | Draft defect. Order: merge with a neighbor > remove the slide and fold its useful point into another slide > convert existing evidence only when another form is clearer. Never add a callout, chart, or image just to occupy space. The page cannot shrink here. |
| Empty space 25-50% | Acceptable when one complete assertion and its proof genuinely need the room. Otherwise merge or tighten the slide; do not add supporting matter solely for density. |
| Cover | No horizontal rule; title centered `44pt`; subtitle on one line; bottom meta centered |

### Troubleshooting

| Symptom | Fix |
|---|---|
| Content overflows to next page | Add `max-height` or trim content |
| 2×2 columns misaligned | Switch from CSS Grid to `table.t2x2` |
| Large blank at slide bottom | First check item count (target 3-5 items per slide). Merge or remove a weak slide before changing layout. If the whole deck is uniformly sparse, it is a content problem, not a geometry one. |
| CJK text looks tight | Check the rendered face and its tracking in §2 |

### Core principles

Everything else in this section already states its own rule once. Only two are
worth carrying out of it as principles:

1. `letter-spacing` matters more than `font-size` for CJK density
2. No white card panels on parchment; use spacing first, then one neutral hairline only when a boundary must be explicit

The slide *content* rules (ghost-deck test, one evidence shape, one line per
bullet, no divider slides) live in `deck-preflight.md`, which is where you
should already be before drafting a deck.

---

## 9. Horizontal Funnel / Progress Bar Pattern

No dedicated `funnel.html` diagram prototype exists. When generating a horizontal bar chart with external percentage labels (conversion funnel, progress tracker, ranked list), use a three-column grid so the label column is fixed-width and never drifts with bar length.

```css
.funnel-row {
  display: grid;
  grid-template-columns: 80pt 1fr 40pt;  /* label | track | external % */
  align-items: center;
  gap: 8pt;
  margin: 4pt 0;
}
.funnel-track {
  position: relative;
  height: 18pt;
  background: var(--border-soft);
  border-radius: 2pt;
}
.funnel-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--brand);
  border-radius: 2pt;
}
.funnel-pct {
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--stone);
  font-size: 9pt;
}
```

Example row (77.8% fill):

```html
<div class="funnel-row">
  <span>Stage Name</span>
  <div class="funnel-track">
    <div class="funnel-fill" style="width:77.8%"></div>
  </div>
  <span class="funnel-pct">77.8%</span>
</div>
```

Key rules:

- Use the three-column grid, not flex. The third column is always 40pt wide; the percentage never moves regardless of bar length.
- Color: single `--brand` fill only. No color gradients or per-row hues. Vary opacity (e.g. `opacity: 0.7`) if a visual ranking is needed, not hue.
- Inline labels inside the bar (count, name) go in an absolutely positioned child inside `.funnel-track`, not in the grid's third column.

---

## 10. Image Aspect Ratios and Cropping

Use this table when placing images in any Kami template. The ratios are defaults, not constraints; adjust by one step if the source image differs significantly.

| Context | Preferred ratio | Notes |
|---|---|---|
| Hero full-bleed (slides / cover) | 16:9 | One image fills the slide; use `object-fit: cover` |
| Main document image (long-doc / portfolio spread) | 4:3 or 16:10 | Standard editorial proportion |
| Side-by-side grid (two images per row) | 3:2 | Even weight, comfortable scanning |
| Magazine inset (text wraps around) | 3:2 or 3:4 | Portrait works when the subject is a person |
| Square thumbnail (icon grid, avatar, logo) | 1:1 | Enforced with `aspect-ratio: 1/1` |
| Slide image grid (26vh fixed-height row) | Fixed height, free width | Grid items share a row height; clip width to fit |

**Cropping rule**: always `object-position: top center`. Crop from the bottom first, then from the sides. Never crop from the top; heads, titles, and focal points live there.

```css
.frame-img,
figure img,
.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}
```

Apply this rule to any `<img>` placed inside a fixed-size container. For `object-fit: contain` (slides, logos), `object-position` has no visible effect; omit it.
