# Run 34 brief: the assembly reverses again, and three small faults

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 45 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-31.md` (the machine and the rules), `briefs/run-32.md`, `briefs/run-33.md`, the "Loading" section of `VARIANTS.md`, `scorecard/README.md` ("Assembly reverses"), `src/components/parts/deferred.tsx`, `AGENTS.md`. Start every command with `export PATH="/opt/node24/bin:$PATH"`. `CHROME_PATH` is Playwright's Chromium; the scorecard needs `CHROME_EXTRA_ARGS=--no-sandbox`. Scratch `/tmp/calm/r34/`. **Output path:** `results/r8-d`.

All work is under `?v=1`; `main`'s page must not change. Nothing may look different or say anything new, except item 2, which is an accessibility fix.

## 1. Assembly reverses (a preservation gate, broken by run 32 or 33)

The Lead ran the frozen scorecard alone on an idle machine, `--only home-1440-light,home-390-light`, against `NEXT_PUBLIC_CALM_V=1 BOARD_FIXTURES=1` production builds served with `next start`:

- `2e84fd7` (before run 32): met 6 / 6 at both sizes.
- `1d981bb` (HEAD): NOT 6 / 5 at 390, 6 / 4 at 1440 (results in `/tmp/calm/lead-sc/`).

The elements that don't reverse are the hidden engine markers `<span hidden data-asm="engine">` inside Argus Risk's swing tags (`.sw--front`, 1440 only) and Flowtime's timer (`.wt--front`, both sizes), one to three positions each. A plain Playwright walk didn't reproduce it; the scorecard's sequence (a reduced-motion pass first, then motion, 3 steps a screen, about 720 ms settles, page.js injected before page scripts) does, every time. Find the cause: most likely the engine's progress is not written, or written from a stale state, while a deferred object waits or just after it hydrates, so the same scroll position reads differently down and up. Say whether any visible part differed at those positions, not only the marker. Fix it in the loading code, not in the scorecard, and keep run 32's whole-on-entry proof (`/tmp/calm/r32/whole.mjs` at 5,000 px/s, both sizes, reduced motion, Tab) and run 33's client-navigation proof (`/tmp/calm/r33/nav.mjs`) passing. Prove the fix with the same two scorecard cases on an idle machine: met 6 / 6 at both.

## 2. Threshold's "Copy link" in dark

On `/things-i-make/threshold?v=1` at 390 dark, "Copy link" is `rgb(240,239,235)` on the copper `.field--threshold`: 2.45:1 against 4.5 needed (`contrast.spec.ts:24`; it passes under `?v=0`). Make it pass AA in both themes with the smallest change that keeps the control's look (`/tmp/calm/r33/copy-both.png`). Before and after screenshots.

## 3. Navigation without `?v`

Run 33 made a client navigation to `/` wait for the six deferred objects' code. Under variant 0 the objects are never shown, so that wait must not happen there. Show with `nav.mjs` (or a copy) that `/` without `?v` neither waits nor fetches those chunks on a client navigation, and that `?v=1` still passes.

## 4. The opening's accessible name

`opening.spec.ts:27` reads the heading's name as "BNP Paribas , and". Find the cause (run 33 suspected the pen stroke's `::after` but couldn't prove it) and fix it if the fix changes nothing visible; otherwise say why it stays.

## Report

Commits, cause and proof for each item, the two scorecard cases' results, gates (lint, tsc, `verify:copy`, `verify:craft`, the four object checks), start and end times. Commit on `prototype/calm-climb`, starting "Calm climb, run 34: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Add rows to `VARIANTS.md`. Never run the scorecard beside Playwright or another browser. Stop every server and browser you start.
