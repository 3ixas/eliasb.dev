# What passes and pictures measures as, on the references' own instrument

Research for [#635](https://github.com/3ixas/eliasb.dev/issues/635) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It measures production with the tool used for the reference canvases and sets the numbers beside Atelier's ([`docs/research/calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)) and the wide-layout references' ([`docs/research/calm-wide-layout.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-wide-layout/docs/research/calm-wide-layout.md)). It reports numbers and differences only. What carries over is for [#642](https://github.com/3ixas/eliasb.dev/issues/642).

**Measured** on 14 December 2026, between 00:16 and 00:45 UK time, on https://eliasb.dev (production, `main` at `45b6ea96`):

| Surface | Path | Page height at 1440 × 900 (light) |
|---|---|---|
| Homepage | `/` | 8,983 px (10.0 screens); 8,263 px (9.2) with reduced motion |
| Role story | `/work/bnp-paribas` | 5,827 px (6.5) |
| Case study | `/things-i-make/threshold` | 5,222 px (5.8) |
| Work archive | `/things-i-make` | 4,978 px (5.5) |
| Résumé | `/resume` | 2,035 px (2.3) |
| 404 | `/this-page-is-not-here-635` | 1,391 px (1.5) |

Atelier's live page (https://nexvyn.dev) is 2,435 px (2.7 screens).

## Short answer

- **The largest differences from Atelier are in the number of things, not their size:**
  - 16 distinct shadows on the homepage against none.
  - 8 border values against 1.
  - 41 type styles against 8.
  - 15 radii against 3.
  - A largest text of 4.9 times the body size (77.76 px picture names over 16 px) against 1.1 (18 over 16).
- **On one screen:**
  - The homepage shows a median of 8 type styles in 6 sizes (11 styles at most).
  - Atelier shows 3 styles in 3 sizes.
  - The wide-layout references keep 2 or 3 sizes in view.
  - The Role story is closest to the references: a median of 5 styles in 3 sizes.
- **Gaps:** the homepage's section gap (`--section-gap`, 120 px at 1440) is:
  - 2.5 times the gap from a heading to its content (48).
  - 1.2 times the gap between pictures (100).
  - 2.5 times the page gutter (`--gutter`, 48).

  Atelier's code runs 4 : 1.5 : 1 : 0.5 (64 / 24 / 16 / 8), so its section gap is 2.7 times its item gap. At 390 px the homepage's gap between pictures (88) is larger than its gap between sections (56).
- **Ink:** the homepage's words on the page are 55% `--muted`, 38% `--ink` and 7% `--cobalt`, which makes three ink levels. Atelier's are 78% grey and 18% ink. The long-form pages use two levels but lean the other way: the Role story is 50% `--ink` and the case study 62%.
- **Tokens hold:** every page-text ink is a token (`--ink`, `--muted` or `--cobalt`). Every page size is a `--type-*` token or a named `clamp()` in the part's stylesheet, apart from two one-off sizes (30 px "88%" and 14 px "Run again"). Values that are not tokens sit inside pictures, panels, passes, objects and the Résumé sheet: figures in a scene, the pass print (which scales with the card), the next panel's 48 px name and the sheet's 44 px name.
- **Dark theme** keeps every count and share; only the token values change, and the gaps come from the same CSS. **390 px** keeps the style counts within three of 1440's (the homepage has 43 styles at 390, 41 at 1440).

## 1. How it was measured

**Instrument.** The reviewed copy of extract-taste's `measure.mjs` (`~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/skill/`, commit `9cbc21e`), run exactly as the pilot's section 2 sets out: `measure.mjs site <url> <dir>`, one run at a time, with `CHROME_PATH` set to the Playwright headless shell (`chromium_headless_shell-1243`) and Node 22.12 from `/usr/local/bin`. Output went to `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-eliasb-<surface>/` (digest, eight desktop slices, hover shots, two phone shots). Each run took about 45 s. The load average stayed between 2.1 and 4.7 on 8 cores.

**What the digest cannot say on this site.** Three things make the digest alone a poor like-for-like on production, though it worked on Atelier:

1. **It truncates.** The digest keeps the top 18 type styles, 10 inks, 8 borders, 10 radii, 8 shadows and 10 transitions. Every production surface fills the type, radius, shadow and transition caps. Atelier's page filled none of them.
2. **It reads the page once, at the top.** On the homepage, Where I'm headed, Off the clock, Things I make's rows and Say hello's words assemble with the scroll and are back at opacity 0 when the digest runs, so it leaves them out. The digest's homepage inks are 43% `--muted`, 42% `--ink`, 6% `--cobalt` and 4% `#060a14`.
3. **It counts visually hidden labels as text.** Examples are "Look behind the BNP Paribas picture" and the 404's sr-only descriptions.

**The probe.** I wrote a throwaway CDP script in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-eliasb/` (`cdp.mjs` is `measure.mjs`'s own launcher, copied; `probe.mjs`, `outline.mjs`). It runs one headless Chromium at a time with the same flags and user agents. It:

- **Scrolls in thirds of a screen.** It records each element as it passes through the top 10–55% of the screen, where assembly has finished (the contract puts the finish at 52%). Any element with opacity above 0.05 there counts as seen.
- **Drops text that is never visible.** It leaves out text that is `display: none`, `visibility: hidden`, clipped (sr-only) or `inert`. In practice that is drawn backs, the roll counters' hidden digits and alternate states. Only the skip link stayed unseen on every surface.
- **Tallies everything it saw.** The tallies are full, with no caps:
  - Type styles: face, size, line height, weight and tracking.
  - Inks by characters, matched to the live `:root` tokens.
  - Every border, outline, text decoration, radius, box shadow and drop-shadow filter, on elements and their `::before` and `::after`.
- **Labels where each word sits.** Every run of text is marked by the first opaque ground behind it:
  - "Page" means `--page` or Say hello's `--band`.
  - "Paper" means `--paper`.
  - "Field" means a picture, panel, pass or sheet.

  The ink shares below are for words on the page and on paper, the counterpart of Atelier's words on white. The style counts include every visible word.
- **Counts styles per screen.** It divides the page into 900 px screens (844 at 390) and counts the distinct styles and sizes each one holds once assembled.
- **Reads geometry with reduced motion.** Boxes come from a second pass under `prefers-reduced-motion: reduce`, which the contract says shows every end state from the first frame, so no assembly transform shifts a box.

**Atelier on the same probe.** To compare like for like, I ran the probe once on https://nexvyn.dev as well. It matched the pilot's digest: 77.7% of the words grey `lab(48.5)` ≈ `#737373`, 18.0% ink, 2.5% blue and 1.7% at 70% ink. It found 8 styles and 5 sizes, 1 border, 3 radii and no shadows. Atelier's gaps come from the pilot's note (code at `eb1039b` and the live page), not from this probe.

**Themes.** `measure.mjs` has no theme switch. For dark, the probe sets `Emulation.setEmulatedMedia` to `prefers-color-scheme: dark` before loading. The site's theme controller then sets `data-lights="on"` and `--page` reads `#0d0d0f`. The header toggle was not pressed. Dark was measured on the homepage, the Role story and the case study at 1440. Light was measured on all six surfaces at 1440 and 390.

**Viewport.** 1440 × 900 with no visible scrollbar (`clientWidth` 1440), so the fluid tokens resolve at their 1440 values:

- `--gutter` 48.
- `--section-gap` 120.
- `--type-heading` 57.68.
- `--type-opening` 43.2.
- `--type-quote` 24.
- `--type-lede` 21.6.
- `--type-title` 63.36.

The frame is 1216 px (`--frame`) at x 105, on a 12-column grid with 24 px gaps. One column is 79.3 px, so 4, 5, 6, 7 and 8 columns are 389, 493, 596, 699 and 803 px.

## 2. Per surface

Counts are at 1440 × 900 in light. "On one screen" is the median over 900 px screens, with the maximum in brackets. The full style lists, with each style's token and job, are in the appendix.

### Homepage

**Type.**
- 41 styles in 18 sizes, 36 of the styles on the page or paper.
- Two faces: Newsreader and Instrument Sans. The working link's address is also set in the system `ui-monospace`, which is not a loaded face.
- Four weights: 400, 500, 600 and 700.
- On one screen: 8 styles (11) and 6 sizes (8). Screen by screen, the sizes on the page run 5, 8, 3, 5, 5, 6, 6, 6, 6, 5. The busiest screen is the second: the Work heading, the BNP Paribas picture and its words, which hold 14, 14.5, 15, 16, 20, 24, 57.68 and 77.76 px.
- Jobs, largest first:
  - Picture name 77.76 (`clamp(44px, 5.4vw, 80px)`).
  - Section heading 57.68 (`--type-heading`).
  - Where I'm headed lead 46 (`clamp(28px, 3.2vw, 46px)`).
  - Opening line 43.2 (`--type-opening`).
  - Picture line and part headings 24 (`--type-quote`).
  - Habit notes and the header name 20 (`--type-name`).
  - Supporting line 19 (`--type-prose`).
  - Row names and the archive link 18 (`--type-row` / `--type-link`).
  - Meta, story links and note text 16 (`--type-body`).
  - Off the clock lines and figure titles 15 (`--type-ui`).
  - Figure labels, the receipt and the header 14.5 (`--type-small`).
  - Training week, chips and GitHub months 13 (`--type-label`).

**Gaps** (reduced motion, so the held scene is not stretched):

| Gap | Value | Source |
|---|---|---|
| Section to section (last content to next heading) | 120, except Work to Things I make at 276 | `.section { padding-top: var(--section-gap) }`. Things I make adds its heading's `margin-top: clamp(24px, 4vw, 56px)` (56) after the last picture's 100 |
| Heading to its content | 48 (Work, Things I make, Where I'm headed, Off the clock) | `.gallery .section-heading` and `.headed .section-heading { margin-bottom: clamp(28px, 4vw, 48px) }`; Off the clock's heading has no margin (`ground.css`), so its 48 comes from the block under it |
| Between pictures | 100; the last picture to the rows 96 | `.plate { margin-bottom: clamp(56px, 7vw, 100px) }` |
| Picture to its words | 24 | `.plate { column-gap: 24px }` |
| Inside a picture's words (name, meta, figure, link) | 14 | `.plate__text { gap: 14px }` |
| Rows | 66 tall, 10 apart; 28 to the archive link | `.things__rows { gap: 10px }` |
| Where I'm headed: lead to parts | 80; inside a part 8 | `.headed__lead { margin-bottom: clamp(40px, 6vw, 80px) }`, `gap: 8px` |
| Off the clock items | 64, 176 and 216 between blocks, with a 40 px drop between the two covers | `.otc { row-gap: clamp(32px, 5vw, 64px) }` plus the stagger |
| Receipt to Say hello | 120 | `say-hello.css` `margin-top: var(--section-gap)` |
| Page gutter | 48 | `--gutter` |

**Ratios.**
- Section 120 : heading 48 = 2.5.
- Section : between pictures = 1.2.
- Between pictures : inside the words = 7.1.
- Section : gutter = 2.5.
- Section : column gap = 5.
- At 390 px: the section gap is 56 (`--section-gap` on a phone), heading to content 28, between pictures 88 and the gutter 20. That gives section : heading 2.0, section : between pictures 0.64 and section : gutter 2.8.

**Widths.**
- Pictures are 803, 699 and 596 px (8, 7 and 6 columns). Words beside them are 389 or 493 (4 or 5 columns).
- The opening's words are 691 wide and the supporting line 456. The Where I'm headed parts are 316 each.

**Lines.** 8 border values and 5 underlines; on elements, not per side:

| Line | Ink | Where |
|---|---|---|
| 1px solid | ink at 14%, `--hair` | Run again's outline, Off the clock blocks, the GitHub year frame, the rows |
| 1px dashed | ink at 46% | The receipt's seven sockets |
| 1px solid | `--ink` | Working-days calendars (the BNP Paribas figure) |
| 1px solid | `#706f6f` (not a token) | Greyed calendar days |
| 5px solid | `--ink` and `#706f6f` | Calendar headers |
| 1px solid | ink at 28%, the panel `--line` | Threshold's key buttons |
| 1px solid | `--cobalt` | The flag scene's route chip |
| Underline 1px solid, offset 5 | ink at 14%, `--hair` | "Everything I've built (6)" (`.text-link`) |
| Underline 1.5px, offset 6 | cobalt at 35% | Say hello in the opening |
| Underline 2px dotted, offset 7.36 | ink at 62% | Where I'm headed's three phrases |
| Underline, offset 4 | transparent at rest, ink on hover | Story links |
| Underline, offset 4 | `--ink` | New seed |
| 1px ring (inset shadow) | ink at 28% | The crossed-off calendar days (18) |

**Radii.** 15 values: 2 (GitHub cells and heading marks), 50% (theme control, handles, holo), 999 (header pills), 28 (picture fields), 24 (photo zoom), 16 (rows), 14.57 (pass card), 12 (training days), 10, 8 (chips, thumbnails), 7.28, 6, 5.46, 5 (leaf), 4 (phrases, link parts) and 3.

**Shadows.** 16 values.
- Every picture field has a 1px top highlight, a 1–2px contact shadow and a cast of `0 34px 54px -30px` in the subject's own deep colour (`#006e44`, `#043c42`, `#966437`, `#285ad2`, black for Joveen and Flowtime).
- The pass card has five layers.
- The pass slot, the photo edge, the holo and the clip have one each.
- Each object has a drop-shadow outline (`#0b0803` 1.6px on four sides plus `0 6px 7px` at 35%).
- The covers have one, the history leaf one, and the GitHub day ring one.

**Ink, words on the page.** 3,404 characters: 55.1% `--muted` `#5f5e5a`, 37.8% `--ink` `#141416` and 7.1% `--cobalt` `#2443d6`. That is three levels. Across all words, fields included, there are 7 inks: the three above, `--page` on the Work button, two greys inside figures (`#4b4a46` and `#5c5b56`) and BNP Paribas's field ink `#04140d`.

**Dark.** The same 41 styles and 18 sizes and the same gaps. Ink is 55.1% `--muted` `#a3a29c`, 37.8% `--ink` `#f0efeb` and 7.1% `--cobalt` `#8c9eff`. Lines follow the tokens: ink at 16% (`--hair` in dark), ink at 46% and 28%, `#91908f` for the greyed days, and cobalt `#8c9eff`.

### Role story (BNP Paribas)

**Type.**
- 27 styles in 13 sizes, 10 of the styles on the page. Weights 400, 500 and 600.
- On one screen: 5 styles (12) and 3 sizes (9). The first screen is the busiest: the title, meta, lede, the pass and the header.
- Prose is Newsreader 20/30 (`--type-lead`, set by `.essay__prose :is(p, li)` in `role-story.css`), 2,191 characters, with bold lead-ins at 500.
- The title is 63.36 (`--type-title`; `story.css` `.story-open__title`). `DESIGN.md` says `clamp(56px, 9vw, 132px)` for a Role story's title, which would be 129.6 px here.
- The lede is 21.6 (`--type-lede`), chapter headings 57.68 (`--type-heading`), captions 14.5 (`--type-small`) and meta 15 (`--type-ui`).

**Gaps.**

| Gap | Value | Source |
|---|---|---|
| Between chapters and scenes (every block in the essay) | 101 | `.essay { row-gap: clamp(48px, 7vw, 104px) }` |
| Heading to its first paragraph | 18 | `.essay__prose .section-heading { margin: 0 0 18px }` |
| Between paragraphs | 20 (1em) | `.essay__prose p + p { margin-top: 1em }` |
| Between list items | 18 | `.essay__prose ul { gap: 18px }` |
| Scene to its caption | 20 | |
| Opening (lede bottom) to the first chapter | 165 | |
| Last scene to the next panel; panel to Say hello | 88; 119 | |

- **Ratio:** block 101 : heading 18 : paragraph 20 is 5.6 : 1 : 1.1. Chapters and scenes share one gap, so there is no separate section gap.
- **Widths:** prose is 596 (6 columns) and alternates between column 2 (x 208) and column 6 (x 621). Scenes are 1216 or 803.

**Lines.** 8 border values, all inside the employer's field except one:
- The flag lane switches: 1px `#04140d`.
- The runs plot: 2px `#00764a` and 1px `#04140d` at 55%.
- Plot ticks: 2px, 3px and a 2px dashed line in `#04140d`.
- The price marker: 1px dashed white at 90%.
- On the page: 1px `--hair` above Say hello.
- Underlines: 2px dotted cobalt at 70%, offset 3.2, on the two finds in prose.

**Radii and shadows.**
- 13 radii: 50%, 1, 2, 999, 28 (field, panel), 20 (certificate mat), 14.57, 12, 10, 7.28, 6, 5.46 and 4.
- 16 shadows: the field's highlight and cast, the panel's three-layer cast tinted by Joveen's `#1a1a1f` at 42%, the certificate mat's surface, the pass's layers, and 12 inset rings of 1.2px `#04140d` at 72% on the plot dots.

**Ink, words on the page.** 50.4% `--ink` and 49.6% `--muted`: two levels. Across all words: 42.8% `--muted`, 42.4% `--ink`, 11.8% `#04140d` (BNP Paribas's field ink) and 1.9% `#f4f4f2` (Joveen's ink on the next panel).

**Dark.** The same counts and gaps. Page ink is 50.4% `#f0efeb` and 49.6% `#a3a29c`.

### Case study (Threshold)

**Type.**
- 29 styles in 16 sizes, 13 of them on the page. Weights 400, 500 and 600.
- On one screen: 8 styles (15) and 6 sizes (10). The first screen holds the title at 106.56, the meta, the lede, the actions and the playable calculator with its own figures (60, 34, 27.29 and 20 px).
- Prose is Newsreader 20/30 (`--type-lead`). Each chapter opens with a lead at 28.8 (`clamp(24px, 2vw, 30px)`).
- The title is 106.56 (`clamp(56px, 7.4vw, 108px)`, as `DESIGN.md` sets it). The PRD quote is 24 (`--type-quote`).

**Gaps.**
- The essay is as on the Role story: 101 between blocks, 18 under a heading and 20 between paragraphs.
- The opening: title to picture 24, picture to the first chapter 115.

**Lines.** 9 border values, 7 of them inside Threshold's field, in its inks `#33210f` and `#1a1714`:
- The calculator's selects: 1px `#33210f` and the same at 70%.
- The copy button and the link's select: 1px `#1a1714`.
- The working link's bar: 1px at 40%.
- The jar glass: 2px.
- The jar's line: 2px dashed.
- The pile keys: 1px `#c58f5e`.

On the page there are two: the outlined actions (1px `--ink`) and the line above Say hello (`--hair`). Underlines:
- Dotted 2px cobalt at 70% on three finds.
- 1.5px ink at 60%, offset 5, on four references.
- Solid 2px cobalt on the active city.

**Radii and shadows.**
- 12 radii: 4, 1, 2, 999, 10, 50%, 28, 6, the jar's 6/6/3/3 and 16/16/26/26, 14 and 12.
- 12 shadows, including 40 inset rings on the calculator's cells (1px `#33210f` at 55% or 75%), the calculator form's cast `#33210f` at 75%, the PRD sheet's cast and the next panel's cast tinted Argus blue.

**Ink, words on the page.** 61.8% `--ink` and 38.2% `--muted`: two levels. Across all words: 44.4% `--ink`, 27.4% `--muted`, 19.0% `#1a1714` (Threshold's ink), 5.6% `#33210f` and 2.8% `#060a14` (Argus Risk's ink on the next panel).

**Dark.** The same counts. Page ink is 61.8% `#f0efeb` and 38.2% `#a3a29c`.

### Work archive (`/things-i-make`)

**Type.**
- 15 styles in 10 sizes. Weights 400, 500 and 700.
- On one screen: 6 styles (7) and 5 sizes (6). It has the fewest styles of the long pages.
- Jobs:
  - Title 66.32 (`clamp(44px, 2.8vw + 26px, 68px)`).
  - Picture names 77.76: the title is smaller than the names under it.
  - Picture lines 24 (`--type-quote`).
  - Year tags 41.28 (`clamp(36px, 1.2vw + 24px, 44px)`).
  - Meta 15 and story links 16.
  - The archive note 24.

**Gaps.**

| Gap | Value | Source |
|---|---|---|
| Between projects | 129 | `.tl .entry { margin-bottom: clamp(88px, 9vw, 132px) }` |
| Year to year | 72 | A year's last project: `.tl .yr > :last-child { margin-bottom: clamp(48px, 5vw, 72px) }` |
| Title to note | 48; note to the first year 24 | |
| Inside a picture's words | 14 | `.plate__text` |

Ratio between projects : inside the words = 9.2.

**Lines.** 5 border values:
- The year tags' card: 1px ink at 28%.
- The tag string's ring: 2px `#5f5d57`.
- Key buttons: 1px `--ink`.
- The Risk Event Tracker scene's 201: 2px `#0f7a4f`.
- `--hair` above Say hello.

The story links' underline is transparent at rest.

**Radii and shadows.** 10 radii. 20 shadows, the most of any surface:
- Six picture casts, one per project colour.
- Six inset tile rings in each project's colour.
- The noticeboard's five-layer frame.
- The year tag's paper and pin.
- The screenshots' crops (`0 22px 40px -18px` at 55%).
- Three drop-shadow filters on drawings.

**Ink, words on the page.** 55.4% `--ink`, 30.5% `--muted` and 14.0% `--cobalt` (the working link's address and its keys). That is three levels and the highest cobalt share of any surface.

### Résumé

**Type.**
- 18 styles in 10 sizes. Only 4 styles are on the page: the header, Download PDF and Say hello's heading.
- The sheet is set at 13 px (`--type-label`) for its body, 2,411 characters. Around it are the summary at Newsreader 18, section headings at Newsreader 16/500, the name at 44 and the passes' print.
- On one screen: 8 styles (12) and 5 sizes (9).

**Gaps.**
- The sheet is 794 × 1246 px (A4 at 96 px per inch) with 49 px margins.
- Sections are 20 apart (22 before Awards, Skills and Education).
- The desk frame is padded 56 px at the top and 112 px at the bottom (`.resume__frame { padding: 56px var(--gutter) 112px }`); the sheet starts 72 px under the header.

**Lines.**
- 1px `#dcd9d1` above the three foot columns (not a token).
- The jar glass: 4px `#33210f`, and its line 4px dashed.
- The tag's tick: 1.83px `#060a14`.
- `--hair` above Say hello.
- Links on the sheet: 1px `#c9c5bb` underlines, offset 2.

**Radii and shadows.** 11 radii and 16 shadows:
- Three passes with five layers each.
- Knots ringed white and ink.
- Brass pins.
- The sheet's own two-layer lift: `0 1px 2px` at 8% and `0 12px 32px` at 12%.

**Ink.**
- On the sheet: 76.8% `--ink`, 15.5% `#57564f` (the sheet's grey, not a token) and smaller greys inside the objects.
- On the page, 98 characters (the header and Say hello's title): 65% `--muted`, 35% `--ink`.

### 404

**Type.**
- 12 styles in 11 sizes, 9 of them on the page.
- On one screen: 11 styles and 10 sizes. The whole page is one screen plus Say hello, so every size it uses is in view at once, more sizes in view than on any other surface.
- Jobs:
  - Title 63.36 (`--type-title`).
  - "Try one of these" 34.56 (`--type-section`).
  - Row names 21 (`--type-hello`).
  - The line 19 (`--type-prose`).
  - Row lines 15 (`--type-ui`).
  - The Visitor pass's print at 24.63, 28.0 and 15.1, scaled with the card.

**Gaps.**
- Title to "Try one of these": 116.
- Heading to note: 5. Note to list: 32.
- The list's rows are 64 tall with no gap, inside a 560 px paper card at radius 24.
- The list to Say hello: 232.

**Lines.** One border on the whole page: `--hair` above Say hello. The list card has a 1px ink-at-14% ring and a `0 22px 44px -30px` cast at 45%. Its rows have no dividers. The struck-through address is the only decoration (line-through in `#4b4a46`).

**Radii and shadows.** 8 radii (999, 16, 50%, 15.89, 7.94, 5.96, 24 and 2) and 7 shadows (the Visitor pass's layers and the list card).

**Ink, words on the page.** 74.4% `--muted`, 24.9% `--ink` and 0.6% `--cobalt`. That is the closest of any surface to Atelier's 78 : 18.

## 3. Production beside Atelier and the wide-layout references

Production values are the homepage at 1440 × 900 in light, with the range across the six surfaces in brackets. Atelier is the live nexvyn.dev on the same probe, except for its gaps, which are from its code (`eb1039b`) as the pilot measured them. The wide-layout references' values come from their CSS (the [#634 note](https://github.com/3ixas/eliasb.dev/blob/research/calm-wide-layout/docs/research/calm-wide-layout.md)). Rows are ordered by the size of the difference from Atelier, largest first.

| # | Measure | eliasb.dev | Atelier | Wide-layout references | Difference from Atelier |
|---|---|---|---|---|---|
| 1 | Distinct shadows (box and drop-shadow) | 16 (7–20) | 0 | Shadows only on hover or on one floating card | 16 against none |
| 2 | Distinct border values | 8 (1–9) | 1 (1px `#e5e5e5`, one pill) | One weight, 1px at 10–14% ink, or none | 8× |
| 3 | Type styles in use | 41 (12–41) | 8 | – | 5.1× |
| 4 | Distinct radii | 15 (8–15) | 3 (full, 16, 4) | – | 5× |
| 5 | Largest text ÷ body text | 4.9 (77.76 ÷ 16); 5.3 on the case study (106.56 ÷ 20) | 1.1 (18 ÷ 16) | TWKS 2.6; Taradash about 3 | 4.4× |
| 6 | Page length at 1440 × 900 | 10.0 screens (9.2 with reduced motion) | 2.7 | Kereliott and Lovably, the long calm ones, are shorter than 9 | 3.7× |
| 7 | Distinct font sizes | 18 (10–18) | 5 | – | 3.6× |
| 8 | Type styles on one screen (median) | 8 (5–11), at most 11 | 3, at most 6 | – | 2.7× |
| 9 | Line values including underlines | 13 | 5 (1 border, 4 underlines) | – | 2.6× |
| 10 | Gap between items ÷ gap inside an item | 7.1 (100 ÷ 14) | 3 (24 ÷ 8) | – | 2.4× |
| 11 | Section gap ÷ gap between items | 1.2 (120 ÷ 100); 0.64 at 390 | 2.7 (64 ÷ 24) | – | 2.2× smaller |
| 12 | Share of page words in the full ink | 38% (25–62%) | 18% | – | 2.1× |
| 13 | Font sizes on one screen (median) | 6 (3–10) | 3 | 2–3 | 2× |
| 14 | Weights | 4 (400–700) | 2 (400, 500) | One family in regular, mostly | 2× |
| 15 | Section gap ÷ heading-to-content gap | 2.5 (120 ÷ 48) | 4 (64 ÷ 16) | – | 1.6× smaller |
| 16 | Section gap ÷ page gutter | 2.5 (120 ÷ 48); 2.8 at 390 | 4 (64 ÷ 16, code) | 5–12×; eliasb.dev the lowest | 1.6× smaller than Atelier; 2–4.8× smaller than the wide references |
| 17 | Ink levels in page words | 3 (2 on the long-form pages) | 2 | 1–2 | 1.5× |
| 18 | Share of page words in the soft ink | 55% (31–74%) | 78% | – | 1.4× |

**Where production is already close:**
- The 404's ink split (74 : 25).
- The Role story's 3 sizes on a typical screen.
- One border on the 404.
- No shadow on any page text.
- Every page-text ink a token.

These are measurements, not judgements: whether any row should move is #642's question.

## Appendix: every text style, its token and its job

Generated from the probe's JSON, with jobs named from the element and its text. "Chars" counts visible characters. Pass print sizes scale with the card, so they are not tokens.

#### home: 41 styles, 18 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Instrument Sans 16/24px 400 | `--type-body` | 1004 | Role and dates; habit-note text; figure sentences | Software Engineer |
| Instrument Sans 15/22.5px 400 | `--type-ui` | 334 | Off the clock line | George R.R. Martin |
| Instrument Sans 16/24px 500 | `--type-body` | 206 | Story link | The BNP Paribas story → |
| Newsreader 24/31.7px 400 | `--type-quote` | 199 | Picture line | from never writing C# to shipping produc |
| Instrument Sans 14.5/21.8px 400 | `--type-small` | 181 | Figure values, row years, receipt | Before 62% |
| Newsreader 24/30px 400 | `--type-quote` | 151 | Part heading | Close enough to users to know what’s wor |
| Newsreader 19/27.6px 400 | `--type-prose` | 141 | Supporting line | I’m the team’s only C# engineer, and the |
| Newsreader 20/25px 500 | `--type-name` / `--type-lead` | 138 | Habit note | Ship it so it’s safe to undo. |
| Instrument Sans 15/22.5px 600 | `--type-ui` | 113 | Figure title | Integrating a pricer |
| Instrument Sans 14.5/20.3px 600 | `--type-small` | 111 | Off the clock label | Today’s workout |
| Newsreader 46/52.4px 400 · tracking -0.020em | lead `clamp(28px, 3.2vw, 46px)` | 98 | Where I’m headed lead | I’m |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 64 | Header greeting and section links | Still up? |
| Instrument Sans 14.5/18.9px 600 | `--type-small` | 63 | Figure values (bold) | about two weeks |
| Instrument Sans 14.5/18.9px 400 | `--type-small` | 60 | Figure labels | Usually |
| Newsreader 43.2/45.4px 400 · tracking -0.028em | `--type-opening` | 59 | Opening line (h1) | I |
| ui-monospace 14.5/23.2px 400 | `--type-small` | 59 | Working link (URL) | threshold-beta.vercel.app/ |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 55 | Section heading (h2) | Work |
| Newsreader 77.76/76.2px 400 · tracking -0.030em | plate name `clamp(44px, 5.4vw, 80px)` | 51 | Picture name (h3) | BNP Paribas |
| Newsreader 18/27px 500 · tracking -0.015em | `--type-row` / `--type-link` | 50 | Row name | Home Secretary |
| Instrument Sans 13/19.5px 400 | `--type-label` | 39 | GitHub year months | Dec |
| Instrument Sans 13/15px 400 | `--type-label` | 34 | Training week | Upper |
| Instrument Sans 13/15.6px 600 | `--type-label` | 33 | Training-week days; flag chips | Today’s path |
| Instrument Sans 13.8372/16.9px 400 | pass print, scaled with the card | 31 | Pass print | Software Engineer |
| Newsreader 18/23.4px 400 | `--type-row` / `--type-link` | 26 | Text link | Everything I’ve built (6) |
| Instrument Sans 15/22.5px 500 | `--type-ui` | 21 | Say hello link (cobalt) | Say hello |
| Instrument Sans 15/22.5px 700 | `--type-ui` | 21 | Now making | What I’m building now |
| Instrument Sans 15/normal 500 | `--type-ui` | 17 | Key buttons | City |
| Newsreader 20/30px 500 | `--type-name` / `--type-lead` | 16 | History leaf date | 14 December 1782 |
| Instrument Sans 13.8372/16.6px 600 | pass print, scaled with the card | 15 | Pass print | Valid · present |
| Instrument Sans 13/15.6px 500 | `--type-label` | 15 | Flag scene chips and switch | New cached path |
| Newsreader 43.2/45.4px 400 | `--type-opening` | 14 | Today’s session | Upper body gym |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Newsreader 22.5766/23.9px 500 · tracking -0.012em | pass print, scaled with the card | 13 | Pass print | Elias Bennett |
| Newsreader 25.6717/25.7px 500 · tracking -0.012em | pass print, scaled with the card | 11 | Pass print | BNP Paribas |
| Instrument Sans 16/24px 700 | `--type-body` | 11 | Flowtime figure | 38 min |
| Instrument Sans 14/normal 500 |  | 9 | Run again (outlined control) | Run again |
| Newsreader 24/31.7px 500 | `--type-quote` | 8 | Picture line | 6 months |
| Instrument Sans 14.5/21.8px 600 | `--type-small` | 8 | New seed | New seed |
| Instrument Sans 15/18px 500 | `--type-ui` | 4 | Button | Work |
| Instrument Sans 14.5/14.5px 500 | `--type-small` | 3 | Flag scene chips and switch | Off |
| Newsreader 30/30px 500 |  | 3 | Figure value | 88% |
#### bnp: 27 styles, 13 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Newsreader 20/30px 400 | `--type-name` / `--type-lead` | 2191 | Prose | The engines run large simulation-based c |
| Instrument Sans 14.5/20.3px 400 | `--type-small` | 218 | Scale caption | Illustrative. Thousands of possible mark |
| Newsreader 21.6/30.2px 400 | `--type-lede` | 180 | Lede | I’m a software engineer in BNP Paribas’s |
| Newsreader 20/30px 500 | `--type-name` / `--type-lead` | 169 | Bold lead-ins in prose | Market data. |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 89 | Header greeting and section links | Still up? |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 69 | Section heading (h2) | The role |
| Instrument Sans 14.5/21.8px 500 | `--type-small` | 65 | Back link; scene lane labels | ← Work |
| Instrument Sans 15/22.5px 400 | `--type-ui` | 65 | Role and dates / kind | Software Engineer |
| Instrument Sans 14.5/21.8px 600 | `--type-small` | 65 | Scene values (bold) | off by default |
| Instrument Sans 15/21.8px 400 | `--type-ui` | 59 | Next panel | Next role |
| Instrument Sans 15/17.3px 500 · tracking -0.010em | `--type-ui` | 57 | Figure title | Integrating a pricer |
| Instrument Sans 16/24px 400 | `--type-body` | 49 | Simulation / figure scene | from never writing C# to shipping produc |
| Instrument Sans 14.5/21.8px 400 | `--type-small` | 49 | Scene labels | Usually |
| Instrument Sans 13.8372/16.9px 400 | pass print, scaled with the card | 31 | Pass print | Software Engineer |
| Instrument Sans 15/19.5px 500 | `--type-ui` | 28 | Simulation / figure scene | How the pricing engines work |
| Instrument Sans 14.5/17.4px 600 | `--type-small` | 21 | Simulation / figure scene | 1.0% above today |
| Instrument Sans 13.8372/16.6px 600 | pass print, scaled with the card | 15 | Pass print | Valid · present |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Newsreader 22.5766/23.9px 500 · tracking -0.012em | pass print, scaled with the card | 13 | Pass print | Elias Bennett |
| Instrument Sans 13/19.5px 400 | `--type-label` | 12 | Simulation / figure scene | Today |
| Newsreader 63.36/59.6px 400 · tracking -0.040em | `--type-title` | 11 | Page title (h1) | BNP Paribas |
| Newsreader 25.6717/25.7px 500 · tracking -0.012em | pass print, scaled with the card | 11 | Pass print | BNP Paribas |
| Instrument Sans 13/13px 600 | `--type-label` | 9 | Simulation / figure scene | One price |
| Instrument Sans 15/18px 500 | `--type-ui` | 9 | Control (Run again, New seed) | Run again |
| Newsreader 43.2/45.4px 500 | `--type-opening` | 8 | Simulation / figure scene | 6 months |
| Instrument Sans 13/15px 500 · tracking -0.012em | `--type-label` | 8 | Figure title | Nov 2025 |
| Newsreader 48/48px 400 · tracking -0.035em |  | 7 | Next panel | Joveen |

#### threshold: 29 styles, 16 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Newsreader 20/30px 400 | `--type-name` / `--type-lead` | 1169 | Prose | My friends had no clear idea what rentin |
| Newsreader 20/30px 500 | `--type-name` / `--type-lead` | 193 | Bold lead-ins in prose | Upfront and monthly stay separate. |
| Instrument Sans 13/18px 400 | `--type-label` | 137 | Calculator scene: pile keys | Security deposit |
| Instrument Sans 14.5/20.3px 400 | `--type-small` | 137 | Scale caption | Upfront and monthly totals, kept apart. |
| Newsreader 21.6/30.2px 400 | `--type-lede` | 133 | Lede | A rental calculator for London, Basel an |
| Newsreader 28.8/34.6px 400 · tracking -0.012em | essay lead `clamp(24px, 2vw, 30px)` | 121 | Chapter lead | The rent is the easy part. |
| Newsreader 24/33.1px 400 | `--type-quote` | 120 | PRD quote | People in their 20s and 30s make the dec |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 82 | Section heading (h2) | Where it started |
| Instrument Sans 14.5/18.9px 500 | `--type-small` | 75 | Calculator scene | Monthly take-home pay |
| Instrument Sans 14.5/21.8px 400 | `--type-small` | 72 | Stack chips; scene captions | React 19 |
| Instrument Sans 15/21.8px 400 | `--type-ui` | 68 | Next panel | Next project |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 64 | Header greeting and section links | Still up? |
| Instrument Sans 16/22.4px 500 | `--type-body` | 59 | Working link (URL) | /?district=&type= |
| Instrument Sans 14.5/21.8px 500 | `--type-small` | 57 | Back link; scene labels | ← Things I make |
| Instrument Sans 13/18px 600 | `--type-label` | 54 | Calculator scene | £2,712 |
| Instrument Sans 15/15px 500 | `--type-ui` | 46 | Actions (Live site, Code) | Live site |
| Newsreader 20/26px 400 | `--type-name` / `--type-lead` | 35 | Calculator scene | still needed upfront |
| Instrument Sans 15/22.5px 400 | `--type-ui` | 29 | Role and dates / kind | Product |
| Instrument Sans 15/22.5px 500 | `--type-ui` | 26 | Calculator scene | Total upfront |
| Newsreader 24/25.2px 400 | `--type-quote` | 21 | Calculator scene | until you can move in |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Newsreader 60/63px 400 · tracking -0.025em |  | 12 | Calculator scene | three months |
| Instrument Sans 20/26px 600 |  | 12 | Calculator scene | £2,992 |
| Newsreader 27.2908/40.9px 500 · tracking -0.015em |  | 12 | Calculator scene | £8,562 |
| Newsreader 48/48px 400 · tracking -0.035em |  | 11 | Next panel | Argus Risk |
| Newsreader 34/34px 500 · tracking -0.015em |  | 10 | Calculator scene | £5,492 |
| Newsreader 106.56/100.2px 400 · tracking -0.040em | case-study title `clamp(56px, 7.4vw, 108px)` | 9 | Page title (h1) | Threshold |
| Instrument Sans 16/16px 400 | `--type-body` | 2 | Calculator scene | £ |
| Newsreader 56/33.6px 400 |  | 1 | PRD quote | “ |

#### archive: 15 styles, 10 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Newsreader 24/31.7px 400 | `--type-quote` | 325 | Picture line | A clearer view of what moving could cost |
| Instrument Sans 16/24px 500 | `--type-body` | 126 | Story link | The Threshold case study → |
| Instrument Sans 15/22.5px 500 | `--type-ui` | 105 | Role and dates / kind | Product · Data visualisation |
| Newsreader 77.76/76.2px 400 · tracking -0.030em | plate name `clamp(44px, 5.4vw, 80px)` | 77 | Picture name (h3) | Threshold |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 64 | Header greeting and section links | Still up? |
| ui-monospace 14.5/23.2px 400 | `--type-small` | 59 | Working link (URL) | threshold-beta.vercel.app/ |
| Newsreader 24/31.2px 400 | `--type-quote` | 52 | Archive note | Everything I’ve built that I’d happily t |
| Instrument Sans 15/22.5px 600 | `--type-ui` | 20 | Flowtime control | How long you focused |
| Instrument Sans 15/normal 500 | `--type-ui` | 17 | Key buttons | City |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Newsreader 66.32/67.6px 500 · tracking -0.028em | archive title `clamp(44px, 2.8vw + 26px, 68px)` | 13 | Section heading (h2) | Things I make |
| Instrument Sans 16/24px 700 | `--type-body` | 11 | Flowtime figure | 38 min |
| Instrument Sans 16/24px 400 | `--type-body` | 10 | Flowtime figure | Focus |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 9 | Section heading (h2) | Say hello |
| Newsreader 41.28/41.3px 500 · tracking -0.020em | year tag `clamp(36px, 1.2vw + 24px, 44px)` | 8 | Year tag | 2026 |

#### resume: 18 styles, 10 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Instrument Sans 13/17.9px 400 | `--type-label` | 1968 | Sheet body: contacts, roles’ results, skills | eliasthebennett@gmail.com |
| Instrument Sans 13/17.2px 400 | `--type-label` | 145 | Project lines | A clearer view of what moving could cost |
| Instrument Sans 13/17.9px 600 | `--type-label` | 139 | Bold figures; object print (jar, tag) | £2,500 |
| Instrument Sans 13/15.9px 400 | `--type-label` | 116 | Pass print | Software Engineer |
| Newsreader 18/23.4px 400 · tracking -0.012em | `--type-row` / `--type-link` | 72 | Summary | I build pricing and risk engines at BNP  |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 64 | Header greeting and section links | Still up? |
| Newsreader 16/17.6px 500 · tracking -0.012em | `--type-body` | 48 | Sheet section headings | Experience |
| Newsreader 21.2083/22.5px 500 · tracking -0.012em | pass print, scaled with the card | 39 | Pass print | Elias Bennett |
| Instrument Sans 13/15.6px 600 | `--type-label` | 31 | Pass print | Valid · present |
| Instrument Sans 14.5/19.1px 600 | `--type-small` | 27 | Project names | Threshold |
| Newsreader 24.1159/24.1px 500 · tracking -0.012em | pass print, scaled with the card | 24 | Pass print | BNP Paribas |
| Newsreader 16/19.2px 400 | `--type-body` | 23 | Role line | Software Engineer |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Newsreader 44/44px 500 · tracking -0.032em | Résumé name, 44 px | 13 | Name (h1) | Elias Bennett |
| Instrument Sans 15/18px 500 | `--type-ui` | 12 | Button | Download PDF |
| Instrument Sans 13/15.6px 500 | `--type-label` | 12 | “Illustrative” tag | Illustrative |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 9 | Section heading (h2) | Say hello |
| Newsreader 20/23px 500 | `--type-name` / `--type-lead` | 7 | Résumé object print | +$1,344 |

#### 404: 12 styles, 11 sizes

| Style (face · size/line · weight) | Token | Chars | Job | Sample |
|---|---|---|---|---|
| Instrument Sans 15/20.3px 400 | `--type-ui` | 185 | List rows’ lines | BNP Paribas, Joveen and Optegra |
| Newsreader 19/25.7px 400 | `--type-prose` | 100 | Line under the title; note | It’s moved, or it never did. Everything  |
| Instrument Sans 14.5/17.4px 400 | `--type-small` | 64 | Header greeting and section links | Still up? |
| Newsreader 21/24.2px 400 | `--type-hello` | 55 | List rows’ names | Work |
| Newsreader 24.629/27.6px 500 | pass print, scaled with the card | 26 | Pass print | /this-page-is-not-here-635 |
| Newsreader 63.36/60.2px 400 · tracking -0.040em | `--type-title` | 24 | Page title (h1) | This page doesn’t exist. |
| Newsreader 34.56/34.6px 400 · tracking -0.030em | `--type-section` | 16 | “Try one of these” (h2) | Try one of these |
| Newsreader 20/24px 500 · tracking -0.010em | `--type-name` / `--type-lead` | 13 | Header name | Elias Bennett |
| Instrument Sans 15.0952/18.1px 600 | pass print, scaled with the card | 11 | Pass print | Not on file |
| Newsreader 57.68/60px 500 · tracking -0.026em | `--type-heading` | 9 | Section heading (h2) | Say hello |
| Newsreader 28.0055/28px 500 · tracking -0.012em | pass print, scaled with the card | 7 | Pass print | Visitor |
| Instrument Sans 15/15px 600 | `--type-ui` | 3 | Visitor pass | 404 |

## Not covered or not verified

- **Atelier's gaps on the same probe.** Atelier's 64 / 16 / 24 / 8 scale comes from its code at `eb1039b`. The live page has one section per column, so its section gap cannot be read in pixels (the pilot's note, section 4). Atelier's styles, sizes, inks, lines, radii and shadows here are from this probe on the live page. The wide-layout references were not measured on either instrument; their ratios are from their CSS, as #634 says.
- **Atelier at 390 px and in dark.** Not probed. The comparison table sets production's 1440 light values beside Atelier's 1440 light.
- **The header toggle.** Dark was set through the system preference (`prefers-color-scheme: dark`, so `data-lights="on"`), not by pressing the Eclipse control (`data-theme="dark"`). The tokens file defines the same values for both paths. The archive, Résumé and 404 were not measured in dark.
- **Joveen and Optegra Role stories, and the Argus Risk and Flowtime case studies.** They were not measured. They share the essay's CSS with BNP Paribas and Threshold, but their scenes, figures and inks differ.
- **Say hello, the header and share cards on their own.** They are counted inside each page. Share cards and the machine surfaces (`llms.txt`, `/index.md`) were not measured.
- **Hover, focus and pressed states.** Lines and shadows are counted at rest. Hover underlines, the story link's ink underline on hover, the focus ring (2px cobalt, offset 3, per `DESIGN.md`) and pressed states are not in the counts. `measure.mjs`'s hover shots are in the scratch folders and were not analysed.
- **Drawn backs.** Text on a picture's drawn back is hidden at rest and is not counted. Each back adds its own heading style (for example `p.under__h`) and figures when opened.
- **SVG strokes.** Drawings' strokes are left out of the line counts. The probe found 29 distinct stroke values on the homepage and 9 to 28 on the other surfaces. They are illustration, not interface lines, but a reader sees them as lines.
- **Motion.** Not compared beyond what the digest lists: the homepage digest fills its 10-transition cap and lists 8 animations, including `hello-drift`, which runs on its own for 19 s.
- **Gaps at 390 px.** Measured on the homepage only. The long-form and archive gaps at 390 are from the CSS clamps, not measured.
- **Off the clock's live data.** Today's workout, the book, the film, the history fact and the GitHub year change daily, so the homepage's character counts for those blocks hold for 14 December 2026 only.
- **Contrast.** Not calculated for any value here.
- **The scroll-band rule.** The probe counts an element as seen when it is above 5% opacity in the top 10–55% of the screen. An element that never passes through that band at opacity, such as an alternate state, is left out. Only the skip link went unseen, so I did not check the others one by one.
