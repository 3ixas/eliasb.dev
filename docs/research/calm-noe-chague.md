# What makes Noé Chagué's site feel calm?

Research for [#636](https://github.com/3ixas/eliasb.dev/issues/636) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It sets out what the site's calm is made of, in measured values, so it can be compared with Atelier ([`docs/research/calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)) and with production ([`docs/research/calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)). It is evidence for an options round. It changes nothing in `DESIGN.md` or the copy deck.

**Source:** https://noechague.com/, the homepage. I measured it on 14 December 2026, between 00:47 and 00:57 UK time, at 1440 × 900 and 390 × 844, in light and dark. The instrument was the pilot's: extract-taste's reviewed `measure.mjs site` (commit `9cbc21e`), plus a copy of the production probe adapted to this site's tokens. The adapted probe is in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-noe-chague/`:

- `probe.mjs`: full tallies.
- `outline.mjs`: computed boxes, spacing and type, under reduced motion.
- `states.mjs`: hover and focus states, the entrance and the frame.
- `extra.mjs`: the grey scale, the graph cells and the focus ring.

**Starting point:** the 25 October 2026 review (`~/.agents/handoffs/eliasb.dev/2026-10-25-reference-review/01-noe-chague.md`).

**Canvas:** `docs/review/2026-12-13-calm-references/taste/noe-chague/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **The calm comes from one size and space, not from colour or a narrow column alone.** Nearly every word is Inter at 16/26. The hierarchy is two weights (400 and 500) and three greys:
  - `#202020` for names, headings, links and row titles: 36% of the words.
  - `#646464` for prose and dates: 50%.
  - `#747474` for captions and labels: 14%.

  Sections sit 64 px apart, 12 px under their heading. That makes the section gap 5.3 times the heading gap and 2.7 times the space between rows.
- **Depth is spent only on small objects, and always the same way.** Every object sits in a double frame: a 4 px white well with one soft shadow, around a 1 px `#e8e8e8` border. The outer radius is always the inner radius plus the padding (16 around 12, 12 around 8, 9 around 6). The page has 1 border value, 1 underline and one shadow recipe, plus a second shadow on the floating pill.
- **Five details carry to passes and pictures** (details in section 5):
  1. The double frame with concentric radii and one shadow recipe, for small raised things.
  2. A heading gap a fifth of the section gap.
  3. Rows held apart by space and a framed tile, not by rules.
  4. Three greys with fixed jobs.
  5. Familiar objects at icon scale.
- **Only in a narrow column:**
  - One 16 px size for everything.
  - The 16 px name as the page's only headline.
  - Rows whose titles truncate to keep a date right-aligned.
  - Four figure cards across one 644 px column.

  The double frame, the greys and the gap ratios do not depend on the column.

## 1. What changed since 25 October

The October review read the site in dark at 1280 × 720, because the browser it used followed the system. Its values were samples. Measured now:

| October said | Now, measured | Change |
|---|---|---|
| Dark view: ground `rgb(15,15,15)`, body ≈ `rgb(180,180,180)`, strong `rgb(237,237,237)` | The site follows the system. Light (the default in a fresh browser): ground `#fcfcfc`, prose `#646464`, ink `#202020`, captions `#747474`. Dark: `#0f0f0f`, `#b4b4b4`, `#ededed`, `#8f8f8f` | Same scale. Light is now measured too |
| A 644 px column from x = 311 at 1280 | 644 px column (`main`, `max-width: 692px`, `padding: 96px 24px`) centred: x 391 at 1440 | Unchanged |
| Name and section headings 16 px / 500; body 16 / 26 | Name 16/22 500; headings, links and titles 16/26 500; body 16/26 400 | Unchanged (name line height now known: 22) |
| About 96 px from the intro to Contributions | 32 from the intro to the new figure cards, then 64 to Contributions; every section 64 apart (`mt-16`) | Figure cards added between the intro and the graph. The section gap is 64, not 96 |
| A blue announcement pill at the top | A floating "kind words" pill (320 × 40, radius 20, avatars scrolling inside it, the paper shadow) | Replaced |
| Biography, contributions, writing, components, six events, seven photos | The same sections in the same order, plus four figure cards. Footer: local time, a small pixel animal and a text link | Content updated, structure kept |
| Page 2,301 px tall (dark, 1280) | 2,138 px at 1440 (2.4 screens), 2,117 px at 390 | Slightly shorter |

The writing page and the component demos the October review opened were not re-read. They are under "Not covered or not verified".

## 2. How it was measured

- **`measure.mjs site`** ran once, with one headless Chromium and `CHROME_PATH` set to the headless shell, exactly as in the pilot's section 2. The run took about 40 s and wrote its output to `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-noe-chague/`. The digest did not hit any of its caps on this page: 15 type entries, 4 inks, 1 border, 10 radii and 3 shadows.
- **The probe** is a copy of the production probe with the token list changed to this site's (`--background`, `--foreground`, `--muted-foreground`, `--color-gray-*`, `--color-preview-bg`). "Page" means the body ground `#fcfcfc` and "paper" means `--color-preview-bg` `#fff`, so the ink shares count words on the page and in frames, as production's do.
- **The run:** the probe scrolls in thirds of a screen, keeps what reaches opacity, and drops sr-only text. 91 of 98 text elements were visible; the other 7 were sr-only figure values. It ran three times, at 1440 light, 1440 dark (`prefers-color-scheme: dark`) and 390 light. One Chromium ran at a time.
- **Geometry** comes from `outline.mjs` under `prefers-reduced-motion: reduce`, so no entrance transform shifts a box.

## 3. Feels and rules (the canvas header)

```
Feels:  near-white and even; one 16 px voice, grey words and ink names; depth only on small framed objects
Rules:  - Ink #202020 for names and links, #646464 for prose, #747474 for captions: 64% of the words are grey
        - Inter 400/500 at 16/26 for nearly every word; weight and ink make the hierarchy, and only mono figures reach 18
        - Sections 64 apart, 12 from heading to content, rows 52 tall and 8 apart: the section gap is 5.3× the heading gap
        - Objects sit in a double frame: a 4 px white well, then 1px #e8e8e8; outer radius = inner + 4 (16/12, 12/8, 9/6)
        - One shadow: a 1px ring at 6% black plus 0 1px 2px -1px at 6% and 0 2px 4px at 4%; underlines 1px #d9d9d9, offset 3
        - Hover is colour only in 200 ms (underline to #646464, rows fill #f6f6f6); blocks rise 8 px and unblur 4 px, 200 ms apart
Swaps:  none (Inter and Geist Mono are OFL; the site also loads Open Runde and Fraunces, which the homepage does not render)
Avoid:  words above 16 px, weights above 500, a border without its white well, shadows on text or sections, colour outside marks
```

## 4. Exact values

All values are live at 1440 × 900 in light unless a row says otherwise.

### Type styles and their jobs

| Style | Family · weight · size/line · tracking · ink | Job | Characters |
|---|---|---|---|
| Body | Inter 400 · 16/26 · 0 · `#646464` | The three intro paragraphs, row dates | 504 (with captions in frames) |
| Title | Inter 500 · 16/26 · 0 · `#202020` | Section headings (`h2`), row titles, inline links | 288 |
| Name | Inter 500 · 16/22 · 0 · `#202020` | The page's `h1` | 10 |
| Caption | Inter 400 · 16/26 · 0 · `#747474` | "… contributions in the last year", "Less / More" inside the graph's frame | (in Body's count) |
| Small | Inter 400 · 14/20 · 0 · `#747474`; `#646464` in the pill | Footer time, the footer's text link, the pill's label | 41 |
| Figure | Geist Mono 400 · 18/30 (18/28 for the separator) · tabular · `#202020` | The four figure cards; digits sit in rolling columns | 34 |
| Label | Inter 400 · 12/16 · 0 · `#747474` | A figure's label | 52 |
| Day | Inter 500 · 13/13 · 0 · `#202020` | The day on a calendar tile | 10 |
| Month | Inter 400 · 6/6 · +0.025em · uppercase · `#646464` on `#f0f0f0` | The month band on a calendar tile | 18 |
| Badge | Inter 500 · 12/16 · `#1a5fd6` on `#e7f0ff`, full round, 20 tall | One "new" badge beside a title | 3 |

That is 10 styles in 6 sizes (6, 12, 13, 14, 16, 18), with 8 styles on the page or paper. Words never go above 16 px. The largest text is the 18 px mono figure: 1.1 times the body. The digest also lists an 11 px weight 600 "z", which belongs to the footer animal's sleeping animation and is never fully opaque. The 6 px month label is below Elias's 13 px floor.

### Gaps between sections against gaps inside

| Gap | Value | Source |
|---|---|---|
| Page top and bottom | 96 (48 on a phone) | `main.py-12` at 1440; `48px 24px` at 390 |
| Name to prose | 24 | `h1.mb-6` |
| Paragraph to paragraph | 16 | `p.mb-4` |
| Prose to figure cards | 32 | `dl.mt-8` |
| Between figure cards | 8 | `grid gap-2`, four across at 1440 and two at 390 |
| **Section to section** (last content to the next heading) | **64** at both widths | `section.mt-16` |
| **Heading to its content** | **12** | `h2.mb-3` |
| Rows | 52 tall (8 padding, a 36 tile, 8 padding), 8 apart: a 60 stride, 24 from one tile's edge to the next | `a.-mx-2 p-2 gap-4`, list `gap-2` |
| Inside a row | 16 from tile to title; 10 from title to badge | `gap-4`; `gap-2.5` |
| Inside a frame | 4 white well; 16 padding inside the graph's card, 12 between graph and caption; 8 × 12 inside a figure card | `p-1`; `p-4 gap-3`; `py-2 px-3` |
| Last section to footer | 128 | `footer` margin-top 128 |
| Gutter | 24 (the column is centred at 1440, so the gutter matters only under 692 px) | `px-6` |

**Ratios.**
- Section 64 : heading 12 = **5.3**.
- Section : tile edge to edge = 64 : 24 = **2.7**, the same as Atelier's 64 : 24.
- Between items : inside an item = 24 : 16 = **1.5**.
- Section : gutter = 64 : 24 = **2.7** on a phone.

On a phone every gap stays the same except the page top, which halves to 48.

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Inner border | 1px solid `#e8e8e8` (dark `#2b2b2b`) | Inside every frame: figure cards, the graph card, row tiles, the pill. It is the only border value on the page (×240 sides) |
| Elevation (the one shadow) | `0 0 0 1px rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .06), 0 2px 4px 0 rgb(0 0 0 / .04)`; dark: ring white 10%, then black 50% and 40% | The white well around every object: figure cards (radius 12), the graph (16), row tiles (9), inline logo tiles (6) and the photos (8). It is the site's `--elevation-custom` token; a hover version at 8% exists in the tokens but was not seen in use |
| Paper shadow | `0 1px 3px -1px rgb(0 0 0 / .04), 0 8px 24px -6px rgb(0 0 0 / .07)` plus the 1px border | The floating pill only (`--elevation-paper`) |
| White ring | `0 0 0 2px #fff` | Small marks on round avatars inside the pill |
| Underline | 1px (auto) solid `#d9d9d9` (dark `#3b3b3b`), offset 3; `#646464` on hover in 200 ms | Every text link (7 on the page) |
| Focus | 2px solid `#8d8d8d`, offset 2, radius 2 | Links |
| Rules between rows or sections | none | Rows are held apart by 8 px and their tiles |
| SVG strokes | 1 (1.75px `#747474`) | The pill's chevron |

**Radii:** 10 values: 2 (graph cells), full (avatars, badge), 4 (inline logo, photo image), 6 (logo well, tile), 8 (figure inner, photo frame), 9 (tile well), 12 (figure card, graph inner), 16 (graph frame), 17 (row hover plate) and 20 (pill). Every nested pair follows outer = inner + padding.

### Colour and motion

- **Ground and inks:**
  - Ground `#fcfcfc`; paper `#fff` inside frames.
  - Ink `#202020` at 15.9:1 on the ground; prose `#646464` at 5.8:1; captions `#747474` at 4.6:1. The two greys are only 1.27:1 apart.
  - The four contribution greens (`#9be9a8`, `#40c463`, `#30a14e`, `#216e39`, empty cells `#e8e8e8`) appear only in the graph.
  - The one blue (`#1a5fd6` on `#e7f0ff`, 5.0:1) is three characters of a badge.
  - The brand tiles beside inline links carry their brands' colours.
  - By area, the ground is 93% of every screen.
- **Dark:** the same counts, styles and gaps; only the token values change: `#0f0f0f`, `#161616`, `#2b2b2b`, `#8f8f8f`, `#b4b4b4` and `#ededed`.
- **Hover:** colour only, `200ms cubic-bezier(0, 0, .2, 1)`:
  - A link's underline turns `#d9d9d9` → `#646464`. The text stays ink.
  - A row fills a `#f6f6f6` plate at radius 17 over its 660 × 52 hit area, 8 px wider than the column on each side.
  - Figure cards and photos do not change at rest-to-hover.
- **Arrival:** each block runs `site-enter` once: 0.9 s `ease`, from opacity 0, 8 px down (`0.5rem`) and `blur(4px)`. The delays are 0, 0, 0.4, 0.6 … 1.4 s, 200 ms apart, top to bottom.
- **What moves by itself afterwards:** the pill's avatars scroll on a 20 s linear loop inside the pill, and the footer animal's "z" drifts every 3.2 s. Nothing else moves.

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, not the source's identity. Each fits the map's fixed identity (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes, off-centre placement) and is a candidate for an options round, not a decision.

1. **One frame for every small raised thing, with concentric radii and one shadow.** Here every object is a 4 px well with a 1px ring at 6% and two soft layers (6%, 4%) around a 1px `#e8e8e8` border, and the outer radius is the inner plus the padding. Production has 16 shadows and 15 radii on the homepage.
   - **Where it applies:** the small raised things that are not pictures or passes. That means Run again and New seed, the header pills, Off the clock's blocks, the GitHub year frame, the rows in Things I make, the 404's list card and the chips.
   - **The recipe:** one shared shadow (`0 0 0 1px` ink at 6%, `0 1px 2px -1px` at 6%, `0 2px 4px` at 4%), with radii in nested pairs (outer = inner + padding).
   - **What it leaves alone:** pictures keep their own light and cast shadow by contract, and passes keep their layers.
   - **Value:** 1 recipe, radii such as 16/12, 12/8 and 9/6.
2. **A heading gap a fifth of the section gap.** Noé's 64 : 12 is 5.3. Production's 120 : 48 is 2.5, and Atelier's 64 : 16 is 4. Moving Work's, Things I make's and Where I'm headed's heading-to-content gap from 48 to about 24 at 1440 (120 ÷ 5) would tie each heading to its pictures and make the 120 between sections read as the break. It also shortens the homepage by about 24 px per section without moving a picture.
   - **Value:** heading gap ≈ section gap ÷ 5, so about 24 at 1440 and 11 on a phone (56 ÷ 5).
3. **Rows held apart by space and a framed tile, not by rules.** A row is 52 tall: a 36 framed tile, 16 to the title (500, ink) and the date right-aligned in the soft grey, with 8 between rows. There are no dividers. Hover fills a pale plate (`#f6f6f6`, 1.05:1 on the ground) at radius 17, which reaches 8 px past the column. This is the softer answer to "What this design avoids: 1. Ruled indexes and ledger lists" (the map's known conflict).
   - **Where it applies:** Things I make's other projects and the 404's list could drop their hair outline for space and a tile drawn from the project's own colour.
   - **Note:** the hover plate needs a visible focus ring as well. Its contrast is decoration, not a state cue.
   - **Value:** 52 tall, 8 apart, 16 tile to title, plate radius 17.
4. **Three greys with fixed jobs.**
   - **The split:** ink for names, headings and links (36% of words), soft for prose (50%) and a fainter grey for captions inside frames (14%). Grey is 64% of the words, against Atelier's 78% and production's 55%.
   - **What production lacks:** it has `--muted` and `--ink` but no caption level. The receipt, figure labels and the GitHub months share `--muted`.
   - **What to carry:** the job split, not the hexes. A caption tone between `--muted` and the page must still reach 4.5:1 on `--page` `#eeede9`, which leaves little room below `--muted`'s 5.5:1. It may have to be a size or weight difference instead.
   - **Value:** about 35 : 50 : 15 by characters.
5. **Familiar objects at icon scale.** A 30 px calendar tile shows a month band of 10 px and the day at 13/13 500, sitting in the same 36 px well as every other row tile. It makes metadata recognisable without a panel. On passes and pictures this suits the history leaf's date in Off the clock, a film's or book's year, and a project row's year in place of a tag.
   - **Note:** the month band must not copy the 6 px print. Elias's floor is 13 px, so at icon scale the month would be drawn and named, not printed small.
   - **Value:** a 30 px tile in a 36 px well, the day at 13/13 500.

Not carried:
- The 644 px centred column and the single 16 px size.
- The 16 px name as the only headline.
- The figure cards (big mono numerals over 12 px labels, which "What this design avoids: 2" rules out).
- The contribution graph, the brand logo tiles in prose and the photo fan.
- The "kind words" pill.
- The 6 px and 12 px print.
- The blur in the entrance (passes and pictures assembles by scene; a blur on every block would be a second motion language).

## 6. What repeats Atelier and what is new

**Repeats Atelier:**
- **Inks:** one ink and a soft grey for most words (Atelier 78% grey; Noé 64% across two greys).
- **Type:** Inter at 400/500, and no word above 18 px. The name is set at body size, so the page has no real headline.
- **Rhythm:** 64 px between sections, with section to item at 2.7.
- **Lines:** pale 1px lines (`#e5e5e5` against `#e8e8e8`).
- **Motion:** hovers change colour only, in about 200 ms, and blocks rise about 8 px once, staggered.

**New against Atelier:**
- **Depth:** a shadow recipe, where Atelier has none, used only on small objects, and nested double frames with concentric radii.
- **Rows:** icon tiles, and a hover plate that reaches past the column.
- **A tighter heading gap:** 12 against 16, so 5.3× rather than 4×.
- **Inks:** a third grey for captions.
- **Figures:** mono figures in rolling digit columns.
- **Objects:** an icon-scale calendar object.
- **Motion:** a 4 px blur in the entrance, and a 200 ms stagger (Atelier's is 50 ms).

## 7. The same counts as production

Production values are the homepage at 1440 × 900 in light, from the production note. Atelier's are from that note's probe run (gaps from its code). The Noé column is this probe and outline.

| Measure | Noé Chagué | Atelier | eliasb.dev |
|---|---|---|---|
| Type styles in use | 10 | 8 | 41 |
| Distinct font sizes | 6 | 5 | 18 |
| Weights | 2 (400, 500) | 2 | 4 |
| Largest text ÷ body | 1.1 (18 ÷ 16, a mono figure; words 1.0) | 1.1 | 4.9 |
| Type styles on one screen | 8, 4, 1 on its three screens (median 4) | 3 (6 at most) | 8 (11 at most) |
| Font sizes on one screen | 4, 3, 1 (median 3) | 3 | 6 |
| Ink levels in page words | 3 (two greys 1.27:1 apart) | 2 | 3 |
| Share in the full ink | 36% | 18% | 38% |
| Share in soft inks | 64% (50% + 14%) | 78% | 55% |
| Distinct border values | 1 (1px `#e8e8e8`) | 1 | 8 |
| Line values including underlines | 2 | 5 | 13 |
| Distinct radii | 10 | 3 | 15 |
| Distinct shadows | 3: the elevation ring (26 uses), the pill's paper shadow, a white 2px ring on avatar marks | 0 | 16 |
| Section gap ÷ heading gap | 5.3 (64 ÷ 12) | 4 | 2.5 |
| Section gap ÷ gap between items | 2.7 (64 ÷ 24) | 2.7 | 1.2 (0.64 at 390) |
| Between items ÷ inside an item | 1.5 (24 ÷ 16) | 3 | 7.1 |
| Section gap ÷ gutter | 2.7 (phone) | 4 | 2.5 |
| Page length at 1440 × 900 | 2.4 screens | 2.7 | 10.0 |

## 8. What only works in a narrow single column

- **One size for every word.** A 644 px column at 16/26 gives about 75 characters a line, and there is nothing beside the words. With pictures beside the words in a 1216 px frame, passes and pictures needs its Newsreader headings and opening line to be read at a glance. The cold read ([#633](https://github.com/3ixas/eliasb.dev/issues/633)) already shows first-time readers find the site's subject from them.
- **The name as the only headline.** The `h1` is the name at 16/22, which works for a page this short (2.4 screens). It would not hold a 9-screen homepage that has to say what it is about on the first screen.
- **Rows that truncate their title to keep the date right.** Rows truncate (`truncate`, the date at `max-w-[50%]`). On a phone, long titles are cut, as the October review saw. Beside a picture, or at 390, a row should wrap its title and drop the date under it.
- **Four figure cards across the column.** They fill the 644 px exactly and fall to two at 390. In a wide, off-centre layout they become a spec strip, which the contract rules out anyway.
- **The fan of photos**, sized by container units (`--u: 1cqw / 6.44`) to the column's width.

What survives a wide layout: the double frame and its one shadow, the three greys and their shares, the 5 : 1 section-to-heading ratio, rows without rules, and colour-only hovers. None of them depends on the column.

## Canvas contents

13 pieces:
- Source.
- Palette (light, and dark measured live).
- Fonts.
- Type scale (nine rows covering the styles and their jobs).
- Spacing (between against inside, and the ratio).
- Lines (each border, shadow, underline, ring and focus, and the absence of rules).
- Signature (a year of activity in its double frame).
- Layout (the 644 px column centred in 1440, at 50%).
- List row (rest, hover and focus, light and dark).
- Link (inline with a framed mark, rest, hover and focus).
- Corners and depth (every frame and its nested radii).
- Motion (the entrance: 8 px, 4 px blur, 200 ms apart).
- Application.

All copy outside Source and Application is invented.

The Application piece is the Work section heading with BNP Paribas's picture and its words from the copy deck:
- "Work", the heading.
- "BNP Paribas · Software Engineer · Jul 2025 – now".
- "6 months from never writing C# to shipping production code".
- The two comparisons, "Integrating a pricer: about two weeks → a couple of days" and "The competition dashboard's data load: 30–40 min → under 5 min".
- "The BNP Paribas story →".

The picture is production's own BNP Paribas scene, captured from https://eliasb.dev at its reduced-motion end state, inset 12 px to clear its 28 px corners and inlined as a 64 KB WebP `data:` URI. It uses only this source's values and rules:
- **The heading:** at 16/26 500, 12 above the frame.
- **The frame:** the double frame at 16/12.
- **The words:** the name row at 16/26 with role and dates in the soft grey, and the claim in soft grey with "6 months" in ink 500.
- **The comparisons:** rows with 30 px tiles that draw a calendar with two days filled and a clock with a short arc.
- **The story link:** in ink, underlined `#d9d9d9`, offset 3.

The figures are words in rows, not numerals over labels, so nothing in the piece breaks the 13 px floor or "What this design avoids: 2". `check` reports no problems and no warnings. I compared the Signature, List row, Lines, Type scale and Layout shots with the source's capture, and checked the Application piece against the six rules one by one.

## Not covered or not verified

- **The writing page and the component demos** (`/writing/…`, `/ui/…`). The October review opened them. I did not re-read them, so the serif type role it saw on the article page (Fraunces is still loaded) is not measured here.
- **The photo viewer.** The fan's open state (the backdrop, the caption and the close control) was not reopened. October recorded it.
- **Whether the row hover plate slides between rows.** I found one shared absolute highlight per list at opacity 0 at rest, and a per-row `#f6f6f6` plate on hover. Whether it glides from row to row, and its timing, was not traced.
- **The figure cards' rolling digits.** The digits sit in three-copy columns shifted by 30 px, which suggests they roll when a value changes. I did not see them animate on load.
- **The hover shadow token** (`--elevation-custom-hover`, ring at 8%) is defined but was not seen on any element at hover.
- **Dark was set through `prefers-color-scheme`.** The site has no visible theme control on the homepage that I found. Dark gaps and counts match light; only values change.
- **Phone gaps** were taken from the 390 outline for the frame and sections (top 48, section 64, gutter 24). Row and frame internals at 390 were assumed equal to 1440, since they are fixed classes.
- **Contrast** was calculated for the inks and lines in the tables, not for the brand tiles or the avatars.
- **The production comparisons** in section 5 use the production note's numbers and `DESIGN.md`. The proposed values (a heading gap of about 24, a caption grey on `#eeede9`) are not tested on the rendered site.
- **The first-screen style count** (8) includes the pill's label and the figure cards' labels and figures. The median of three screens is weak evidence: the third screen holds only the footer.
