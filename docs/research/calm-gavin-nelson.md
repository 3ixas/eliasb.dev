# What makes Gavin Nelson's site feel calm?

Research for [#640](https://github.com/3ixas/eliasb.dev/issues/640) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It sets out what the site's calm is made of, in measured values, so it lines up with the earlier notes:

- Atelier ([`calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)).
- Noé Chagué ([`calm-noe-chague.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-noe-chague/docs/research/calm-noe-chague.md)).
- Timothy Maarv ([`calm-timothy-maarv.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-timothy-maarv/docs/research/calm-timothy-maarv.md)).
- Jakub Krehel ([`calm-jakub-krehel.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-jakub-krehel/docs/research/calm-jakub-krehel.md)).
- Raphael Salaja ([`calm-raphael-salaja.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-raphael-salaja/docs/research/calm-raphael-salaja.md)).
- Production ([`calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)).

It is evidence for an options round. It changes nothing in `DESIGN.md` or the copy deck.

**Source:** https://nelson.co/, the homepage, and one case study, `/work/linear-search` (the page the October review opened). I measured them on 14 December 2026, between 02:26 and 02:40 UK time, at 1440 × 900 and 390 × 844. The site is light only: its stylesheet has no `prefers-color-scheme` rule and no dark class, and a probe run with a dark preference returns the same page, value for value.

The instrument was the pilot's: extract-taste's reviewed `measure.mjs site` (commit `9cbc21e`) on both pages, plus copies of the Raphael probes in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-gavin-nelson/`:

- `probe.mjs`: full tallies, on the homepage at 1440 (light and dark) and 390, and on the case study at 1440 and 390.
- `outline.mjs`: computed boxes, spacing and type under reduced motion, on both pages at 1440 and 390, and on production's Joveen story at 1440.
- `css.mjs`: the whole stylesheet and HTML of both pages.
- `states.mjs`: the page's arrival sampled from navigation, the glass pill under a hovered row (sampled over time), link hover, keyboard focus, the case page's arrival, the prose measure and the media frames.
- `preview.mjs`: what appears beside the list when a row is hovered, sampled over time, with full-viewport shots.
- `cpl.mjs`: characters per line at 390.

**Starting point:** the 25 October 2026 review (`~/.agents/handoffs/eliasb.dev/2026-10-25-reference-review/05-gavin-nelson.md`).

**Canvas:** `docs/review/2026-12-13-calm-references/taste/gavin-nelson/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **The calm comes from one voice in full ink and nothing drawn at rest.** Every word on both pages is 15 px in the system sans, at 400 and 500 (500 only for the name, a page's title and a case study's headings). 91% of the homepage's words and 99.9% of the case study's are black `#000000`; only labels, years and the two contact links are grey `#a1a1aa`. There is no border, no rule and no shadow on either page at rest. The only lines are 2px underlines in near-white (`#eeeff2` and `#f4f4f5`, offset 2) under links. The grey is 2.6:1 on white, under WCAG AA.
- **A case study is one beat.** Prose runs 608 wide, about 58 characters a line (36 at 390). Every block (a heading with its paragraphs, or a figure) sits 32 from the next, and a heading 8 above its prose: 4×. Paragraph breaks are 12. Figures are 832 × 468 (16:9) on a `#f4f4f5` plate with square corners and no ring or shadow: 1.37 times the prose, bleeding 112 past it on each side by `clamp(0px, 50vw − 21rem, 7rem)`, so the bleed is 0 under 672 px. The plates fill 37% of the page. The page ends on its last figure, then 128 of white: no next project, no footer, no way on but the 32 px mark at the top.
- **The homepage is an index whose destinations show themselves.** Intro, two contact links, then "Selected work": 13 projects in 39 px rows with no gap, the year once per year in a 40 px grey column. Pointing at a row lifts a glass pill under it (radius 9999, 1px `#f4f4f6` ring, a six-layer inner and cast shadow) and fades the project's own video into the empty right half of the screen, 484 wide, in about 350 ms (opacity 0 → 1, scale 0.97 → 1, blur 10 → 0 px).
- **Five details carry to passes and pictures** (details in section 5):
  1. Figures on the prose's axis, only 1.37 times as wide, with a bleed that shrinks to 0.
  2. A destination that shows its picture beside an index when you point at it.
  3. A 2px underline at ink 7% that darkens on hover, instead of a ruled or coloured link.
  4. Soft ink for labels and dates only; every sentence in full ink.
  5. The work inside the first screen: the first figure 32 under the title block.
- **Only in a narrow column:** the 15 px title and headings, the centred 608 column with figures centred on it, the empty half of the screen the preview fills, a page with no ending, and the 39 px list of 13 names as the homepage.

## 1. What changed since 25 October

| October said | Now, measured | Change |
|---|---|---|
| Four destinations in a row (Work, Explorations, App icons, About), selected label underlined, state in the URL | No navigation row. One page: the intro, then Selected work. Explorations and icons are reached from two links in the intro ("app icons" → `/icon-design`, "exploring ideas" → `/prototypes-and-explorations`) | The tab row and About are gone |
| Work index: a title with its year beneath, at a 74–75 px pitch | Year in a 40 px grey column, once per year; the name to its right; rows 38.5 px tall with no gap (8 padding, 23 line, 8 padding) | Tighter, and the year moved beside the name |
| "No universal hover-preview behaviour was established" | Every row lifts a glass pill and shows the project's video beside the list | Added |
| Identity 15/22.5, name 500, avatar at y 96 | The same: 32 px avatar at y 96, 32 above the name, role 4 under it | Unchanged |
| Case study opens with a small title, a contact invitation and a large visual; Context, Problem, Scope, Exploration, Solution | Title and year 4 apart, then the first figure 32 under them; the same chapters plus Display options; no contact invitation | Contact invitation gone |
| Figures widen beyond a readable text column | Measured: prose 608, figures 832 (1.37×), centred on the prose | Measured |
| Light only | Light only (no dark rule, dark preference renders the same) | Unchanged |
| Page length not measured | Homepage 1,115 px at 1440 (1.2 screens), 1,189 at 390 (1.4); case study 6,432 (7.1) and 4,704 (5.6) | — |

## 2. How it was measured

- **`measure.mjs site`** ran once per page with one headless Chromium and `CHROME_PATH` set to the headless shell, as in the pilot's section 2. The digests hit none of their caps (8 and 4 type entries, 2 inks, 1 radius, no borders or shadows). They miss the hover pill and preview, which exist only under the pointer.
- **The probe** counted 33 visible text elements on the homepage and 15 on the case study, none hidden. The project names sit in nested spans; the probe counts them with the 15/22.5 style.
- **Font:** the page sets `ui-sans-serif, system-ui, sans-serif` with no web font, which is SF Pro on Apple devices (the headless shell resolves it the same way). The canvas uses Inter.
- **States** were sampled from navigation (every 60 ms for 2.5 s) and from the moment the pointer arrived on a row (0 to 800 ms). The pill and the preview are driven by script, so their timings are read from samples and marked ≈.

## 3. Feels and rules (the canvas header)

```
Feels:  white and still; one 15 px voice in black with a pale grey for labels; the work in big pale plates; nothing ruled
Rules:  - Ink #000 for every word you read, #a1a1aa for labels, years and contact: 91% of homepage words are black
        - One 15 px size for every word, 400 and 500 (names and headings only); prose 15/24.75, labels and rows 15/22.5
        - A case study is one beat: every block 32 apart, a heading 8 above its prose (4×); a homepage section is 40 off
        - Prose runs about 58 characters (608 wide); media 1.37× the prose on a #f4f4f5 plate, 16:9, no ring, radius or shadow
        - Nothing is ruled or raised at rest: links carry a 2px #eeeff2 underline, offset 2, that darkens to #d4d4d8 in 200 ms
        - Pointing at a row lifts a glass pill under it and fades the project's media in beside the list in ≈350 ms
Swaps:  SF Pro (the system face behind ui-sans-serif) → Inter, which is open licence and close in width and weight
Avoid:  a second text size, weights above 500, any border or shadow at rest, a rounded or ringed figure, captions, a footer
```

## 4. Exact values

All values are live at 1440 × 900 unless a row says otherwise.

### Type styles and their jobs

| Style | Family · weight · size/line · ink | Job | Characters |
|---|---|---|---|
| Prose | sans 400 · 15/24.75 · `#000` | The intro's three paragraphs; every case-study paragraph | Homepage 352; case study 2,801 |
| Row | sans 400 · 15/22.5 · `#000`, underline 2px `#f4f4f5` | A project's name in the list | Homepage (with the next three: 300) |
| Label | sans 400 · 15/22.5 · `#a1a1aa` | "Designer" under the name; "Selected work" | Homepage |
| Year | sans 400 · 15/22.5 · `#a1a1aa`, tabular | A year in the list's column; the year under a case study's title | Homepage; case study 4 |
| Contact | sans 400 · 15/22.5 · `#a1a1aa`, underline 2px `#eeeff2` | The email and the handle, 16 apart | Homepage |
| Name | sans 500 · 15/22.5 · `#000` | The owner's name; a case study's title | Homepage 12; case study 13 |
| Heading | sans 500 · 15/22.5 · `#000` | A case study's chapter heading | Case study 53 |

That is **3 styles in 1 size and 2 weights** on each page (4 or 5 counting ink). The largest text is the body size.

### Gaps between sections against gaps inside

| Gap | Value | Source |
|---|---|---|
| Page top and bottom | 96 and 96, both widths | `.py-24` / `p 96px 32px` on the column |
| Column and gutter | 672 max, 32 padding, so text 608 (326 at 390) | `md:max-w-2xl`, `px-8` |
| Mark to name | 32 | `a.mb-8` |
| Name to role; title to year | 4 | `gap-1` |
| Role to intro | 32 | `mt-5` plus the header's 12 gap |
| Paragraph to paragraph, intro | 12 | `header { gap: 12px }` |
| **Intro to Selected work** | **40** | `main.gap-10` |
| **Label to the first row** | **8** | `h2.mb-2` |
| Rows | 38.5 tall, 0 apart: 8 padding, 22.5 line, 8 padding, so one name's words sit 16 from the next | `a { padding: 8px 16px }`, no gap |
| Year column to name | 40 column, 12 gap | `grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3` |
| **Case study: every block** | **32** (heading block, paragraph block, figure) | `div.flex-col.gap-8` |
| **Case study: heading to its prose** | **8** | `gap-2` |
| Case study: paragraph to paragraph | 12, as a block spacer inside one `p` | `span.block.h-3` |
| Case study: title block to first figure | 32; the figure starts at y 241, 27% down the first screen | `gap-8` |
| Case study: last figure to page end | 128 (32 + 96) | `pb-8` plus the column's 96 |
| Figure size | 832 × 468, 16:9 (one portrait video 608 × 1081 at the prose's width) | `.project-media-bleed` |
| Figure bleed | `clamp(0px, calc(50vw − 21rem), 7rem)`: 112 each side at 1440, 0 under 672 px | `:root --project-media-bleed` |
| Prose measure | 55 to 64 characters a line, median 58 (1440); 33 to 39, median 36 (390) | Text ranges per paragraph |

**Ratios.**
- Homepage: section 40 : label 8 = **5**. Section : between rows' words = 40 : 16 = **2.5**. Between rows' words : name to role = 16 : 4 = **4**.
- Case study: block 32 : heading 8 = **4**. Block : paragraph break = 32 : 12 = **2.7**. Figures, headings and paragraphs share the one 32; nothing marks a chapter but its heading.
- Section : gutter = 40 : 32 = **1.25** on the homepage, 32 : 32 = **1** on the case study.

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Link underline | 2px solid `#eeeff2` (1.15:1), offset 2 | The intro's seven links and the two contact links |
| Project underline | 2px solid `#f4f4f5` (1.10:1), offset 2; fades to transparent over 0.7 s while the pill sits under it | Each project's name in the list |
| Hover underline | 2px `#d4d4d8` (1.48:1), in 200 ms on `cubic-bezier(.4, 0, .2, 1)` | Any link under the pointer |
| Glass pill (under the pointer only) | 1px solid `#f4f4f6`, radius 9999, fill white to `#fafafa`; shadow: `inset 0 2px 4px #fff`, `inset 0 -4px 4px #fff 50%`, `inset 0 -4px 16px #fff`, `inset 0 4px 10px #6f6f75 7%`, `0 4px 14px -10px #35354f 40%`, `0 11px 28px -10px #35354f 10%` | Behind the hovered row |
| Figure | none: a `#f4f4f5` plate, square; videos clip to a 4 px squircle (`corner-shape: squircle` and a clip path) inside it | Every case-study figure |
| Focus | the browser's own ring (`auto 1px #005fcc`, offset 1); nothing styled | Every link |
| Borders, rules, shadows at rest | none | Both pages, both widths |

**Radii:** 1 at rest on the homepage (9999, the avatar; the pill reuses it under the pointer). The case study adds the 4 px squircle clip on its videos. **Shadows:** none at rest; one six-layer recipe on the pill.

### Motion

| Movement | Value |
|---|---|
| Page arrival (homepage) | The main block goes from opacity 0 and `blur(6px)` to whole in ≈800 ms. Inside it, each intro line rises 16 px and fades in, ≈110 ms apart; the label and then each row follow, ≈50 ms apart, the last settling at ≈2 s. Ease is spring-like, with a long tail |
| Page arrival (case study) | The same blur and rise, settled in ≈700 ms |
| Pill, first arrival | Grows from the list's corner to the row over ≈700 ms as its opacity rises |
| Pill, row to row | Glides on a spring (≈500 ms to settle) and tips about 1.4° toward its direction of travel, then levels |
| Preview beside the list | In: ≈350 ms, opacity 0 → 1, scale 0.97 → 1, blur 10 → 0 px. Out, after the pointer leaves: holds ≈300 ms, then fades over ≈700 ms. It takes the right half of the screen (a fixed layer 713 wide), 484 wide, top-aligned with the first row; the media is the project's own video, with no frame |
| Reduced motion | Arrival and label transitions off (`prefers-reduced-motion: reduce` sets opacity 1, filter and transform none) |

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, not the source's identity. Each fits the map's fixed identity (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes in their own colour, off-centre placement) and is a candidate for an options round, not a decision.

1. **Figures on the prose's axis, only modestly wider.** Gavin's figures are 1.37 times the prose, extend equally past both of its edges, and lose the bleed as the window narrows, so the eye never leaves the reading line to find the picture. Production's Joveen story sets its prose at 596 and its scenes at the full 1216 frame (2.04×), 101 apart, alternating sides.
   - **The carry:** for scenes that hold screenshots in prose (Joveen's shop, Flowtime's break, Argus Risk's positions), a width tied to the prose, about 1.37×, extending from the prose block toward the page's centre (the prose is off-centre, so the bleed runs one way), shrinking to the prose's width on narrow screens. Full-frame pictures stay as they are.
   - **Value:** 1.37 × prose; bleed `clamp(0px, 50vw − 21rem, 7rem)` or its one-sided equivalent; 32 / 32 around it relative to an 8 heading gap.
2. **A destination that shows its picture beside an index.** Pointing at a row shows the project's media in the empty part of the screen, in ≈350 ms, with no frame, and keeps it ≈300 ms after the pointer leaves so moving between rows does not flicker.
   - **On passes and pictures:** the only rows left are Things I make's other projects. On wide screens, their project pictures (already drawn for the archive) could appear beside the rows. It must also show on focus (Gavin's does not), stay off on touch, and never cover a picture.
   - **Value:** in 350 ms (opacity, scale 0.97 → 1, blur 10 → 0 px), out after a 300 ms hold over 700 ms; preview about 0.8 of the list's width.
3. **A pale 2px underline that darkens under the pointer.** Links here are full ink with a 2px underline at about 7% ink, offset 2, darkening to about 17% in 200 ms. The words read as prose, and the line says "link" without a colour.
   - **On passes and pictures:** in-prose links today take a hair underline, the pen underline or cobalt. A 2px line at ink 7% (darkening to `--hair` on hover) for ordinary links would leave cobalt and the pen for the few places `DESIGN.md` names.
   - **Gate:** the underline is the non-colour cue (WCAG 1.4.1); at 1.15:1 it may be too faint to see. Test at 7%, 10% and 14% on `--page` before choosing.
   - **Value:** 2px, offset 2, ink 7% → 17%, 200 ms.
4. **Soft ink for labels and dates only.** 91% of the homepage's words are full ink. The grey is reserved for words you scan, not read: the role, the list's label, years, contact. That is the opposite of Atelier, Noé, Timothy and Raphael, where most words are the soft ink.
   - **On passes and pictures:** production's homepage is 55% `--muted`. The rule would be: sentences in `--ink`, `--muted` for labels, dates and meta only. Production's Role story is already 50/50; this would move its supporting lines to ink.
   - **Gate:** Gavin's grey fails AA (2.6:1); `--muted` (5.5:1 on `--page`) stays.
   - **Value:** ink for every sentence; soft ink for labels, dates and meta, about 10% of the words.
5. **The work inside the first screen.** A case study opens on its title and year, 4 apart, and its first figure starts 32 under them, at 27% of the first screen; two-thirds of the first screen is the work. Production's Joveen story opens with the title, meta, lede and Staff pass, then its first chapter (The role) 86 under them, and its first scene starts at y 836, below the first screen.
   - **On passes and pictures:** the Staff pass is identity and stays. The carry is the relation: the first scene starts within the first screen, set off from the opening by about the gap the page uses between its blocks, not more.
   - **Value:** opening to first figure = one block gap; first figure inside the first 900 px.

Not carried:
- The 15 px title and headings, and the single size.
- The centred 608 column, and figures centred on it.
- The list of 13 names as a homepage, which is the quiet index.
- A page with no ending.
- The `#a1a1aa` grey (under AA) and the unstyled focus ring.
- The glass pill's look (its shadow recipe is a raised control, against "Calm ground"); its glide repeats Raphael's tint (below).

## 6. What repeats the earlier sources and what is new

**Repeats the earlier sources:**
- **One voice:** a single size for words, like Noé (16), Timothy (14/15), Jakub (18), Raphael (14) and Atelier (nothing above 18). Here, 15.
- **Two weights,** 400 and 500, as at all five.
- **Rows held apart by space, not rules,** as at Noé, Jakub and Raphael.
- **A pill that follows the pointer between rows,** as at Raphael (a flat tint on a spring) and Timothy (a pill from the pointer).
- **Hovers of about 200 ms,** colour only on links.
- **Colour only in the work.**

**New against the earlier sources:**
- **No border at rest.** Every earlier source had exactly one; this has none, and no shadow either.
- **Full ink for sentences.** 91% black against 17 to 36% elsewhere (Jakub's 69% came from links).
- **Figures wider than the prose,** bleeding equally past it by a clamp. Raphael's stage is the column's width; Atelier's plates are the picture column's.
- **Square, frameless plates** at 16:9 holding product media, with the media's own shadow inside it.
- **A destination's media beside the index** on hover, unframed, in the page's empty half. Raphael's preview is a framed window above a word.
- **Blur in the arrival** (6 px on the page, 10 px on the preview); earlier arrivals only rise or fade.
- **No ending:** the page stops after its last figure.
- **A failing grey:** the first source whose soft ink is under AA.

## 7. The same counts as production

Production, Raphael, Jakub, Timothy, Noé and Atelier values are from their notes (homepage, 1440 × 900, light; Timothy in dark). The Gavin column is this probe and outline. Dark is not a separate column: the site has none.

| Measure | Gavin Nelson | Raphael Salaja | Jakub Krehel | Timothy Maarv | Noé Chagué | Atelier | eliasb.dev |
|---|---|---|---|---|---|---|---|
| Type styles in use | 3 (5 counting ink) | 4 | 4 (7 counting ink) | 5 at rest | 10 | 8 | 41 |
| Distinct font sizes | 1 (15) | 1 (14) | 2 | 2 | 6 | 5 | 18 |
| Weights | 2 (400, 500) | 2 | 2 | 2 | 2 | 2 | 4 |
| Largest text ÷ body | 1.0 | 1.0 | 1.33 | 1.0 | 1.1 | 1.1 | 4.9 |
| Type styles on one screen | 3, 1 (median 2) | median 2.5 | 4, 2 | 5, 0, 1 | 8, 4, 1 | 3 (6 at most) | 8 (11 at most) |
| Font sizes on one screen | 1 | 1 | 2, 1 | 2 | 3 | 3 | 6 |
| Ink levels in page words | 2 (`#000`, `#a1a1aa`) | 3 | 3 | 3 | 3 | 2 | 3 |
| Share in the full ink | 91% | 21% (33% with `#141414`) | 69% | 17% | 36% | 18% | 38% |
| Share in soft inks | 9% | 66% | 31% | 83% | 64% | 78% | 55% |
| Accent in words at rest | 0% | 0% | 0% | 0% | ≈ 0.4% | 2.5% | 7.1% |
| Distinct border values | 0 at rest (1 under the pointer: the pill's ring) | 1 | 1 | 1 | 1 | 1 | 8 |
| Line values including underlines | 2 (3 with the hover underline) | 2 | 3 | 1 | 2 | 5 | 13 |
| Distinct radii | 1 (9999) | 3 at rest | 0 | 8 | 10 | 3 | 15 |
| Distinct shadows | 0 at rest (1 recipe under the pointer) | 4 | 0 | 7 | 3 | 0 | 16 |
| Section gap ÷ heading gap | 5 (40 ÷ 8) | 6 | 8 | 3.2 | 5.3 | 4 | 2.5 |
| Section gap ÷ gap between items | 2.5 (40 ÷ 16 between rows' words) | 4 | 12 | 1.6 | 2.7 | 2.7 | 1.2 (0.64 at 390) |
| Between items ÷ inside an item | 4 (16 ÷ 4, name to role) | unbounded | 0.5 | 2.0 | 1.5 | 3 | 7.1 |
| Section gap ÷ gutter | 1.25 (40 ÷ 32) | 2.7 (phone) | 4 | 1.6 | 2.7 | 4 | 2.5 |
| Page length at 1440 × 900 | 1.2 screens (1.4 at 390) | 3.5 | 1.9 | 2.3 | 2.4 | 2.7 | 10.0 |

**Case study against production's Role story** (Gavin's `/work/linear-search`; production's BNP Paribas numbers from the production note, Joveen's from my outline of `https://eliasb.dev/work/joveen`):

| Measure | Gavin, `/work/linear-search` | eliasb.dev Role story |
|---|---|---|
| Type styles | 3 | 27 (BNP Paribas; 10 on the page) |
| Sizes | 1 | 13 |
| Ink in words | 99.9% `#000`, 0.1% grey | 50.4% `--ink`, 49.6% `--muted` |
| Prose | 15/24.75 at 608, about 58 characters | Newsreader 20/30 at 596 (characters a line not measured) |
| Gap between blocks | 32 | 101 (`clamp(48px, 7vw, 104px)`) |
| Heading to prose | 8 (4×) | 18 (5.6×) |
| Paragraph break | 12 | 20 |
| Figure ÷ prose width | 1.37 (832 ÷ 608), centred on the prose | 2.04 (1216 ÷ 596), full frame |
| Opening to first figure | 32; figure at y 241 | the first chapter, then the first scene at y 836, below the first screen (Joveen) |
| Ending | the last figure, then 128 of white | 88 to the next panel (1216 × 143, radius 28, its field with a three-layer tinted shadow), then 119 to Say hello |
| Border values | 0 | 8 |
| Shadows | 0 | 16 |
| Page length | 7.1 screens (5.6 at 390) | not compared here |

## 8. What only works in a narrow single column

- **One 15 px size for the title and headings.** A case study's `h1` is 15 px and 500. It works because the page is one centred 608 column that opens on a 32 px mark and goes straight to a figure: nothing competes. Passes and pictures needs its Newsreader titles and headings to be read at a glance in a 1216 frame.
- **The centred column with figures centred on it.** The symmetric bleed needs the prose in the middle. With off-centre prose, the relation survives only as a one-sided extension.
- **The preview in the empty half.** It works because a centred 672 column leaves the right half of a wide screen empty. In a layout where pictures already fill the frame, a preview has a place only beside a list that leaves room (Things I make's rows).
- **No ending.** It suits a short site whose homepage is one list away. A long-form page on this site ends on the next role's panel by contract, and a reader who reached the end of a Role story is the one most likely to go on.
- **The list of names as the homepage.** 13 rows of names is the quiet index, which the map rules out.

What survives a wide layout: figures tied to the prose's width, a destination's picture beside an index, the pale 2px underline, soft ink only for labels and dates, the work starting inside the first screen, and nothing ruled or raised at rest.

## Canvas contents

13 pieces:
- Source.
- Palette (light only; the site has no dark).
- Fonts (Inter for the system sans at 400 and 500).
- Type scale (seven styles with their jobs).
- Spacing (between against inside, and the ratio).
- Lines (two underlines, the hover underline, the pill's ring and shadow, the bare plate, the default focus ring).
- Signature: the work list, a glass pill gliding under the pointed row and a drawn project screen fading in beside the list. It loops on its own and follows the pointer.
- Header (the mark, name, role, intro and contact).
- Layout (a case study at 50%: 608 prose, 832 figures, one 32 beat, ending on a figure).
- Link (rest, hover and focus).
- List row (rest, pointer and focus).
- Motion (the page sharpens from a 6 px blur while its lines rise 16 px in turn).
- Application.

All copy outside Source and Application is invented.

The Application piece is a stretch of the Joveen Role story, in Elias's words from the copy deck:
- "The role" and its paragraph, "I worked across the React front end, the Java API behind it and the MySQL database underneath. I was also on a coding bootcamp alongside the job."
- The shop: production's own `public/work/joveen/home-desktop.webp` and `home-phone.webp`, re-encoded smaller and inlined as WebP `data:` URIs, with the deck's alt text, set on a `#f4f4f5` plate at 16:9 the way the source sets product screens.
- "The problems" and its paragraph.
- The ending: "Next role" as a label, then a row with "2021" in the year column and "Optegra" as an underlined name that lifts the glass pill under the pointer, 32 after the last paragraph, then 128 of white.

It uses only this source's values and rules: one 15 px size, 500 for the two headings, 8 from heading to prose, 32 between every block, prose at 576 (about 55 characters), the 2px `#f4f4f5` underline that clears under the pill. Two departures, both noted in the piece:
- At a 640 px window the source's own clamp gives a bleed of 0, so the figure runs at the prose's width.
- Labels take `#71717a` (4.8:1) where the source's `#a1a1aa` (2.6:1) would fail AA.

"2021" shortens the deck's "Sep 2021 – Aug 2024" the way the source's year column does. The source has no hand-on at all, so the ending is its homepage row grammar applied to the next role.

`check` reports no problems and no warnings. I compared the Signature, Lines, List row, Header, Type scale and Layout shots with the source's capture and the probe's state shots, and checked the Application piece against the six rules one by one.

## Not covered or not verified

- **Other pages.** Only the homepage and `/work/linear-search` were measured. `/icon-design`, `/prototypes-and-explorations` and the other 12 case studies were not opened; their media or pacing may differ (the October review saw a two-column gallery for explorations).
- **The pill and the preview's script.** Their timings, the pill's tilt (≈1.4°, read from its transform matrix) and the preview's hold before fading out are read from samples, not from source code.
- **Touch and phones.** The preview layer is `md:` only; I did not emulate a touch hover or check what a tap on a row does on a phone.
- **Assistive technology.** The preview is decorative video beside the list; I did not check what a screen reader announces, or whether the videos have text alternatives (the figure videos carry none; the images have alt text). The pill does not follow keyboard focus.
- **Underline visibility.** The 2px `#eeeff2` underline is 1.15:1 on white. I did not test whether it is perceptible enough to count as the link's non-colour cue.
- **SF Pro against Inter.** The canvas uses Inter; its metrics at 15 px are close but not the same, so the canvas's line breaks differ slightly from the source's.
- **Production's prose measure.** Characters per line on the Role story were not measured; the comparison uses widths only.
- **Production's Joveen story** was read from one outline at 1440, not probed for tallies; its style and ink counts in section 7 are BNP Paribas's from the production note.
- **None of the proposed values** (a 1.37× figure, a 2px ink-7% underline, ink for every sentence, a preview beside Things I make's rows) has been tried on the rendered site.
