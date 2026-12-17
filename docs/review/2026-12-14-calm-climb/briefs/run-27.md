# Run 27 brief: Off the clock, the still life

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (the engine, "everything works when touched", smoothness), "Checkpoint 10" of `CLIMB.md`, the commits of run 26 (the rope, which was built from the same board: follow how it did it), `AGENTS.md`. Then `briefs/board-5.md` ("Rules", "Part 1") and the approved drawing: `board-5/clock.js`, `board-5/clock.css`. Then `off-the-clock.tsx`, `off-the-clock-cells.tsx`, `training-today.tsx`, `history-band.tsx`, `off-the-clock.ts`, `off-the-clock.css`, `e2e/off-the-clock.spec.ts`.

All work is under `?v=1`; `main`'s page (no variant, or `?v=0`) must not change. **Output paths:** `results/r7-b`, `../shots/r7-b`.

Elias approved this scene "as drawn": the site must look and move like the board. Open both side by side and compare. The scarf (`board-5/scarf.js`) is the next run's: leave GitHub's year and "What I'm building now" as they are now, below the scene, in good order, and make a clean place for them.

## Build

1. **The scene and its objects,** from `board-5/clock.js`, as site code and not a paste: each object its own part; the stack's lift and the calendar's tear as state with no DOM, tested; on the site's assembly engine and scroll, not the board's driver.
2. **Live data, not the board's.** The book, the film, the facts, their pictures, dates, links and credits come from the signals the section already reads, with every fallback it already has. The objects must hold for what the feeds can really give. Try each and look:
   - a book with no cover, a long title, two authors, "Between books."; a square or very tall cover; the spine's words must fit or be left off;
   - a film with no poster, a long title, no stars, half stars, "Nothing logged yet.";
   - a fact with no picture, the longest and shortest facts in the data, a birth ("Born …"), a wide picture and a tall one, "as of" and "From the archive" states.
   The spine, the ticket and the book's paper take a colour that suits any cover.
3. **The weight stack is the training week.** Keep what `training-today.tsx` does: today is the visitor's own day, right at first paint and after hydration; the choice is a proper group for the keyboard and screen readers, named "My training week"; "Today's workout" changes to the day's. Press a plate, drag the pin, arrow keys. A finger scrolling past must scroll the page: only the pin drags.
4. **The calendar** turns the fact as the date button does today, with its name ("…, next fact"), and the new fact is announced as it is now. Pull or press to tear.
5. **The photo** opens large in place and goes back: by press, key and Escape, focus kept, its alternative text kept.
6. **Phone and between:** as the board at 390; 320 whole. Compose 721 to 1100 properly and look at 768, 820 and 1024: the board only stretches the phone's layout there, which is not good enough.
7. The whole scene with its heading fits one window at 1432×850. At 1280×720 and 1920×1080 it must still be well placed.
8. Nothing solid fades. Words may. No new words. Text 13 px or more, except print that is part of a picture and repeated in words beside it.
9. Without script, in forced colours, in print and with reduced motion the section is whole, and its words and links are all there.
10. **Weight:** say what the section adds, compressed. Pictures at the sizes they are drawn, through `next/image` as now.

## Measuring and report

As run 26's brief: three smoothness runs at 1432 and one at 390 from fresh loads, each given, including while a plate lifts and a leaf falls; one full scorecard; static gates; unit tests; only the Playwright specs that touch this section, one project, one worker, saying which failures assert the old design.

Contact sheets in the scratchpad folder your prompt names, at 1432×850 and 390×844, light and dark: the arrival at eight steps; each plate chosen; the lift; the tear at five steps; the photo open; keyboard focus on every control; the feed cases above; 320, 768, 1024, 1280×720 and 1920. Look at every frame at full size, beside the board's, and fix what falls short.

Commit as you go on `prototype/calm-climb`, plain messages, no attribution. Don't push. Add your rows to `VARIANTS.md`; the Lead writes `CLIMB.md`.
