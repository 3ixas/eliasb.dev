# Run 5 brief: variant 2 "Working sheet"

You are the implementer for one run of a Hill Climb on Elias's portfolio site (eliasb.dev). You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work afterwards, from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

## Where you are

- Worktree `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`, branch `prototype/calm-climb`. It's a prototype: commit on this branch with plain messages (no tool attribution, no Co-Authored-By). Don't push, don't open a PR, and don't run `vercel`.
- The dev server is already running on `http://127.0.0.1:3645`. If `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3645/` isn't 200, start it with `PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p 3645 -H 127.0.0.1` in the background.
- Node is at `/usr/local/bin`: prefix commands with `PATH=/usr/local/bin:$PATH`.
- The machine has 8 GB. Use one headless browser at a time. Playwright runs with one worker, one project per invocation and only the relevant specs. No `next build`, and no full suite.

Read first, in this order: `AGENTS.md` (and the Next.js docs it points to, before writing Next code); `docs/review/2026-12-14-calm-climb/CLIMB.md` (the agreement, gates, rounds, checkpoint 1 and "Directions for round 2"); `docs/review/2026-12-14-calm-climb/VARIANTS.md`; `docs/review/2026-12-14-calm-climb/scorecard/README.md` (above all "Freeze", which describes the new **Assembly reverses** check and `[data-picture]`); `docs/design/DESIGN.md`; `GLOSSARY.md`; `src/app/calm.css`; `src/components/parts/calm.ts`; `src/components/parts/scroll-assembly.tsx` and `assembly.ts`; `src/components/site/opening.tsx`, `homepage.tsx`, `site-header.tsx`, `section-links.tsx`. Run 4 built the shared round 2 base and variant 1: read its commits (`git log --oneline 26acf19d..HEAD`) and the Run 4 row in CLIMB.md before you start.

The direction board Elias approved is a local page. Open `/private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/board/index.html` in the headless browser to see its sketches, and its `ref/` folder for the reference images. Its "2 · Working sheet" section is your spec, together with the text below. Where the two differ, the text below wins.

## Constraints that never move

- **Words, facts and figures never change**, except the two opening links: "BNP Paribas" goes to `#bnp-paribas` and "products of my own." to `#things-i-make`, both pressable the same way, with hover, focus and a phone-sized tap area. Moving a word between hidden and visible is allowed when the word already exists in the copy (example: the menu button's name "Menu", `siteCopy.header.menuButton`). Never invent a label.
- **The gates** in CLIMB.md ("Gates") must not regress: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion, forced colours, both typefaces, cobalt, the Staff pass, a picture per subject in its own colour, finds and the receipt, **off-centre placement, the 1216 px frame, no central column**, no length beyond the baseline, no horizontal overflow, no console errors, and nothing stuck hidden after a full scroll.
- **The scorecard is frozen.** Never edit anything in `docs/review/2026-12-14-calm-climb/scorecard/` except `results/`. Check with `shasum -a 256 scorecard.mjs page.js cdp.mjs capture.mjs` against the README.
- Add nothing to `package.json` or CI.
- `?v=0` (or no variant) must still show `main` exactly.

## Already done (run 4), keep it working

Under every variant, assembly scrubs both ways through ScrollAssembly's `--a`. The strands and Off the clock are pictures (`data-picture`), and run 3's contrast and focus-ring regressions are fixed. Variant 1 "Gallery" lives in `src/app/calm.css` under `:root[data-v="1"]`. Don't change variant 1 or the shared base except to fix a bug in it, and say so if you do. Two loose ends to look at under v2: `e2e/habits.spec.ts:170` ("the hold finishes Ship it's note") failed at 1440 light under v1 and wasn't diagnosed. And Flowtime's "Next.js" stack chip is at 2.11:1 in dark, so confirm whether `v=0` fails it too (baseline) or fix it.

## Variant 2, "Working sheet" (`:root[data-v="2"]`; replace the old variant 2 rules and any old v3 rules that depend on them)

The idea: the page reads like an engineer's working sheet. One hairline draws a column grid, each section is labelled in the margin, and the figures do the talking. Keep Take D's identity: the pass, the pictures in their own colours with their live demos, the objects and finds, the receipt. It has to look unmistakably different from Gallery, not like Gallery with lines.

- **Grid.** The 1216 frame's 12 columns shown as faint **vertical** hairlines across the page ground. That's the one hairline, the same token as any other hairline, and nothing horizontal between rows (Rules). Draw it once (a background on the main frame, or a single fixed layer behind content); it isn't per-section boxes. It sits under pictures, not over them. Under forced colours, drop it.
- **Margin.** A ruler of small ticks in the right margin that tracks how far you've read (a picture-like ornament: mark it `data-picture`, decorative, `aria-hidden`; it may move with scroll). Each section gets a small label in the mono at the small step, top-left of the section, carrying the section's existing name (Work, Things I make…). The words are the existing heading words: the visible heading may *be* this label, or the label may echo it with `aria-hidden`.
- **Type.** A third face, a mono (Elias allowed it for v2): self-host it like the others (`next/font/local` or `next/font/google`, which self-hosts at build), one weight, latin subset, and add nothing to `package.json`. Choose a quiet one (JetBrains Mono, IBM Plex Mono or Geist Mono, whichever is already available through `next/font/google`), used only for margin labels and the header's readout. Newsreader carries the prose at 19, the names and **the figures, set large** (520 ms → 230 ms, 62% → 88%, about two weeks → a couple of days, 30–40 min → under 5 min, using the site's own words and figures and nothing new). Instrument Sans carries the interface. Five steps at most, four sizes a screen.
- **Composition.** Prose on 6 columns, pictures on 7, snapped to whole column lines and alternating sides, off-centre, never central. Figures on the prose side, large, each labelled in the sans. Section gap 120 at 1440 (80 on a phone), inside gaps by the measures.
- **Ground.** Warm drafting paper (slightly warmer than `--paper`, AA held for all three inks in light and dark). Pictures are bare plates on the grid.
- **Header.** A title block in normal flow at the top, four cells on the column lines: the name, "Software Engineer" (existing words from the pass or the role line), "Kettle's on." (the existing greeting) and the current section as the one live readout (mono, for example "Work"). The section words must be the existing section names; a counter like "2 of 6" is new text, so leave it out unless you build it from numerals only (`2/6` is allowed). It scrolls away with the page; the readout is only on the first screen. The header's links stay as today's links in the title block row, or the menu "Menu" under 900 px.
- **Arrival.** On load the column lines draw down once (about 400 ms, transform/opacity only, no layout shift), then the opening is whole. No word-by-word arrival. With reduced motion, nothing draws.
- **Assembly.** A picture's parts slide along the column lines into place (mostly vertical travel, scrubbed both ways through `--a`). The objects (chip, stopwatch, key, hourglass, tomato and the others) stay with their pictures. At the foot of the page, near the receipt, the found objects gather as the collection: reuse the receipt's existing sockets and finds and invent nothing.
- **Things I make.** The same sheet: the three pictures on the grid and the smaller projects as grid entries (name in ink, line in the prose grey, year in the mono at the right), held by space with no boxes or rules.
- **The Role story** (`/work/bnp-paribas`) follows the same grammar: grid lines, margin label, prose on 6 columns, scenes on 7, figures large.
- **Phone (390).** Four columns shown, the ruler at the right edge, and the margin label above each section. Prose 19.

## Measuring

- Scorecard (≤ 12 runs this round, shared with the Lead): `cd docs/review/2026-12-14-calm-climb/scorecard && source /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/env.sh && PATH=/usr/local/bin:$PATH node scorecard.mjs --base http://127.0.0.1:3645 --query "?v=2" --out results/r2-v2 [--only home-1440-light,...]`. Use `--only` while iterating, and finish with one full run (all eight cases).
- Target: all eight measures met in all eight cases, **Assembly reverses met** in all eight, gates clean, and length no longer than the baseline (home 10.92 / 9.89 screens; Role story 7.29 / 6.47).
- Captures (≤ 12 runs), in a shell **without** `env.sh` (its headless shell draws the flat pass; capture finds the full Chromium itself): `PATH=/usr/local/bin:$PATH node capture.mjs --base http://127.0.0.1:3645 --query "?v=2" --out ../shots/r2-v2 --only home-390-light,home-1440-light,bnp-390-light,home-1440-dark --sets motion`. Look at them yourself before you finish.
- Static gates: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm verify:copy`, `pnpm verify:craft` (`verify:type-scale` is expected to change).
- Playwright: `chromium-390-dark` and then `chromium-1440-light`, one worker, specs relevant to what you touched (opening, header, scroll assembly, contrast, the case studies you fixed). Start the server with `NEXT_PUBLIC_CALM_V=2` so a page with no `?v` shows variant 2. Read `docs/runbooks/local-testing.md` first (`E2E_PORT=3645`). Report specs that fail because they assert the old design separately from real regressions.

## Report (your final message, under 600 words)

1. Commits (hash and subject).
2. The scorecard summary table for `r2-v2` (all eight cases), and any measure not met with its reason.
3. Length and left edges.
4. Static gates; Playwright passed / failed / skipped per project, failures split into "asserts old design" and "real".
5. What you looked at in the captures and what still looks wrong.
6. What you left undone, and anything in this brief that couldn't be done as written.
7. Spend: scorecard runs, capture runs, Playwright invocations, minutes.
