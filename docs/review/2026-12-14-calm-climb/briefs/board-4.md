# Board 4 brief: the six fields as crafted objects

You are drawing a design board for a portfolio site. You work alone, in a fresh context, for at most 60 minutes. The Lead judges the board and takes it to Elias for approval. **Nothing in `src/` changes in this task.** Don't ask questions: if something can't be done as written, leave it out and say so.

## Where things are

- **Worktree:** `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`. Read only; write nothing there.
- **Your output:** `/private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/board3/`
  - It is a self-contained static page: `index.html` plus any local assets it needs in that folder (copy images in; no links into the repo, no CDN, no network).
  - Fonts: copy the site's Newsreader and Instrument Sans files from the repo (find them under `src/app/` or `public/`) into `board3/fonts/` and load them with `@font-face`.
- **The site as it is now:** run 10 captures in `docs/review/2026-12-14-calm-climb/shots/r3-v1d/` (home-1440-light and home-390-light, reduced frames). The dev server runs on http://127.0.0.1:3645/?v=1. Leave it running; you may look at it in one headless browser.

## Why

At checkpoint 4, Elias said the calm is now right, but the craft is far below the bar. His words:

> "The only thing that comes close and is more acceptable is the staff pass, because of the amount of detail and thought and just the level that it's on. It stands out because nothing else on the site comes close. Everything else looks like a first iteration; for example, the panels are just a Colour panel with a half assed image on top. That's what needs to be continued with. … the quality bar needs to be raised massively."

**His example** is a screen recording of membership cards. The frames are in `scratchpad/ref-tweet/f01.jpg`–`f15.jpg` and `sheet.jpg`. Each card is a finished object:

- an illustration of its own
- set type
- a handwritten aside
- printed small print
- a lifted edge and a soft shadow

The cards are dragged, shuffle and settle back into a deck. The ground around them is plain and quiet, so all the detail sits in the objects.

## The bar: the staff pass

Study the staff pass in code before drawing anything:

- `src/components/parts/staff-pass.tsx`, `pass-back.tsx`, `pass-clip.tsx`, `pass-light.tsx`
- `src/app/pass.css` (or wherever its styles live)
- the `lanyard/` folder
- it renders in `shots/r3-v1d/home-1440-light/reduced-00.jpg`

What makes it the bar:

1. **A real object with correct anatomy at true proportions:** a CR80 card, a two-ply lanyard, a metal clip whose legs pass through a slot.
2. **Print set like real print:** the employer's band, portrait, name, role and dates, the status line and a barcode. Sizes come from the card's own grid.
3. **Material and light:** a hologram, and a sheen that follows the pointer.
4. **A drawn back:** it turns over when pressed.
5. **One physical gesture tied to meaning:** held and pulled down, it switches the theme.
6. **It says only what is true:** who and when, never results.

Every object on this board must meet points 1–4. It meets point 5 where a gesture fits the subject naturally.

## The six objects

Each object replaces a field: today, a tinted rectangle with a screenshot or a diagram on it. Draw each from the subject's real content. **Use only words and figures that already exist,** quoted exactly from:

- `src/content/stretch/work-pictures.ts`
- `src/content/stretch/things-pictures.ts`
- the related `*-facts.ts` and `role-stories.ts` files
- `threshold-link.ts`
- `simulation-copy.ts`
- `docs/content/redesign-copy.md`

Invent no text: no brand names, no lorem, no letters as decoration. Numbers, ticks and marks without words are fine. A handwritten aside must be an existing phrase.

These are the Lead's starting ideas. Improve on any of them if you find a better real object for the subject; say why in a note.

| Subject | Object | Front | Back (turns over) |
|---|---|---|---|
| **BNP Paribas** | A pen plotter's sheet: heavy paper with a faint grid, held by a bulldog clip. | The paths plotted in green ink, with pen pressure and the odd blot; the dashed one-price line; "Today" and "Horizon" at the axis ends; the readout (Paths 1,000 · One price 1.8% above today · 10th–90th spread 86.9%) printed as a small header table; "Illustrative" as a rubber stamp. **Run again:** the plotter redraws, pen lines appearing. | A routing slip, "A pricer, a phase at a time, into the engine.", with one ink stamp per phase (Grill the problem, Plan, Build test-first, Self-review, Health review) and its labels. |
| **Joveen** | A strip of 35 mm film on a lightbox. | Ten frames of the page loading (crops of `public/work/joveen/home-desktop.webp`, emptier in the early frames); sprocket holes and frame numbers along the edge; frame 6 ringed in grease pencil, with "page load −40%" written beside it in grease pencil. | "Under the shop window.": a cross-section with the bands React, PHP to Spring Boot, MySQL, drawn as a stack. |
| **Optegra** | An optician's trial lens laid over a printed screenshot (`public/work/optegra/home.webp`). | Metal rim, a handle, engraved marks; the print outside the lens slightly soft and sharp through the glass; the Core Web Vitals pass rate (Before 62% / After 88%) as an engraved scale on the rim. **Dragging** the lens moves the sharp area; with reduced motion it rests. | "Measured first, then built.": a hundred squares, plus the two changes and the labels. |
| **Threshold** | A glass savings jar with a lid and a handwritten paper label. | Glass with highlights and refraction; folded notes inside (£2,500, then £1,496 twice) in place of flat blocks. **City / District / Place** still drive it. | "On paper first, then a day of slices.": a notebook page with tallies for 57 user stories, 13 slices built in a day and 182 tests, plus the label. |
| **Argus Risk** | Three paper swing tags on strings. | A punched hole with a reinforcement ring; the ticker, P&L, price and age printed in a receipt-like face; "Stale" as a rubber stamp on TTE.PA; "Illustrative" in small print. **New event** sets a tag swinging as its values change. | "Four services and a stream.": the services as a wiring card. |
| **Flowtime** | A wind-up kitchen timer. | An enamelled face with printed minute numerals, a brass bezel, a knob; the focus arc painted in the subject's colour. **The focus slider** winds it. | "Pomodoro kept cutting me off mid-flow.": two printed timer cards, Pomodoro and Flowtime, with their lines and the "Illustrative" mark. |

**Colour:** each object carries its subject's colour in its own materials, as the staff pass carries the employer's band:

- BNP `#00965e`
- Joveen `#1a1a1f`
- Optegra `#07535b`
- Threshold `#c58f5e`
- Argus `#4f86f7`
- Flowtime `#2a211b`

**The surface.** Draw each object two ways side by side so Elias can choose:

- **(A) On the ground:** no panel, on the page's background (`#efece8` light), with real contact shadows, as in his example.
- **(B) On its pale field:** today's tinted panel, with the object on it.

## Board layout

1. A short header: one line on what the board asks.
2. **The site in context, first:** the BNP Paribas subject at 1440 wide, exactly as the site lays it out. Words in the left column (copy them from the live page at `?v=1`), the object on the right, under option (A). Then the same at 390 wide.
3. Then the six objects, each in a section:
   - the front under (A) and (B)
   - the back
   - one line naming its gesture
4. Make it work in **light and dark**. Dark ground `#0d0d0f`; the objects keep their printed colours in both themes, as the pass does. Add a toggle at the top.
5. Live behaviour where it is cheap: hover light on fine pointers, press to turn to the back, and the Run again / New event / slider / City-District-Place interactions where you can. Respect `prefers-reduced-motion`.

## Quality bar for your own work

The board is judged against the staff pass and Elias's example, not against "a nice mockup". Before you finish, screenshot every section at 1440 and 390, in light and dark, with headless Chrome (one browser at a time; save the shots in `board3/shots/`). Look at each one and ask:

- Would this sit beside the staff pass without looking like a first iteration?
- Is there real material: paper grain, glass, enamel, metal?
- Are the proportions true?
- Is the print set with care?
- Is anything flat, generic or clip-art?

Redo what fails. Prefer finishing four objects excellently to six adequately. If you run short, say which you left rough.

## Report

- The path to `index.html`.
- One line per object on what makes it real, and any departure from the Lead's idea, with the reason.
- Which shots you looked at.
- What you think is still below the bar.
- Time taken.
