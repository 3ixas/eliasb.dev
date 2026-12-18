# Run 37 brief: the BNP Paribas story, part 3 (what changed, the certificate, and a clean finish)

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-35.md` (its reading list and rules all apply), `briefs/run-36.md`, the rows for runs 35 and 36 in `CLIMB.md`, the board's `board-6/` (`measures.*`, `print.*`, `index.html`), and what runs 35 and 36 built. Start every command with `export PATH="/opt/node24/bin:$PATH"`. **Output paths:** `results/r9-c`, `../shots/r9-c`, scratch `/tmp/calm/r37/`.

All work is under `?v=1` and on `/work/bnp-paribas` only; `main`'s page and the other story pages must not change.

## In this order

1. **React #467.** It appeared in run 36's scorecard, one case per run, intermittently: look up the message for that code in React's own error list, reproduce it (repeat loads at both sizes, light and dark, on a production build, with the console captured), find which boundary or the new click replay causes it, and fix the cause. The console must be clean except the two Speed Insights errors `next start` always gives.
2. **Nothing passes over words.** Mid-arrival, the records' first cards are drawn over the flag row's words. No object may cross another row's words or object at any scroll position, at either size. Deal the cards from where they won't.
3. **What changed: draw the measures again.** The board's green tape on steel rules was the least physical object. Keep the idea (the two pairs, "about two weeks" to "a couple of days", 30–40 min to under 5, each measured to scale in its own unit) but make it real: for example, a pair of steel rules with engraved graduations and a brass slide or cursor that the scroll carries to each value, the 30–40 range as a span between two marks. Whatever you choose: true material, the homepage's light and shadow, works by hand (drag or press the cursor, or a button that runs it again) and by keyboard, reduced motion rests finished. Both ways by scroll.
4. **The certificate:** `public/work/bnp-paribas/take-ownership.png` as a print held by one drawing pin, corners lifting, under the homepage's light; pressing it opens it large in place and back (Escape too); the closing habit set large beside it, as on the board.
5. **The decision leads** at the board's size (its 21 px lead step, from the site's type scale), and the tray's slip with a small lift and arc between bays, and larger on a phone.

## Proof, all on your final commit

Contact sheets at 1432 × 850 and 390 × 844, light and dark (each object's arrival in five steps, at rest, every state; reduced motion), looked at in full; the whole-on-entry fling on this page at both sizes with reduced motion and Tab; the press-before-code test (`/tmp/calm/lead/r36press.mjs`) for the new controls; the BNP page's scorecard, four cases, alone on the machine (console gate clean apart from Speed Insights; Assembly reverses met), and the homepage's two light cases; Playwright `role-story`, `contrast`, `forced-colors` at `chromium-1440-light` and `chromium-390-dark` under the v1 build, every failure sorted; static gates and the four object checks.

Commit on `prototype/calm-climb`, starting "Calm climb, run 37: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Only the role story's words. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report as in run 7 with start and end times, and end with what still looks below the board.
