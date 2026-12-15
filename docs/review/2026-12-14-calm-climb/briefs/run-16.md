# Run 16 brief: Flowtime's wind-up timer

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` (constraints, measuring, report format), `briefs/run-11.md` (the round's rules and the bar), `briefs/run-15.md` (how the last object was specified), and the Run 11–15 rows in `CLIMB.md`. Then read the code of the five built objects and `crafted.css`; runs 14 and 15 are the freshest models. Build the same way.

**Output paths:** `results/r4-f`, `../shots/r4-f`.

## 1. Flowtime: a wind-up timer

Build the board's Flowtime object for real (`docs/review/2026-12-14-calm-climb/board-4/`, the Flowtime section of `objects.js`), to the standard of the jar, the lens and the tags. This is the last of the six; it must not be the weakest.

### Anatomy
- A desk timer with real presence: an enamel shell in Flowtime's dark brown (`#2a211b`) with a soft window highlight, a brass bezel with a knurled edge, a cream enamel face slightly domed under a thin crystal with one glare arc, a ribbed winding knob in the centre, and a small foot. In dark mode the shell must not vanish into the ground: rim light on its edge.
- The face is printed like an instrument: minute numerals 0–80 as today, fine ticks, a short fixed pointer at the top, and the focus arc painted in Flowtime's accent (the clay the slider uses today) with the break arc paler after it. No text under 13 px; numerals may be drawn as strokes if needed.

### Behaviour
- **The focus slider** winds it, exactly as today (5–90, "Focus 38 min", "Break 8 min"): the face turns under the pointer with a light ratchet feel (a small settle at each minute, never sticky), and the arcs repaint. The knob itself can be turned by dragging, and by arrow keys, driving the same value; the slider stays the labelled control.
- **Assembly with `--a`, scrubbed and reversing:** the timer sets down; the face winds from 0 to 38 as the arc paints; the break arc follows; the glare settles last. Reduced motion: whole, at 38.
- **Light:** on fine pointers, the crystal's glare and the brass catch the pointer.
- **Back:** "Pomodoro kept cutting me off mid-flow." on the timer's stamped base plate, with two printed cards under a clip (Pomodoro: "cut off at 25 min, then 5 off"; Flowtime: "all 38 min, then 8 off"), their bars drawn to scale, "Illustrative: one 38-minute session", and the two labels, from `things-pictures.ts` `flowtime.back`. It covers the old drawn back completely, which also removes the dark wedge it shows on hover today.
- Flowtime's tomato keeps its place and its find.

## 2. The six together

With all six built, look at the homepage from top to bottom at 1440 and 390, light and dark, as one page:
- The six objects share one light: same light direction, same shadow softness and length, same scale logic. Fix any that disagree.
- The rhythm holds: objects sit on one grid line at 1440, with even space between subjects.
- Nothing left of the old panels, old backs or old drawings shows anywhere under `?v=1`, on hover, focus, turn or mid-build.

## Measuring and report

As in run 15, with this run's output paths. Capture Flowtime at 1440 and 390, light and dark: whole, wound to 70, the back, and the build down and up. Also save one full-page strip of the homepage at 1440 and 390, light and dark, for section 2. Look at every frame; fix what fails; name the frames. Save close-ups under the scratchpad `r16/` folder named in your prompt.

Commit in small commits starting "Calm climb, crafted objects: "; every commit must typecheck.
