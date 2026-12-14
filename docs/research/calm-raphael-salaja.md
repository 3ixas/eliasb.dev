# What makes Raphael Salaja's site feel calm?

Research for [#639](https://github.com/3ixas/eliasb.dev/issues/639) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It sets out what the site's calm is made of, in measured values, so it lines up with the earlier notes:

- Atelier ([`calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)).
- Noé Chagué ([`calm-noe-chague.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-noe-chague/docs/research/calm-noe-chague.md)).
- Timothy Maarv ([`calm-timothy-maarv.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-timothy-maarv/docs/research/calm-timothy-maarv.md)).
- Jakub Krehel ([`calm-jakub-krehel.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-jakub-krehel/docs/research/calm-jakub-krehel.md)).
- Production ([`calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)).

It is evidence for an options round. It changes nothing in `DESIGN.md` or the copy deck.

**Source:** https://www.raphaelsalaja.com/, the homepage, and one work page, `/work/family-wallet` (with `/work/notifications` as a second sample of how a demo is staged). The work page is measured because the homepage no longer shows any coloured work at rest (section 1), and a work page is the counterpart of a case study's opening. I measured them on 14 December 2026, between 01:57 and 02:14 UK time, at 1440 × 900 and 390 × 844, in light and dark.

The instrument was the pilot's: extract-taste's reviewed `measure.mjs site` (commit `9cbc21e`), plus a copy of the Jakub probe adapted to this site's tokens. The copy is in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-raphael-salaja/`:

- `probe.mjs`: full tallies. It ran on the homepage four times (1440 and 390, light and dark) and on the work page once (1440, light). Weights are read from `font-variation-settings`, because the site sets them there and its computed `font-weight` is always 400.
- `outline.mjs`: computed boxes, spacing and type, under reduced motion. It ran on the homepage at 1440 and 390, and on the work page at 1440 in light and dark.
- `states.mjs`: the rows, the brand-link preview, the stacked marks, keyboard focus and the work page's actions, at rest, under the pointer (sampled over time) and on focus, with 2× shots.
- `css.mjs`: the whole stylesheet and the page's HTML for both pages, which give the exact tokens the probes confirm.
- `capture-flowtime.mjs`: production's Flowtime case-study picture for the Application piece.

**Starting point:** the 25 October 2026 review (`~/.agents/handoffs/eliasb.dev/2026-10-25-reference-review/04-raphael-salaja.md`).

**Canvas:** `docs/review/2026-12-13-calm-references/taste/raphael-salaja/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **The calm comes from one size and a neutral stage, not from pale text.** Every word on the homepage is 14 px in one variable face (Allo), at two weights, 400 and 500. The hierarchy is weight and three near-blacks:
  - `#080808` for the name, headings and row titles: 21% of the words.
  - `#141414` (ink mixed 80% toward the grey) for the intro's prose: 13%.
  - `#4f4f4f` for roles, lines and dates: 66%.

  The grey is dark: 8.2:1 on white, against Atelier's 4.7:1. Sections sit 96 px apart, 16 under their heading. Rows sit 4 apart with 10 px of padding, so the words of one row are 24 from the next. The section gap is 4 times the space between rows and 6 times the gap under a heading. Inside a row there is no gap at all: the title sits directly on its line.
- **Colour belongs to the work, and the work sits on a stage of the page's own colour.** On a work page the demo sits on a stage with these values:
  - The page's own white (black in dark).
  - A 1px ring of ink at 7%.
  - Radius 10.
  - At least 384 tall at 640 wide (0.6 of the width).
  - No shadow.

  The coloured object is centred in it with wide margins: the green wallet is 31% of the stage's width, the five notifications 81%. The object keeps its colour in both themes. Around it, the words are only the three near-blacks. On the homepage the only colour at rest is 14 px brand marks in the prose and one green button in the support card.
- **Every line is 1px of the ink at one of three strengths:** 7% for stage rings, code and the rule after an article's `h2`; 12% for a card's ring and a figure's rules; 24% for underlines and the one dashed divider. Dark uses white at the same strengths and triples the shadows' alpha (`--shadow-strength: 3`).
- **Five details carry to passes and pictures** (details in section 5):
  1. A neutral stage for screenshots and demos in prose.
  2. Three line strengths from one ink.
  3. A quieter case-study opening: name and meta 4 apart, lede 32 under, picture 40 under.
  4. A destination that previews itself on a named word.
  5. One shared hover tint that glides between rows.
- **Only in a narrow column:**
  - One 14 px size for every word, headings included.
  - The 14 px name as the only headline.
  - Three long lists of title over line (33 rows), which is the quiet index the map rules out.
  - The preview window that opens above a word.
  - Prose justified line by line at a fixed 640 px measure.

  The stage, the line strengths and the ink jobs do not depend on the column.

## 1. What changed since 25 October

| October said | Now, measured | Change |
|---|---|---|
| Inter; name, body and section labels 14 px, body line height 24 | Allo, a variable face (`wght` 100–900, `opsz` fixed at 14), weights set by `font-variation-settings`; every page word 14 px, prose 14/24, rows 14/20 | Same sizes. The face is Allo, not Inter (October read the letterforms) |
| A 640 px intro from x 315 at 1280; name near y 96; Work near y 352 | A 640 px `main`, centred (`width: min(640px, 100% - 48px)`, so x 400 at 1440); name at y 96; the first section at y 480 | Same column and top. The first section sits lower because the intro is longer and the gap is now 96 |
| A six-item visual preview: three columns of 197 × 132 previews, 24 apart | Gone. The homepage is an intro, then Projects (7), Experiments (9) and Writing (17), each a list of title over line | The coloured work left the homepage. It now appears on hover over brand links (a 256 px preview window) and on the work pages, on a stage |
| Library: title left, category and date right, fine rules between collections | Writing: title over a one-line description, no date, no category, no rule. The rows are held apart by space, and a shared tint glides under them on hover | Rules and right-hand labels removed |
| Pale rules, muted links | 1px underlines at ink 24%, offset 3, darkening to `#4f4f4f` in 220 ms; each brand link has a 14 px mark in its own colour | Marks added; links are not muted (they inherit `#141414`) |
| (no support card) | A raised card at the foot: a drawn cup, two lines, a dashed divider at 24%, and a 32 px green button (`#00754a`) | Added |
| Stayed light in a dark browser | Follows `prefers-color-scheme`: ground `#080808`, ink `#ffffff`, prose `#f1f1f1`, grey `#bcbcbc`, lines white at 7/12/24%, shadows ×3 | Dark now measured |
| Homepage preview links had no accessible name | Rows are named by their visible title and line. Each brand link's preview is a `span` inside the link | Better. Previews were not checked with a screen reader |
| Page height 1280 × 720 | 3,141 px at 1440 (3.5 screens), 3,561 at 390 (4.2) | — |

The Family Wallet page, which October opened and operated, keeps its demo but now sits on the stage described below, with a state figure (Figure 1) and a written section about keeping text still. The White Tees essay and the 404 were not re-read.

## 2. How it was measured

- **`measure.mjs site`** ran once, with one headless Chromium and `CHROME_PATH` set to the headless shell, as in the pilot's section 2. It wrote its output to `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-raphael-salaja/`. The digest hit none of its caps: 7 type entries, 4 inks, 1 border, 6 radii and 4 shadows. It reports every weight as 400, because the site sets weights through `font-variation-settings`. The probe reads those instead.
- **The probe** is a copy of Jakub's, with the token list changed to this site's (`--text-primary` to `--text-quaternary`, `--background-*`, `--border-*`). The body is transparent and the ground is the `html` element's white, so the probe labels every word "field #ffffff". Here that is the page.
- **The run:**
  - **Homepage:** 95 of 101 text elements were visible; the other 6 were `sr-only` "(opens in a new tab)" labels.
  - **Work page:** 42 of 43 were visible.
  - **Order:** light and dark at 1440, then 390. One Chromium ran at a time.
- **Geometry** comes from `outline.mjs` under `prefers-reduced-motion: reduce`.
- **States** were sampled at 0, 50, 100, 200 and 400 ms after the pointer arrived on a row, and at 0 to 450 ms on a brand link. The row's hover tint is a single element moved by script (a spring), so its timing is read from samples and marked ≈.

## 3. Feels and rules (the canvas header)

```
Feels:  white and even; one 14 px voice at two weights, near-black words over a dark grey; colour only in the work, on white
Rules:  - Ink #080808 for names and titles, #141414 for prose, #4f4f4f for lines and dates: 66% of homepage words are the grey
        - Allo 14 px for every word on the page, 400 and 500 (450 in articles); prose 14/24, rows 14/20; largest ÷ body = 1.0
        - Sections 96 apart, 16 under their heading; rows 4 apart with 10 padding, so words sit 24 apart: the section gap is 4×
        - Every line is 1px of ink at 7%, 12% or 24%: stage rings, card rings, underlines, dashes; nothing heavier on the page
        - Coloured work sits on a stage in the page's own colour: 7% ring, radius 10, 0.6× as tall as wide, the object centred
        - Hover answers in 220 ms ease-out-cubic: underline 24% to #4f4f4f; a preview rises 4 px from 0.96 after 80 ms
Swaps:  Allo → Inter (Allo is a variable face whose licence was not checked; Inter keeps the optical size and the 450 weight)
Avoid:  a second text size on the page, weights above 500, colour in the chrome, a frame darker than 7%, shadows on a stage
```

## 4. Exact values

All values are live at 1440 × 900 in light unless a row says otherwise. Tokens are the site's own (`:root` in its stylesheet).

### Type styles and their jobs

| Style | Family · weight · size/line · ink | Job | Where, characters |
|---|---|---|---|
| Line | Allo 400 · 14/20 · `#4f4f4f` (`--text-tertiary`) | The role under the name, every row's description, the card's follow line | Homepage, 2,394 with row titles |
| Row title | Allo 400 · 14/20 · `#080808` (`--text-primary`) | A project, experiment or essay's name | Homepage (in the count above) |
| Lead | Allo 400 · 14/24 · `#080808` | The intro's first paragraph ("I'm a designer…") | Homepage, 532 with prose |
| Prose | Allo 400 · 14/24 · `#141414` (`--text-secondary`, ink 80% toward the grey) | The intro's other paragraphs; links inherit it | Homepage |
| Heading | Allo 500 · 14/20 · `#080808` | Section `h2` (Projects, Experiments, Writing), the card's title | Homepage, 56 |
| Name | Allo 500 · 14/24 · `#080808` | The page `h1`; an article's `h1` and `h2` | Homepage 14; work page |
| Article prose | Allo 450 · 14/24 · `#141414`, ligatures off, each line its own tracking (−0.004 to +0.018em) | Every article paragraph, justified by tracking rather than word spacing (`p.justified > .lock > .line`) | Work page, 1,232 |
| Date | Allo 450 · 14/20 · `#4f4f4f`, tabular | An article's date | Work page |
| Figure head | Allo 500 · 13/20 · `#080808`, "Figure 1" before it in `#4f4f4f` | A figure's title | Work page |
| Tooltip | Allo · 13/18 · `#080808` on `#fafafa`, raised, radius 6 | An action's name on hover | Work page |
| Caption | Allo 450 · 12/18 · `#4f4f4f`, centred, padding 12 32 24 | Under a figure | Work page, 164 |
| Code | Roboto Mono · 12/24 · `#080808` on `#fafafa`, 1px ring at 7%, radius 6, padding 1 5 | Code in prose | Work page |
| Figure label | Allo 500 or 450 · 11/20 | Labels drawn inside a figure's SVG | Work page, 63 |
| Object print | Allo 600 · 16/normal | The wallet's name and balance, inside the demo | Work page, 7 |

On the homepage that is **4 styles in 1 size and 2 weights**. Words never change size on the page; only drawn figures and demos print at 11, 12, 13 or 16. The 11 and 12 px prints are below Elias's 13 px floor.

### Gaps between sections against gaps inside

| Gap | Value | Source |
|---|---|---|
| Page top and bottom | 96 and 64 (64 top on a phone) | `main { padding: 96px 0 64px }`, `padding-top: 64px` under 640 px |
| Name to role | 4 | `.identity { gap: 4px }` |
| Name and role to the intro | 24 | `.intro { gap: 24px }` |
| Paragraph to paragraph, intro | 12 | `.about { gap: 12px }` |
| **Intro to first section, section to section** | **96** (64 on a phone) | `.layout { gap: 96px }` from 640 px, 64 under |
| **Heading to its rows** | **16** (26 from the heading to the first row's words) | `.header { padding-bottom: 16px }` plus the row's 10 |
| Rows | 60 tall (10 padding, 20 title, 20 line, 10 padding), 4 apart: words 24 from the next row's words | `.list { gap: 4px }`, `.row { padding: 10px 12px }` |
| Inside a row | 0 from title to line | two 20 px lines stacked |
| Last row to the card | 96 | `.layout` gap |
| Work page: back link to article | 48 | `main { gap: 48px }` |
| Work page: title to date | 4; title block to lede 32 (20 + 12) | `article > header { padding-bottom: 20px }`, `header + p { margin-top: 12px }` |
| Work page: prose to a stage, stage to prose | 40 and 40 | `article > [data-showcase] { margin-top: 40px }` and `+ p` |
| Work page: paragraph to paragraph | 14 | `article p + p { margin-top: 14px }` |
| Work page: prose to an `h2`, `h2` to prose | 40 and 12 | `article > h2 { margin-top: 40px }`, `h2 + p { margin-top: 12px }` |
| Work page: prose to a figure, figure to prose | 32 and 32 | `figure { margin-top: 32px }`, `figure + p` |
| Gutter on a phone | 24 | `width: min(640px, 100% - 48px)` |

**Ratios.**
- Section 96 : heading 16 = **6**, or **4.1** measured from words to words (106 : 26).
- Section : between rows' words = 96 : 24 = **4**.
- Between rows : inside a row = 24 : 0. The title and its line touch, so the ratio is unbounded. In the intro, paragraphs 12 : name to role 4 = 3.
- Section : gutter = 64 : 24 = **2.7** on a phone.
- Work page: the gap around a stage or an `h2` (40) is 3.3 times the gap under an `h2` (12) and 2.9 times the gap between paragraphs (14).

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Stage ring | `box-shadow: 0 0 0 1px` ink 7% (`--border-primary`); dark: white 7% | Around a demo's stage (radius 10) and a video (radius 12) |
| Code ring | 1px solid ink 7% | Code in prose (radius 6) |
| `h2` rule | a 1px bar of ink 7%, 16 px after the heading, running to the column's edge | Every article `h2` |
| Preview edge | `0 -1px 0` ink 7% | The top edge of the screenshot in a brand link's preview |
| Figure rules | 1px solid ink 12% (`--border-secondary`), above and below a figure's head, and below the figure | Article figures |
| Raised | `0 0 0 1px` ink 12%, `0 1px 2px` black 4%, `0 4px 12px` black 3%; in dark the two black layers are 12% and 9% | The support card (radius 16), the preview window (radius 10), a tooltip (radius 6) |
| Mark | `0 1px 2px` black 24%, `0 0 0 .5px` black 12%, plus an inner `inset 0 0 0 .5px` white 18% | Each 14 px brand mark (radius 3.5) |
| Stacked mark | the mark's shadow plus `0 0 0 1.5px` of the ground | Overlapping marks (−9 px), which spread to −3 px on hover in 300 ms |
| Underline | 1px solid ink 24% (`--border-strong`), offset 3; `#4f4f4f` on hover in 220 ms `ease` | Every text link (17 on the homepage) |
| Divider | 1px dashed ink 24% | Inside the support card, between its copy and its footer: the only border on the homepage |
| Focus | outline 4px ink 8%, offset 0, plus `0 0 0 1px` ink 30%, at the element's radius (4, or 8 on a row) | Every focusable element by default |
| Button focus | 2px solid `#00754a`, offset 2 | The support card's button |
| Blockquote | 2px solid ink 12% on the left | In the article stylesheet; not on the pages measured |
| Rules between rows or sections | none | Rows are held apart by 4 px and their padding |

**Radii:**
- Homepage at rest: 3 values. They are 3.5 (marks), 8 (rows and the button) and 16 (the card).
- Homepage, hidden until hover: 3 more. They are 10 (the preview window), 50% (its lights) and 999 (its address bar).
- Work page: 6, 10 (the stage), 12 (video, and the wallet's options panel), 16, 20 (the wallet) and 8.

**Shadows:** 4 values on the homepage at rest: the mark, the stacked mark, the mark's inner highlight and the raised card. The preview window, hidden at rest, reuses the raised shadow. The work page has 2: the stage ring and the raised card. Nothing on either page has a drop shadow under a picture or a stage.

### How coloured media is staged

The ticket asks how the work carries strong colour without the page feeling loud. Measured on the work pages and the homepage previews:

| Part | Value |
|---|---|
| Stage ink | The page's own ground: `#ffffff` in light, `#080808` in dark (`--background-primary`). It is not a tint or a panel colour |
| Stage edge | `box-shadow: 0 0 0 1px` ink 7%, no border and no drop shadow |
| Stage radius | 10 (12 for a video, which also takes `#fafafa` behind it) |
| Stage size | The column's width (640) by at least 384 (`min-height: 384px`), so 0.6 of the width; the Notifications stage is 640 × 480 |
| Stage padding | None set on the frame; the object is centred by flex (`justify-content` and `align-items: center`). The Notifications stage pads 46 at the top and 24 at the sides, and its list is 520 wide |
| Object share | The wallet is 200 × 120 at radius 20 in 640 × 384: 31% of the width, 31% of the height, 10% of the area. The notifications take 81% of the width, and their colour is a pale tint on the right two-fifths of each card |
| Object colour | `#34c759` for the wallet, fixed in both themes. It is the only saturated colour on the page apart from the 14 px marks |
| Words beside it | Above: the title at 14/24 500 ink and the date at 14/20 450 grey, 4 apart; the lede at 14/24 450 `#141414`, 32 under them. Below: prose resumes 40 under the stage. A figure caption, where there is one, is 12/18 450 grey, centred |
| Actions | Three 28 × 28 icon buttons, radius 6, 2 apart, flush right on the title's line; `#4f4f4f` at rest, ink on a `#f0f0f0` fill on hover in 220 ms; 0.97 on press over 100 ms; a 13 px tooltip on paper |
| Previews on the homepage | Over a brand link: a 256 px window on `#fafafa`, raised, radius 10, with a 22 px toolbar (three 6 px lights, a 10 px address bar at ink 12%), then the site's screenshot at 8:5 (256 × 160) under a 1px top edge at 7%. It sits 10 px above the word, waits 80 ms, then rises from 4 px below and 0.96 scale over 220 ms on `cubic-bezier(.215, .61, .355, 1)` |

What keeps the colour from feeling loud:
1. **The stage is the page.** The demo's ground is the same white as everything else, set off only by a 7% line. The eye reads one surface with a coloured thing on it, not a second panel.
2. **Margin.** At least two-thirds of a stage is the ground. The wallet's colour covers a tenth of its stage.
3. **No other colour within reach.** The words above and below are the three near-blacks, at the same 14 px. Nothing in the chrome is coloured.
4. **No shadow under the colour.** Depth is spent on the card and the preview window only.

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, not the source's identity. Each fits the map's fixed identity (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes in their own colour, off-centre placement) and is a candidate for an options round, not a decision.

1. **A neutral stage for screenshots and demos in prose.** Passes and pictures already lets the work carry the colour: each picture is a field in its subject's colour, with its own light, by contract. What is not settled is how a screenshot or a working figure inside a long-form page is framed: the Argus Risk positions screenshot, Flowtime's break screenshot, Threshold's working link.
   - **The carry:** a stage of `--page` itself, with a 1px ring of ink at 7% and a radius of 10, at the prose's width, 0.6 as tall as wide, with the screenshot centred and at least a third of the stage left bare. Then 40 above and below it. No shadow and no second colour around it.
   - **What it leaves alone:** the pictures, which keep their own field, light and cast shadow; a stage would never wrap a picture.
   - **Value:** ring ink 7%, radius 10, height 0.6 × width, 40 / 40.
2. **Three line strengths from one ink.** Production has 8 border values on the homepage and uses `--hair` (ink 14%) for every outline and hairline. Here every line is 1px of one ink at 7%, 12% or 24%, and each strength has a job:
   - **7%:** frames that only separate, such as stage rings, the rule after a heading, code, and Things I make's rows if they keep a line at all. This is paler than `--hair` and answers "What this design avoids: 1. Ruled indexes and ledger lists", the map's known conflict, the way Atelier's and Jakub's notes suggest.
   - **12%:** a raised thing's ring, such as a card or a tooltip.
   - **24%:** marks a reader acts on, such as underlines and dashed dividers.
   - **Gate:** none of these reach 3:1, so outlines on controls (the Button's 1px outline at 3:1) stay as they are.
   - **Dark:** the same strengths in white. Only shadows change, tripling their alpha.
   - **Value:** 7 / 12 / 24% of `--ink`, all 1px; shadows ×3 in dark.
3. **A quieter case-study opening.** Here the title and its date stack 4 apart, the lede sits 32 under them, the stage 40 under the lede, and the actions are quiet 28 px text-weight buttons flush right on the title's line, with a tint on hover and no outline at rest.
   - **On passes and pictures:** the title stays Newsreader at `clamp(56px, 7.4vw, 108px)`; that is identity. The carry is the relations: meta tight under the title (4 to 8 px), the lede set apart from the title block by about 8 times that, and the picture set apart from the words by more than the lede is. Production sets words to picture at 24, less than the lede's distance from the title.
   - **The actions:** "Live site ↗" and "Code ↗" in `--muted` with a `--tint` fill on hover rather than an outline at rest. Each keeps a 44 px target (the hard gate) around its smaller visible fill, so the Controls row for the Button would be rewritten for these two only.
   - **Value:** 4 / 32 / 40; actions `--muted`, hover `--tint`, 220 ms; target 44.
4. **A destination that previews itself on a named word.** A brand link opens a small window above the word after 80 ms: paper ground, raised, radius 10, a toolbar of three lights and an address bar, and the site at 8:5. It rises 4 px from 0.96 over 220 ms.
   - **On passes and pictures:** this fits the small finds, as a word that shows where it goes. "Live site ↗" on a case study, or a project's name in Where I'm headed, could preview the product's own screen, using screenshots the site already ships, such as `public/work/flowtime/break.webp`.
   - **Conditions:** it must open on focus as well as hover, as the source does (`a:focus-visible > … > .preview`). It must stay out of the way on touch (the source shows it only under `hover: hover`). It must not cover a picture. It costs an image per preview, so it belongs only on a page's few outbound links.
   - **Value:** 256 wide, 10 above the word, 80 ms delay, 220 ms rise from 4 px and 0.96, origin bottom centre.
5. **One shared hover tint that glides between rows.** Rows have no fill of their own. A single `#f0f0f0` pill (ink at about 6%) at radius 8 fades in under the hovered row, about 0.4 opaque by 400 ms and whole by about 800 ms, then glides to the next row on a spring (about 480 ms) with a slight tilt of about 1.5° toward the pointer.
   - **On passes and pictures:** Things I make's other projects and the 404's list could use one moving tint where "the whole row takes the tint on hover" today. It reads as one surface following the hand rather than rows lighting up in turn.
   - **Value:** radius 8, `--tint`, a fade of about 800 ms and a glide of about 480 ms (spring); reduced motion jumps.

Not carried:
- The single 14 px size and the 14 px name as the only headline.
- The three long lists, which are the quiet index.
- Allo.
- The traffic-light toolbar as decoration elsewhere.
- The 11 and 12 px prints in figures (under the 13 px floor).
- Line-by-line justified prose: it needs a fixed measure, and each breakpoint's line breaks are computed ahead of time.
- The support card and its green button.

## 6. What repeats the earlier sources and what is new

**Repeats the earlier sources:**
- **One voice:** a single size for words, like Noé (16), Timothy (14/15), Jakub (18 with a 24 opening) and Atelier (nothing above 18). Here that is 14, with nothing else on the page.
- **Two weights:** 400 and 500, as at Atelier and Noé. Jakub's 450 appears here too, as the reading weight of articles.
- **Gaps:** a section gap several times the gap between items, here 4×, against Atelier 2.7, Noé 2.7 and Jakub 12. Rows held apart by space, not rules, as at Noé and Jakub.
- **One border** on the page, as at all four.
- **Colour in the work only.** Atelier keeps it to pale plates, Jakub to a hat, Timothy to one dot.
- **Brand marks in prose,** as at Noé.
- **A tint that follows the pointer,** as at Timothy (a pill from the pointer in 260 ms) and Noé (a hover plate).
- **Hovers of about 200 ms.**

**New against the earlier sources:**
- **The neutral stage.** Coloured work sits on the page's own ground with a 7% ring and no shadow. Atelier gives colour a pale plate of its own; Noé gives small objects a double frame with a shadow.
- **A dark grey.** The soft ink is 8.2:1, against 4.6 to 5.8:1 elsewhere. The calm does not come from pale words; it comes from every word being the same size.
- **Three line strengths from one ink** (7 / 12 / 24%), each with a job.
- **Shadows that triple in dark** while lines keep their strength. This is evidence for the map's open "Dark theme" question: lines can follow light, but shadows need their own values.
- **Destination previews** on brand words, with an 80 ms delay and a 220 ms rise.
- **Prose justified by tracking,** line by line, with ligatures off.
- **No arrival motion.** Nothing on the homepage animates on load. The CSS defines entrance keyframes, but no element on this page uses them.

## 7. The same counts as production

Production, Atelier, Noé, Timothy and Jakub values are from their notes (homepage, 1440 × 900, light; Timothy in dark). The Raphael column is this probe and outline, in light; dark gives the same counts. The work page is set beside production's case study (Threshold), because both open on a working figure.

| Measure | Raphael Salaja | Jakub Krehel | Timothy Maarv | Noé Chagué | Atelier | eliasb.dev |
|---|---|---|---|---|---|---|
| Type styles in use | 4 | 4 (7 counting ink) | 5 at rest | 10 | 8 | 41 |
| Distinct font sizes | 1 (14) | 2 | 2 | 6 | 5 | 18 |
| Weights | 2 (400, 500) | 2 | 2 | 2 | 2 | 4 |
| Largest text ÷ body | 1.0 | 1.33 | 1.0 | 1.1 | 1.1 | 4.9 |
| Type styles on one screen | 4, 2, 1, 3 on its four screens (median 2.5) | 4, 2 | 5, 0, 1 | 8, 4, 1 | 3 (6 at most) | 8 (11 at most) |
| Font sizes on one screen | 1 | 2, 1 | 2 | 3 | 3 | 6 |
| Ink levels in page words | 3 (`#080808`, `#141414`, `#4f4f4f`) | 3 | 3 | 3 | 2 | 3 |
| Share in the full ink | 21% (33% with `#141414`) | 69% | 17% | 36% | 18% | 38% |
| Share in soft inks | 66% (`#4f4f4f`) | 31% | 83% | 64% | 78% | 55% |
| Accent in words at rest | 0% (one white button label, 0.5%) | 0% | 0% | ≈ 0.4% | 2.5% | 7.1% |
| Distinct border values | 1 (1px dashed ink 24%) | 1 | 1 | 1 | 1 | 8 |
| Line values including underlines | 2 | 3 | 1 | 2 | 5 | 13 |
| Distinct radii | 3 at rest (6 with the hidden preview) | 0 | 8 | 10 | 3 | 15 |
| Distinct shadows | 4 (three on the 14 px marks, one raised card) | 0 | 7 | 3 | 0 | 16 |
| Section gap ÷ heading gap | 6 (96 ÷ 16; 4.1 words to words) | 8 | 3.2 | 5.3 | 4 | 2.5 |
| Section gap ÷ gap between items | 4 (96 ÷ 24 between rows' words) | 12 | 1.6 | 2.7 | 2.7 | 1.2 (0.64 at 390) |
| Between items ÷ inside an item | unbounded (24 ÷ 0: title on line) | 0.5 | 2.0 | 1.5 | 3 | 7.1 |
| Section gap ÷ gutter | 2.7 (phone, 64 ÷ 24) | 4 | 1.6 | 2.7 | 4 | 2.5 |
| Page length at 1440 × 900 | 3.5 screens (4.2 at 390) | 1.9 | 2.3 | 2.4 | 2.7 | 10.0 |

**Work page against production's case study** (Threshold, from the production note):

| Measure | Raphael, `/work/family-wallet` | eliasb.dev, `/things-i-make/threshold` |
|---|---|---|
| Type styles | 10 once per-line tracking is folded in (20 as the probe counts them) | 29 |
| Sizes | 5 (11, 12, 13, 14, 16), words on the page 14 | 16 |
| First screen | 5 styles in 2 sizes (title, date, lede, the back link's two lines; the object's 16 px print) | 8 styles in 6 sizes (15 at most) |
| Ink in words | 71% `#141414`, 20% `#4f4f4f`, 9% `#080808` | 62% `--ink`, 38% `--muted` |
| Border values | 3 (1px at 7%, 12%, and dashed 24%) | 9 (2 on the page) |
| Radii | 6 | 12 |
| Shadows | 2 (the stage ring, the raised card) | 12 |
| Title ÷ body | 1.0 | 5.3 |
| Page length | 2.0 screens | 5.8 |

## 8. What only works in a narrow single column

- **One 14 px size for every word, headings included.** A 640 px column at 14/24 holds about 95 characters a line, and nothing sits beside the words. In a 1216 px frame with pictures beside the words, passes and pictures needs its Newsreader headings and opening line to be read at a glance, as the cold read ([#633](https://github.com/3ixas/eliasb.dev/issues/633)) showed.
- **The name as the only headline.** The `h1` is the name at 14/24 500, which suits a 3.5-screen page that is mostly lists. It would not hold a homepage that has to say what it is about on its first screen.
- **Three long lists of title over line.** 33 rows with no picture is the quiet index, which the map rules out. The row's grammar (title on line, no gap, no rule) survives; the length does not.
- **The preview window above a word.** It needs clear space above the line and a column with nothing beside it. Beside an off-centre picture it would cover the picture.
- **The stage at 0.6 of the column's width.** At 640 that is 384 tall. A stage across the 1216 px frame would be 730 tall and mostly empty. The stage suits screenshots and demos inside prose (640 or less), not full-width pictures, which keep their own field anyway.
- **Prose justified by tracking.** It precomputes each line's tracking for a fixed measure at each breakpoint (`--j-lines` per width). In a layout where prose changes width beside pictures, every width would need its own breaks.

What survives a wide layout: the stage for in-prose media, the three line strengths, the three ink jobs, a dark grey instead of a pale one, the 4 / 32 / 40 opening relations, quiet actions, previews on a page's few outbound links, and the shared hover tint.

## Canvas contents

13 pieces:
- Source.
- Palette (light, and dark measured live).
- Fonts (Inter for Allo at 400, 450 and 500; Roboto Mono).
- Type scale (thirteen styles with their jobs).
- Spacing (between against inside, and the ratio).
- Lines (every ring, rule, shadow, underline, divider and the focus ring).
- Signature: a sentence of marks with one word's preview window open above it.
- Stage: a coloured object on the page's white and on its black.
- Layout (the 640 px column centred in 1440, at 50%).
- List row (rest, hover and focus, light and dark).
- Link and action (inline with a mark, stacked marks, icon actions with a tooltip).
- Motion: the shared tint glides between rows, and a preview rises after 80 ms.
- Application.

All copy outside Source and Application is invented.

The Application piece is the Flowtime case study's opening, in Elias's words from the copy deck:
- "← Things I make".
- "Flowtime", with "Offline-first interaction · 2026".
- "Live site ↗" and "Code ↗".
- The lede, "A focus timer that counts up, sets breaks in proportion to your focus and keeps your history on your device.".
- The picture's caption, "Flowtime's break is a fifth of your focus, rounded up to the minute. A Pomodoro is 25 and 5, however the work is going.".

The picture is production's own Flowtime picture (the dial at 45 minutes beside the slider and the two timers), captured from https://eliasb.dev/things-i-make/flowtime at its reduced-motion end state and inlined as a 23 KB WebP `data:` URI. It uses only this source's values and rules:
- **The type:** the title at 14/24 500 and the meta at 14/20 450 grey, 4 apart.
- **The actions:** quiet 28 px buttons flush right, with a tint on hover.
- **The lede:** 14/24 450 `#141414`, 32 under the title block.
- **The stage:** the page's white with a 7% ring at radius 10, 0.6 as tall as wide, 40 under the lede, with the picture centred at 84% of its width.
- **The caption:** under it at 13/20, since the source's 12 px caption would break Elias's floor.

`check` reports no problems and no warnings. I compared the Type scale, Layout, List row, Lines, Signature and Stage shots with the source's capture and the probe's state shots, and checked the Application piece against the six rules one by one.

## Not covered or not verified

- **Allo's licence.** I did not check whether Allo is free to use; the canvas swaps it for Inter either way. Allo's exact design (its `opsz` axis is pinned at 14) is not compared with Inter's.
- **The work pages beyond two.** Only `/work/family-wallet` (probed in full) and `/work/notifications` (outline and a screenshot) were read. Other work pages may stage media differently. In particular, the stylesheet's video rule (16:9, `#fafafa`, ring 7%, radius 12) was read from CSS and not seen on a page.
- **The writing pages and the 404.** Not re-read. October saw a breadcrumb, margin markers and a lightbox on an essay; none of that is measured here.
- **The row tint's spring.** It is driven by script. The fade and glide times (≈ 800 ms to full and ≈ 480 ms between rows) and the tilt (≈ 1.5°, from the transform matrix) are read from samples, not from source code.
- **Previews and assistive technology.** Each preview is a `span` inside its link, and its screenshot is an `img`. I did not check what a screen reader announces for it, or whether its image has alt text.
- **Phone states.** At 390 the previews are `display: none` unless the device can hover (`@media (hover: hover)`); I did not emulate a touch hover. Phone gaps were taken from the 390 outline (top 64, sections 64, gutter 24); row internals at 390 were assumed equal to 1440's, since they are fixed values.
- **Dark on the work page.** Measured at 1440 only (the stage takes `#080808` with a white 7% ring; the wallet stays `#34c759`). The homepage's dark counts match light.
- **Contrast** was calculated for the inks (`#080808` 20.0:1, `#141414` 18.4:1, `#4f4f4f` 8.2:1, `#727272` 4.8:1 on white; `#bcbcbc` 10.6:1 on `#080808`; white on `#00754a` 5.8:1), not for the brand marks or the demos.
- **The production comparisons in section 5** use the production note's numbers and `DESIGN.md`. None of the proposed values (a 7% row line, a stage around in-prose screenshots, the 4 / 32 / 40 opening, quiet actions, previews) has been tried on the rendered site.
- **The work page's style count** folds the justified lines' per-line tracking into their base style by hand; the probe's raw count is 20.
