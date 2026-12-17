# Run 29 brief: Say hello, the visitor's pass and the count

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (the engine, "everything works when touched", smoothness), "Checkpoint 10" of `CLIMB.md` with the rows for runs 26 to 28, and the commits of run 28: follow how it turned the board into site code. `AGENTS.md`. Then "Part 2: Say hello" of `briefs/board-5.md` and the approved drawing, `board-5/hello.js`, `board-5/hello.css`. Then `say-hello.tsx`, `receipt.tsx`, `copy-button.tsx`, `visitor-pass.tsx` (the 404's), `parts/visit.ts`, `parts/visitor-hang`, `parts/pass-clip`, `homepage.tsx`, `long-form.tsx`, `resume.tsx`, `not-found-view.tsx`, `e2e/say-hello.spec.ts`, `e2e/homepage-signoff.spec.ts`.

All work is under `?v=1`; `main`'s page must not change, its receipt included. **Output paths:** `results/r7-d`, `../shots/r7-d`.

Elias approved this drawing: the site must look and move like the board. The board's 1,204 is a stand-in and its email and links are the site's own.

## Build

1. **The homepage's ending** as on the board: "Say hello", the email at display size with Copy and Copied, Résumé →, GitHub ↗, LinkedIn ↗ as pen strokes, and the visitor's pass on its peg. The receipt's line above it goes: its facts are on the pass.
2. **The pass**, from `board-5/hello.js`, as site code and not a paste: the signature (strokes, widths, typed letters, what is stored) and the ordinal as state with no DOM, tested; the ink's drawing in its own module; the part in React. On the site's engine and scroll.
   - "Visitor", today's date in the visitor's own time zone, "This visit:", paths priced and flags flipped from `useVisit`, so they change as he prices and flips above. The barcode.
   - It swings in with the scroll, can be held and swung, turns over by press and by key, and its back lists the four section names as links that work.
   - **Signing:** pointer, finger and keyboard as on the board. The signature stays on this device and comes back on a reload; the × clears it, named "Clear". Signing must never turn or swing the pass, and a finger that scrolls past must scroll the page: only the line itself takes the pen. Typed names with letters the hand lacks must not break it.
   - "New seed" under it at its left edge, running every engine on the page again as the receipt's does.
   - Try "2,000 paths priced" with reduced motion from a fresh tab: something counts one run twice there. Find it.
3. **The count.** "You were the / 1,204th / visitor". Each browser is counted once and keeps its own number.
   - A route handler, `POST` only (read `node_modules/next/dist/docs/` for it), that adds one to a single number in a Redis store over its REST address with plain `fetch`, and returns the new number. The store's address and token come from `KV_REST_API_URL` and `KV_REST_API_TOKEN`, read on the server only. Nothing about the visitor is sent, stored or logged: no cookie, no address, no user agent.
   - The key differs between production and everything else (`VERCEL_ENV`), so that previews never raise the real number.
   - With no store, a slow one (stop after two seconds), an error or an answer that is not a whole number: no number, no console error, and the line is left off. The pass is whole without it, as `?visitor=none` shows on the board.
   - Asked once, from whichever page the visitor lands on, when the page is idle and being looked at, never while prerendering. The number is kept in `localStorage`; when that is refused, don't ask at all, or every page would count again. Two tabs opened together must count one.
   - Leave out what says it is a robot (`navigator.webdriver`, and the common crawler names on the server), and requests that don't come from the site itself.
   - It is off without `?v=1`, so the live site's behaviour doesn't change.
   - Test it against a small local stand-in for the store. Cover 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 111th and 1,204th. A fixture shows the pass with each, and with none.
   - Search the site for any words that say it counts or stores nothing, and tell the Lead.
4. **The other pages' ending:** the same words and links at the same quality, with no pass and none of its code fetched. The 404 keeps its own pass. Compose it so it looks finished and not like something is missing.
5. **Phone and between:** as on the board at 390; 721 to 1100 composed properly (look at 768, 820 and 1024); 320 without cut text.
6. **Load:** the ink and the pass's drawing come when the section is getting near, done before they are seen, with no task over 50 ms. Nothing loops at rest.
7. Whole without script (no pass controls that do nothing), in forced colours, in print and with reduced motion (hanging still from the start; it still turns, without the turn's movement). Nothing solid fades. Every control at least 24 px, 44 for touch. Words on the pass at least 13 px. No new words beyond those here.

## Measuring and report

As run 28's brief: three smoothness runs at 1432 and one at 390 from fresh loads, each given; one full scorecard of the homepage and the BNP page; static gates; unit tests; only the Playwright specs that touch this section, one project, one worker, saying which failures assert the old design. Weight, compressed, for the homepage and for the other pages, and when it is fetched.

Contact sheets in the scratchpad folder your prompt names, at 1432×850 and 390×844, light and dark: the arrival at eight steps; held and swung; turned; signed by pointer, finger and keys; with a number, with a long one, with none; the ending on the BNP page, the résumé and the 404; 320, 768, 1024 and 1920; forced colours, print, reduced motion, no script. Look at every frame at full size, beside the board's, and fix what falls short.

Commit as you go on `prototype/calm-climb`, plain messages, no attribution. Don't push. No `vercel` commands, and never print a token. Add your rows to `VARIANTS.md`; the Lead writes `CLIMB.md`.
