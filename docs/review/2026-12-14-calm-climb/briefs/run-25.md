# Run 25 brief: the lens, two backs worth turning to, and the last loose ends of the six objects

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (engine, "everything works when touched", smoothness), "Checkpoint 7" to the end of `CLIMB.md` and its rows for runs 20 to 24, `AGENTS.md`. Then the files each part names.

All work is under `?v=1`; `main`'s page (no variant) must not change. **Output paths:** `results/r6-b`, `../shots/r6-b`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Judge by watching the page as a visitor. Nothing solid ever fades in or out as a ghost; words may. No new words: only those the copy has.

Do the parts in this order. Finish each before the next; a part left out is better than a part half done.

## 1. Optegra's lens
`trial-lens*`, `lens-ink.ts`, `trial-lens.css`.
- **The resting place** clips the headline: "Choose Our Top" loses its C and its p at the rim. Choose the place, the glass's size or its power so the whole headline reads, with nothing important cut.
- **The swing to "After 88%"** shows the headline twice, a blurred copy beside the sharp one. Find out why (the two pictures not in register, or a cross-fade between them), and make it come into focus the way a lens does: one picture, sharpening in place.
- **The large shadow** shows a band where its gradient steps. Make it smooth at 2× in both schemes.
- **Turning over:** the lens is glued to the print and goes round with it. It should be lifted clear as the print turns beneath it, then set down on the back where it covers no words; turning back does the same in reverse. Its ring on keyboard focus sits square to what it surrounds (today it is tilted off the print).

## 2. The lightbox runs off the screen
At 1432 wide the two films, their shadows and the cord stop about 15 px short of the right edge of the window, in a hard vertical cut. Elias uses this exact width on a Mac, where the scrollbar takes no room. They must run off the edge at every width, with and without a scrollbar, with no sideways scroll. Check 390, 1024, 1432 and 1920.

## 3. Two backs worth turning to
Both are mostly empty beside their fronts. Each must reward the press with something true, drawn to the standard of the front.
- **BNP Paribas's sheet** (`work-backs`, `plotter-parts.tsx`): the routing slip stays on the left. The bare right half becomes the engine the slip leads to, drawn on the paper's reverse by the same pen: a plan of its seventy projects as small linked boxes, the route from the fifth stamp crossing the paper into it and the one new box it adds picked out. "The engine, around 70 projects" moves from the slip to its place beside the drawing. The front's paths may still show faintly through.
- **Joveen's lightbox** (`lightbox-parts.tsx`): its title is "Under the shop window." The back plate is off, and you look into the box: the lamp tube and its wiring, and three trays set across it at full width, one each for React, PHP to Spring Boot and MySQL, from top to bottom as a request goes. React's tray has the parts a page needs first lit and the rest waiting; PHP to Spring Boot's has its modules half changed over, one out of its socket; MySQL's finds its one row through an index tab. The words are printed labels on the trays. The existing description already says all of this.
- Both at 390 too, with no text under 13 px. The sheet's focus ring goes round the clip as well, not through it.

## 4. The finished objects rest in the middle
- The closed timer stands low in the window, with a third of the screen empty above it; on a phone "Break 8 min" is under the fold when the timer closes. When an object with an answer (the timer and the jar) has closed, object and answer together should stand near the middle of the window for the still part of the scroll, at 1432×850 and 390×844. Change how far they ride, not the pace of the opening.
- The timer's slider fades in, so its thumb is a ghost. Let the track draw and the thumb slide to its place from the left end, or find something better; only the words fade.

## 5. Loose ends, if there is time
In this order: the lightbox switch's name is only "On", so give it a name from words the site has; light specks on the pass strap's seam, and the broken light line along the dark card's top edge; BNP's paths are white on pale paper in forced colours; text clipped at the left edge of `/things-i-make` under the variant; the jar's tag text under 13 px while it is open, and its notes crowding when a key moves focus there before any scrolling.

## Measuring and report
Smoothness as in run 18 for all six, three runs, all given: no frame over 20 ms after the first two, p95 at most 17 ms. One full scorecard; "Inside gaps" on home is expected to miss. Static gates as in run 7. Playwright: only the Work spec, one project; say which failures you traced.

Contact sheets at 1432×850 light and dark and at 390: the lens at eight steps, at rest at 2×, dragged to three places, mid-turn and on its back; the lightbox's right edge at the four widths; both new backs at full size; the timer and the jar at rest. Look at every frame at full size and fix what is below the bar. Save them in the scratchpad `r25/` folder named in your prompt.

Update `VARIANTS.md`. Commit in small commits starting "Calm climb, the polish: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
