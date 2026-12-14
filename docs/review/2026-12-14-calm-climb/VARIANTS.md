# Calm climb variants

`?v=1|2|3` picks a variant on any page; it is kept in `sessionStorage` (`calm-v`), so it follows the visitor from the homepage to `/work/bnp-paribas` and back. `?v=0` or no parameter (nothing stored) shows the baseline, `main` exactly. The boot script in `src/app/site-document.tsx` sets `data-v` on the root before paint, only for 1 to 3.

**Two switches for the checkpoint**, carried across pages the same way (`calm-assemble`, `calm-arrive` in `sessionStorage`) and working with any variant: `?assemble=1` lets Where I'm headed's strands and Off the clock assemble on scroll as on `main` (default: still; Stillness is scored on the default only); `?arrive=0` paints the opening line whole, without its word-by-word arrival (default: on, as today). Example: `/?v=3&assemble=1&arrive=0`.

**Playwright default:** start the dev server with `NEXT_PUBLIC_CALM_V=<n>` and a page with no `?v` (and nothing stored) shows variant n.

**Where the variants live:** `src/app/calm.css`. `:root[data-v]` is the shared calm base (variant 1); `:root[data-v="2"]` adds variant 2. Variant 2's rules are written `:root:is([data-v="2"], [data-v="3"])`, so variant 3 carries them; `:root[data-v="3"]` adds its own. Stillness is in script: `src/components/parts/calm.ts` (`stillOnCalmGround`) keeps `ScrollAssembly` and `OnView` from arming anything outside a picture, so ground parts sit at their end state from the first frame. The opening's two links render beside the baseline's spans (`src/components/site/opening.tsx`); `.calm-on` / `.calm-off` show one, decided before paint.

## 1. Tune and trim (the shared base)

- The header sits at the top of the page in its flow and scrolls away with it: no fixed bar, no hide-and-return, no pills, no shadow.
- Steps: five, through the type tokens (title `--type-heading`, section `--type-opening`, prose 19, interface 15, small 13).
- Cobalt: only on links, buttons, focus and the current-section line. Links are ink with a cobalt underline.
- Inks: ink, a new `--prose` mid tone (`#3b3a37` / `#cfcec8`), muted. The Work pill is outlined; pressed and chosen states use an ink outline on a tint.
- Gaps: 120 between sections at 1440 (80 on a phone), 12 under a heading, an inside gap of 24 to 40.
- Edges: one hairline; one raised frame (`--raised`, variant 2's small raised things); fields bare; radii 12, 999 and the field's.
- Where I'm headed's lead and Say hello's email sit on the opening's step, a step under their section headings; the strands' lines and story links on the prose step, so their screen keeps four sizes.
- Words that repeat a picture step back by emphasis: Flowtime's focus and break on one unweighted line at the interface step; a book's or film's title beside its cover in the sans at the interface step.
- The GitHub year keeps a week wide enough for its month labels (sheet at least 700 px, scrolling inside itself as on a phone).
- Rules: the CPU/GPU underlines are gone.
- Stillness: only pictures assemble; the header stays put; the current-section line lights in place; Say hello's glows are left out.
- Canvas details: Noé Chagué's three greys with one job each, and its heading 12 px above its content (every section heading); Atelier's bare field (every picture field and the next panel: no border, no shadow); Jakub Krehel's row grammar for Things I make's other projects (name in ink, line in the prose grey, no rules).

## 2. A middle step (variant 1 plus)

- A picture's words follow one grammar: name, line, figure, link, then role and dates (Noé Chagué's one voice; figures on the serif).
- Small raised things in the raised frame: the rows' thumbnails, Run again, the flag switch, the receipt's sockets, the keys.
- Off the clock: pointing at one picture dims the other, and the week's dot sits on today until a day is pressed, then hops to it (Timothy Maarv's still-until-touched). The dot stays in ink: the frozen scorecard allows cobalt only in links, buttons, switches and inputs, and a day is a radio.
- Things I make's rows held by space (Jakub Krehel): no box, no rules, the framed thumbnail the one raised thing, name in ink, line in the prose grey, year at the right; the hover tint stays.
- The Role story: prose held to 34em, the scenes wider (columns 3 to 13 and 1 to 11), blocks closer together (inside gap 20 to 32), and the certificate on a pale plate (Gavin Nelson).

## 3. Open composition (variant 2 plus)

- Where I'm headed moves up, straight after the opening, as the continuation of its line; the opening's height is held to 640 px so it follows on. It is drawn twice (`calm-up` after the opening, `calm-down` in its usual place) and calm.css shows one; `src/components/parts/calm-anchors.tsx` hands `#how-i-work` to the copy that shows under variant 3, so the header link still lands on it.
- Work and Things I make read as one gallery: six pictures alternating left and right on two shared pairs of column lines (a picture on 1 to 8 with its words on 8 to 13, or on 6 to 13 with its words on 1 to 6), the notes on their picture's or words' line, Things I make's heading in the run on the line of the picture it introduces (the wide-layout references' stagger on shared column lines).
- The receipt joins Say hello as its last line, one closing scene (drawn twice, `calm-out` / `calm-in`, one shown).
- Off the clock as one still band on the 1, 5 and 9 lines: the run small beside the week, the book and the film side by side, the day in history beside the GitHub year.
- At 1440 the header's words take the interface step, so the opening's screen keeps four sizes with Where I'm headed in it.
- Canvas details: the wide-layout references' shared column lines (the gallery and Off the clock); Noé Chagué's one voice and Timothy Maarv's still band (Off the clock); Jakub Krehel's rows and Atelier's bare fields, carried from 1 and 2.
