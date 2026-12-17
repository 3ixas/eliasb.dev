# Run 28 brief: GitHub's year, the scarf

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (the engine, "everything works when touched", smoothness), "Checkpoint 10" of `CLIMB.md` with the rows for runs 26 and 27, and the commits of those two runs: follow how they turned the board into site code. `AGENTS.md`. Then `briefs/board-5b.md` and the approved drawing, `board-5/scarf.js`, `board-5/scarf.css`. Then `github-year.tsx`, `contribution-calendar-model.ts`, `GitHubCell` in `off-the-clock-cells.tsx`, `integrations/github.ts`, `activity-days.ts`, `e2e/off-the-clock.spec.ts`.

All work is under `?v=1`; `main`'s page must not change. **Output paths:** `results/r7-c`, `../shots/r7-c`.

Elias approved this drawing: the site must look and move like the board. It replaces the GitHub cell below the still life.

## Build

1. **The scarf** from `board-5/scarf.js` as site code: the knitting (which day is where, how far it has got, which day is under a point) as state with no DOM, tested; the wool's drawing in its own module; the part in React. On the site's engine and scroll.
2. **The site's own data:** days, counts, levels, months and total from what `GitHubYear` already reads. Levels and the total must agree with it. Today is the visitor's data's last day: the last block on the needle, with the rest of the week's stitches still on the other needle, whatever weekday it is (try all seven). A year that starts mid-week, an empty year, a very heavy one, a total in five figures.
   - The dev server has no GitHub token, so the year is missing there. Use or extend a fixtures page with his real public numbers as the board holds them, and walk it there. On the homepage without a year, "What I'm building now" must stand well alone; with a stale year, "as of" must show as it does now.
3. **Words as on the board:** "GitHub, the past year"; the total, large; "contributions in the past year"; the months; the day's number and date beside its swatch; "What I'm building now", "Live from GitHub", the project, its description, which can be long, short or missing.
4. **It works:** point, tap, hold and drag along it, arrow keys by day and week, Home and End. One tab stop, a name that gives the total as now, and the chosen day told to a screen reader as its count and its date, in words the copy has. A finger scrolling must scroll the page.
5. **Phone:** down the page as on the board, months on its edge. **721 to 1100** composed properly: the board leaves the right side empty there.
6. **Load:** the drawing took about 180 ms in one go on the board. Fetch its code when it is getting near, draw the wool in slices while the page is idle so that no task runs over 50 ms, and have it done before it is seen. Draw at the screen's density up to 2. Mind memory on a phone: say how many megapixels the canvases hold, and stay under 16. Free what is not needed.
7. Whole without script, in forced colours (where wool colours vanish, the year must still read), in print and with reduced motion. Nothing solid fades. No new words.

## Then, if there is time, from run 27

- "Skipping rope intervals", his longest session, ends right above the calendar at 1432 and nearly reaches the edge at 390: give it room.
- A short fact under a wide picture leaves the lower half of the leaf empty: let the picture or the words take the space.

## Measuring and report

As run 26's brief: three smoothness runs at 1432 and one at 390 from fresh loads (on the fixtures page), each given; one full scorecard of the homepage; static gates; unit tests; only the Playwright specs that touch this section, one project, one worker, saying which failures assert the old design. Weight, compressed, and when it is fetched.

Contact sheets in the scratchpad folder your prompt names, at 1432×850 and 390×844, light and dark: the knitting at eight steps; a day pointed at, by keys and by touch; the seven weekdays; the data cases; without a year; 320, 768, 1024 and 1920; forced colours, print, reduced motion. Look at every frame at full size, beside the board's, and fix what falls short.

Commit as you go on `prototype/calm-climb`, plain messages, no attribution. Don't push. Add your rows to `VARIANTS.md`; the Lead writes `CLIMB.md`.
