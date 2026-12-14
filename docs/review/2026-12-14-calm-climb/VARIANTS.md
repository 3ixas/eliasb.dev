# Calm climb variants

`?v=1|2|3` picks a variant on any page; it is kept in `sessionStorage` (`calm-v`), so it follows the visitor from the homepage to `/work/bnp-paribas` and back. `?v=0` or no parameter (nothing stored) shows the baseline, `main` exactly. The boot script in `src/app/site-document.tsx` sets `data-v` on the root before paint, only for 1 to 3.

**Two switches for the checkpoint**, carried across pages the same way (`calm-assemble`, `calm-arrive` in `sessionStorage`) and working with any variant: `?assemble=1` lets Where I'm headed's strands and Off the clock assemble on scroll as on `main` (default: still; Stillness is scored on the default only); `?arrive=0` paints the opening line whole, without its word-by-word arrival (default: on, as today). Example: `/?v=3&assemble=1&arrive=0`.

**Playwright default:** start the dev server with `NEXT_PUBLIC_CALM_V=<n>` and a page with no `?v` (and nothing stored) shows variant n.

**Where the variants live:** `src/app/calm.css`. `:root[data-v]` is the shared calm base; `:root[data-v="1"]` is Gallery, `:root[data-v="2"]` the Working sheet, `:root[data-v="3"]` the Stage. Stillness is in script: `src/components/parts/calm.ts` (`stillOnCalmGround`) keeps `ScrollAssembly` and `OnView` from arming anything outside a picture, so ground parts sit at their end state from the first frame. The opening's two links render beside the baseline's spans (`src/components/site/opening.tsx`); `.calm-on` / `.calm-off` show one, decided before paint.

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

## 2. Working sheet (round 2, run 5)

Replaces round 1's "A middle step". Its old rules now read `:root[data-v="3"]`, so variant 3 is unchanged until round 2 replaces it; Off the clock's dot hop and still-until-touched stay on both.

- **Grid:** the frame's 12 columns (4 on a phone) as vertical hairlines in `--hair`, drawn once as a fixed layer behind everything (`body::before`), under the pictures; nothing horizontal. Gone under forced colours.
- **Margin:** a ruler of ticks in the right margin, an ink line filling to the place read (`.sheet-ruler`, `data-picture`, `aria-hidden`; a CSS scroll-driven animation, no script). Every section heading is its margin label: JetBrains Mono at 13 px, top-left of the section, the drawn mark hidden.
- **Type:** a third face, JetBrains Mono 400, latin (`next/font/google` in `site-document.tsx`, `preload: false`, so only variant 2 fetches it), for the labels, the readout and the rows' years. Names, the Where I'm headed lead, Say hello's address and the figures on the second step in Newsreader; prose 19; the interface 15; labels 13.
- **Figures:** each comparison's title in the sans, then before → after in Newsreader at the second step, its "Usually" / "Before" words small above each value; the small drawings (calendars, clocks, laps, the iris) step out. The arrow is drawn by CSS with empty alternative text.
- **Composition (from 1025 px):** a picture on 7 columns, its words on the other 5, alternating sides (words 1–5 and picture 6–12, then picture 1–7 and words 8–12); notes under the words. A phone: pictures on all four columns, the words on the first line.
- **Ground:** warm drafting paper, `#f5f1e6` / `#1a1815`, the page inside the site (the root `--page` token is unchanged).
- **Title block:** in flow at the top and scrolling away: the name, "Software Engineer" (`profile.role`), "Kettle's on." and the readout (`SectionReadout`, `sheet-parts.tsx`: the section being read by its menu name, with its place as numerals, `1/5 Work`, `aria-hidden` since the links say it), then the links and the Eclipse; under 900 px the menu button reads "Menu". On a phone, name and menu, then the greeting and readout. The pass's lanyard is cut at the opening's top so it hangs from the block.
- **Arrival:** the column lines draw down once (0.4 s, `scale`) on a fresh visit; no word-by-word arrival. Nothing draws with reduced motion.
- **Assembly:** each picture's field slides up its column lines into place as it reaches the middle of the screen and back down on the way up (`translate` and `opacity` from `--a`).
- **Things I make's rows:** grid entries, name on 1–3, line on 4–10, year in the mono at the right; no box, rule or thumbnail.
- **Role story:** prose on 6 columns (1–6 or 7–12), scenes on 7 (6–12 or 1–7), chapter headings as margin labels.

## 3. Stage (round 2, run 6)

Replaces round 1's open composition, which is gone with its machinery (the twice-drawn Where I'm headed and receipt, `calm-anchors.tsx`).

- **Blocks:** each subject (the six plates; on the Role story a chapter and the scene after it, `.essay__block`, a box only under v3) is one block with `data-asm="stage"`. ScrollAssembly's stage kind (`stageProgress` in `assembly.ts`) writes the block's --a from its place alone: 0 as it enters, 1 while its words are read, back to 0 as its foot leaves; the picture inside takes the same value. Words in the block read --a as 1 and stay still.
- **Composition (from 900 px):** words on columns 1 to 5, the picture on 6 to 13, `position: sticky` under the strip while its words pass, with 26vh of room after a plate's words (22vh after a chapter) where it holds. A phone: the plate is one column, its picture across the screen and held under the strip, words passing beneath. The Role story on a phone stays in flow. Reduced motion or no script: nothing sticks, no room.
- **Assembly:** the field comes in from 64 px with a 2.5 degree turn, scaled and faded from 0.12, and leaves the same way; each scene's own parts read --a as before.
- **Header:** a fixed 48 px strip on the page colour with one hairline, the pass docked as a still drawing (`.pass-mark`, `data-picture`, `aria-hidden`) in the name's home link, the section links at 1440 or "Menu" as a word under 900 px. The opening keeps the first screen.
- **No arrival.** Ground: Gallery's paper wall, shared. Things I make's other projects: Gallery's plain index, shared.
