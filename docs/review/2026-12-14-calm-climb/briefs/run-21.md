# Run 21 brief: Joveen's lightbox switches on, and two films run through it

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), `briefs/run-18.md` (engine, the rule that everything works when touched, smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the converted objects, which set the standard: `src/components/parts/assembly-engine.ts`, `plotter-sheet-build.ts`, `plotter-sheet.tsx`, `sheet-state.ts`, `savings-jar-parts.tsx`, `timer-state.ts`, and the captures in `shots/r5-b/`, `r5-c/` and `r5-d/`. Then the lightbox: `lightbox-parts.tsx`, `lightbox.css`, `hand.tsx`, its place in `crafted.css`, Joveen's plate in `work.tsx` and its words in `src/content/stretch/work-pictures.ts`.

All work is under `?v=1`; `main`'s picture (no variant) must not change. **Output paths:** `results/r5-e`, `../shots/r5-e`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Page length is not limited. Judge by watching the page as a visitor; the numbers are a background check. The tools that work best so far (the sheet's calliper, the jar's lid, the timer's knob) are solid objects that are simply there and simply work. Nothing solid ever fades in or out as a ghost.

## 1. The picture
Its own description already says it: "a filmstrip of the page loading, a frame for each tenth of the old load time. The page is now whole by the sixth frame, where it used to take all ten." Today one film tells that badly, in frames too small to read. Build what the words say.
- **Two films, one above the other, in step:** the page loading before, whole at its tenth frame, and the page loading after, whole at its sixth. "Before" and "After" are written on the glass in grease pencil beside them (words the copy has). The red ring and "page load −40%" stay with the second film's sixth frame and travel with it.
- **Frames big enough to read:** about three and a half across the glass, so a visitor sees a real page arriving: the menu, then the line and its button, then the picture, then each product, using the page's own screenshot. Crisp at 2×.
- **The film is longer than the box.** It comes in from the right edge of the screen, past the page's frame, across the glass, and hangs off the box's left edge in a short curl. This is the one object on the page that breaks the grid, so make it look meant: real film base with the light coming through its perforations, a slight curl and its own shadow on the ground. No horizontal overflow at any width. Move the cord so the two don't fight.
- The box stays on the right beside Joveen's words, about seven columns at 1440, the full column at 390 (about two frames across).
- At rest it shows the moment that makes the point: the second film's sixth frame whole and ringed, the first film's sixth above it still half empty.

## 2. It opens in place
Shorter than BNP's, no separate row and no tilt, so the page doesn't repeat itself: about 0.8 of a screen of scroll, on the engine, scrubbed and exactly reversible.
- The box is there, dark, its glass grey. The light catches the way a tube does, in two or three uneven steps, then holds: glass, film and the ground around it are lit by it. In dark mode this should be the most beautiful moment on the page.
- The films run through from the right, the second a little behind the first, each with weight, and stop in register. The pencil draws its ring, then writes.
- Light is cross-faded layers painted once. Films are pre-painted layers moved by `transform`. No animated filter, mask, shadow or clip; a fixed clip or mask is allowed if the smoothness gate holds.

## 3. It works
- **Pull the film.** A sideways drag anywhere on the films moves both together, under the finger, with inertia, and they come to rest with a frame in register, with a soft catch at each perforated frame. A vertical swipe always scrolls the page. Pulled to either end, film has an end: a cut tail, and a small give.
- **The switch on the box works**: press it and the light goes off or on, with the glow on the ground. Use the existing words "On" and "Off" if it needs any.
- Keyboard: the films are one labelled slider, 1 to 10, arrows, Home and End, with a label from existing words; the switch is a real switch.
- A plain press on the box's frame or the glass turns it over to its back, by keyboard too with the existing label. Remove the brass stopwatch and keep every line that counts finds consistent, as runs 19 and 20 did.
- State (position, speed, register, light) in one module with no DOM, tested.
- Reduced motion, no script and focus inside show it whole and lit.
- Only words that already exist in the site's copy, and the description must stay true of the picture.

## 4. Two small leftovers from run 20 (5 minutes at most)
The calliper's focus ring hugs the tool, not the whole horizon column. On a phone the stacked ends at the horizon read as dots, not bars.

## Measuring and report
Smoothness as in run 18, for Joveen: no frame over 20 ms after the first two, p95 at most 17 ms; run the script three times and give all three, and measure pulling the film at 1432×850 2×. One full scorecard. Static gates as in run 7, with tests for the new state module. Playwright: only the Work specs, one project.

Contact sheets: eight steps down and eight up at 1432×850 light and dark, and at 390; the film at each end and mid-pull; light off; the back; reduced motion; widths 1024, 1920 and 2560 to show the film reaching the screen's edge. Look at every frame at full size and fix what is below the bar. Save them in the scratchpad `r21/` folder named in your prompt.

Commit in small commits starting "Calm climb, the lightbox: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
