# Run 4 brief: round 2 shared base, then variant 1 "Gallery"

You are the implementer for one run of a Hill Climb on Elias's portfolio site (eliasb.dev). You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work afterwards, from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

## Where you are

- Worktree `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`, branch `prototype/calm-climb`. It's a prototype: commit on this branch with plain messages (no tool attribution, no Co-Authored-By). Don't push, don't open a PR, and don't run `vercel`.
- The dev server is already running on `http://127.0.0.1:3645`. If `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3645/` isn't 200, start it with `PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p 3645 -H 127.0.0.1` in the background.
- Node is at `/usr/local/bin`: prefix commands with `PATH=/usr/local/bin:$PATH`.
- The machine has 8 GB. Use one headless browser at a time. Playwright runs with one worker, one project per invocation and only the relevant specs. No `next build`, and no full suite.

Read first, in this order: `AGENTS.md` (and the Next.js docs it points to, before writing Next code); `docs/review/2026-12-14-calm-climb/CLIMB.md` (the agreement, gates, rounds, checkpoint 1 and "Directions for round 2"); `docs/review/2026-12-14-calm-climb/VARIANTS.md`; `docs/review/2026-12-14-calm-climb/scorecard/README.md` (above all "Freeze", which describes the new **Assembly reverses** check and `[data-picture]`); `docs/design/DESIGN.md`; `GLOSSARY.md`; `src/app/calm.css`; `src/components/parts/calm.ts`; `src/components/parts/scroll-assembly.tsx` and `assembly.ts`; `src/components/site/opening.tsx`, `homepage.tsx`, `site-header.tsx`, `section-links.tsx`.

The direction board Elias approved is a local page. Open `/private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/board/index.html` in the headless browser to see its sketches, and its `ref/` folder for the reference images. Its "1 · Gallery" section is your spec, together with the text below. Where the two differ, the text below wins.

## Constraints that never move

- **Words, facts and figures never change**, except the two opening links: "BNP Paribas" goes to `#bnp-paribas` and "products of my own." to `#things-i-make`, both pressable the same way, with hover, focus and a phone-sized tap area. Moving a word between hidden and visible is allowed when the word already exists in the copy (example: the menu button's name "Menu", `siteCopy.header.menuButton`). Never invent a label.
- **The gates** in CLIMB.md ("Gates") must not regress: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion, forced colours, both typefaces, cobalt, the Staff pass, a picture per subject in its own colour, finds and the receipt, **off-centre placement, the 1216 px frame, no central column**, no length beyond the baseline, no horizontal overflow, no console errors, and nothing stuck hidden after a full scroll.
- **The scorecard is frozen.** Never edit anything in `docs/review/2026-12-14-calm-climb/scorecard/` except `results/`. Check with `shasum -a 256 scorecard.mjs page.js cdp.mjs capture.mjs` against the README.
- Add nothing to `package.json` or CI.
- `?v=0` (or no variant) must still show `main` exactly.

## Part A: the shared round 2 base (all variants, so all of `:root[data-v]`)

1. **Assembly scrubs with scroll and reverses** (Elias at checkpoint 1: "Ensure the assembly occurs both when scrolling down and in reverse when scrolling up. This is a key aspect of the take D design. The amount of assembly, its extent and the specific details can be adjusted.") Under a variant, ScrollAssembly writes `--a` from the element's position on every frame, both ways. Today it reads "whole once it is whole, which it then stays"; under a variant it no longer stays. Keep these as they are: focus inside a picture finishes its assembly, reduced motion reads `--a` as 1, the one-at-a-time object stir, and the existing read-then-write frame discipline. Reverse an object's stir only if that's natural; otherwise it stirs on each arrival. All assembly goes through `[data-asm]` and `--a` (the canonical module). That's also what the scorecard reads. Under `v=0`, behaviour is unchanged.
2. **The strands (Where I'm headed) and Off the clock assemble** under every variant, now counted as pictures. Give each picture container `data-picture` (one per picture, its own box bare: no border and no shadow), and keep its words outside it where the design allows, since words inside a picture escape the ground measures and the Lead reads each one's text length. Retire the `?assemble=` switch: assembling is now the default. Words, headings, rows and controls on the ground stay still.
3. **Fix run 3's regressions:** dark-theme contrast failures on `/resume`, `/things-i-make/threshold`, `/argus-risk` and `/flowtime` (each inside a picture field, caused by the shared prose ink rule); Threshold's "Open this scenario" focus ring with no contrast; and the text-spacing overflow `e2e/opening.spec.ts:99` on the homepage under a variant.

## Part B: variant 1, "Gallery" (`:root[data-v="1"]`; replace the old variant 1 rules)

The idea: the work hangs on a quiet wall, the pass first and then each picture alone, with a museum-style caption underneath. Keep Take D's identity: the pass, the pictures in their own colours with their live demos, the objects and finds, the receipt.

- **Composition.** One object per screen, hung **off-centre** inside the 1216 frame (for example, a picture on columns 5 to 12 with its caption underneath on the same left line; vary the side between subjects if it helps). Never a central column. A wide empty wall, with no cards and no side-by-side text beside a picture. At 1440 each picture with its caption fits one screen. The opening is the pass (off-centre) with the opening line and its supporting line.
- **Type.** Instrument Sans for nearly everything, at reading size. Newsreader for the opening line, the names (BNP Paribas, Joveen, Optegra, Threshold, Argus Risk, Flowtime) and prose. Hierarchy comes from position more than size. Five steps at most, and at most four sizes on a screen (Steps).
- **Ground.** A near-white wall (use or adjust `--paper`). Pictures are bare plates: no shadow, one small radius. All colour lives inside the pictures. Three inks with their jobs (Inks).
- **Captions.** Under each picture: name (serif), role and dates (sans, muted), the one prose line, then the figures (the before/after pairs) and the story link, in that order, held on the picture's left line. The words don't change, only their order and placement.
- **Header.** No bar. The name sits top-left and "Say hello" top-right, in flow, scrolling away. On the opening screen the section links sit as a quiet column of words at the bottom-left (Work, Things I make, Where I'm headed, Off the clock). Under 900 px the menu button shows its existing name "Menu" as a word, top-right.
- **Arrival.** The pass swings in once on its lanyard and settles. The opening line paints whole (no word-by-word arrival under v1).
- **Assembly.** A picture gathers from a short distance as it reaches the middle of the screen and drifts apart as it leaves, both ways. It's the gentlest of the three directions.
- **Things I make.** The three pictures hang like Work. The smaller projects become a plain index of words (name in ink, line in the prose grey, year at the right), held by space with no rules or boxes.
- **Say hello** and the receipt: plain and large, calm (the Vucko reference: contact as large plain lines). Don't drop the receipt or the finds.
- **The Role story** (`/work/bnp-paribas`) follows the same grammar: off-centre plates, captions underneath, prose at 19.

## Measuring

- Scorecard (≤ 12 runs this round, shared with the Lead): `cd docs/review/2026-12-14-calm-climb/scorecard && source /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/env.sh && PATH=/usr/local/bin:$PATH node scorecard.mjs --base http://127.0.0.1:3645 --query "?v=1" --out results/r2-v1 [--only home-1440-light,...]`. Use `--only` while iterating, and finish with one full run (all eight cases).
- Target: all eight measures met in all eight cases, **Assembly reverses met** in all eight, gates clean, and length no longer than the baseline (home 10.92 / 9.89 screens; Role story 7.29 / 6.47).
- Captures (≤ 12 runs), in a shell **without** `env.sh` (its headless shell draws the flat pass; capture finds the full Chromium itself): `PATH=/usr/local/bin:$PATH node capture.mjs --base http://127.0.0.1:3645 --query "?v=1" --out ../shots/r2-v1 --only home-390-light,home-1440-light,bnp-390-light,home-1440-dark --sets motion`. Look at them yourself before you finish.
- Static gates: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm verify:copy`, `pnpm verify:craft` (`verify:type-scale` is expected to change).
- Playwright: `chromium-390-dark` and then `chromium-1440-light`, one worker, specs relevant to what you touched (opening, header, scroll assembly, contrast, the case studies you fixed). Start the server with `NEXT_PUBLIC_CALM_V=1` so a page with no `?v` shows variant 1. Read `docs/runbooks/local-testing.md` first (`E2E_PORT=3645`). Report specs that fail because they assert the old design separately from real regressions.

## Report (your final message, under 600 words)

1. Commits (hash and subject).
2. The scorecard summary table for `r2-v1` (all eight cases), and any measure not met with its reason.
3. Length and left edges.
4. Static gates; Playwright passed / failed / skipped per project, failures split into "asserts old design" and "real".
5. What you looked at in the captures and what still looks wrong.
6. What you left undone, and anything in this brief that couldn't be done as written.
7. Spend: scorecard runs, capture runs, Playwright invocations, minutes.
