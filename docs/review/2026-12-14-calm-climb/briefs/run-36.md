# Run 36 brief: the BNP Paribas story, part 2 (each decision with its object; the records and the tray)

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-35.md` (its reading list and rules all apply), the run 35 row in `CLIMB.md`, the board's `board-6/index.html`, `board.js`, `flag.*`, `records.*`, `phases.*`, and what run 35 built (`git show --stat c92bb3d 907bbc5 f1e868e 2a83e30`). Start every command with `export PATH="/opt/node24/bin:$PATH"`. **Output paths:** `results/r9-b`, `../shots/r9-b`, scratch `/tmp/calm/r36/`.

All work is under `?v=1` and on `/work/bnp-paribas` only; `main`'s page and the other story pages must not change.

## In this order

1. **Decisions, as the board lays them out.** Each decision gets its own row: its lead and paragraph on one side, its object on the other, alternating sides as the board does, and its own room above and below. "Ship the risky change…" with the flag switch beside it (move it up from under the section), "Validate the data…" with the records, "Give AI work phases." with the tray. The board, which Elias approved, outranks the scorecard's section-gap measure: if a frozen measure can't see the rows as one section, say so and keep the layout. At 390, each object full width under its words, the switch's target at least 44 px and the switch large enough to read as an object, not an icon.
2. **The records:** ten index cards with a red head line, blue rules, brass eyelets, tied by waxed thread; card 07 tied to nothing. Scroll deals the cards, ties the threads and runs the check, both ways, through `data-asm`; the check ticks each card it reaches and rings 07 with "caught on load"; 07 never gets a tick. Run again repeats the check. One button, a name that says what it does, a visible cobalt ring.
3. **The phase tray:** a wooden tray of five roll-top bays with brass labels ("grill the problem", "plan", "build test-first", "self-review", "health review"); a slip from the sheet passes through in order, only its own bay opening, each stamping its number. Scroll carries it, both ways; Run again does it by hand. On a phone the slip must finish before the tray leaves the window (the board left a tall gap). Stamp numerals as drawn marks; every number also readable at 13 px or more on the labels.
4. **A press before the code arrives must not be lost.** Run 35 found that `deferred.tsx` drops a press made on an object before its code has come; the homepage's objects share the loader. Make the first press count: replay it once the object is live, or hydrate on pointer down soon enough that the press lands. Prove it on the flag and on one homepage object (the lightbox's switch) with a test that presses at once after load.
5. Reduced motion everywhere: things rest finished; controls change state without movement.

## Proof

As in run 35: contact sheets at 1432 × 850 and 390 × 844, light and dark (arrival in five steps, at rest, every state), looked at in full beside the board's frames; the BNP page's scorecard, four cases, on a production build of your last commit, alone on the machine, and the homepage's two light cases; the whole-on-entry fling on this page; Playwright `role-story`, `contrast`, `forced-colors` at `chromium-1440-light` then `chromium-390-dark` under the v1 build, sorted; static gates and the four object checks (`scripts/verify-rope.mjs` and the others). Every proof on the final commit.

Commit on `prototype/calm-climb`, starting "Calm climb, run 36: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Only the role story's words. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report as in run 7 with start and end times, and end with what still looks below the board.
