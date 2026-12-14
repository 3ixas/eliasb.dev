# Calm climb variants

`?v=1` shows the variant on any page; it is kept in `sessionStorage` (`calm-v`), so it follows the visitor from the homepage to `/work/bnp-paribas` and back. `?v=0`, any other value, or no parameter (nothing stored) shows the baseline, `main` exactly. The boot script in `src/app/site-document.tsx` sets `data-v="1"` on the root before paint, and only for 1.

**One more switch:** under the variant the opening paints whole and only the pass swings in (`data-arrive="pass"`); `?arrive=1` shows the old word-by-word arrival, and `?arrive=0` turns the arrival off altogether. The baseline keeps its arrival.

**Playwright default:** start the dev server with `NEXT_PUBLIC_CALM_V=1` and a page with no `?v` (and nothing stored) shows the variant.

**Where it lives:** `src/app/calm.css`. `:root[data-v]` is the shared calm base; `:root[data-v="1"]` is the variant; BNP Paribas's plotter sheet is `src/app/plotter.css` with `src/components/site/plotter-parts.tsx` and `plotter-sheet.tsx`; Joveen's lightbox is `src/app/lightbox.css` with `lightbox-parts.tsx` and `hand.tsx`; how a crafted object sits in its picture (`.plate__pic--crafted`) is `src/app/crafted.css`. Stillness is in script: `src/components/parts/calm.ts` (`stillOnCalmGround`) keeps `ScrollAssembly` and `OnView` from arming anything outside a picture. Assembly runs through `[data-asm]` and `--a` (`src/components/parts/assembly.ts`, the canonical module): under the variant a picture's `--a` follows its place alone, 0 while its top is below the fold and 1 once its top is 40% up the screen (or at the page's foot, if it cannot get there), written every frame both ways, so scrolling up takes it apart exactly as it came together. The opening's two phrases are drawn once, as `CalmLink` (`src/components/parts/calm-link.tsx`): an `a` with no `href` (plain text, as the baseline's span) that takes its `href` once a variant shows, so the heading's text is its sentence with or without script. `.calm-on` shows words only a variant needs (Joveen's "page load").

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
- **Role story:** the same ground; its scenes keep the pale tints.
- **Delight:** pointing at one field dims its neighbours in the same section a little, on hover-capable pointers and with motion only.

## The quieting pass (run 9)

Checkpoint 3 kept the direction and asked for less shouting. On top of the above:

- **One focal point per field:** each field holds its object tile and one main thing. BNP Paribas: the paths and their small readout (the horizon's dots smaller, via `--dot-most` on the canvas). Joveen and Optegra: the one screen, rising, with room all round (the phone, the filmstrip's frames and the trial lens gone; Joveen's "−40%" stays as the field's small readout, since the page says it nowhere else). Threshold: the jar, naming £1,496 once and £2,500. Argus Risk: the three tickers at the interface step, centred, with New event and "Illustrative" (no dashboard, no rule, a stale tick in a hairline). Flowtime: the dial the slider drives, at about a quarter of the field's width. Fields are shorter (16:9.5, Things I make 16:8; on a phone 4:3, 4:2.7 and 4:2.5).
- **Object tiles:** 56 px at 1440, 44 px on a phone (the button is the tile), a softer shadow, resting in the field's bottom right corner (BNP Paribas's stays between Today and Horizon).
- **Figures as words:** on the homepage the calendars, clocks, laps and iris are gone; each comparison is its title in ink, then each side on its own line at the interface step, values weight 500 in the prose grey.
- **One quiet control style:** Run again, New event, City / District / Place, the flag toggle and its path chips, Copy and the days: a 1 px hairline, 34 px tall with a 44 px tap area, the small radius, no fill; the chosen one takes an ink hairline (an outline over its border). The flag toggle is smaller and its track ink when on. Threshold's link reads in the interface face at the small step.
- **Fewer things asking for attention:** 400 and 500 only on the ground (subject names keep theirs); every link a 1 px cobalt underline 4 px below; no cobalt line under the section glyphs; Say hello on the page's own ground with one underline under its address; the opening's pass about 70% of the column on a phone.
- **One rhythm:** sections 120 apart at 1440 and 96 on a phone; subjects half that, less 4; a subject's own parts 20 to 28.
- **Fixes:** the Role story's pass rail ends 72 px below the card on a phone, so its 3D card, which hangs further than the printed one, clears the first chapter; the pale Role story inks apply only to the three Role story fields, so a case study's own field keeps its ring colour.

## The last loud parts (run 10)

- **BNP Paribas:** the walks fainter in a pale field (`--walk-ink` on the canvas), "One price" on a backing in the field's colour (`--price-back`, a registered colour, so the canvas reads `light-dark()` resolved), and the tile in the field's bottom right corner like every other, the plot ending short of it.
- **Joveen:** the field's one caption is "page load −40%", its own label from the pass record, set like BNP's readout, settling last.
- **Flowtime:** in a pale field the dial has a light face (the page's ground), ink ticks, its focus arc in the subject's terracotta and a small shadow; full fields keep the dark face. The slider's thumb is 20 px on a 4 px track.
- **Threshold:** "Write it down first." has its pencil at the heading's start, at the tile size, and the note is only as tall as the words it shows (the written page takes its place when pressed).
- **Off the clock:** What I'm building now, its dot and its source spaced like the other labels; each day's cue on one line ("Zone 2"); in forced colours the chosen day is filled in the system highlight.
- **Where I'm headed:** a pressed end lights its phrase and its noun in the strand's colour again.
- **The header:** the greeting gives way under a visitor's own text spacing, so "Menu" never pushes the page sideways. The opening links' tap area leads them, so the heading's name has no stray space.
- **The Role story's pass on a phone:** about 70% of the column, as on the homepage.

## Crafted objects (round 4, run 11)

Checkpoint 4 kept the calm and raised the bar to the staff pass; board 4's answers put every subject's picture on the ground. On top of the above, and replacing what it contradicts:

- **No panels, no switch.** The field switch (`?fields`, `calm-fields`, `data-fields`) is gone, and with it every field's tint, radius, box and pointer light: each subject's picture sits straight on the page's ground. The Role story's three scenes keep their pale tints (they are scenes, not the subjects' objects).
- **The brass objects** rest on the ground beside their subject's object, 46 px at 1440 and 44 on a phone (beside a crafted object's lower right corner, inside the column; on a phone, out from the corner, below and beside it), each with a small contact shadow and no paper tile. Pressing one still turns the picture over, and the receipt still counts every find.
- **BNP Paribas: the plotter sheet.** An A4 sheet in landscape (297 × 210) with a printed 5 mm grid, paper grain, a curled corner and an edge shadow, held by a black bulldog clip (spring-steel body, folded lip, rolled hinge, two flat wire handles folded back: one lying over the body, thin with one bright line, the other under the paper, its loop edge-on past the hinge; all SVG). The engine's run is plotted on it in green ink: six heavier pen lines with pen pressure and blots, the faint many, every end stacked at the horizon and the dashed one price, with Today and Horizon. Its readout is a small ruled table printed on the sheet in live text (13 px at least; two rows on a phone), and "Illustrative" is a rubber stamp in uneven ink, turned a little. Its colours are printed: the same in both themes.
  - **Build, from `--a`, both ways:** the sheet slides up (0 to 0.3), the clip drops on (0.25 to 0.45), the pen plots as `--a` rises (0.4 to 0.85: the pen lines one after another, then ten to a thousand walks, then the ends and one price; scrolling up un-draws them), and the readout and stamp print last (0.85 to 1). With reduced motion the sheet is whole.
  - **Run again** plots a new run, a pen line at a time: the last run's figures leave the readout (each value an empty ruled blank, the table `aria-busy`) until the new run prints its own figures and its settled line, in the site's wording.
  - **One engine:** under the variant the sheet is the engine; the canvas engine (`BnpSimulation`) leaves the page once hydrated, its live region with it, and outside the variant the sheet does (`useCalmVariant`, `calm.ts`).
  - **Light:** on a fine pointer with motion, a sheen follows the pointer over the paper and the clip.
  - **The back:** the brass object turns the sheet over (a card turn about its vertical axis): its reverse, the paths showing through faintly and mirrored, with the routing slip clipped on: "A pricer, a phase at a time, into the engine.", one ink stamp per phase (dated rings and ruled bars, each turned and inked differently) and its three labels, described as the back it replaces.
- **Joveen: 35 mm film on a lightbox.** A slim lightbox (214 × 138 mm): dark aluminium in Joveen's colour round an opal diffuser with a faint 10 mm grid, rubber feet, an amber lamp, and its cord looping away to a plug on the ground. On it, two cut strips of 35 mm film, five frames each, at true proportion (36 × 24 frames, 38 mm pitch, perforations every 4.75 mm), the base in Joveen's colour, amber edge numbers (numbers and marks only), a slight curl and a soft shadow on the diffuser. The ten frames are crops of the page's own screenshot loading: blank, then its skeleton, then whole from the sixth. Frame 6 is ringed in red grease pencil with "page load −40%" written beside it, drawn as strokes (`Hand`, never a font); the picture is read by its existing description. In the dark the diffuser lights the ground round it, held by its own falloff.
  - **Build, from `--a`, both ways:** the lightbox settles (0 to 0.22), switches on (0.18 to 0.36), the strips slide on one after the other (0.32 to 0.56), the frames develop in order out of the dark base (0.52 to 0.87), the ring draws itself (0.86 to 0.94) and then the words, a letter at a time (0.93 to 1). With reduced motion it is whole.
  - **Light:** on a fine pointer with motion, a sheen runs across the film where the pointer is.
  - **The back:** the lightbox's underside, four rubber feet, with the cross-section card taped to it: "Under the shop window." over React, PHP to Spring Boot and MySQL, each band drawn; described as the back it replaces, which it covers completely.
- **The other four** keep their one thing at its size, now on the ground: Optegra's screen with its shadow, Threshold's jar and Flowtime's dial each with a soft contact shadow, Argus Risk's tickers as they were. An interim state until each gets its object.
