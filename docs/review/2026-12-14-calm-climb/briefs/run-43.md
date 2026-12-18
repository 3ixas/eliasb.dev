# Run 43 brief: the small pages, and two Argus joins

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-42.md` (reading list, rules and proofs apply), the "Carrying it across the site" section and runs 38 to 42 in `CLIMB.md`, `docs/design/DESIGN.md`, and the calm ground (`src/app/calm.css`, `calm-ground.css`, `case-calm.css`). Start every command with `export PATH="/opt/node24/bin:$PATH"`. **Output paths:** `results/r10-f`, `../shots/r10-f`, scratch `/tmp/calm/r43/`.

Every page of the site now has the calm design under `?v=1` except three small ones, which have only the shared ground. Under `?v=1` only:

1. **`/things-i-make` (the archive):** it already uses the homepage's objects. Make it read as one with the rest: the same title size and opening as the role stories and case studies; no boxed or panelled ground; the timeline's year chips and rope quiet; each project's name, line and link at the same type steps as the homepage; length at 390 no longer than `?v=0`'s (it is now about 830 px longer).
2. **`/resume`:** the sheet is a document and stays as it is (it must keep matching the PDF; don't change the sheet or `public/Elias-Bennett-Resume.pdf`). Only the ground around it under `?v=1`: the Download PDF control and the page's top in the calm type steps.
3. **The 404 page:** the route list sits in an edged white card; on the calm ground it should be bare (no border, no shadow, no box), in the calm type steps, the visitor's pass kept.
4. **Argus Risk joins:** (a) the freshness row repeats the opening's TTE.PA tag; give that row its own drawing of the age beside the value (for example the tag's back, or the tag turned to its age), not a second copy of the opening tag. (b) The event tape's totals (+$1,385) disagree with the tags above (+$1,344) until the head is moved: as the scroll brings the head in, the totals must follow the head, so at rest the head sits on the event whose totals match the tags.

## Proof, all on your final commit

Full pages at 1432 light and 390 dark, `?v=0` beside `?v=1`, for the three small pages, looked at in full; pixel identity for every `?v=0` page and for all other `?v=1` pages except Argus; press-before-code for any new control; the homepage's two light scorecard cases alone; Playwright `archive` (or whatever covers `/things-i-make`), `resume`, `not-found`, `contrast`, `forced-colors` at both projects under the v1 build, failures sorted; lint, tsc, `verify:copy`, `verify:craft`, `verify:resume`, the four object checks.

Commit on `prototype/calm-climb`, starting "Calm climb, run 43: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. No words change. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report under 400 words with start and end times.
