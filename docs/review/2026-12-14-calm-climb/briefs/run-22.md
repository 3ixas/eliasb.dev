# Run 22 brief: Optegra's trial lens comes together and brings the page into focus

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), `briefs/run-18.md` (engine, the rule that everything works when touched, smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the converted objects, which set the standard: `src/components/parts/assembly-engine.ts`, `lightbox-build.ts`, `lightbox.tsx`, `lightbox-state.ts`, `film-ink.ts`, `plotter-sheet-build.ts`, `timer-layers.tsx`, and the captures in `shots/r5-b/`, `r5-d/` and `r5-e/`. Then the lens: `trial-lens.tsx`, `trial-lens-parts.tsx`, `trial-lens.css`, its place in `crafted.css`, Optegra's plate in `work.tsx`, its words in `src/content/stretch/work-pictures.ts`.

All work is under `?v=1`; `main`'s picture (no variant) must not change. **Output paths:** `results/r5-f`, `../shots/r5-f`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Page length is not limited. Judge by watching the page as a visitor; the numbers are a background check. What works best so far is a solid object that is simply there and simply works. Nothing solid ever fades in or out as a ghost.

## 1. The composition
- Optegra changes sides from 1025 px: the print with its lens on the left, about seven columns, hanging slightly past the left text edge if that looks better; its words at the right, with "Measure whether it works." under them. The words still come first when read aloud, and first on a phone.
- It needs room above: today it starts 56 px under Joveen's box and the two run together. Leave at least 120 px at 1440 and 80 px at 390, by eye.

## 2. It opens like a camera lens
This is the page's one optical object, so it opens the way a great lens teardown does, in its own way: short and in place, about 0.9 of a screen of scroll, on the engine, scrubbed and exactly reversible.
- The print lies on the ground from the start, the page on it soft. Above it the lens stands apart along one axis in a three-quarter view: the knurled front ring, the first glass, a thin brass or black spacer, the second glass, the rim with its hundred engraved ticks and its tab, the retaining ring behind. Five or six elements, each worth seeing alone: real edge thickness, ground glass edges, a faint coating colour in the reflections, fine thread and engraving, one light direction, and their shadows falling on the print.
- They close up along the axis, each seating with a small click of weight, while the whole turns to lie face down on the print. The glass takes the page beneath it as it lands. Then the tab swings round and the page under the glass comes into focus.
- Elements are painted once and moved by `transform` and `opacity`; focus is a cross-fade of layers already painted soft and sharp. No animated filter, mask, shadow or clip.

## 3. It works
- **Drag the glass** anywhere on the print, as today, with a little weight and a soft settle. The page shows through it magnified, bending at the edge. Beyond the print's edge it shows the ground.
- **Swing the tab** between two stops, and it clicks into each: "Before 62%", where the page under the glass is soft and 62 ticks are lit, and "After 88%", where it is sharp and 88 are. These two are the only measurements there are, so it never rests or speaks between them. The stops carry the words the copy has, readable on the rim or beside it.
- A finger that starts up or down scrolls the page. Aim for both controls being obvious without a word: the tab must look like a lever.
- Keyboard: the glass moves with the arrow keys as now; the tab is its own labelled control ("Core Web Vitals pass rate") that speaks each stop.
- A plain press on the print turns it to its back, by keyboard too with the existing label. Remove the brass eye and keep every line that counts finds consistent, as runs 19 to 21 did.
- Moving the glass no longer writes inherited custom properties. Keep the lens's drawing crisp at 2× and its refraction convincing: a canvas with pre-painted sources is fine if it holds its frames.
- State (place, stop, held) in one module with no DOM, tested.
- Reduced motion, no script and focus inside show it whole, at "After 88%".
- Only words that already exist in the site's copy; its descriptions must stay true.

## Measuring and report
Smoothness as in run 18, for Optegra and for Joveen above it (Optegra's lens entering cost a long frame there): no frame over 20 ms after the first two, p95 at most 17 ms; run the script three times and give all three, and measure dragging the glass at 1432×850 2×. One full scorecard. Static gates as in run 7, with tests for the new state module. Playwright: only the Work specs, one project.

Contact sheets: eight steps down and eight up at 1432×850 light and dark, and at 390; the glass at four places including past the print's edge; both stops and mid-swing; the back; reduced motion; 1024 and 1920. Look at every frame at full size and fix what is below the bar. Save them in the scratchpad `r22/` folder named in your prompt.

Commit in small commits starting "Calm climb, the lens: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
