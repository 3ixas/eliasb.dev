# Calm climb variants

`?v=1|2|3` picks a variant on any page; it is kept in `sessionStorage` (`calm-v`), so it follows the visitor from the homepage to `/work/bnp-paribas` and back. `?v=0` or no parameter (nothing stored) shows the baseline, `main` exactly. The boot script in `src/app/site-document.tsx` sets `data-v` on the root before paint, only for 1 to 3.

**Playwright default:** start the dev server with `NEXT_PUBLIC_CALM_V=<n>` and a page with no `?v` (and nothing stored) shows variant n.

**Where the variants live:** `src/app/calm.css`. `:root[data-v]` is the shared calm base (variant 1); `:root[data-v="2"]` adds variant 2. Variant 3 adds `:root[data-v="3"]` rules on top of the base (or repeats 2's selectors as `:is([data-v="2"],[data-v="3"])`). Stillness is in script: `src/components/parts/calm.ts` (`stillOnCalmGround`) keeps `ScrollAssembly` and `OnView` from arming anything outside a picture, so ground parts sit at their end state from the first frame. The opening's two links render beside the baseline's spans (`src/components/site/opening.tsx`); `.calm-on` / `.calm-off` show one, decided before paint.

## 1. Tune and trim (the shared base)

- Steps: five, through the type tokens (title `--type-heading`, section `--type-opening`, prose 19, interface 15, small 13).
- Cobalt: only on links, buttons, focus and the current-section line. Links are ink with a cobalt underline.
- Inks: ink, a new `--prose` mid tone (`#3b3a37` / `#cfcec8`), muted. The Work pill is outlined; pressed and chosen states use an ink outline on a tint.
- Gaps: 120 between sections at 1440 (80 on a phone), 12 under a heading, an inside gap of 24 to 40.
- Edges: one hairline; one raised frame (`--raised`, used by the header's pills); fields bare; radii 12, 999 and the field's.
- Rules: the CPU/GPU underlines are gone.
- Stillness: only pictures assemble; the header stays put; the current-section line lights in place; Say hello's glows are left out.
- Canvas details: Noé Chagué's three greys with one job each, and its heading 12 px above its content (every section heading); Atelier's bare field (every picture field and the next panel: no border, no shadow); Jakub Krehel's row grammar for Things I make's other projects (name in ink, line in the prose grey, no rules).

## 2. A middle step (variant 1 plus)

- A picture's words follow one grammar: name, line, figure, link, then role and dates (Noé Chagué's one voice; figures on the serif).
- Small raised things in the raised frame: the rows' thumbnails, Run again, the flag switch, the receipt's sockets, the keys.
- Off the clock: pointing at one picture dims the other (Timothy Maarv).
- The Role story: prose held to 34em, the scenes wider (columns 3 to 13 and 1 to 11), blocks closer together (inside gap 20 to 32), and the certificate on a pale plate (Gavin Nelson).
