# Run 44 brief: the phone header's drawn icons, and the strap clear of the greeting

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 45 minutes of wall-clock time: run `date` when you start. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-43.md` (rules and proofs apply), `src/app/calm-ground.css` (the header and pass rules, especially `@media (max-width: 479px)` and `(max-width: 374px)`, and the phone pass placement), `src/app/calm.css` (header rules), the header components (`site-header`, `greeting`, `menu-button`). Start every command with `export PATH="/opt/node24/bin:$PATH"`. Scratch `/tmp/calm/r44/`, shots `../shots/r11-a`.

## What Elias saw (his iPhone, Safari, about 393 px wide, dark, `/?v=1`, 19 December)

The pass's green strap runs straight through the greeting's words ("Nowhere to be?"): the greeting starts where the strap is. And "it used to be the illustrated icons here": on `main` (`?v=0`) the phone header shows the greeting's small drawn clock scene beside its words, and a drawn Menu icon; under `?v=1` both are gone (`.greeting .scene` is hidden under 480 px; Menu is the word). In Chromium at 393 the strap just clears the greeting, so the spacing depends on font metrics: on Safari the name sets wider and the strap lands on the words.

## Do (under `?v=1` only)

1. **Bring the drawn icons back on phones:** the greeting's scene beside its words, and the drawn Menu icon as on `main` (keep its accessible name and 44 px target), lit for dark as on `main`.
2. **Make the strap's place and the header share one measure,** not two numbers that happen to agree: the strap passes in a gap the header reserves for it between the name and the greeting, whatever the fonts' widths, so it can never cross the name, the scene or the words. Do it the robust way (for example the header lays out the gap as a real element or grid track and the pass's strap is positioned from the same custom property), not by nudging pixels.
3. **When the bar is too narrow for name, gap, scene, words, Menu and theme,** drop things in this order and no other: the greeting's words first (the scene stays as the greeting), then the scene. Check at 320, 360, 375, 390, 393, 414, 430 and 479 px.
4. The same on every page with a pass hanging from the bar (the homepage and the role stories under `?v=1`).

## Proof

Header crops at every width above, light and dark, in **both Chromium and WebKit** (Playwright's WebKit stands in for Safari; run it in its own invocation), `?v=0` beside `?v=1`, with the strap's box and each header item's box measured: no overlap anywhere, in either engine. Pixel identity for every `?v=0` page and for `?v=1` at 1432 light. The homepage's two light scorecard cases alone on the machine. Playwright `header` (or whatever covers the header and Menu), `contrast`, `forced-colors` at `chromium-390-dark` and `webkit-390-light` under the v1 build, failures sorted. lint, tsc, `verify:copy`, `verify:craft`.

Commit on `prototype/calm-climb`, starting "Calm climb, run 44: ", plain messages, no attribution, each typechecks. Don't push. No `vercel` commands. Never edit `scorecard.mjs`, `page.js`, `cdp.mjs`, `capture.mjs`. Nothing added to `package.json` or CI. No words change. Add rows to `VARIANTS.md`. Never run the scorecard beside another browser. Stop every server and browser you start. Report under 300 words with start and end times.
