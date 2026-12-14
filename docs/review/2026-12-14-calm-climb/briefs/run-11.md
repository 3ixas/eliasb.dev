# Run 11 brief: objects on the ground, and BNP Paribas's plotter sheet

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

**Everything in `docs/review/2026-12-14-calm-climb/briefs/run-7.md` still applies:** where you are, what to read, the constraints that never move, the measuring commands and the report format. Read it first, then read:

- `briefs/run-9.md` (the quiet rules all still hold)
- `briefs/board-4.md`
- in `CLIMB.md`: Checkpoint 4, Board 4 and Board 4 answers

**Output paths:** `results/r4-a`, `../shots/r4-a` and `../shots/r4-a-full` (the last is not needed if the field switch is gone; see 1).

## Why

At checkpoint 4, Elias said the calm is right but the craft is far below the bar. The staff pass is the only thing on the site at the level he wants: "Everything else looks like a first iteration; for example, the panels are just a Colour panel with a half assed image on top."

He approved board 4: each field becomes a crafted physical object, sitting **on the ground with no panel**. He has lifted the run cap and wants this site to be the best in the world. The work is judged against the staff pass, not against "good enough".

**The board** is in `docs/review/2026-12-14-calm-climb/board-4/`: `index.html`, `board.css`, `board.js`, `objects.js` and `hand.js`. To view it, serve that folder together with fonts and images from the repo, or read the code. The published copy is https://claude.ai/artifact/G6QiqQd8eu9UegdQ1fh9Pq (you can't open that; use the local files). The board is the design. Port from it and raise it; don't copy its shortcuts.

## 1. The surface: objects on the ground (all six subjects)

Under `?v=1`:

- **Remove the field panels.** That means their tint, radius and box. Each subject's picture now sits straight on the page ground.
- **The field switch goes:** `?fields`, `calm-fields` in sessionStorage, `data-fields` and its CSS. Update `VARIANTS.md`.
- **Each object carries its subject's colour in its own materials,** as the staff pass carries the employer's band.
- **The five subjects not built this run:** their current kept thing sits on the ground with a soft contact shadow, at its current size. This is an interim state. Make it tidy, not new.
- **Keep the layout grid.** Words stay in the left column at 1440 and above the object at 390. Keep the scroll assembly (`--a`, scrubbed both ways), the brass objects and their finds (the "7 to find" receipt must still count every find).
  - Each brass object stays on the ground beside its subject's object, small, like a thing resting on the same desk, about 40–48 px.
  - Pressing it still turns the picture over.

## 2. BNP Paribas: the plotter sheet, to the staff pass's level

Build the board's BNP object for real, on `/` under `?v=1`. Study the staff pass's code first (`src/components/parts/staff-pass.tsx`, `pass-back.tsx`, `pass-clip.tsx`, `pass-light.tsx` and its CSS). Match its standard of anatomy, print, material, light and back.

### Anatomy

- An A4 sheet in landscape (true 297 × 210 proportion) with a printed 5 mm grid, paper grain, a slight curl at one corner and a fine edge shadow.
- **A real bulldog clip:**
  - a black spring-steel body with a folded lip gripping the paper
  - a rolled hinge
  - two flat wire handles folded back
  - steel highlights
- Draw it in SVG/CSS, not raster.

### Print

- **The paths in the subject's green ink,** with the existing simulation (`simulation-copy.ts` and the current BNP picture's engine):
  - the faint many and a few heavier pen lines with pen pressure
  - an occasional ink blot
  - the dashed one-price line, labelled "One price"
  - the stack of path ends at the horizon
  - "Today" and "Horizon"
- **The readout** (Paths 1,000 · One price 1.8% above today · 10th–90th spread 86.9%) as a small ruled table printed on the sheet, in live text. It must be readable at 390: set a minimum size and let the table wrap to two rows on a phone, rather than shrinking it to 6 px.
- **"Illustrative"** as a rubber stamp: uneven ink, a slight rotation. It stays live text.

### Assembly and gestures

- **Assembly with `--a`, scrubbed and reversing:**
  1. the sheet slides up into place
  2. the clip drops onto it
  3. the pen plots the paths as `--a` rises, so scrolling down draws them and scrolling up un-draws them
  4. the readout and the stamp print last

  This is Take D's signature; it must reverse cleanly. With reduced motion, the sheet is simply whole.
- **Run again:** the plotter redraws one pen line at a time and prints that run's own figures, in the site's existing wording.
- **Light:** on fine pointers, a sheen follows the pointer over the paper and the clip, as on the pass. Nothing moves on touch or with reduced motion.

### The back

- Pressing the brass object, or the sheet itself if that fits the existing `Turnable` pattern, turns the sheet over.
- **The back** is the sheet's reverse, with the paths showing through faintly, and the routing slip clipped on: "A pricer, a phase at a time, into the engine." It carries one ink stamp per phase (Grill the problem, Plan, Build test-first, Self-review, Health review) and its labels, from `work-pictures.ts`. Make the stamps real ink stamps (uneven ink, ±rotation, a date-style ring on some), not icons.

### Rules that still hold

- Words and figures exactly as in content.
- The picture is hidden from assistive technology, with its existing description.
- Focus rings at 3:1.
- Two weights on the ground.
- 44 px hit areas.
- It keeps its printed colours in both themes.

## 3. Quality bar

Before you finish, capture the BNP object at 1440 and 390, in light and dark, reduced and motion, including mid-assembly frames scrolling down and scrolling up. Look at every frame and ask whether it would sit beside the staff pass without looking like a first iteration. Fix what fails. Name the frames in your report.

## Measuring and report

As in run 7, with this run's output paths:

- one full scorecard run (all eight cases)
- captures: home-390-light, home-1440-light, home-390-dark and bnp-390-light (motion and reduced)
- static gates: lint, tsc, `verify:copy` and `verify:craft`
- Playwright at `chromium-390-dark` and `chromium-1440-light`: contrast and focus on `/`, the ground and Off the clock specs (the receipt and finds), plus whatever you touched. Sort failures into real faults (fix them) and assertions on the old design (list them).

Commit in small commits starting "Calm climb, crafted objects: ".
