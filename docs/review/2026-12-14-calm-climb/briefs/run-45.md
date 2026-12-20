# Run 45 brief: BNP Paribas's stage, in two pacings (the board for the polish phase)

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 75 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-43.md` and `briefs/run-44.md` (rules and proofs apply), `docs/design/DESIGN.md`, the BNP sheet (`src/components/site/plotter-sheet.tsx`, `plotter-sheet-build.ts`, `plotter-parts.tsx`, `src/app/plotter.css`), the assembly engine and how a row gets its progress (`src/components/parts/assembly-engine.ts`, `scroll-assembly.tsx`, `spareRoom`), and the homepage's Work section. Start every command with `export PATH="/opt/node24/bin:$PATH"`. Scratch `/tmp/calm/r45/`, shots `../shots/r45`.

## Why

Elias rates the site 3/10. His main fault: the assembly "is very juvenile". Each object builds while the page scrolls past it, quickly, and he never knows what he is looking at. He wants Apple's product-page pattern (the Mac mini page): the object **holds still while the scroll moves the camera**, and each step of the scroll is one **beat** (one move plus one short caption saying what you're looking at), then it lets go. He approved this on 20 December, including breaking DESIGN.md's "no full-screen takeover" rule. North star: real, beautifully made objects that do the work, laid on a quiet page that reads like a well-set book. Restraint: the object moves with the scroll and nothing else.

## Do (homepage, under `?v=1` only; BNP Paribas's picture only)

Add a switch `?stage=0|a|b` (sessionStorage like `?v`; default `a` under `?v=1`; `0` is today's behaviour, pixel-identical).

1. **The stage.** BNP's row becomes a tall track holding a sticky stage (`position: sticky; top: 0; height: 100svh`). While the stage holds, scroll progress through the track (0 to 1) drives the sheet's existing build (`buildSheet`'s keys, re-timed, not redrawn) and the captions. The visitor drives: progress is smoothed (a lerp or the engine's own smoothing) but never snapped or hijacked, and fully reverses on the way up. The words beside the picture (name, role, figures, story link) stay readable: put them in the stage beside the sheet from 1025 px, and let them arrive with the first beat.
2. **Beats and captions.** Each caption is one line in the page's prose step, beside the sheet (not over it), in ink; it fades in once its move has settled and out as the next move starts. Draft captions (mark each `DRAFT` in the copy deck rows you add to `docs/content/redesign-copy.md`, under a new heading "Stage captions, draft, awaiting Elias", so `verify:copy` passes; Elias approves the words later):
   - **a (four beats, track about 4 svh, about 3 screens of hold at 1440):** (1) the sheet lies on the desk, its run in ink: "Simulated paths, from today to the horizon." (2) the layers lift into the wall of pins: "Ten, then a hundred, then a thousand paths." (3) one price draws taut and the readout fills: "Their average is one price." (4) the sheet turns to face you and then turns over to its drawn back: "A pricer, a phase at a time, into the engine." The back's turn is the last beat, scroll-driven and reversible; pressing the object still turns it as now.
   - **b (three beats, track about 3 svh):** (1) and (2) merged: "Ten, then a hundred, then a thousand paths, from today to the horizon." (3) as a's 3; (4) as a's 4.
   - A thin progress mark (beat 1 of 4) is allowed only if it reads quiet; leave it out if it adds noise.
3. **Camera.** Between beats the sheet's pose moves like a camera (slightly closer for beat 3's price, a turn for beat 4); keep each move slow and weighty (the build file's LIFT and LIE curves). Nothing else moves.
4. **Phones (720 px and under).** The stage still holds, at about 2.5 svh for a and 2 svh for b, captions under the sheet, the run's readout still legible.
5. **Reduced motion and no script.** No hold: the four (or three) beats as a stacked sequence of stills in the page, each with its caption, the last showing the drawn back. Without script, the same.
6. **Hand-off.** The stage lets go so that Joveen's row starts arriving as the last caption leaves: no dead screen between them.

## Proof, all on your final commit

- A **film strip** of each pacing: frames every 0.1 of the track at 1432×850 light and 390×844 dark (`?stage=a`, `?stage=b`), on a production build with `NEXT_PUBLIC_CALM_V=1`, scale 1, plus the same frames scrolling back up (must match). Contact sheets in `../shots/r45/`. Look at every frame yourself.
- Reduced motion and no-script captures at both sizes.
- Homepage length at both sizes for `0`, `a`, `b`.
- Late frames on a slow walk through the stage at 1432, `a` against `0` (this machine draws in software: a comparison, not a verdict).
- Pixel identity for `?stage=0` and for every other `?v=1` page; the homepage's two light scorecard cases alone (Assembly reverses must hold); Playwright `work` (or whatever covers Work), `contrast`, `forced-colors` at `chromium-390-dark` and `chromium-1440-light` under the v1 build, failures sorted; lint, tsc, `verify:copy`, `verify:craft`.

Commit on `prototype/calm-climb`, starting "Calm climb, run 45: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. No existing words change; the only new words are the draft captions above. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report under 400 words with start and end times, the contact sheet paths, and what you would change next.
