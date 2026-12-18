# Run 39 brief: the Optegra story, taken apart (from board 7)

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-38.md` (its reading list, rules and proofs all apply, with Optegra in place of Joveen), the "Board 7" section and the run 38 rows in `CLIMB.md`, `briefs/board-7.md`, the board's Optegra files in `board-7/` (`passes`, `spike`, `split`, `rules`), and what run 38 built (`src/components/site/joveen-objects.tsx`, `src/app/joveen-objects.css`, the role-story changes in commits `16c5d89` to `b6c0ffe`). Start every command with `export PATH="/opt/node24/bin:$PATH"`. **Output paths:** `results/r10-b`, `../shots/r10-b`, scratch `/tmp/calm/r39/`.

All work is under `?v=1` and on `/work/optegra` only. `main`'s pages, and BNP and Joveen under `?v=1`, must not change (prove pixel identity at 1432 light and 390 dark, reduced motion, as run 38 did). Reuse run 38's parts; generalise rather than copy.

## Build

1. **The skeleton as on BNP's and Joveen's:** the homepage's working trial lens over the June 2024 print at the top beside the opening; the role; the problems as type; each decision on its own row with its object; what changed; what I took with me set large (no object); Say hello. Optegra has no next story. The old picture panels and grey boxes go under `?v=1`; the words stay.
2. **The role:** the two staff passes laid one on the other (Kensington Medical from September 2021, Optegra from October 2022), drawn as well as the homepage's staff pass, not generic. **No invented colours or bands:** Kensington's pass in plain ink on white unless the repository has its identity.
3. **"Scope the fix so it can be built."** The ticket rail, made real: tickets clipped to a steel rail, each with ruled lines and two boxes ticked in turn; no ticket numbers or words beyond the story's.
4. **"Test, then build."** Two prints of the dry AMD page side by side, as a split test is set up. **Invent nothing:** no B layout, no tallies, no winner. The story doesn't say what was tested or which won. Draw the test being run (both prints under the same light, a pencil, the build pile beside them) without a result; Elias may tell us later what was tested.
5. **What changed:** run 38's rules: the pass rate 62% → 88% on a rule in per cent, and p95 page load −30% and consultation conversion +15% as two slides on one rule drawn from 100.
6. **Fix on Joveen too, as part of this run (allowed exception to "Joveen must not change"):** on a phone the cutaway's three labels sit far below it, so bring them beside or right under it; the catalogue card's punched hole reads as a hard black dot in dark, so give it the ground's colour or a real punched look.

## Proof, all on your final commit

As in run 38: contact sheets at both sizes, light and dark, looked at in full; pixel identity for `main`'s view and BNP under `?v=1`; the press-before-code test for the new controls; the homepage's two light scorecard cases alone on the machine; Playwright `role-story`, `contrast`, `forced-colors` at `chromium-1440-light` and `chromium-390-dark` under the v1 build, every failure sorted; lint, tsc, `verify:copy`, `verify:craft`, the four object checks.

Commit on `prototype/calm-climb`, starting "Calm climb, run 39: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Only the role story's words. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report under 500 words with start and end times.
