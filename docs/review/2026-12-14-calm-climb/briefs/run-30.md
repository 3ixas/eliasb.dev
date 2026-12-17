# Run 30 brief: the lower page as one, and what the runs left

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (the engine, smoothness), "Checkpoint 10" of `CLIMB.md` with the rows for runs 26 to 29. `AGENTS.md`.

All work is under `?v=1`; `main`'s page must not change. **Output paths:** `results/r7-e`, `../shots/r7-e`. Everything drawn is approved: fix and join, don't redesign. No new words.

## In this order

1. **See the page he will see.** The dev server has no GitHub token, so nobody has looked at the still life, the scarf and Say hello in a row. Make one fixture that shows the whole homepage with the scarf's fixture year in it (reuse the homepage's own parts; a small switch, not a copy of the page), and walk from "Where I'm headed" to the end at 1432 and 390, light and dark. Judge the joins: the room between the parts, a part leaving as the next arrives, anything that stands alone in an empty window for longer than it should, two things moving at once. Fix what falls short.
2. **Smooth all the way.** One slow walk of that whole page at each size, recorded: three at 1432, two at 390, from fresh loads. Runs 26 and 29 left one to three frames of 33 ms in each walk, causes unknown. Find them with a trace (what ran in that frame: a fetch arriving, a layer made, a decode, a canvas upload, garbage) and fix what is ours. Say which can't be fixed and why. A 33 ms frame that is the first two of a load doesn't count.
3. **The focus ring.** It is cobalt on the pass, its signing line and the sheet, and black or white everywhere else. One ring for the page: the black and white one.
4. **The résumé page's ending:** its cobalt glow is cut off in a straight line where Say hello begins, and Say hello's left edge is not the sheet's. Let the glow end softly; line the two up.
5. **Arrows.** "eliasb.dev ↗" under "What I'm building now" without a year has a far larger, thinner arrow than every other link of its size; in Safari's engine ↗ draws small. One arrow, in proportion to its words, everywhere on the page.
6. **The scarf:** the yarn bends sharply when today is Sunday, Monday or Tuesday; the pointed day's outline is broken at its sides; at phone width, print stops at June.
7. **The rope on a phone:** its last bend is still loose when the foot of the section arrives. Lay it sooner.
8. **The still life with no book:** the ticket stands in a gap. Close it.
9. **Older ones:** on a phone the jar's loose "Threshold" label touches the tag on its way; at 320 "+15%" is cut on the lens's back; on the phone's archive page the years' line runs through descriptions.
10. `verify:type-scale` fails in part on five lines of run 29's: put them on the scale.

## Measuring and report

The frozen scorecard, full, for the homepage and the BNP page, with its captures. Static gates and all the object unit tests. Playwright, one project (1440 light), one worker: `say-hello`, `off-the-clock`, `homepage-signoff`, `resume`, `forced-colors`, `contrast`, each without `?v` and then under `NEXT_PUBLIC_CALM_V=1` in the way earlier runs did it, saying which failures assert the old design. If `say-hello.spec.ts` still fails on "Newsreader" without `?v`, find out whether this branch caused it; if so, put it right.

Then the weight of the homepage's script, compressed: what loads with the page and what each object fetches later.

Contact sheets in the scratchpad folder your prompt names: the whole fixture page from "Where I'm headed" down, at both sizes, light and dark; each fix, before and after. Look at every frame at full size.

Commit as you go on `prototype/calm-climb`, plain messages, no attribution. Don't push. No `vercel` commands. Add your rows to `VARIANTS.md`; the Lead writes `CLIMB.md`.
