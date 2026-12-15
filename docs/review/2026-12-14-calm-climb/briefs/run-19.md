# Run 19 brief: Threshold's jar opens, closes and answers for real

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), `briefs/run-18.md` (engine, pace, the rule that everything works when touched, smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the timer, which sets the standard: `src/components/parts/assembly-engine.ts`, `src/components/site/wind-up-timer*.ts(x)`, `timer-layers.tsx`, `timer-state.ts`, and `shots/r5-b/` (look at `build-1432-light.jpg` and `close-open.jpg`). Then the jar: `savings-jar-parts.tsx`, its plate in `things-i-make.tsx` and `things-plates.tsx`, `jar.css`, `src/content/stretch/threshold-calculator.ts`, `threshold-link.ts`, and the calculator words in `case-study-pictures.ts`.

All work is under `?v=1`. **Output paths:** `results/r5-c`, `../shots/r5-c`.

## 1. Settle what Elias chose (10 minutes at most)
- Links: the pen stroke, `b`, is the only style. Headings: `a`, larger, is the only style. Remove `?link` and `?head`, their boot-script code and the other styles' CSS.
- The timer: turning it over must no longer announce "Found the tomato timer". On a phone, the open timer must keep its knob on screen.

## 2. The jar opens
- Move it onto the engine: its own row under its words, off-centre the other way from the timer so the two do not read as one layout twice; the timer's pace, drift, stillness and exact reversal.
- It opens like a product teardown, in its own way and not the timer's: the lid unscrews by its thread and lifts; its sealing disc drops away from it; the twine and tag loosen; the paper label peels off its curve; the banknotes rise out, unfold and stand in the air in order, each a whole engraved note worth looking at; the glass body turns enough to show its thickness, thread and base. Then it closes in working order: notes fold and settle with weight, label wraps, lid screws home.
- Each layer is drawn to the timer's standard, with one light, honest thickness and real refraction cues in the glass. No animated filter, mask, shadow or clip.

## 3. The jar answers
- It becomes Threshold itself, using the product's own calculation (`thresholdAnswer`) and the site's scenario (£2,400 a month, £2,500 saved, two others).
- **Turn the lid** to move through the 33 districts, with a light click for each. Choose the property type with the product's own words (Room, Studio, 1-bed, 2-bed, 3-bed), which replace City, District and Place.
- The notes recount to that answer: what is saved, then one note for each month still needed, real amounts printed on them. "Move now" leaves the lid off. Where the income doesn't cover the month, the jar shows that plainly and nothing pretends to fill it. Design for many months (14, 40) so the jar never overflows or lies.
- The answer reads beside the property types in the calculator's existing words ("two months", "until you can move in", "£2,992 still needed upfront", "£1,496 monthly surplus"), and the tag carries the district and the link to that exact scenario, as `threshold-link.ts` writes it.
- The lid is a labelled, keyboard-operable control with arrow keys and a spoken value; the answer is announced once it settles. A sideways or circular drag turns it; a vertical swipe scrolls the page.
- Only words that already exist in the site's copy. List each one you bring to the homepage.
- A plain press on the glass turns the jar over to its existing back. Remove the brass key; if the find count now cannot be completed, make every line that counts finds consistent and say what you changed.
- Put the state in one module with no DOM, tested, calling the existing calculator.

## Measuring and report
As in run 18, with this run's paths and the same smoothness targets for Threshold; run the smoothness script three times and give all three. One full scorecard. Contact sheets: ten steps down and ten up at 1432×850 light and dark, and at 390; five real answers (move now, one month, two, many, not covered); the back; reduced motion. Look at every frame and fix what is below the bar. Save them in the scratchpad `r19/` folder named in your prompt.

Commit in small commits starting "Calm climb, the jar: "; every commit must typecheck. Report as in run 7, and end with what still looks below the bar to you.
