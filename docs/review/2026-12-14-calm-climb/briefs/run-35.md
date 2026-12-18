# Run 35 brief: the BNP Paribas story, taken apart (part 1: the sheet, the role, the flag)

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/board-6.md` and the "Board 6" section of `CLIMB.md` (Elias chose A, "Take it apart"), the board's code in `board-6/` (`index.html`, `board.js`, `sheet.*`, `role.*`, `flag.*`), `briefs/run-31.md` (the machine and rules), `briefs/run-7.md` ("Constraints that never move", "Measuring", report format), the "Loading" section of `VARIANTS.md`, `AGENTS.md`, and the Next.js docs in `node_modules/next/dist/docs/` for anything you touch in the App Router. Then the story page as it is: `src/app/work/[slug]/page.tsx` and what it renders for `bnp-paribas`, and the homepage's plotter sheet (`src/components/site/plotter-sheet.tsx`, `plotter-parts.tsx`, `src/app/plotter.css`, `bnp-engine`, `sheet-ink`), the assembly engine (`src/components/parts/scroll-assembly.tsx`, `assembly.ts`) and the deferred loader (`src/components/parts/deferred.tsx`). Start every command with `export PATH="/opt/node24/bin:$PATH"`.

All work is under `?v=1` and on `/work/bnp-paribas` only; `main`'s page and the other story pages must not change. **Output paths:** `results/r9-a`, `../shots/r9-a`, scratch `/tmp/calm/r35/`.

## Build, matching the board

1. **The opening:** the page's own opening words beside the homepage's plotter sheet, whole, on its clip, with Run again. Reuse the homepage's sheet component and engine; don't copy them. Drop the sheet's "Illustrative." caption line only if the homepage's sheet doesn't show it under `?v=1`; otherwise keep it as the homepage has it.
2. **The role strip:** the strip torn from the sheet with CPU and GPU lanes and 70 ticks, drawn by scroll, both ways, through the assembly engine (`[data-asm]`), beside "The role". Make its paths larger than the board's: they should read at a glance at 390.
3. **The flag switch:** the steel plate, lever, screws and nut, beside the strip showing both paths with the dashed stale file and the cache drum, as on the board. Off by default. One switch-role button with its accessible name and state, Space and Enter, a visible cobalt focus ring, 44 px target. Reduced motion: it changes state without movement. "Protect the blast radius." as its caption.
4. Every object loads its code as it approaches through `deferred.tsx`, and is whole on entry.
5. Words: only the role story's, as on the board. Every other section of the page stays as it is today for now.

## Proof

- Screenshots at 1432 × 850 and 390 × 844, light and dark: the arrival at five steps per object, at rest, the switch on and off, reduced motion. Contact sheets in `/tmp/calm/r35/`; look at every frame at full size, beside the board's own frames, and fix what falls short of the board.
- The frozen scorecard for the BNP page, all four cases, on a `NEXT_PUBLIC_CALM_V=1 BOARD_FIXTURES=1` production build, alone on the machine: every gate holds, Assembly reverses met. Also the homepage's two light cases (nothing there may change).
- Whole-on-entry fling (`/tmp/calm/r32/whole.mjs`, adapted to this page) at both sizes, reduced motion and Tab.
- Playwright `role-story`-related specs and `contrast`, `forced-colors` for `/work/bnp-paribas`, `chromium-1440-light`, under `?v=1` and without, sorted as before.
- Static gates (lint, tsc, `verify:copy`, `verify:craft`, `verify:type-scale` must not grow past 39) and the four object checks.

Commit on `prototype/calm-climb`, starting "Calm climb, run 35: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report as in run 7 with start and end times, and end with what still looks below the board.
