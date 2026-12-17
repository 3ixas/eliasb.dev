# Run 26 brief: Where I'm headed, the rope

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (the engine, "everything works when touched", smoothness), "Checkpoint 9" and "Checkpoint 10" of `CLIMB.md` and its rows for runs 24 and 25, `AGENTS.md`. Then `briefs/board-5.md` ("Rules", "Where I'm headed") and the approved drawing, `board-5/headed.js`, `board-5/headed.css`, `board-5/index.html`. Then `where-im-headed.tsx`, `headed-lead.tsx`, `work.ts` (`work.headed`), `habits.css` and what `calm*.css` says about `.headed`.

All work is under `?v=1`; `main`'s page (no variant, or `?v=0`) must not change. **Output paths:** `results/r7-a`, `../shots/r7-a`.

Elias approved this drawing on the board, so the site must look and move like it: open both side by side and compare. What matters, in his words: "whether the experience of going through the site is excellent, delightful, amazing".

## Build

1. **The rope**, from `board-5/headed.js`, as site code and not a paste: the geometry and the lay in a `*-build.ts` or `*-state.ts` with no DOM and its own tests; the drawing in its own module; the part in React. Typed, named as the repository names things, no board shell. On the site's assembly engine and scroll, not the board's driver. Raw WebGL, no library, nothing added to `package.json`.
2. **The section** as on the board: the statement at display size with its three ends as the buttons they already are (`headed-lead.tsx`, with the names and `aria-controls` it has), the three parts with their story links from `shownSource`, the three cords by their words, the rope off the edge of the window at every width, with and without a scrollbar, and no sideways scroll. On a phone it runs down the page and gathers a cord at each part. Between 721 and 1100 px compose it properly: look at 768, 820 and 1024.
3. **Everything works:** press, hover on fine pointers, pull a cord by pointer or finger, keys. One cord out at a time; let go and it lays back in. A finger scrolling the page past the rope must scroll the page. The words that step back stay at 4.5:1 or better.
4. **The green cord kinks** when it is pulled near the join. Give the pulled cord a smallest bend it never goes under.
5. **Load and cost.** The drawing's code loads when the section is getting near, not with the page. Its first draw (the shader compiles then: 50 to 67 ms) happens before it is in view and not during a scroll if you can help it: when the page is idle, or compiled in parallel (`KHR_parallel_shader_compile`). The canvas draws only when something has changed, never in a loop at rest, and only while it is near the window. Give the WebGL context back or keep it, whichever is safe beside the staff pass's; handle a lost context.
6. **Without it:** no WebGL, a lost context, no script, print and forced colours each show a finished, sensible section. The board draws a simpler finished rope; keep that or better it. Reduced motion: laid from the start, and a chosen cord is shown out without movement.
7. Nothing solid fades. Words may. No new words.

The worst-case fixture passes its own bars to `WhereImHeaded`: it must still hold.

## Measuring and report

Smoothness as in run 18: three runs of a slow walk through the section at 1432 and one at 390, from a fresh load each time; every run given; no frame over 20 ms after the first two, p95 at most 17 ms; say what any longer frame was. The weight the section adds, compressed, and when it is fetched. One full scorecard ("Inside gaps" on home is expected to miss). Static gates as in run 7, and the unit tests for what you touched. Playwright: only the specs that touch this section, one project, one worker; say which failures assert the old design.

Contact sheets in the scratchpad folder your prompt names: the lay at eight steps at 1432×850 and 390×844, light and dark; each cord out; keyboard focus; 768, 1024 and 1920; without WebGL; reduced motion; forced colours. Look at every frame at full size, beside the board's, and fix what falls short.

Commit as you go on `prototype/calm-climb`, plain messages, no attribution. Don't push. Add your rows to `VARIANTS.md`; the Lead writes `CLIMB.md`.
