# Calm climb variants

`?v=1` shows the variant, Pale fields, on any page; it is kept in `sessionStorage` (`calm-v`), so it follows the visitor from the homepage to `/work/bnp-paribas` and back. `?v=0`, any other value, or no parameter (nothing stored) shows the baseline, `main` exactly. The boot script in `src/app/site-document.tsx` sets `data-v="1"` on the root before paint, and only for 1.

**The field switch**, `?fields=pale|full|auto`, is carried the same way (`calm-fields`) and set before paint as `data-fields` on the root, only under the variant. `pale` (the default) tints each subject's field with its own colour: about 15% of it into the paper in light, a deep tint in dark. `full` keeps Take D's own fields. `auto` is pale in light and full in dark. Example: `/?v=1&fields=auto`.

**One more switch:** `?arrive=0` paints the opening whole, without its word-by-word arrival (default: on).

**Playwright default:** start the dev server with `NEXT_PUBLIC_CALM_V=1` and a page with no `?v` (and nothing stored) shows the variant.

**Where it lives:** `src/app/calm.css`. `:root[data-v]` is the shared calm base; `:root[data-v="1"]` is Pale fields. Stillness is in script: `src/components/parts/calm.ts` (`stillOnCalmGround`) keeps `ScrollAssembly` and `OnView` from arming anything outside a picture. Assembly runs through `[data-asm]` and `--a` (`src/components/parts/assembly.ts`, the canonical module): under the variant a picture's `--a` follows its place alone, 0 while its top is below the fold and 1 once its top is 40% up the screen (or at the page's foot, if it cannot get there), written every frame both ways, so scrolling up takes it apart exactly as it came together. The opening's two links render beside the baseline's spans (`src/components/site/opening.tsx`); `.calm-on` / `.calm-off` show one, decided before paint.

## The shared base (`:root[data-v]`)

- The header sits at the top of the page in its flow and scrolls away with it: no fixed bar, no hide-and-return, no pills, no shadow.
- Steps through the type tokens; prose 19 at every width.
- Cobalt only on links, buttons, focus and the current-section line. Links are ink with a cobalt underline.
- Three inks, one job each: ink for names, headings and links; `--prose` (`#3b3a37` / `#cfcec8`) for prose; `--muted` for labels.
- Gaps: 120 between sections at 1440 (80 on a phone), 12 under a heading, an inside gap of half a section gap or less.
- Edges: one hairline; one raised frame (`--raised`); picture fields bare; three radii.
- Rules: the CPU/GPU underlines are gone.
- Stillness: only pictures assemble; the header stays put; the current-section line lights in place; Say hello's glows are left out.
- Where I'm headed's strands and Off the clock's photo, covers, week and year are pictures (`data-picture`): they assemble with `--a` both ways while the words beside them stay still.
- Run 3 and 4's contrast fixes: dark contrast inside picture fields, Threshold's focus ring, the Role story's next panel keeping its own ink.

## Pale fields (round 3)

The ground reads like the quiet sites: one reading size, two inks, space instead of lines. Take D's things sit on it: the pass, the brass objects, each subject's picture in its own colour, assembling as they come up the screen and coming apart the same way on the way back.

- **Steps:** the opening line (38 at 1440, 30 at 390), the title step (subject names, Where I'm headed's statement, Say hello's address: 30, 26 on a phone), prose 19, the interface 16 (Instrument Sans), small 13.
- **Section titles:** the section's word at the interface step, weight 500, in the sans, beside its drawn glyph; its content 12 px below.
- **Two inks:** the opening line in ink and its paragraph in the prose grey; figure titles in ink with their words and values in the grey; Where I'm headed's six marked phrases in ink (they are its buttons, which keep their focus ring), the rest in grey; notes in grey on the prose step. Emphasis inside prose ("6 months", a figure's value, a note's title) stays in the prose ink with its weight, because the frozen Inks measure gives prose one ink.
- **Opening:** the header has no line. "BNP Paribas" carries a small rounded square in BNP green before it (part of the link, `aria-hidden`), with a cobalt underline like "products of my own."; "Work" and "Say hello" are text links with a 44 px tap area. The pass hangs from just under the header row and swings in. Under 900 px the menu button reads "Menu".
- **Work and Things I make:** from 1025 px every subject has its words on columns 1 to 5 (name, role and dates, line, figures, story link, control) and its field on 6 to 12. Notes sit under the words, or under the field for "Measure whether it works." and Threshold's two notes. Narrower, the words come first, then the field across the column.
- **Each field:** one radius (12 px), no border, no shadow. Its brass object rests in a paper tile (about 22% round, one soft shadow) held clear of the field's edges. `--a` drives the parts: the tint 0 to 0.3, the screen rising from the bottom edge 0.12 to 0.74, the object dropping in with a small turn 0.45 to 0.85, BNP Paribas's readout and chip 0.7 to 1. Each picture's own build (BNP's paths, Threshold's jar, Argus Risk's tickers, Flowtime's break screen) still reads `--a` as on `main`. Under reduced motion or with no script every field sits whole.
- **Pale tints:** BNP `#d6ebe1` / `#13281f`, Joveen `#e2e2e5` / `#1e1e23`, Optegra `#d3e4e5` / `#11292c`, Threshold `#f0e1d2` / `#2c2219`, Argus Risk `#dce6fb` / `#141d33`, Flowtime `#ebe2da` / `#231c17`; inside a pale field the words take the page's ink, and BNP Paribas's paths a deep green (a pale one in dark).
- **Where I'm headed:** the statement on the title step; each strand's rule is a short line ending in a dot in the strand's colour, drawn from `--a`; its line on the prose step, its sentence at the interface step. At 1440 the strands start at column 3.
- **Off the clock:** the run photo in one frame (a 5 px paper well, a faint ring, one soft shadow), settling in from `--a`; the days as words with no boxes, the chosen day marked by an ink dot that hops to a pressed day.
- **Things I make's other projects:** rows held by space, a small framed thumbnail, the name in ink, the line in grey, the year at the right; then "Everything I've built (6) →".
- **Role story:** the same ground; its scenes are fields that follow the switch.
- **Delight:** pointing at one field dims its neighbours in the same section a little, on hover-capable pointers and with motion only.
