# What makes Timothy Maarv's site feel calm?

Research for [#637](https://github.com/3ixas/eliasb.dev/issues/637) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It sets out what the site's calm is made of, in measured values, so it lines up with Atelier ([`calm-atelier.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)), Noé Chagué ([`calm-noe-chague.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-noe-chague/docs/research/calm-noe-chague.md)) and production ([`calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)). It is evidence for an options round. It changes nothing in `DESIGN.md` or the copy deck.

**Source:** https://timothymaarv.me/, the homepage. I measured it on 14 December 2026 between 01:07 and 01:20 UK time, at 1440 × 900 and 390 × 844, in dark and light. The instrument was the pilot's: extract-taste's reviewed `measure.mjs site` (commit `9cbc21e`), plus a copy of the Noé probe adapted to this site's tokens. The copy is in `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/probe-timothy-maarv/`:

- `probe.mjs`: full tallies.
- `outline.mjs`: computed boxes, spacing and type, under reduced motion.
- `states.mjs`: each control at rest, under the pointer, pressed and focused, with 3× shots and timings sampled every 30–150 ms.
- `css.mjs`: the site's whole stylesheet (`site.css`, 260 rules), which gives the exact values the probes confirm.

**Starting point:** the 25 October 2026 review (`~/.agents/handoffs/eliasb.dev/2026-10-25-reference-review/02-timothy-maarv.md`).

**Canvas:** `docs/review/2026-12-13-calm-references/taste/timothy-maarv/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **The calm comes from a still page with everything lively held back until someone acts.** At rest the page is a dark sheet in a darker room, two sizes (14 and 15 px), two weights and three greys:
  - `#bfbfbf` for prose: 72% of the words.
  - `#ffffff` for the name, links, the chosen tab and one phrase: 17%.
  - `#a3a3a3` for the role, the other tab and the footer: 11%.

  The page has one border value (the sheet's 1px side edges), no underlines, and no colour on words. Its one accent, `#5ffb00`, appears at rest only as the chosen tab's 8 px dot.
- **All the character is in controls, each with its own local feedback.** A green pill grows from the point where the pointer enters a link (260 ms). The email rolls up to "click to copy email" and then to "copied to clipboard" inside its own 24 px line (450 ms), while a check draws itself. The tab dot hops in an arc to the chosen tab (300 ms). A light switch with seven layered shadows springs past its rest angle and settles (160 ms). Each one answers where the hand is and leaves the rest of the page still.
- **Five details carry to passes and pictures** (details in section 5):
  1. Feedback inside the control's own footprint.
  2. The accent only under a press or a pointer.
  3. One marker that travels to the chosen item.
  4. A spring on press.
  5. Over one picture, its neighbours dim to half.
- **Only in a narrow column:**
  - A 14 px name as the only headline.
  - Nothing above 15 px.
  - The switch as the header's only control.
  - Twelve stacked tiles on a phone (5.9 screens).
  - Two tabs that swap the whole collection.

  The quiet at rest, the single accent and the local feedback do not depend on the column.

## 1. What changed since 25 October

The October review sampled values at 1280 × 720. Measured now:

| October said | Now, measured | Change |
|---|---|---|
| Light and dark themes; a new tab kept the light state used earlier | Dark is the default in a fresh browser, even when the system asks for light (`data-theme="dark"` with `prefers-color-scheme: light`). The switch writes `theme: light` to `localStorage` | Measured: dark first, and light only by choice |
| Intro about 510 px wide from x ≈ 380 at 1280; gallery about 943 px, tiles about 306 square with 12 px gaps | `main` is 650 px at most with 64 px padding, so the text is 522 px and the paragraphs 510. The gallery is `650 × 1.45` = 943 px, 3 × 306 tiles, 12 across and 40 between rows | Unchanged; the row gap is now known |
| Diatype; name and role 14 px; biography 15/24 | Diatype 400/500: name 14/14 500, role 14/14 400, prose 15/24 400, tabs and footer 15/15 | Unchanged; line heights now known |
| Sampled light inks ≈ `rgb(92)`, `rgb(123)`, `rgb(23)`, backdrop ≈ `rgb(247)` | Exactly the tokens: `--paragraph-color #5c5c5c`, `--secondary-color #7b7b7b`, `--primary-color #171717`, `--backdrop #f7f7f7`, sheet `#fff`. Dark: `#bfbfbf`, `#a3a3a3`, `#fff` on `#121212` in `#050505` | Confirmed as exact values |
| The playful phrase reacts with small particles and broken lettering when activated | Pointing at the phrase hides the cursor and shows a drawn wand, with sparkling dust and a colour beam sweeping the words on a 1.9 s loop (`mw-beam`). A press adds a 1.1 s burst from the press point (`mw-burst`) | Rebuilt as a wand |
| Clicking the email turns it into a bright green pill with a check | Under the pointer a green pill grows from the entry point and the address rolls up to "click to copy email". A press rolls it to "copied to clipboard" and draws a check; the accessible name becomes "info@…, copied to clipboard". A shake animation exists for a failed copy | Feedback now starts before the press |
| The active tab has a tiny green dot | The dot hops between tabs: it travels 125 px in about 300 ms and rises 21 px at about a third of the way | Movement measured |
| Tiles show a technical grid and "Constructing" while media loads | Still true: dashed lines draw in (520 ms, 45 ms per line), then undraw (340 ms) once the video arrives, which fades in over 320 ms after 120 ms | Measured |
| Not seen | Over a tile the others dim to 50% (320 ms) and the cursor becomes a 30 px green disc with an eye. Links carry a magnetic green pill. The switch has wobbling, loose, broken and falling states with a dropping screw and a small "fix" link (CSS only; I did not trigger them) | New, or not recorded in October |

Page height: 2,033 px at 1440 (2.3 screens) and 5,007 px at 390 (5.9 screens).

## 2. How it was measured

- **`measure.mjs site`** ran once, with one headless Chromium and `CHROME_PATH` set to the headless shell, as in the pilot's section 2. It took 38 s and wrote its output to `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-timothy-maarv/`. The digest hit none of its caps here: 8 type entries, 3 inks, 1 border, 7 radii and 5 shadows. It warned that 100% of the first screen is "canvas, video or iframe": that is the fixed grid canvas behind the sheet, not the content.
- **The probe** is the Noé probe with the site's token list (`--backdrop`, `--bg`, `--page-edge`, `--tile`, `--primary-color`, `--secondary-color`, `--paragraph-color`, `--highlight-color`). "Page" counts words on the room or the sheet; "paper" would be the tile, and no words sit on one. For light, the probe sets `localStorage.theme = "light"` and reloads, which is what the switch does.
- **The runs:** 1440 dark, 1440 light, 390 dark and 390 light, one Chromium at a time. 21 of 45 text elements were visible; the other 24 are the tiles' "constructing" and number notes, which are at opacity 0 once the videos have loaded. The probe's reload step was timing-sensitive and failed with "Invalid parameters" on some runs; the runs that completed are the ones reported.
- **Geometry** comes from `outline.mjs` under `prefers-reduced-motion: reduce`.
- **States** come from `states.mjs` in dark at 1440, with real pointer and key events over CDP and clipboard permission granted.

## 3. Feels and rules (the canvas header)

```
Feels:  a dark sheet in a darker room; two sizes and three greys; all the character waits under the pointer
Rules:  - Ink #fff / #bfbfbf / #a3a3a3 on a #121212 sheet in a #050505 room: 72% of the words are #bfbfbf, 17% white
        - Diatype 400/500 at 15/24 for prose, 14/14 and 15/15 for labels: 5 styles in 2 sizes; 500 marks only a name and one phrase
        - Words in a column ≈ 39% of the sheet; pictures 1.45× wider, 3 square tiles 12 apart and 40 between rows
        - Sections 64 and 96 apart, 20 from the tabs to the tiles, 40 from name to prose: section gap ≥ 3.2× the heading gap
        - One line: the sheet's 1px #262626 edges; no borders or underlines on words; depth only on the switch (a 6-layer shadow)
        - One accent #5ffb00, only under a press or pointer: a pill grows from the pointer in 260 ms, a dot hops in 300 ms
Swaps:  Diatype → Inter (Diatype is a licensed Dinamo face); the source's mono is the system ui-monospace, kept
Avoid:  sizes above 15, a second accent, colour at rest, borders or underlines on words, shadows on anything but the one object
```

## 4. Exact values

All values are live at 1440 × 900 in dark unless a row says otherwise. Light changes only the token values.

### Type styles and their jobs

| Style | Family · weight · size/line · tracking · ink | Job | Characters |
|---|---|---|---|
| Prose | Diatype 400 · 15/24 · 0 · `#bfbfbf` (light `#5c5c5c`) | The three paragraphs | 442, including the handle and email |
| Phrase | Diatype 500 · 15/24 · 0 · `#fff` | One phrase in the second paragraph, the wand's target | 45 |
| Link in prose | Diatype 400 · 15/24 · 0 · `#fff` (light `#171717`) | The handle and the email; no underline | (in Prose's count) |
| Tab | Diatype 400 · 15/15 · 0 · `#fff` chosen, `#a3a3a3` not | "Selected work", "Projects" | 52, with the footer |
| Footer link | Diatype 400 · 15/15 · 0 · `#a3a3a3` → `#fff` | Four links with a 14 px arrow, 24 apart | (in Tab's count) |
| Name | Diatype 500 · 14/14 · 0 · `#fff` | The handle, lowercase, top left | 12 |
| Role | Diatype 400 · 14/14 · 0 · `#a3a3a3` (light `#7b7b7b`) | Under the name, 8 apart | 26 |
| Project name | Diatype 500 · 14/14 · `#fff` | Second tab only, 16 under its picture (the same style key as Name) | 5 names |
| Project line | Diatype 400 · 13/20 · `#a3a3a3` | Second tab only, 4 under the name | 5 lines |
| Viewer caption | ui-monospace 400 · 11/16 · +0.06em · caps · `#a3a3a3` | Title and count in the open viewer | (viewer only) |
| Placeholder note | ui-monospace 400 · 9 · +0.12em · caps · white at 32% | "constructing" and a number while a tile loads | 24 notes, gone once loaded |

At rest the homepage shows 5 styles in 2 sizes (14 and 15). The second tab adds one (13/20) and the viewer one; the placeholder notes appear only while loading. Nothing is larger than 15 px. The 13, 11 and 9 px styles are below Elias's 13 px floor or on it.

### Gaps between sections against gaps inside

| Gap | Value | Source |
|---|---|---|
| Room around the sheet | 48 (24 under 1024, 8 under 768) | `--page-gutter` |
| Sheet padding | 64 (24 under 768) | `.main { padding: 64px }` |
| Name to role | 8 | `.title { margin-top: 8px }` |
| Name and role to the prose | 40 | `.description { margin-top: 40px }` |
| Paragraph to paragraph | 24 (one empty line at 15/24) | `descriptionWrapper { gap: 24px }` |
| **Prose to the tabs** | **64** | intro `padding-bottom: 16` + work `margin-top: 48` |
| **Tabs to the first tile** | **20** | `.grid { margin-top: 20px }` |
| Between tiles | 12 across, 40 between rows (8 and 32 at 390) | `.grid { gap: 40px 12px }` |
| Second tab: between projects; picture to name; name to line | 32 down, 16 across; 16; 4 | `.projects { gap: 32px 16px }`, `.project { gap: 16px }`, `margin-top: 4px` |
| **Last tile to the footer links** | **96** | `.contact { padding: 96px 6px 24px }` |
| Between footer links | 24 | `.links { gap: 24px }` |

**Ratios.**
- Section 64 : heading 20 = **3.2**; the footer break 96 : 20 = 4.8.
- Section 64 : between rows of tiles 40 = **1.6**.
- Between rows 40 : across 12 = **3.3**, so the tiles read as rows.
- Between projects 32 : picture to name 16 = **2.0**.
- Section 64 : the text's inset from the screen edge on a phone (8 + 1 + 24 + 6 = 39) = **1.6**.

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Sheet edges | 1px solid `#262626` on `#121212` (light `#ebebeb` on `#fff`), 1.24:1 | Left and right of the sheet only: the one border on the page (×2) |
| Room grid | A canvas grid of ≈ 30 px cells, ≈ `#0d1209` (a near-black green) at 70% opacity, faded out over 72 px at each side and 120 px at top and bottom | Only in the room outside the sheet; hidden under 768 px. Colour read from a 6× crop |
| Tiles | none | Pictures sit on `#2b2b2b` at radius 6, with no border, ring or shadow |
| Focus | 2px solid `#5ffb00`, offset 4, radius 2 | Every link, tab and button; on the switch, a 2px sheet-coloured gap then a 1.5px green ring outside its shadow |
| Placeholder lines | 1px dashes, 6 on and 5 off, white at 18%, under a radial mask | Across a tile while its video loads |
| Underlines | none on words | The handle and email are white without an underline. The only underline is the hidden "fix" link for a broken switch: 12 px, `#a3a3a3`, offset 4, turning green on hover |
| Shadows | 7 recipes, all on the light switch | The plate's shell: `inset 0 1px .5px #ffffff1a, inset 0 1px 2px #ffffff30, inset 0 -1px 0 #00000080, 0 12px 12px -9px #00000070, 0 24px 24px -14px #00000060, 0 0 8px #00000060`. Plus the inner bevel, the well, the paddle face, two screw holes, two screws and their slots. Two blurred spans (1.5 and 2.5 px) cast the paddle's shadow |
| SVG strokes | 1.5px `#a3a3a3` (footer arrows, ×4) and 1.5px `#fff` (copy icon, ×3) | |

**Radii:** 8 values. Five belong to the switch (4.5 plate, 2.5 bevel, 1 well, 50% screws, 2/2/1.5/1.5 paddle). The other three are 6 (tiles), 999 (link pills) and 100% (the dot).

### Colour and motion

- **Dark (the default):**
  - Room `#050505`, sheet `#121212`, tile `#2b2b2b`, edge `#262626`.
  - Prose `#bfbfbf` at 10.2:1 on the sheet, faint `#a3a3a3` at 7.4:1, ink `#fff` at 18.7:1. The two greys are only 1.37:1 apart.
  - Accent `#5ffb00` at 13.6:1 on the sheet; words in a green pill are `#0a0a0a` at 14.4:1.
  - By area at 1440: room 6.5%, sheet 55%, tiles 37%.
- **Light (after the switch):** room `#f7f7f7`, sheet `#fff`, edge and tile `#ebebeb`, ink `#171717` 17.9:1, prose `#5c5c5c` 6.7:1, faint `#7b7b7b` **4.2:1**. The green stays `#5ffb00`, at **1.37:1** on white: the light theme's focus ring and tab dot fail the 3:1 that WCAG 2.2 asks of non-text marks. Light keeps every count and share.
- **The theme change** is instant: the body's transition has no duration, so the page swaps in one frame. Only the paddle moves. Pressing tilts it 10° with the plate at 0.97. Letting go springs it to the other side on `cubic-bezier(.34, 1.56, .64, 1)` over 160 ms: from −28° to +26°, overshooting to about 30° first.
- **Under the pointer** (hover rules only apply to fine pointers):
  - Links: a `#5ffb00` pill (`::before`, radius 999, 10 × 4 px past the words) scales from 0 to 1 over 260 ms on `cubic-bezier(.2, .8, .2, 1)`, from the pointer's entry point (`--ox`, `--oy`). The words turn `#0a0a0a` in 150 ms, and the pill leans about 4 px toward the pointer.
  - Email: the line rolls up one line (`translateY(-100%)`) in 450 ms on `cubic-bezier(.65, 0, 0, 1)` to the hint. A press rolls it to −200% ("copied to clipboard"), slides the icon to a check in 280 ms, and draws the check in 180 ms after 100 ms. The copied state holds until the pointer leaves. On touch, the hint is skipped and the first roll goes straight to copied.
  - Tabs and footer links: colour only, 150 ms.
  - Gallery: the other tiles go to 50% opacity in 320 ms. The cursor becomes a 30 px green disc with an eye, which clips open on `cubic-bezier(.75, 0, .25, 1)` over 400 ms.
- **The tab dot:** an 8 px `#5ffb00` circle moves 125 px to the other tab in about 300 ms, rising 21 px about a third of the way (sampled every 33 ms). The sampled curve is ease-out; the arc is drawn by script, not CSS.
- **Arrival:** blocks run `enter` once (opacity 0.01 → 1, 8 px up, 400 ms, `cubic-bezier(.2, .8, .2, 1)`), 70 ms apart by `--stagger` (1 to 5). Tiles follow 40 ms apart.
- **What moves by itself afterwards:** nothing, until a pointer arrives. The wand's beam loops only while the pointer is over the phrase.
- **Reduced motion** turns off every transition and animation above. The placeholder notes show still, and the wand's phrase keeps a static four-colour gradient.

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, not the source's identity: no switch, no green, no wand, no dark default. Each fits the map's fixed identity (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes, off-centre placement) and is a candidate for an options round, not a decision.

1. **Feedback inside the control's own footprint.** The email answers in place: its own 24 px line rolls to the hint and then to "copied", the icon becomes a check, and the accessible name changes with it. Nothing pops up elsewhere and nothing below moves.
   - **Where it applies:** controls that confirm something. Run again, New seed and a counted find in the receipt ("{3} of 7 found") could roll their own words one line instead of swapping them or showing feedback elsewhere.
   - **Value:** a window one line tall, a 450 ms roll on `cubic-bezier(.65, 0, 0, 1)`, a 180 ms check after 100 ms, and the result in the control's accessible name. Reduced motion swaps the words without the roll.
2. **The accent only under a press or a pointer.** At rest, no word on this page is green. The accent appears where a hand is: under a link, on focus, in a selection, and as one dot that marks the chosen tab.
   - **On passes and pictures:** cobalt is 7.1% of the homepage's words at rest. The cold read ([#633](https://github.com/3ixas/eliasb.dev/issues/633)) found the cobalt "products of my own." read as a link.
   - **What to carry:** cobalt at rest only on what can be pressed, and on press or focus otherwise. Prose that is not a link goes back to `--ink`.
   - **Value:** 0% accent in words at rest (the source); production is 7.1%.
3. **One marker that travels to the chosen item.** The tab dot does not reappear in place: it hops to the new tab in an arc, so the eye follows the choice.
   - **Where it applies:** Off the clock's training week, where the chosen day is now a filled tile. One mark moving between days would show the change of day without repainting the week. The Application piece shows this with Elias's week.
   - **Value:** an 8 px mark, 300 ms ease-out, rising 21 px at a third of the way. It jumps without the arc under reduced motion, and the heading that says the day carries the meaning.
   - **Note:** colour cannot carry the choice alone. The source pairs the dot with the tab's ink changing from `#a3a3a3` to `#fff`.
4. **A spring on press.** The switch plate presses to 0.97 on `cubic-bezier(.34, 1.4, .64, 1)` over 180 ms, and the paddle overshoots about 4° on `cubic-bezier(.34, 1.56, .64, 1)` over 160 ms. A press feels like a press, and the page around it stays still.
   - **Where it applies:** pressable things that already have a physical reading: the training days, the flag scene's switch, the receipt's sockets, Run again, the header pills.
   - **Value:** scale 0.97, 160–180 ms, overshoot 1.4–1.56; off under reduced motion.
5. **Over one picture, its neighbours dim to half.** With a fine pointer over a tile, the other tiles fall to 50% in 320 ms. The picture under the pointer gains focus by subtraction, not by growing or moving.
   - **Where it applies:** the rows in Things I make and Off the clock's blocks. Pictures with their own light and cast shadow by contract should not lift on hover, and this needs no lift.
   - **Value:** opacity 0.5, 320 ms `cubic-bezier(.2, .8, .2, 1)`, fine pointers only. Dimmed words must still meet 4.5:1 while dimmed, or the dim applies to pictures only.

Not carried:
- The dark default and the room-and-sheet frame. Production's ground is `--page`, light first.
- The green, the custom cursor, the wand and the hidden cursor over the phrase.
- The light switch as an object. Production already has its theme control, and the October review warned against copying the switch as a signature.
- The 14–15 px ceiling.
- The 9 and 11 px mono notes.
- The placeholder grid, which needs video tiles to justify it.

## 6. What repeats Atelier and Noé Chagué and what is new

**Repeats both:**
- **Type:** one grotesk at 400 and 500, nothing above 18 px (here 15), and a name and its role at one size, told apart by weight and ink.
- **Ink:** most words in a grey. Here 83% across two greys; Atelier 78%; Noé 64%.
- **Lines:** a single border value, and pictures on plates with no border (Atelier's plates, Noé's frames, Timothy's tiles at radius 6).
- **Hover:** colour only on text links and tabs (150 ms here, 120–200 at Atelier, 200 at Noé).
- **Arrival:** blocks rise 8 px once, staggered (70 ms here, 50 at Atelier, 200 at Noé).
- **Gaps:** a heading gap much smaller than the section gap: 3.2× here, 4× at Atelier, 5.3× at Noé. Production's is 2.5×.

**New against both:**
- **Character placed only in interaction.** Atelier and Noé stay quiet when touched. Here every control has designed rest, pointer, pressed, done and focus states with their own timings.
- **The accent as a state colour, not a page colour.** It is absent from words at rest.
- **Depth spent on a single object**, the switch with seven shadow recipes, where Noé spends one recipe across every small object and Atelier spends none.
- **A frame drawn without crowding the content:** the sheet's two 1px edges and a grid only in the margins.
- **A marker that travels, and dimming as hover feedback.**
- **Loading made visible as construction**, with the tile's geometry reserved from the first frame.
- **Two widths in one page:** words in a 522 px column and pictures at 1.45× that. Production already does this (words at 389–493, pictures at 596–803), so it confirms the current layout rather than adding to it.

## 7. The same counts as production

Production, Atelier and Noé values are from the production note and the Noé note (homepage, 1440 × 900, light). The Timothy column is this probe (dark at 1440; light gives the same counts).

| Measure | Timothy Maarv | Noé Chagué | Atelier | eliasb.dev |
|---|---|---|---|---|
| Type styles in use | 5 at rest (8 with the second tab, the viewer and the placeholders) | 10 | 8 | 41 |
| Distinct font sizes | 2 (14, 15); 5 with the rest | 6 | 5 | 18 |
| Weights | 2 (400, 500) | 2 | 2 | 4 |
| Largest text ÷ body | 1.0 (15 ÷ 15) | 1.1 | 1.1 | 4.9 |
| Type styles on one screen | 5, 0, 1 on its three screens (5 on the first) | 8, 4, 1 | 3 (6 at most) | 8 (11 at most) |
| Font sizes on one screen | 2 | 3 | 3 | 6 |
| Ink levels in page words | 3 (two greys 1.37:1 apart) | 3 | 2 | 3 |
| Share in the full ink | 17% | 36% | 18% | 38% |
| Share in soft inks | 83% (72% + 11%) | 64% | 78% | 55% |
| Accent in words at rest | 0% | ≈ 0.4% (a three-letter badge) | 2.5% | 7.1% |
| Distinct border values | 1 (1px `#262626`) | 1 | 1 | 8 |
| Line values including underlines | 1 | 2 | 5 | 13 |
| Distinct radii | 8 (3 outside the switch) | 10 | 3 | 15 |
| Distinct shadows | 7, all on one object | 3 | 0 | 16 |
| Section gap ÷ heading gap | 3.2 (64 ÷ 20) | 5.3 | 4 | 2.5 |
| Section gap ÷ gap between items | 1.6 (64 ÷ 40) | 2.7 | 2.7 | 1.2 (0.64 at 390) |
| Between items ÷ inside an item | 2.0 (32 ÷ 16, second tab) | 1.5 | 3 | 7.1 |
| Section gap ÷ gutter | 1.6 (phone, 64 ÷ 39) | 2.7 | 4 | 2.5 |
| Page length at 1440 × 900 | 2.3 screens (5.9 at 390) | 2.4 | 2.7 | 10.0 |

## 8. What only works in a narrow single column

- **A 14 px name as the only headline.** The page has no heading larger than its prose. It works for a 2.3-screen page whose first screen is all introduction. It would not tell a first-time reader what a 9-screen homepage is about (the map's cold read).
- **Nothing above 15 px.** The column holds about 70 characters a line, with nothing beside the words. Beside pictures in a 1216 px frame, passes and pictures needs its Newsreader headings and opening line to be read at a glance.
- **The switch as the header's only control.** There is no navigation; the column is the whole site. Passes and pictures has five sections and a header with links.
- **Twelve stacked tiles on a phone.** At 390 the grid becomes one column, and the page grows to 5.9 screens of pictures with no words between them. October already flagged this.
- **Two tabs that swap the whole collection.** That suits two short sets under one introduction. On a long page, a tab would hide the sections a reader scrolls for.

What survives a wide layout: the quiet at rest (one accent, no underlines, one line value), feedback inside each control, a travelling marker, a spring on press and dimming on hover. The two-width relation also survives: it is already how production sets words beside pictures.

## Canvas contents

14 pieces:
- Source.
- Palette (dark, and light after the switch).
- Fonts.
- Type scale (eleven styles with their jobs).
- Spacing (between against inside, and the ratio).
- Lines (the sheet's edges, the room's grid, tiles, focus, the placeholder lines, the only shadows, and the absence of underlines).
- Signature: the light switch, rebuilt in CSS from the site's own variables. It is pressable at 1:1 and shown again at 3×, and it switches the piece between dark and light.
- Layout (the sheet in the room at 50%).
- Copy control (rest, pointer, copied and focus, plus a live one).
- Link (the magnetic pill and the footer).
- Tabs (rest, over, mid-hop and focus, plus a live one).
- Card (picture tiles constructing, loaded and dimmed).
- Motion (the entrance and the phrase's beam).
- Application.

All copy outside Source and Application is invented.

The Application piece is Off the clock's training week and the book, in the source's dark values. Its words are from the copy deck and `src/content/stretch/off-the-clock.ts`:
- "Today's workout", which becomes "{Day}'s workout" when another day is chosen.
- The session ("Upper body gym").
- "My training week" as the group's name, with the seven days and cues.
- "Out on a run, central London." under the photo.
- The book as production showed it on 14 December 2026: "A Game of Thrones", "Now reading", "George R.R. Martin".

The running photo is production's own (`public/signals/running-central-london.webp`), resized to 360 × 480 and inlined as a 23 KB WebP `data:` URI. The book is drawn in the switch's materials and shadow, not the live cover (see below). It uses only this source's values and rules:
- **The heading pair:** the heading at the name's 14/14 500, and the session at the role's 14/14 400, 8 apart.
- **The week:** 40 below, as tabs at 15/15. Each day is a radio that can be pressed (spring 0.97), reached with the arrow keys, Home and End, and is marked by the 8 px dot hopping to it. Today is set in 500.
- **The pictures:** 64 below, two 1:1 tiles at radius 6 and 12 apart, which dim each other to half under a pointer.
- **The words under them:** the project name and line styles (14/14 500 and 13/20).

`check` reports no problems and no warnings. I compared the Signature, Copy control, Tabs, Card and Layout shots with the source's capture and the state shots, and checked the Application against the six rules one by one.

## Not covered or not verified

- **The live book cover.** Production shows Goodreads's cover for the current book. I did not inline that cover: it is the publisher's artwork, not Elias's picture. The canvas draws a plain book instead. The film block was not built.
- **The switch's broken states.** Wobbling, loose, broken (with a dropping screw), falling and the "fix" link were read from the CSS. I did not trigger them, so how many flips break the switch, and whether the fix link restores it, is not verified.
- **The wand's dust and burst.** I captured shots at 250 ms and 750 ms after a press. The particle system runs in script, and I did not trace its timings beyond the CSS keyframes (beam 1.9 s, burst 1.1 s, appear 300 ms).
- **The viewer (lightbox).** It was not reopened. Its values are from the CSS: backdrop sheet colour at 72% with a 5 px blur, a 220 ms fade, a panel scaling in from 0.97 over 320 ms, the 11/16 mono caption and a magnetic close button. Keyboard behaviour (arrows, Escape, focus return) is as October recorded it.
- **The second tab, "Projects",** was opened at 1440 dark for its geometry and type. Its work-in-progress stamp and hover were not examined, and it was not measured at 390.
- **The tab dot's curve.** The arc and its 300 ms come from sampled positions. The script's own easing was not read, so the canvas's `cubic-bezier(.3, .7, .3, 1)` with a 21 px rise is an approximation (≈).
- **The room grid's colour** (≈ `#0d1209`) was read from pixels; the canvas draws it in script, not in CSS. Its cell size (≈ 30 px) is read from a crop.
- **Touch and the hint.** CSS skips the copy hint on coarse pointers. I did not test touch, swipe in the viewer, or the wand on touch.
- **Keyboard access to the phrase.** The phrase is a plain `span`, not focusable, so the wand is pointer-only. I did not check for a keyboard equivalent beyond the markup.
- **The digest's hover shots** caught the cursor's green pill over the email, not the email itself. The email's own states come from `states.mjs`.
- **Light theme accessibility.** I computed the failing contrasts (`#7b7b7b` 4.2:1 for 14 px text, the green at 1.37:1) from the tokens. No assistive-technology pass was run.
- **The production comparisons** in section 5 use the production note's numbers and `DESIGN.md`. None of the proposed values were tried on the rendered site.
