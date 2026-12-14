# The calm scorecard (frozen)

The instrument for the calm Hill Climb (`../CLIMB.md`). It scores the eight calm measures on the **ground** of two pages, at two sizes, in two themes, and measures the must-not-regress gates it can see from a browser. Run 1 built it and measured the baseline; later rounds run it unchanged. The cases and scoring below do not change without the Lead (and Elias, for a target).

## Run it

Start the dev server first (`PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p $(cat .dev-port) -H 127.0.0.1`), then from this folder:

```sh
PATH=/usr/local/bin:$PATH node scorecard.mjs --base http://127.0.0.1:$(cat ../../../../.dev-port) --out results/<round> [--query "?v=2"] [--only home-1440-light,bnp-390-dark]
PATH=/usr/local/bin:$PATH node capture.mjs   --base http://127.0.0.1:$(cat ../../../../.dev-port) --out ../shots/<round>   [--query "?v=2"] [--only ...] [--sets motion,reduced]
```

One headless browser per run; never run the two together or beside Playwright. A full scorecard run takes about 6 minutes (8 cases, two passes each); a full capture about 8. `results/<round>/scorecard.md` is the table and detail, `results.json` the raw data. Captures are `<case>/<set>-NN.jpg` (`-00` is the first screen on arrival, then one per screen after a slow full scroll).

Files: `scorecard.mjs` (driver and scoring), `page.js` (the in-page measurements, injected before page scripts), `cdp.mjs` (the headless Chromium launcher, copied from the taste probe, `probe-eliasb/cdp.mjs` from `skill/measure.mjs`, changed only to record console levels and take extra flags), `capture.mjs`, `GATES.md` (the fixed test list for every round).

## Cases

| | |
|---|---|
| Pages | `/` (home), `/work/bnp-paribas` (bnp) |
| Sizes | 390 × 844, mobile, touch, iPhone UA, DPR 1 (scorecard; captures at DPR 2); 1440 × 900, DPR 1 |
| Themes | light and dark by `prefers-color-scheme`; each case checks `--page` reads `#eeede9` / `#0d0d0f` in both passes (gate `theme`) |
| Variant | `--query` is appended to every URL, so the same cases run on a candidate (`?v=2`) |

Each case loads twice in one browser:

1. **Reduced motion** (`prefers-reduced-motion: reduce`): load, wait 2.5 s, scroll the page in half-screens and back. Steps, Cobalt, Inks, Heading gap, Inside gaps, Edges, Rules, left edges, the 13 px floor and contrast are read here, at every element's end state, so no transform shifts a box.
2. **Motion on**: load, wait 3.4 s (what changed in the first screen meanwhile is the unscored "on load" report), then scroll in thirds of a screen, no pointer input; at each step sample at 70 ms and again at 720 ms. Then scroll up one screen to see the header return. Stillness, "nothing stuck hidden", console errors and the motion-on length come from this pass.

## The ground and its exemptions

The ground is everything outside pictures, the Staff pass and objects. In `page.js`:

| Selector | What | From | Rule |
|---|---|---|---|
| `.plate__pic` | a homepage picture's field | `src/app/plates.css` (`.plate__pic`), markup in `src/components/site/work.tsx`, `things-i-make.tsx` | boundary: inside does not count; its own border, box-shadow, radius, motion and box do |
| `.field` | a Role story scene's field | `src/app/role-story.css` (`.essay .field`), markup `src/components/site/role-story-scenes.tsx` | boundary, as above |
| `.next-panel` | the Role story's next panel, a block in the next subject's own colour | `src/components/site/story-parts.tsx`, `src/app/story.css` | boundary, as above (added by the Lead after run 1) |
| `.lanyard`, `.pass-rail` | the stage the Staff pass hangs in (card, lanyard, 3D canvas) | `src/app/pass.css` (`.lanyard`), `src/app/opening.css` / `story.css` (`.opening__rail`, `.story-open__rail`), `src/components/parts/lanyard/` | boundary: its own box counts, nothing in it |
| `.pass` | the Staff pass, flat and 3D | `src/app/pass.css`, `src/components/parts/staff-pass.tsx` | exempt whole |
| `.handle` | an object | `src/app/objects.css`, `src/components/parts/turnable.tsx` | exempt whole |
| `.under` | a drawn back | `src/app/objects.css` | exempt whole |
| `.say-hello__object` | Say hello's small drawn objects under Résumé, GitHub, LinkedIn | `src/app/say-hello.css`, `src/components/site/say-hello.tsx` | exempt whole |

Only fields (`.plate__pic`, `.field`, `.next-panel`) carry the "own border and box-shadow none" check of Edges. Everything else is ground: the header, the opening's words, section headings and their drawn marks, plate words and their small figures (calendars, keys, the flag route), the notes, rows, Off the clock (photos, covers, the week), the receipt and its sockets, figcaptions, the certificate's paper mat, Say hello.

## The eight measures (met / unmet, with a number, per page × size × theme)

1. **Steps.** Visible ground text with its own text node; size = computed `font-size` (SVG text scaled by its screen matrix), rounded to 0.5 px. Across both pages at the same size and theme: at most five distinct sizes, fitting title + section heading (any two sizes above 19), prose = 19 (must be present), interface (one size in 15–16), small (one size in 13–14); nothing else. Per screen (viewport-height slices of the page): at most 4 sizes. Newsreader and Instrument Sans both present. A cell is met when the union passes and that page's worst screen has at most 4.
2. **Cobalt.** Every ground instance of `--cobalt`'s RGB (any alpha, ±1.5 per channel) as text colour, border side, outline, text decoration, background colour, a colour stop in a background image, or SVG fill / stroke, on elements and their `::before` / `::after`. Allowed: inside `a[href]`, `button`, `[role=button|link|switch]`, `input`, `summary`; the `::after` of `.section-heading__mark` (the current-section line, `src/app/ground.css`); a focus ring (none is focused at rest). Number = the others. Met at 0.
3. **Inks.** Distinct effective text colours (colour alpha × cumulative opacity) on ground text. Contrast against the composited ground behind it (translucent backgrounds over the first opaque one; the page token if none); 4.5:1, or 3:1 at ≥ 24 px or ≥ 18.66 px bold. Jobs: text inside `h1`–`h3`, inside a pressable, or inside a `[class*=name]` / `[class*=title]` element is name/link → the darkest ink (highest contrast with the page); else text ≤ 14 px is a label → the most muted ink; else prose → the middle ink. Met when exactly three inks, no AA failure, no job violation.
4. **Heading gap.** Section headings are visible ground `h2.section-heading` (homepage sections and Say hello; the Role story's chapters and Say hello). Content boxes are visible, non-fixed ground elements with their own text, replaced elements, painted backgrounds or borders, and boundary boxes as wholes. A heading's region is the content after it and before the next heading in document order. Heading gap = the top of the highest region box at or below the heading − the heading's bottom. Section gap = the next heading's top − the region's lowest bottom. Met when every heading gap ≤ 0.25 × the page's smallest section gap.
5. **Inside gaps.** The region's boxes merged into vertical runs; the gaps between runs below the first content are the inside gaps (the heading gap is excluded). Met when the smallest section gap ≥ 2 × the largest inside gap on the page and, at 1440, every section gap is 120 ± 2.
6. **Edges.** Visible ground elements and their pseudos: distinct border values (width style colour, sides merged) — at most one, a 1 px solid hairline; distinct box-shadows (focus rings excluded) — at most one; every picture field's own border and box-shadow none; distinct `border-radius` values — at most three, counting every element with a radius (`50%`, `999px` included; "painted" lists those on boxes that draw something, for information).
7. **Rules.** No visible ground `hr`; no top or bottom border repeated on two or more siblings, checked at the element and up to two ancestors (so `li > a.row` borders count as a run of `li`). A run of fully boxed siblings (chips, keys, day tiles, sockets) is a run of frames, judged by Edges, not a row rule; it is reported as "with boxed runs" for information.
8. **Stillness.** Motion on. Every visible ground element in the viewport (the header wherever it is) and its pseudos, field boxes excepted (a field is part of its picture, and pictures assemble): own `opacity`, `transform`, `clip-path`, `filter`, `translate`, `scale`, `rotate`, sampled at each scroll step on entry and once settled. A mover is any element with more than one state while in view. Met at 0. Movers are reported by part: header (hide-and-return), section headings, the opening, then by section heading (Where I'm headed, Off the clock, ...). On load (unscored): what changed in the first screen in the first 3.2 s.

## Report only

- **Length**: page height ÷ viewport height, motion on and reduced, every case (the target compares light).
- **Left edges per screen**: for each ground text element, its nearest non-inline ancestor's content-box left, rounded to 4 px; distinct values per viewport-height slice; median and max.

## Gates the script measures

`theme` (the page switched), `overflow` (`scrollWidth > clientWidth` in either pass), `consoleErrors` (exceptions and error-level console and log entries from load to the end of the motion pass; HMR and DevTools noise dropped; the Speed Insights debug script's CSP refusal is `next dev`-only and listed as `devOnly`, not gated), `stuckHidden` (text visible at the reduced-motion end state that never rose above opacity 0.05 while in view during the motion pass), `under13` (visible text under 13 px, ground and exempt, aria-hidden flagged), `contrastAA` (every ground text pair).

## Interpretations

Where a definition was ambiguous on the real page, the strict reading:

1. **Rail as boundary.** The Staff pass's stage (`.lanyard.pass-rail`) is treated like a field: its own box counts, its contents (card, lanyard, canvas) do not.
2. **Say hello's drawings are objects.** DESIGN.md calls them small drawn objects, so `.say-hello__object` is exempt. The next panel is a field (Lead, after run 1): a block in its subject's own colour with that subject's ink, like a picture field, so its own box counts (and must be bare) and its words do not. Everything else drawn on the ground (section-heading marks, plate figures, receipt sockets, Off the clock photos, the certificate mat) is ground.
3. **Notes are ground.** The Ship it / Measure / Start-from notes sit beside their pictures, outside the field box, so they count.
4. **Styles read at the reduced-motion end state.** "At rest" = the reduced-motion end state after a full scroll; motion-on styles are only used for Stillness and stuck-hidden.
5. **Steps.** Prose = 19 must exist; each named step holds at most one size; anything outside the steps fails. Per-screen is checked per page; the union is per size and theme.
6. **Inks.** Ink = effective colour including opacity. Darkest / muted ranked by contrast with the page token. `h4` (note titles) is not a name: prose or label by size. Small link text is a name/link (darkest), not a label. With other than three inks, jobs still use darkest = highest contrast, muted = lowest, prose = anything between.
7. **Section gap** is the smallest gap between consecutive sections on the page (the strictest base for both ratios), measured from the last content box of a section (in document order, the receipt counts before Say hello) to the next heading's top. Say hello's heading counts as a section heading. The opening has no heading, so it is not a pair. At 1440 every section gap must be 120 ± 2.
8. **Inside gaps** use merged vertical extents, so side-by-side blocks count as one run; the gap is between visible content (a field's box, a text line), not between the wrapping `article`s.
9. **Edges** counts every radius, painted or not, and every box-shadow on the ground including those on photos and paper mats.
10. **Rules** does not count runs of boxed siblings (the week's days, receipt sockets, keys, rows, chips): a box is a frame, and Edges judges it (Lead, after run 1; run 1's strict reading counted them).
11. **Stillness** counts pseudo-elements (the current-section line drawing in), Say hello's glows and the header bar; any state change in view, not only on entry. Field boxes are not sampled: a field fading or sliding in is its picture assembling (Lead, after run 1; run 1 counted 11 on the homepage).

## Baseline

`results/baseline/scorecard.md` (table and detail), `results/baseline/results.json` (raw), captures in `../shots/baseline/`. Measured on `prototype/calm-climb` (`src/` = `main` `45b6ea96`), `next dev` with `BOARD_FIXTURES=1`, 14 December 2026, after the Lead's three scoring corrections (next panel as a field, boxed runs out of Rules, field boxes out of Stillness). Homepage: 1 of 8 met (Rules) in all four cases. Role story: 0 of 8 at 390, 1 of 8 (Heading gap) at 1440. Run 1's uncorrected baseline is kept in `results/baseline-run1-uncorrected/`; the flip proof below was run before the corrections and touches none of the measures they changed.

## Proof it discriminates

**It fails what production is known to fail.** Steps (13 sizes across both pages at 390, 19 at 1440; up to 8 sizes on one homepage screen at 1440), Cobalt ("products of my own." is four cobalt words that cannot be pressed, plus the flag-route chip border, the Off the clock dot, Say hello's envelope mark and glow), Heading gap (48 under a 120 section gap on the homepage at 1440, 0.4), Inside gaps (121.5 px between the Joveen and Optegra pictures against a 120 section gap, 0.99×; production's 100 is article to article, this is picture to picture), Edges (homepage ground at 1440: 8 borders, 9 shadows, 12 radii, all 6 picture fields carrying a box-shadow; the Role story: 2, 7, 8, all 3 fields), Stillness (the section headings assemble: 10 movers among the homepage's headings; 93 to 102 movers in all on the homepage). Inks fail too (four inks on the homepage, the fourth being the Work pill's light text; three on the Role story but 23 to 48 job violations, mostly muted nav links and cobalt link text). Rules: the homepage has no row rules (met); the Role story has one run, the two `span.runs__p::after` bottom borders under "CPU" and "GPU" (unmet).

**One small change flips exactly one measure.** A temporary rule appended to `src/app/ground.css`:

```css
@media (min-width: 1025px) {
  body:has(.opening) :is(.gallery, .headed, #off-the-clock) .section-heading { margin-bottom: 24px !important; }
  body:has(.opening) #off-the-clock .otc { margin-top: 0 !important; }
}
```

Run on `home-1440-light` and `bnp-1440-light` together (so the Steps union is the same two pages), `results/flip-heading-gap/`:

| home-1440-light | Baseline | Flip |
|---|---|---|
| Steps | unmet 19 sizes; max 8 per screen | unmet 19 sizes; max 8 per screen |
| Cobalt | unmet 12 | unmet 12 |
| Inks | unmet 4 inks; 0 AA; 103 violations | unmet 4 inks; 0 AA; 103 violations |
| **Heading gap** | **unmet** max 51 vs section 120 (limit 30): 48, 48, 51, 48, 22 | **met** max 27 vs section 120: 24, 24, 27, 24, 22 |
| Inside gaps | unmet 120 / 121.5 = 0.99×; 276, 120, 120, 277 | unmet 120 / 121.5 = 0.99×; 276, 120, 120, 277 |
| Edges | unmet 8 / 9 / 12, 6 of 6 fields | unmet 8 / 9 / 12, 6 of 6 fields |
| Rules | unmet 12 | unmet 12 |
| Stillness | unmet 93 | unmet 104 |
| Length, reduced | 9.09 screens | 8.98 screens |

The Role story (untouched by the rule) read the same in both runs. Stillness's count moved (93 to 104) while it stayed unmet: the mover count depends on where each scroll step lands relative to each element's trigger, so read it as unmet / met, and its parts, rather than as an exact number. The rule was then removed with `git checkout -- src/app/ground.css`; `git diff src/` is empty and the file is byte-identical to the original.

A first flip attempt changed only the heading margins and left Off the clock at 48 (its `.otc` top margin collapses with the heading's), so Heading gap stayed unmet: the measure follows the real geometry, not the rule.

## Targets that may not be meetable as written (for the Lead, not decided here)

1. **Inks vs cobalt links.** Link text must be the darkest ink, and a cobalt text colour is one of the three inks. Cobalt's contrast with the page is 6.29:1 light / 7.81:1 dark against the ink's 14.09 / 12.29, so it is never the darkest. Say hello is a cobalt link by DESIGN.md, and the agreed opening links make "products of my own." a cobalt link: both are job violations under the rule as written. Any filled control with light text (the Work pill) or a dark panel (the Role story's next panel, `#f4f4f2` text) adds an ink too.
2. **Radii ≤ 3, counting everything.** The field's 28 px radius is fixed by DESIGN.md and counts (the field box is the boundary); the current-section line (allowed as cobalt) carries a 2 px radius; pills use 999px and round controls 50%. Meetable only if those collapse to three values (for example 50% → 999px, the line square).
3. **Stillness and assembling pictures.** The field box is ground, so a picture whose field fades or slides in is a mover (11 on the homepage are field boxes or their `::before`). Pictures can still assemble inside a still field. The header's hide-and-return is a mover by definition.
4. **Rules, strict reading.** Boxed siblings (the week's days, receipt sockets, keys, rows, route chips) count as repeated top/bottom borders, so any row of bordered controls fails Rules. The narrow reading ("row rules proper") is 0 on the homepage and 1 on the Role story.

## Freeze

Frozen 14 December 2026 after run 1 and the Lead's corrections. Later rounds run these files unchanged; a changed hash means a changed instrument, which needs the Lead.

Re-frozen 14 December 2026 before round 2, by the Lead, for Elias's checkpoint 1 move (assembly scrubs with scroll and reverses on the way up; the strands and Off the clock count as pictures):

- `[data-picture]` joins the picture fields (`FIELD`, `PICTURE`): a picture a variant adds is exempt inside and must be bare at its own box, like any field. Each is listed in the detail with its text length, so a ground block marked as a picture shows.
- **Assembly reverses**, reported beside the eight: every `[data-asm]` element's `--a` (as ScrollAssembly writes it; 1 when unwritten) is read at each scroll position on the way down and again at the same positions on the way up, after the same settle. An element *moves* when its `--a` spans more than 0.2 on the way down; it *reverses* when every position agrees within 0.05. Met when at least one moves and all that move reverse. So assembly must run through `[data-asm]` and `--a` (the canonical module), not a parallel mechanism. Baseline: home 1440 light 33 moving / 0 reversing; Role story 390 light 17 / 0 (`results/r2-probe-v0`).

| File | SHA-256 |
|---|---|
| `scorecard.mjs` | `0f207e935a960299175a6b73b41f48702147d327dc44262b0136ae5c70f1cc07` |
| `page.js` | `2c3986296761ec7067d542de8b66ceacc3d863f3afe88de4bc86b438c0299dce` |
| `cdp.mjs` | `0b2b8910c36ebbfbff7c857ad7a4772e45c2c383a522f67e0ecb4ad490b22042` |
| `capture.mjs` | `a10ff36716f012b269abaffef17088b541fe078414378106e3d354314964f8e6` |

Check with `shasum -a 256 scorecard.mjs page.js cdp.mjs capture.mjs` in this folder.
