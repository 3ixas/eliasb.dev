# Run 20 brief: BNP Paribas's sheet opens into a thousand paths, and answers to the hand

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), `briefs/run-18.md` (engine, pace, the rule that everything works when touched, smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the two converted objects, which set the standard: `src/components/parts/assembly-engine.ts`, `src/components/site/wind-up-timer.tsx`, `timer-state.ts`, `savings-jar-parts.tsx`, `jar.css`, and the captures in `shots/r5-b/` and `shots/r5-c/`. Then the sheet: `plotter-sheet.tsx`, `plotter-parts.tsx`, `plotter.css`, `bnp-engine.tsx`, `simulation-model.ts`, `simulation-copy.ts`, and BNP's plate in `work.tsx`.

All work is under `?v=1`; `main`'s picture (no variant) must not change. **Output paths:** `results/r5-d`, `../shots/r5-d`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Page length is no longer limited. Judge by watching the page as a visitor; the numbers are a background check. This is the first object a visitor meets after the opening, so it has to be the moment they realise the site is something else.

## 1. The jar's first answer (10 minutes at most)
The homepage jar opens on **Lambeth**, a room, same scenario: two months, £2,553 still needed, £1,564 monthly surplus (check these against `thresholdAnswer`). The tag, its link, the notes, the spoken value and the opening animation's notes all follow from that one choice. The case study, the Résumé and `main`'s picture keep Hackney, so don't change `thresholdScenario` itself. If any image description on the homepage names the jar's answer, it must match what the jar shows.

## 2. The composition
- The sheet gets its own row under BNP's words, right of centre on the grid and clearly larger than today (about 8 columns at 1440; the full column at 390).
- The words above it go in two columns from 1025 px, so they take little height and leave no tall empty block: name, role, its line and its links on the left; the two comparisons on the right. Same words, same order when read aloud.
- "Run again" moves beside the sheet or under it, where its effect is seen. "Ship it so it's safe to undo." and its switch stay as they are, after the sheet.

## 3. The sheet opens
It explains the work without a word: a thousand possible paths go in, one price comes out.
- It comes up lying back in a three-quarter view, as paper on a desk, clip off. The paths lift off the paper in a few layers at different heights and hang there as fine wires, fanned out from Today. At the horizon the ends stand up at right angles to the paper as a wall of pins, so the visitor sees the shape of the spread. One price draws taut through all of it. Then the sheet turns to face them while the layers settle back into ink, the pins fold flat, and the clip bites the top edge with a small give in the paper.
- Suggested build: one parent turning under a fixed perspective, with each layer a canvas already painted and moved by `transform` and `opacity` on the engine, at most eight moving at once. **Nothing is repainted while the page scrolls**, beyond what the smoothness gate allows. The layers must show real depth: a soft contact shadow on the paper for each lifted layer, painted once and cross-faded, and nearer wires heavier than farther ones.
- Pace, drift, stillness and exact reversal as the timer and the jar: opens at about a quarter on screen, about 1.3 screens of scroll, about a quarter of a screen still. Reduced motion, no script and focus inside show it whole.
- When whole it must look at least as good as today: the same ink, paper, blots and readout. Readable text stays text, never on a tilted canvas while it is meant to be read.

## 4. The sheet answers
- **The spread is in the visitor's hand.** At the horizon, a small drawn steel calliper spans the 10th to the 90th ends and is plainly something to take hold of. Pull its jaws apart or together, or drag sideways anywhere on the sheet, and every path opens or closes about today's level, the pins restack, One price moves and the readout follows, live. Let go and it settles with weight. Only the calliper itself stops a vertical swipe from scrolling.
- It is true arithmetic: the same walks with their moves scaled, through `statsOf` and the model's own functions. Choose the range so paths don't flatten against the plot's edges. One module with no DOM holds the state (scale, seed, run), tested.
- Keyboard: the calliper is a slider labelled with the existing words "10th–90th spread", its value spoken with the existing format, arrows, Home and End; the existing settled line is announced once it settles.
- Run again draws a new run at the chosen spread, pen lines first and then the many, with the pen's own rhythm. `pricePaths` still feeds the receipt.
- A plain press on the paper turns it to the routing slip and back, by keyboard too with the existing label. Remove the brass chip and keep every line that counts finds consistent, as run 19 did.
- Only words that already exist in the site's copy. Nothing new to read.

## Measuring and report
Smoothness as in run 18, for BNP Paribas: no frame over 20 ms after the first two, p95 at most 17 ms; run the script three times and give all three. Dragging the calliper at 1432×850 2× must hold p95 at most 17 ms too. One full scorecard. Static gates as in run 7, with tests for the new state module.

Contact sheets: ten steps down and ten up at 1432×850 light and dark, and at 390; narrow, middle and wide spreads; Run again part-way and settled; the back; reduced motion; the jar on Lambeth. Look at every frame and fix what is below the bar, in particular any frame where the sheet reads as a tangle or a flat picture on a tilt. Save them in the scratchpad `r20/` folder named in your prompt.

Commit in small commits starting "Calm climb, the sheet: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
