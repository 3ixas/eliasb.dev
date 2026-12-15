# Run 14 brief: Threshold's glass jar

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` (constraints, measuring, report format), `briefs/run-11.md` (the round's rules and the bar), `briefs/run-13.md` (how the last object was specified), and the Run 11–13 rows and Checkpoint 5 in `CLIMB.md`. Then read the code of the three built objects (`plotter-sheet.tsx`, `plotter-parts.tsx`, `lightbox-parts.tsx`, the lens component from run 13, `hand.tsx`, and their CSS with `crafted.css`). Build the new object the same way: structure, assembly, light, turn, stroke lettering.

**Output paths:** `results/r4-d`, `../shots/r4-d`.

## 1. Threshold: a glass savings jar

Build the board's Threshold object for real (`docs/review/2026-12-14-calm-climb/board-4/`, the Threshold section of `objects.js`), to the standard of Optegra's lens.

### Anatomy
- A clear glass jar with true glass behaviour:
  - thick, slightly green-tinted edges
  - a heavy base that bends light
  - vertical highlights and one soft window reflection
  - the notes inside distorted at the sides and tinted through the glass
  - the label's faint reflection on the back wall
- A screw lid in copper enamel (Threshold's colour, `#c58f5e`) with a knurled edge, thread and a highlight.
- A kraft-paper label round the jar with "Threshold" handwritten (stroke lettering from `hand.tsx`).
- Folded banknote-like notes inside, with creases and shading: one "£2,500", then "£1,496" twice. Draw generic guilloche patterns; never imitate a real currency's design.
- A kraft tag on a string from the neck carrying the link, as today (`threshold-link.ts`), in live text or strokes as the 13 px floor requires.

### Behaviour
- **City / District / Place** drive it exactly as they do now: each step adds its part of the link and drops one note into the jar (it falls, lands on the stack and settles with a small bounce). Going back lifts it out.
- **Assembly with `--a`, scrubbed and reversing:** the empty jar settles; the notes drop in one after another; the lid screws on (a quarter turn); the label and tag arrive last. Reduced motion: whole.
- **Light:** on fine pointers, a highlight slides across the glass and lid with the pointer.
- **Back:** "On paper first, then a day of slices." as a spiral notebook page: 57 user stories, 13 slices built in a day, 182 tests as tallies in fives, and the label ("The link is the save file", "no account, no backend"), from `things-pictures.ts` `threshold.back`. It must cover the old drawn back completely.
- Threshold's brass objects (the key, and the pencil on its note) keep their places and finds.

## 2. Two faults from run 13 (Optegra)

- **The back at 360 px and under** drops its two labels. Words never disappear: make them fit (wrap, or a smaller layout) at 320 as well.
- **Touch:** a finger that starts on the lens drags it instead of scrolling the page. Let vertical swipes scroll (for example `touch-action: pan-y` with drag on horizontal movement, or dragging only from the tab), and say which you chose.

## Measuring and report

As in run 13, with this run's output paths. Capture Threshold at 1440 and 390, light and dark: whole, the back, each City/District/Place step, and mid-assembly frames scrolling down and back up (dark too this time). Look at every frame against the lens and the staff pass; fix what fails; name the frames. Save close-ups under the scratchpad `r14/` folder named in your prompt.

Commit in small commits starting "Calm climb, crafted objects: "; every commit must typecheck.
