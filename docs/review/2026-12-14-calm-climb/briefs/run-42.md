# Run 42 brief: Argus Risk, and the last joins on the case studies

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-40.md` and `briefs/run-41.md` (reading lists, rules and proofs all apply), the run 40 and 41 rows and "Board 8" in `CLIMB.md`, what runs 40 and 41 built (`case-calm.css`, `case-rows.tsx`, `case-steel.tsx`, `threshold-objects.tsx`, `flowtime-objects.tsx`, `case-study.tsx`), and the board's Argus files in `board-8/` (`argus.js`, `tape`, `fresh`, `sum`, `recon`, `stream`). Start every command with `export PATH="/opt/node24/bin:$PATH"`. **Output paths:** `results/r10-e`, `../shots/r10-e`, scratch `/tmp/calm/r42/`.

## Part 1: Argus Risk

Build `/things-i-make/argus-risk` under `?v=1` on the same skeleton: the homepage's working swing tags at the top beside the opening; On paper; each decision on its own row with its object, from the board, using Argus's own data and code in this repository where it exists: "Every change is an event" as the event tape with a replay head; "Freshness sits next to the value" as the tag whose age counts live and goes Stale, New event swinging it; "The maths is plain functions" as the adding-machine tape (shorter than the board's, which ran long at desktop); "Check the answer" as the reconciliation sheet with pencil ticks; How it's built ("Four services and a stream") as the four plates and the stream, drawn, not a panel; the plates unnumbered if numbers mean nothing (name them only with words already in the case study, such as the services its paragraph names); Where it stands; What's next as type; the next project as a plain line; Say hello. Argus's coloured panels go under `?v=1`; the words stay. Invent no facts: figures shown must be the site's existing Argus figures.

## Part 2: joins on all three case studies

1. The next-project (or all-projects) line crowds What's next: give it the same section gap as every other section.
2. Threshold's opening: the jar's property tabs wrap ("3-bed" alone on a line) at 1432; keep them on one line or set them as the homepage does.

## Proof, all on your final commit

As run 41: contact sheets for Argus at both sizes, light and dark, looked at in full; pixel identity for `main`'s pages and the three role stories under `?v=1`, and for Threshold and Flowtime under `?v=1` except Part 2's changes; press-before-code; the homepage's two light scorecard cases alone; Playwright `case-study`, `contrast`, `forced-colors` at both projects under the v1 build, every failure sorted; lint, tsc, `verify:copy`, `verify:craft`, the four object checks.

Commit on `prototype/calm-climb`, starting "Calm climb, run 42: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Only the case studies' words. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report under 500 words with start and end times.
