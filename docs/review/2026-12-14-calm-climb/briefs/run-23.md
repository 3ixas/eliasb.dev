# Run 23 brief: Argus Risk's tags unwind on their strings, and each one shows its source and its age

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), `briefs/run-18.md` (engine, the rule that everything works when touched, smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the converted objects, which set the standard: `src/components/parts/assembly-engine.ts`, `plotter-sheet-build.ts`, `lightbox-build.ts`, `lightbox.tsx`, the trial lens's build, state and parts, and the captures in `shots/r5-d/`, `r5-e/` and `r5-f/`. Then the tags: `swing-tags.tsx`, `swing-tags-parts.tsx`, `argus-prices.ts`, the swing tags' stylesheet, their place in `crafted.css`, `ArgusPlate` in `things-i-make.tsx`, `ArgusStream` in `things-plates.tsx`, and the words in `argus-provenance.ts`, `things-pictures.ts` and `case-study-pictures.ts` (its `back.sum`).

All work is under `?v=1`; `main`'s picture (no variant) must not change. **Output paths:** `results/r5-g`, `../shots/r5-g`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Page length is not limited. Judge by watching the page as a visitor; the numbers are a background check. What works best so far is a solid object that is simply there and simply works. Nothing solid ever fades in or out as a ghost.

Beside the sheet, the lightbox and the lens, the tags are now the plainest object on the page. They have one sentence to prove: "A risk simulator where every number shows its source and age."

## 1. The object
- Larger and better made: about seven columns at 1440, the tags big enough that the P&L reads from across a room. Thick letterpress card with a real edge, debossed type, a punched and reinforced eyelet, waxed string with a proper knot over a steel rail that has weight, one light direction, and soft shadows on the wall behind that move and spread with each tag.
- The tags hang **apart from each other** at rest, not overlapping; they may touch when they swing. Their small different angles stay.
- Each tag has a printed **reverse: its source**, the sum the product itself works out, in the words the copy has ("120 × (182.40 − 171.20) × 1.00 = +$1,344", set so it reads as a calculation, with the symbol and "Illustrative").
- At 390 all three still read: two and a bit across with the third reachable, or three hung at different lengths of string. Choose by looking. No text under 13 px.
- Room above and below like the other objects: at least 120 px at 1440 and 80 px at 390, by eye.

## 2. It opens by unwinding
Short and in place, about 0.9 of a screen of scroll, on the engine, scrubbed and exactly reversible.
- The rail is there from the start, with the three tags hanging edge on, their strings twisted tight: three thin lines of card. As the page scrolls the strings let go and each tag spins down its twist, front, source, front, each one a little later and with a different number of turns, slowing as a twisted string does, a touch past square and back. A visitor sees both sides go by, and so learns the tags turn.
- The card shows its true thickness edge on, light crosses its faces as it turns, and the string's twist visibly loosens. Last, the stale tag's stamp lands: pressed ink with a small knock that moves the tag, not a fade.
- Real 3D transforms on pre-painted faces; no animated filter, mask, shadow or clip; shadows are painted once and moved or cross-faded.

## 3. It works
- **Pull a tag and let go**: it follows the hand on its string, comes back with a real pendulum's swing, knocks a neighbour if it reaches it, and **a tug down brings that number its next price**: the print changes at the top of the swing, its age starts again from 0 s, and the stamp is gone. Leave it and it ages second by second, as now, until Argus's own rule stamps it stale at 5 seconds.
- **Press a tag and it turns on its string to its source**; press again and it turns back. Its age keeps counting.
- "New event" stays and still serves the oldest number. With real physics, a fixed step and no work when everything is still.
- A vertical swipe that starts on a tag scrolls the page; a sideways one takes the tag. On a phone, make sure a new price can be had without fighting the scroll.
- Keyboard: each tag is a button that turns it, with its name from existing words ("AAPL, +$1,344"); New event serves prices. The announcement stays as it is, once settled, never every second.
- A press on the rail turns the whole picture to its existing back, by keyboard too with the existing label. Remove the brass hourglass and keep every line that counts finds consistent, as runs 19 to 22 did.
- State (angles, speeds, side, held) in one module with no DOM, tested. The prices keep using `argus-prices.ts` and `argus-provenance.ts`; the case study's picture must not change.
- Reduced motion, no script and focus inside show it whole: fronts square on, one stamped stale.
- Only words that already exist in the site's copy. List any you bring to the homepage.

## Measuring and report
Smoothness as in run 18, for Argus Risk: no frame over 20 ms after the first two, p95 at most 17 ms; run the script three times and give all three, and measure swinging a tag at 1432×850 2×. One full scorecard; "Inside gaps" on home is expected to miss because the room above objects is now set by eye. Static gates as in run 7, with tests for the new state module. Playwright: only the Things I make specs, one project.

Contact sheets: eight steps down and eight up at 1432×850 light and dark, and at 390; a tag pulled, mid-swing, at its new price, stale, and turned to its source; the back; reduced motion; 1024 and 1920. Look at every frame at full size and fix what is below the bar. Save them in the scratchpad `r23/` folder named in your prompt.

Commit in small commits starting "Calm climb, the tags: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
