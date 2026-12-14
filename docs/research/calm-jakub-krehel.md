# What makes Jakub Krehel's site feel calm?

Research for [#638](https://github.com/3ixas/eliasb.dev/issues/638) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It sets out what the site's calm is made of, in measured values, so it lines up with Atelier ([`calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)), Noé Chagué ([`calm-noe-chague.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-noe-chague/docs/research/calm-noe-chague.md)), Timothy Maarv ([`calm-timothy-maarv.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-timothy-maarv/docs/research/calm-timothy-maarv.md)) and production ([`calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)). It is evidence for an options round. It changes nothing in `DESIGN.md` or the copy deck.

**Source:** https://jakub.kr/, the homepage. I measured it on 14 December 2026 between 01:32 and 01:45 UK time, at 1440 × 900 and 390 × 844, in light and dark. The instrument was the pilot's: extract-taste's reviewed `measure.mjs site` (commit `9cbc21e`), plus a copy of the Noé probe adapted to this site's tokens. The copy is in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-jakub-krehel/`:

- `probe.mjs`: full tallies, run four times (1440 and 390, light and dark).
- `outline.mjs`: computed boxes, spacing and type, under reduced motion (1440 light and dark, 390 light).
- `states-jk.mjs`: each row, link, the field and the mark at rest, under the pointer (sampled at 0, 40, 80, 150, 250 and 500 ms) and on keyboard focus, with 2× shots; the arrival steps.
- `css.mjs`: the whole stylesheet (`site.css`, 1,571 rules) and the page's HTML, which give the exact tokens the probes confirm.

**Starting point:** the 25 October 2026 review (`~/.agents/handoffs/eliasb.dev/2026-10-25-reference-review/03-jakub-krehel.md`).

**Canvas:** `docs/review/2026-12-13-calm-references/taste/jakub-krehel/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **The calm comes from one row grammar and almost nothing else.** Below a short two-tone opening sentence, the page is three lists of rows that all work the same way: a name on the left in ink, a one- or two-word label on the right in grey, 37 px a row, nothing between rows. The page has:
  - **Two sizes:** 24/33 for the opening sentence, 18/29.25 for every other word.
  - **Two weights:** 400 and 450 (between regular and medium).
  - **Three inks:** `#202020` for names and links (69% of the words), `#838383` for headings and labels (22%), `#6f6f6f` for the opening's prose (8%).
  - **One border** (the field's 1px `#e8e8e8` rule), **no radius and no shadow** anywhere.
- **The small identities are pixel marks at text size.** A pixel mark stands where a name would be, and two tiny pixel glyphs sit inside the line beside the words they belong to, at 0.85em. In December the mark wears a red hat with falling snow, the only colour on the page. Nothing is framed.
- **The row answers in place, at once.** Under the pointer the label turns ink, the name gains a `#6f6f6f` underline and, on links that leave the site, an 18 px arrow appears in the gutter 22 px outside the column. There is no fill, no movement and no transition.
- **Five details carry to passes and pictures** (details in section 5):
  1. A row in two parts at one size.
  2. Hover answered inside the row, with a mark in the gutter.
  3. The gap under a heading as the smallest gap in a section.
  4. Identities unframed and sized to the line.
  5. One underline weight and offset, its ink stepped by role.
- **Only in a narrow column:** headings at body size in grey, labels flush right at the far edge, a page made only of rows, and no visible headline. The row grammar, its states and the ink jobs do not depend on the column.
- **Where a row grammar crosses the contract's line:** these rows are not ruled, but the Writing list is a ledger in form: identical rows, a title flush left and a tabular number flush right across the column. Section 6 says where that line sits for Things I make.

## 1. What changed since 25 October

The October review read the site in dark at 1280 × 720 and sampled its values. The homepage has been rebuilt since:

| October said | Now, measured | Change |
|---|---|---|
| Name 16/22 500 beside a tangled circular mark; body and headings 16/26 | The name is a visually hidden `h1`. A pixel mark (84 × 48, drawn on a 112 × 64 grid with 12 opacity steps) stands in its place. Every word is Inter 18/29.25 except the opening sentence at 24/33 | Larger type, no visible name |
| An announcement on an outer surface; the page as a sheet with large rounded top corners | One flat ground, `#fcfcfc`; no sheet, no announcement | The frame is gone |
| Project rows about 70 px tall, each with a small icon tile with nested edges and shallow elevation | Seven project rows 37 px tall: name left, a category right in grey. No tiles. An arrow shows in the gutter on hover | Tiles removed; rows halved |
| Writing rows: title with its category under it; eleven entries | Ten entries, each numbered 10 to 01, the number flush right in tabular figures | Category replaced by a countdown |
| Inline marks for the employer, email and GitHub; a streak graphic beside Ask | Two pixel glyphs remain, beside the employer and beside Ask. Email, GitHub, X, LinkedIn and Ask are a row of underlined links under the sentence | Fewer marks, links moved out of the prose |
| The newsletter as one contained email-and-action control | A field on a single 1px rule with a text button, and the subscriber count under it | Container reduced to a rule |
| A handwritten signature beside a footer link | `llms.txt` as a grey link and a small grey copy of the mark | Signature gone |
| A 644 px column from x ≈ 311 at 1280 | 644 px column (`max-width: 692px`, `padding: 128px 24px`), x 398 at 1440 | Unchanged |
| Desktop dark and phone light observed in different environments | Light by default; follows the system (`.dark` on `html`) | Measured in both |

Page height: 1,713 px at 1440 (1.9 screens) and 1,710 px at 390 (2.0 screens).

October's lesson, "small images hold the individuality, the text grid holds the order", still describes the page. The images are now smaller still: no tile in any row, and only two glyphs inside the words.

## 2. How it was measured

- **`measure.mjs site`** ran once, with one headless Chromium and `CHROME_PATH` set to the headless shell, as in the pilot's section 2. It took about 40 s and wrote its output to `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-jakub-krehel/`. The digest hit none of its caps: 12 type entries, 3 inks, 1 border, no radius and no shadow. It found 13 SVGs and no images, video or canvas.
- **The probe** is the Noé copy with the token list changed to this site's (`--color-gray-*`, `--color-gray-background`, `--color-preview-bg`, `--color-text-paragraph`). All 608 visible characters sit on the page ground, so the ink shares are words on the page, as production's are. 50 of 63 text elements were visible; the other 13 are sr-only (the `h1`, "(opens in a new tab)" and the field's label).
- **Themes:** dark was set with `prefers-color-scheme: dark`; the site then puts `.dark` on `html` and the ground reads `#0a0a0a`. Counts, gaps and shares are identical in both themes; only the token values change.
- **States** were sampled from the computed styles after a real pointer move and a keyboard Tab, not read from the CSS alone. The footer link's 200 ms transition is from the CSS; the probe saw its end state.
- **Contrast** was computed from the tokens with the WCAG formula.

## 3. Feels and rules (the canvas header)

```
Feels:  near-white and still; one column of rows with ink names and grey labels; character kept to small pixel marks
Rules:  - Ink #202020 for every name and link (69% of the words); #6f6f6f for the opening's prose, #838383 for headings and labels
        - Inter 400 and 450 only, two sizes: 24/33 for the opening sentence, 18/29.25 for every other word; ss03 on
        - Sections 96 apart, 12 from heading to rows, rows 37 tall with no gap: the section gap is 8× the heading gap
        - One border (1px #e8e8e8 under the field), no radius, no shadow; links underline 1px #bbb or #d9d9d9, offset 3
        - A row is name left, label right in #838383; hover is instant: label to ink, name underlined #6f6f6f, a mark in the gutter
        - Blocks rise 8 px out of an 8 px blur over 900 ms, 100 ms apart; identities are pixel marks at 0.85em, never framed
Swaps:  none (Inter is OFL; the source sets Inter Variable at 450 with ss03, which Google's Inter may render without ss03 ≈)
Avoid:  a third size, weights above 450 on screen, rules between rows, a radius or shadow on anything, colour on words
```

## 4. Exact values

All values are live at 1440 × 900 in light unless a row says otherwise.

### Type styles and their jobs

| Style | Family · weight · size/line · ink | Job | Characters |
|---|---|---|---|
| Opening, name | Inter 450 · 24/33 · `#202020` | The name, role and claim inside the opening sentence; the employer as a link | 47 |
| Opening | Inter 400 · 24/33 · `#6f6f6f` | The sentence around them | 51 |
| Title | Inter 450 · 18/29.25 · `#202020` | Every row's name, the five links, the field's button | 400 (with Heading) |
| Heading | Inter 450 · 18/29.25 · `#838383` | Section headings (`h2`): Projects, Writing, Newsletter | (in Title's count) |
| Label | Inter 400 · 18/29.25 · `#838383` · tabular figures | A row's category or number, flush right; the subscriber count; the footer link | 110 |
| Placeholder | Inter 400 · 18/29.25 · `#8d8d8d` | The field's placeholder | (not counted as text) |
| Hidden name | Inter 500 · 18/29.25 | The page's `h1`, visually hidden | sr-only |

That is 4 styles in 2 sizes on the probe's key (face, size, line and weight), and 7 when ink is counted. Tracking is 0 throughout. The face's default features include `ss03`. The stylesheet also defines a 14/20 tooltip; no tooltip shows on the homepage at rest.

### Gaps between sections against gaps inside

| Gap | Value | Source |
|---|---|---|
| Page top and foot | 128 (64 on a phone) | `py-16` doubled at `sm`; `padding: 128px 24px` |
| Mark to the opening sentence | 32 | `button.mb-8` |
| Sentence to the links | 22 | `ul.mt-5.5` |
| **Section to section** (last row to the next heading) | **96** at both widths | `section.mt-24` |
| Last section to the footer | 96 | `footer.mt-24` |
| **Heading to its rows** | **12** | `h2.mb-3` |
| Rows | 37.25 tall (4 padding, a 29.25 line, 4 padding), no gap: 8 between two rows' text boxes | `a.py-1`, `ul` with no gap |
| Inside a row | at least 16 between the name and the label | `gap-4`, `justify-between` |
| Field to its caption | 12 | `p.mt-3` |
| Link to link | 20 | `li.me-5` |
| Glyph to its word | 0.2em (4.8 at 24 px; 4 at 18 px) | `me-[0.2em]` |
| Gutter on a phone | 24 | `px-6` |

**Ratios.**
- Section 96 : heading 12 = **8**.
- Section : space between rows = 96 : 8 = **12**.
- Between rows : inside a row = 8 : 16 = **0.5** (the only inner gap is horizontal).
- Section : gutter = 96 : 24 = **4** on a phone.

On a phone only the page top and foot change (128 → 64). The opening wraps to four lines at 24 px. Writing titles wrap onto a second line (`text-pretty`) rather than truncating; the label stays on the first line (`whitespace-nowrap`).

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Field rule | 1px solid `#e8e8e8` (dark `#222`); `#6f6f6f` (dark `#acacac`) while focused, 200 ms `ease` | Under the newsletter field. The only border value on the page |
| Link underline, rest | 1px (`auto`) `#bbb` (dark `#585858`), offset 3 | The five links under the opening |
| Link underline, hover | `#6f6f6f` (dark `#acacac`), at once | The same five; row names; the employer in the sentence; the field's button |
| Hidden underline | `transparent` at rest, offset 3 | Row names, the employer, the button: the underline exists only under the pointer |
| Quiet underline | 1px `#d9d9d9` (dark `#323232`), offset 3; the link turns ink and the underline `#6f6f6f` over 200 ms `ease` | `llms.txt`, the grey footer link |
| Focus | 2px solid `#6f6f6f` (dark `#acacac`), offset 2, radius 4 | Every link and button; on a row it wraps the whole row, and the gutter arrow shows |
| Gutter arrow | 18 px, 2-unit stroke, `#6f6f6f`, opacity 0 → 1 | Beside the seven project rows (all leave the site), 22 px outside the column |
| A line under the field | 1px `#202020` at opacity 0, scaling from the left | Present in the markup; it did not show at rest or on focus (likely a submit state) |
| Shadows | none | The digest's and the probe's shadow lists are empty |
| Radii | none | The focus ring's 4 is the only rounded corner |
| Rules between rows or sections | none | Rows are held by their line height |

### Colour and motion

- **Ground and inks:**
  - Ground `#fcfcfc`, 97% of every screen by area.
  - Ink `#202020` at 15.9:1 on the ground; soft `#6f6f6f` at 4.9:1; label `#838383` at **3.7:1**; placeholder `#8d8d8d` at 3.2:1. The label grey does not meet 4.5:1 for 18 px text, and the headings and every row label use it.
  - The two greys are 1.33:1 apart.
- **Dark:** ground `#0a0a0a`, ink `#e4e4e4` (15.6:1), soft `#acacac` (8.7:1), label `#727272` (4.1:1), placeholder `#656565`, line `#222`, underlines `#585858` and `#323232`. The soft grey becomes the brighter one in dark, so the order of the greys is kept.
- **Colour on words:** none. The only colour is the mark's seasonal hat (`#fb2c36` and `#bf000f` with white), and its snow in `#bbb` and `#d9d9d9`.
- **Hover:**
  - Rows, the five links, the employer and the button change at once (no transition on those elements).
  - The footer link moves over 200 ms `ease`; the field's rule over 200 ms `ease`.
  - The mark shakes sideways under the pointer: `glitch`, 0.8 s `step-end`, offsets of 4, −2, 1, 0, −3, 2, −1 px.
- **Arrival:** each block runs `page-enter` once: 900 ms `ease`, from opacity 0, 8 px down and `blur(8px)`. The delay is the block's step × 100 ms: the mark at 0, the sentence at 200 ms, the five links at 300, 330, 360, 390 and 420 ms, the sections at 500, 600 and 700 ms, the footer at 800 ms.
- **What moves by itself afterwards:** in December, 16 snowflakes fall around the mark on a 2.6 s `steps(13)` loop. Nothing else moves.
- **Reduced motion:** every duration and delay drops to 0.01 ms.

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, not the source's identity: no pixel mark, no countdown, no seasonal hat, no 18 px page. Each fits the map's fixed identity (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes, off-centre placement) and is a candidate for an options round, not a decision.

1. **A row in two parts at one size.** Every row on the page is a name in ink and a label in grey at the same size, with nothing between them but 16 px and a change of ink and weight.
   - **Production today:** a Things I make row carries three sizes: the name in Newsreader 18/27 500, the line in Instrument Sans 16 (the body size it inherits) and the year at 14.5, inside an outlined strip.
   - **What to carry:** the name and its line at one size, told apart by face, weight and ink, and the year in the line's grey. That is two sizes per row at most, against three today.
   - **Value:** one size per row (a second only for the year), at least 16 between parts, row height one line plus 8.
2. **Hover answered inside the row, with a mark in the gutter.** Under the pointer the label turns ink, the name gains its underline, and an arrow appears 22 px outside the column for a link that leaves the site. Nothing fills, lifts or moves. Keyboard focus shows the same arrow inside the ring.
   - **Production today:** the whole row takes a tint and the ↗ moves 4 px.
   - **What to carry:** the row's own words change ink, and the leave-the-site mark appears in the gap beside the row instead of inside it. The tint and the movement go.
   - **Note:** `DESIGN.md` asks every control to answer in 100–250 ms, so the colour swap would take 100 ms on `--out`, not 0.
   - **Value:** label to ink, name underline to the soft ink, an 18 px mark at opacity 0 → 1, 22 px outside the row.
3. **The gap under a heading as the smallest gap in a section.** Here it is 12 against 96 between sections: 8 times. Atelier is 4×, Noé 5.3×, Timothy 3.2×, production 2.5× (120 : 48).
   - **What to carry:** the relation, not the 12. At 1440, 120 ÷ 8 is 15 px under Work's, Things I make's and Where I'm headed's headings; Noé's 5× gives 24. All four references agree that the heading gap is far below today's 48.
   - **Value:** heading gap between section gap ÷ 5 and ÷ 8: 15–24 at 1440, 7–11 on a phone.
4. **Identities unframed and sized to the line.** The two glyphs are 0.85em tall, 0.2em before their word, in the text's own ink, with no border, tile or radius.
   - **Production today:** each row's 60 × 40 thumbnail has its own 1px `--hair` border at radius 8 inside a row that has its own border at radius 16: two frames.
   - **What to carry:** the thumbnail without its frame, sized from the type rather than set in a box. The Application piece shows Elias's three thumbnails at 0.85em (24 × 16) from his own crops: the professor's portrait reads, while Home Secretary's form and the tracker's code block read as colour more than content. The usable relation is "unframed, tied to the line", at a larger multiple such as two lines (about 44 px, the size `projects.ts`'s crops were made for).
   - **Value:** no border, no radius, height a multiple of the line, 0.2em to the name.
5. **One underline weight and offset, its ink stepped by role.** All underlines here are 1px at offset 3. Only the ink changes: `#bbb` for links that are plainly links, transparent until the pointer for names inside a sentence or a row, `#d9d9d9` for the one grey link.
   - **Production today:** five underline styles on the homepage with four offsets (hair at 5, cobalt at 35% 1.5px at 6, dotted 2px at 7.36, transparent to ink at 4, ink at 4).
   - **What to carry:** one weight and one offset for every solid underline, with two or three inks by role. The dotted underline stays as the marker for finds; it is a different kind of mark.
   - **Value:** 1px, one offset (3 to 5), up to three inks.

Not carried:
- The 18 px ceiling for words and the visually hidden headline.
- Headings at body size in grey. They need the contrast fix too: `#838383` is 3.7:1.
- The pixel mark, the pixel glyphs as a style, the seasonal hat and snow.
- The countdown numbers on Writing.
- The newsletter field. Production has no field.
- The blur in the arrival. Passes and pictures assembles by scene; a blur on every block would be a second motion language (as for Noé).

## 6. Where a row grammar crosses into "ruled indexes and ledger lists"

The contract's "What this design avoids: 1" names two things, and this source shows they are separate.

- **Ruled index:** rows held apart by lines. Jakub's rows have none. No border, divider or outline runs between them, so this source gives no evidence for rewriting the "ruled" half of the rule. The map's known conflict (Atelier's pale dividers) stays where it was.
- **Ledger list:** rows held apart by alignment, with a value column flush right in tabular figures, every row identical. The Writing list is exactly that: ten titles flush left and 10, 09 … 01 flush right across 644 px. The project list is the same shape with words for values.

For Things I make the line sits here:
- **Over the line:** the year (or any figure) flush right at the frame's far edge, in tabular figures, in a run of identical rows with no picture. At production's 1216 px frame that puts a name and its year about 1,000 px apart: a ledger, whatever the line weight.
- **Inside the contract:** the year kept within the words' own column (production's 389–493 px words column), each row led by its own picture, three rows rather than ten, and no numbering. The row grammar (two parts, one size, hover in place) carries without the ledger.

So the "ledger" half of the rule holds against this source as written. Only a pale divider, if Elias wants one, needs the rewrite.

## 7. What repeats the earlier sources and what is new

**Repeats:**
- **Type:** one grotesk at two weights, and nothing above 24 px (Atelier 18, Noé 18, Timothy 15). A name and what describes it set at one size, told apart by weight and ink.
- **Gaps:** the heading gap far below the section gap (all four sources, from 3.2× to 8×).
- **Lines:** one border value (all four). No shadow at all, as at Atelier.
- **Inks with fixed jobs:** three, as at Noé and Timothy, with no colour on words at rest, as at Timothy.
- **Arrival:** blocks rise 8 px once, staggered (100 ms here; 50 at Atelier, 200 at Noé, 70 at Timothy), out of a blur as at Noé (8 px here, 4 there).
- **Hover:** colour only, nothing moves (all four).

**New against all three:**
- **Most words are in the full ink.** 69% here, against 17–36% elsewhere, because nearly every word is a link. The rule is the same ("ink means you can press it"); the share follows the content.
- **Weight 450.** The emphasis weight sits between regular and medium.
- **No radius anywhere** and no container of any kind: no tile, plate, frame or strip around a row (Noé frames tiles, Atelier plates pictures, Timothy rounds tiles at 6).
- **Instant hover** on rows and links (0 ms, against 120–200 ms elsewhere), with only the grey link and the field easing over 200 ms.
- **A mark in the gutter**, outside the column, for links that leave the site.
- **Underlines that exist only under the pointer** for names inside running text.
- **The most extreme heading ratio**: 8×.
- **Identities as marks at text size**, inside the line, not beside it.
- **Seasonal dress-up** as the page's only colour.

## 8. The same counts as production

Production, Atelier, Noé and Timothy values are from their notes (homepage, 1440 × 900; Timothy in dark). The Jakub column is this probe and outline, in light; dark gives the same counts.

| Measure | Jakub Krehel | Timothy Maarv | Noé Chagué | Atelier | eliasb.dev |
|---|---|---|---|---|---|
| Type styles in use | 4 (7 counting ink) | 5 at rest | 10 | 8 | 41 |
| Distinct font sizes | 2 (18, 24) | 2 | 6 | 5 | 18 |
| Weights | 2 (400, 450) | 2 | 2 | 2 | 4 |
| Largest text ÷ body | 1.33 (24 ÷ 18) | 1.0 | 1.1 | 1.1 | 4.9 |
| Type styles on one screen | 4, 2 on its two screens | 5, 0, 1 | 8, 4, 1 | 3 (6 at most) | 8 (11 at most) |
| Font sizes on one screen | 2, 1 | 2 | 3 | 3 | 6 |
| Ink levels in page words | 3 (two greys 1.33:1 apart) | 3 | 3 | 2 | 3 |
| Share in the full ink | 69% | 17% | 36% | 18% | 38% |
| Share in soft inks | 31% (22% label + 8% soft) | 83% | 64% | 78% | 55% |
| Accent in words at rest | 0% | 0% | ≈ 0.4% | 2.5% | 7.1% |
| Distinct border values | 1 (1px `#e8e8e8`) | 1 | 1 | 1 | 8 |
| Line values including underlines | 3 at rest (4 with the hover underline) | 1 | 2 | 5 | 13 |
| Distinct radii | 0 (4 on the focus ring only) | 8 | 10 | 3 | 15 |
| Distinct shadows | 0 | 7 | 3 | 0 | 16 |
| Section gap ÷ heading gap | 8 (96 ÷ 12) | 3.2 | 5.3 | 4 | 2.5 |
| Section gap ÷ gap between items | 12 (96 ÷ 8 between rows' text) | 1.6 | 2.7 | 2.7 | 1.2 (0.64 at 390) |
| Between items ÷ inside an item | 0.5 (8 ÷ 16, horizontal) | 2.0 | 1.5 | 3 | 7.1 |
| Section gap ÷ gutter | 4 (phone, 96 ÷ 24) | 1.6 | 2.7 | 4 | 2.5 |
| Page length at 1440 × 900 | 1.9 screens (2.0 at 390) | 2.3 | 2.4 | 2.7 | 10.0 |

## 9. What only works in a narrow single column

- **Headings at body size in grey.** In one 644 px column, sections arrive one after another and a grey 18 px word is enough to name the next one. Beside 600–800 px pictures in a staggered layout it would disappear, and the cold read ([#633](https://github.com/3ixas/eliasb.dev/issues/633)) shows first-time readers find their way by the section headings.
- **Labels flush right at the column's far edge.** Across 644 px the eye travels about 400 px from name to label. Across production's frame it would be about 1,000 px, and the list becomes the ledger of section 6.
- **A page made only of rows.** It is 1.9 screens and has no pictures. Its calm comes partly from having so little to arrange.
- **No visible headline.** The `h1` is hidden and the mark stands in for the name. Passes and pictures opens on its line as the `h1`, which has to say what the site is about.
- **24 px as the largest size.** Fine when the opening sentence is the only large thing. Production's opening line and picture names carry the first screen.

What survives a wide layout: the two-part row, its states and the gutter mark, the ink jobs, one underline grammar, no frames around small identities, and the heading gap as a fraction of the section gap.

## Canvas contents

13 pieces:
- Source.
- Palette (light, and dark measured live).
- Fonts.
- Type scale (seven styles with their jobs).
- Spacing (between against inside, and the ratio).
- Lines (the one border, three underline grammars, the focus ring, and the absence of shadows, radii and rules).
- Signature: the opening, with an original pixel monogram, the two-tone sentence with a pixel glyph inside it, and the row of links. The monogram shakes under the pointer.
- Layout (the 644 px column centred in 1440, at 50%).
- List row (rest, pointer and focus in light; rest and pointer in dark).
- Link (in the opening, in the sentence and in grey, with their states).
- Input (the field on one rule with a text button, rest and focus).
- Motion (the arrival: 8 px, 8 px blur, 100 ms per step, 30 ms between links).
- Application.

All copy outside Source and Application is invented. The pixel monogram and glyphs are original shapes in the source's mark style; the source's own mark and glyphs appear only in the Source piece.

The Application piece is Things I make's other three projects and the archive link, from the copy deck and `src/content/projects.ts`, newest first as `projectIndex` orders them:
- "Things I make", the heading.
- "Home Secretary · A household coordination prototype, built for coursework. · 2026".
- "Risk Event Tracker · A tested C# Web API for managing risk events. · 2025".
- "Ask Professor Past · History you can talk to. Version 1; I'm rebuilding it. · 2025".
- "Everything I've built (6)", with the true count, and its arrow beside it, not underlined.

Each row's picture is a 48 × 32 crop of the project's own screenshot from `public/work/`, inlined as a WebP `data:` URI (0.3–1 KB each) and shown at 24 × 16. Ask Professor Past uses `projects.ts`'s own crop point (the professor's portrait); Home Secretary is cropped to its green Add event button and Risk Event Tracker to its code block, because their `projects.ts` crops land on pale form fields at this size. Each row keeps its sr-only "opens github.com in a new tab". It uses only this source's values and rules:
- **The heading:** 18/29.25 450 in the label grey, 12 above the rows.
- **The rows:** the picture at 0.85em, 0.2em before the name; the name 450 in ink; the line 400 in the soft grey at the same size, flowing after it; the year flush right in the label grey, tabular. Rows are 4 px padded with no gap and no rule.
- **The states:** at once under the pointer, the year turns ink, the name gains its `#6f6f6f` underline and a ↗ appears 22 px outside the column; focus is the 2px ring at offset 2, radius 4, with the ↗ shown.
- **The archive link:** the grey link, `#838383` on a `#d9d9d9` underline at offset 3, turning ink over 200 ms.

What it shows, besides the values: Elias's lines are sentences, not one-word labels, so each row wraps to two lines (66 px) and the 37 px rhythm does not survive. The source's row grammar depends on short labels. Carrying it means shorter lines (the homepage already shortens Home Secretary's), or rows that let the line wrap under the name by design rather than beside a flush-right year (detail 1).

`check` reports no problems and no warnings. I compared the Signature, Layout, List row, Lines and Link shots with the source's capture and the 2× state shots, and checked the Application against the six rules one by one.

## Not covered or not verified

- **Other pages.** The writing articles, Notes and Ask, which the October review opened, were not re-read. Their demos, the concentric-radius article and the agent are not measured here.
- **The mark's button.** It is named "Switch the festive mark" and carries `data-festive="flurry"`. I did not press it, so what it switches to (another seasonal state, or the plain mark) is not verified. The hat's twinkle on hover (`festive-twinkle`, 1.2 s) is from the CSS.
- **The field's submit states.** The 1px ink line under the field that scales from the left, the disabled button (`#838383`), and the sr-only status message were read from the markup and CSS. Nothing was submitted.
- **The tooltip.** A 14/20 tooltip on paper with the site's 1px ring shadow is defined in the CSS. I saw none on the homepage and did not search for its trigger, so it is left out of the counts.
- **`ss03` in Google's Inter.** The source loads its own Inter Variable with `ss03` on by default. The canvas sets `ss03` on Google's Inter; whether Google's build keeps that set was not checked, so quotes and commas may differ slightly (marked ≈ in the header).
- **Underline thickness.** Underlines are `auto`, which Inter resolves to about 1px at 18 px. I did not read the font's own underline metrics.
- **Touch.** Hover is behind `@media (hover: hover)`. Touch, and whether a tap on a row shows the gutter arrow, were not tested.
- **Glyph and mark artwork.** The pixel glyphs and the mark were inspected from 5× and 8× crops of the capture. Their exact grids are in the page's SVG, which I did not copy.
- **The production comparisons** in sections 5 and 6 use the production note's numbers, `src/app/things.css`, `src/app/parts.css` and `DESIGN.md`. None of the proposed values were tried on the rendered site, and the contrast of the label grey's replacement on `--page` was not calculated beyond noting that `--muted` is 5.5:1.
