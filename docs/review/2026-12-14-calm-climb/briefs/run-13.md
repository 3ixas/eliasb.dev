# Run 13 brief: Optegra's trial lens

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:**

- `briefs/run-7.md`: the constraints, measuring commands and report format.
- `briefs/run-11.md`: this round's rules, the surface and the bar. All of it still holds.
- `briefs/run-12.md`.
- The Run 11 and Run 12 rows and Checkpoint 5 in `CLIMB.md`. Elias approved BNP's plotter sheet and Joveen's lightbox as the standard for the other four.
- The code for those two:
  - `src/components/site/plotter-sheet.tsx` and `plotter-parts.tsx`
  - `lightbox-parts.tsx` and `hand.tsx`
  - `src/app/plotter.css`, `lightbox.css` and `crafted.css`

  Build the new object the same way: the same structure, assembly, light and turn, sharing `crafted.css`.

**Output paths:** `results/r4-c` and `../shots/r4-c`.

## 1. Optegra: a trial lens over the printed site

Build the board's Optegra object for real (`docs/review/2026-12-14-calm-climb/board-4/`, the Optegra section of `objects.js`) to the standard of the staff pass and the two approved objects.

### Anatomy

**The print** is a matte photo print of `public/work/optegra/home.webp` with a white border, slightly tilted, lying on the ground.

**The trial lens:**

- A thin metal ring, true to a 38 mm trial lens at the print's scale, with a short, flat, flared tab handle that is nearly horizontal. It must not read as a magnifier.
- The glass:
  - thicker and darker at its edge
  - a thin bright rim highlight
  - one soft specular arc
- Through the glass the print is sharp, slightly magnified, with a little edge refraction. Outside it, the print is a touch soft, as if out of focus.
- The sharp copy follows the print's tilt exactly; run 10's board left it slightly off.

### Engraving

- The rim carries 100 fine ticks, with the ticks at 62 and 88 picked out in Optegra's teal (`#07535b`).
- "Before 62%" and "After 88%" are engraved small, following the ring's curve. "Core Web Vitals pass rate" is engraved on the tab.
- Draw the engraving as strokes or paths, so the 13 px floor doesn't fail on SVG text. The facts stay available to assistive technology through the picture's description, `work-pictures.ts` `optegra.vitals`.

### Gesture

- Dragging the lens (pointer and touch) moves the sharp area over the print.
- The keyboard can move it too: arrow keys on a focusable handle, with a visible focus ring at 3:1 and a 44 px hit area.
- With reduced motion it rests where it lies and still responds to dragging, without animating.

### Assembly with `--a`, scrubbed and reversing

1. The print slides into place.
2. The lens drops onto it from slightly above, as a shadow tightening.
3. The print comes into focus under the glass.
4. The engraving appears last.

Scrolling up reverses the order. With reduced motion, the object is whole.

### Light, back and turning over

- **Light:** on fine pointers, a sheen follows the pointer across the glass and the metal.
- **Back:** "Measured first, then built." is printed on the print's reverse:
  - the hundred squares, 62 passing before and 88 after
  - the two changes, p95 page load −30% and Consultation conversion +15%
  - the labels, from `work-pictures.ts` `optegra.back`

  It must cover the old drawn back completely, as the other two backs do.
- Optegra's brass object rests beside the print and still turns it over.

## 2. Finish on the approved two

- **Joveen:** in light mode the lightbox's black aluminium frame is heavy against the pale ground. Make it brushed aluminium, a mid-grey with highlights, in light mode. Keep the dark frame in dark mode.
- **BNP's clip:** it still reads a little like a grille. Reduce the body's horizontal grooves to one folded lip line, and keep the two wire handles.

## Measuring and report

As in run 12, with this run's output paths:

- One full scorecard run.
- The four capture sets.
- The static gates.
- Playwright at both projects, with failures sorted: contrast and focus on `/`, plus the work and ground specs.

Capture Optegra at 1440 and 390, in light and dark, including frames mid-assembly scrolling down and scrolling back up, and one frame after a drag. Look at every frame against the staff pass and the two approved objects. Fix what fails, and name the frames in your report.

Commit in small commits starting "Calm climb, crafted objects: ". Every commit must typecheck.
