# Run 33 brief: prove run 32 broke nothing, smooth its first scroll, and the checkpoint's evidence

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-31.md` (the machine and the rules), `briefs/run-32.md`, the rows for runs 31 and 32 in `CLIMB.md`, the "Loading" section of `VARIANTS.md`, `briefs/run-7.md` ("Constraints that never move", "Measuring", report format), `AGENTS.md`, `docs/runbooks/local-testing.md`. Run 32's scripts are in `/tmp/calm/r32/` (`whole.mjs`, `fling.mjs`, `walk.mjs`, `weight.mjs`, `ring.mjs`): reuse them. Start every command with `export PATH="/opt/node24/bin:$PATH"`.

All work is under `?v=1`; `main`'s page must not change. **Output paths:** `results/r8-c`, `../shots/r8-c`, scratch `/tmp/calm/r33/`. Nothing may look different or say anything new.

## In this order

1. **The differential.** Two `NEXT_PUBLIC_CALM_V=1` builds in worktrees under `/tmp`: `2e84fd7` (before run 32) and this checkout's HEAD. Run `off-the-clock`, `say-hello`, `homepage-signoff`, `resume`, `forced-colors`, `contrast`, `opening`, `habits` on both, `chromium-1440-light` then `chromium-390-dark`, one worker, each spec's timeout raised if needed (on the command line, not in the config). Any test that passes before and fails after is run 32's fault: fix it. Then sort every remaining failure, one by one, into old-design (spec:line, the old behaviour it expects, what the approved design does instead) or real fault, reading each message. Fix the real faults. For the two inputs at opacity 0 that `contrast.spec.ts:61` names, show by screenshot where their focus becomes visible; if it doesn't, give them a visible focus that changes nothing else.
2. **Client-side navigation.** From `/resume?v=1` and from `/work/bnp-paribas?v=1`, follow an in-site link back to `/`: no deferred object may be seen blank or arriving. Fix it if one is (the simplest correct fix: on a client navigation, load the objects' code before the page is shown, or render them directly).
3. **The first-scroll spike.** Run 32's deferred objects hydrate together at the first scroll, one 74–131 ms frame. Spread the loads so no two objects hydrate in the same frame (each in its own idle callback, nearest first), keeping every object whole before it enters on a 5,000 px/s fling at both sizes. Show the frame gone in three walks at 1432.
4. **Evidence for the checkpoint.** The frozen scorecard, full (homepage and BNP page), against the HEAD `?v=1` build, with `CHROME_EXTRA_ARGS=--no-sandbox` and no outer timeout under 30 minutes; and its captures. Contact sheets of the whole homepage under `?v=1` at 1432 × 850 and 390 × 844, light and dark, in `/tmp/calm/r33/`. Look at every frame at full size and say anything that looks wrong.

The rope's late frames are not in scope: this machine draws WebGL in software, so it can't judge them.

## Report

Commits; the differential table (spec, project, before, after); every remaining failure sorted with its reason; what you fixed; the navigation result; the walk table before and after; scorecard results by case; gates (lint, tsc, `verify:copy`, `verify:craft`, `verify:type-scale` count, the four object checks); sheet paths; start and end times; what still looks below the bar. Commit on `prototype/calm-climb`, starting "Calm climb, run 33: ", plain messages, no attribution, each commit typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Add rows to `VARIANTS.md`. Stop every server and browser you start.
