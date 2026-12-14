# Run 6 brief: variant 3 "Stage"

You are the implementer for one run of a Hill Climb on Elias's portfolio site (eliasb.dev). You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work afterwards, from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

## Where you are

- Worktree `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`, branch `prototype/calm-climb`. It's a prototype: commit on this branch with plain messages (no tool attribution, no Co-Authored-By). Don't push, don't open a PR, and don't run `vercel`.
- The dev server is already running on `http://127.0.0.1:3645`. If `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3645/` isn't 200, start it with `PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p 3645 -H 127.0.0.1` in the background.
- Node is at `/usr/local/bin`: prefix commands with `PATH=/usr/local/bin:$PATH`.
- The machine has 8 GB. Use one headless browser at a time. Playwright runs with one worker, one project per invocation and only the relevant specs. No `next build`, and no full suite.

Read first, in this order: `AGENTS.md` (and the Next.js docs it points to, before writing Next code); `docs/review/2026-12-14-calm-climb/CLIMB.md` (the agreement, gates, rounds, checkpoint 1 and "Directions for round 2"); `docs/review/2026-12-14-calm-climb/VARIANTS.md`; `docs/review/2026-12-14-calm-climb/scorecard/README.md` (above all "Freeze", which describes the new **Assembly reverses** check and `[data-picture]`); `docs/design/DESIGN.md`; `GLOSSARY.md`; `src/app/calm.css`; `src/components/parts/calm.ts`; `src/components/parts/scroll-assembly.tsx` and `assembly.ts`; `src/components/site/opening.tsx`, `homepage.tsx`, `site-header.tsx`, `section-links.tsx`. Runs 4 and 5 built the shared round 2 base, variant 1 and variant 2: read their commits (`git log --oneline 26acf19d..HEAD`) and the Run 4 and Run 5 rows in CLIMB.md before you start. Also read the Next.js docs on anything you use that you are unsure of, and MDN-level facts on `position: sticky` inside grid/flex.

The direction board Elias approved is a local page. Open `/private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/board/index.html` in the headless browser to see its sketches, and its `ref/` folder for the reference images. Its "3 · Stage" section is your spec, together with the text below. Where the two differ, the text below wins.

## Constraints that never move

- **Words, facts and figures never change**, except the two opening links: "BNP Paribas" goes to `#bnp-paribas` and "products of my own." to `#things-i-make`, both pressable the same way, with hover, focus and a phone-sized tap area. Moving a word between hidden and visible is allowed when the word already exists in the copy (example: the menu button's name "Menu", `siteCopy.header.menuButton`). Never invent a label.
- **The gates** in CLIMB.md ("Gates") must not regress: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion, forced colours, both typefaces, cobalt, the Staff pass, a picture per subject in its own colour, finds and the receipt, **off-centre placement, the 1216 px frame, no central column**, no length beyond the baseline, no horizontal overflow, no console errors, and nothing stuck hidden after a full scroll.
- **The scorecard is frozen.** Never edit anything in `docs/review/2026-12-14-calm-climb/scorecard/` except `results/`. Check with `shasum -a 256 scorecard.mjs page.js cdp.mjs capture.mjs` against the README.
- Add nothing to `package.json` or CI.
- `?v=0` (or no variant) must still show `main` exactly.

## Already done (runs 4 and 5), keep it working

Under every variant, assembly scrubs both ways through ScrollAssembly's `--a`. The strands and Off the clock are pictures (`data-picture`). Variant 1 "Gallery" and variant 2 "Working sheet" live in `src/app/calm.css`. Don't change them or the shared base except to fix a bug, and say so if you do.

## Clear out round 1's variant 3 first

Round 1's variant 3 (and the round 1 middle-step rules that run 5 re-scoped to v3) is rejected. Remove all of it: its CSS, and the machinery only it used (the twice-drawn copies `calm-up`/`calm-down` and `calm-out`/`calm-in`, `src/components/parts/calm-anchors.tsx`, and any switch that only it reads). `e2e/habits.spec.ts:115` fails because the receipt is drawn twice for that markup; it should pass again once you're done. Delete dead code rather than leaving it hidden.

## Variant 3, "Stage" (`:root[data-v="3"]`)

The idea: one stage that scroll plays forward and back. The words scroll past it, and each subject's picture assembles on the stage while you read about it, then makes way for the next. Keep Take D's identity: the pass, the pictures in their own colours with their live demos, the objects and finds, the receipt. This is the direction the Lead expects to lead, and assembly is its spine: make the scroll-play the best thing on the site.

- **Composition at 900 px and up.** In Work, Things I make and the Role story's scenes, each subject is one block: a narrow reading column (words) on columns 1 to 5 and the subject's picture on columns 6 to 13, `position: sticky` inside its own block (top below the header strip, about 80vh tall at most), so the picture holds while its words scroll past, and the next block's picture takes over as its block arrives. Off-centre by construction; never a central column. Pictures stay in their subject's DOM (no reparenting, and it works without script).
- **Phone (under 900 px).** The same blocks: the picture is sticky at the top of its block (below the strip) at about 45% of the screen's height, and the words pass beneath it. Make sure the words are never hidden under the picture: they scroll in below it, at least 44 px of words visible under the stage at all times. If a sticky picture taller than 45vh would hide words, scale the picture to fit.
- **The stage's colour.** The picture's field is its own colour, as today. Between subjects, the hand-over happens through assembly (one comes apart as its block leaves, and the next gathers), not through a shared changing backdrop.
- **Assembly, scrubbed and reversible, through `--a` only.** Add an assembly kind (in `assembly.ts` / ScrollAssembly, the canonical module) whose `--a` follows the *block's* progress through the viewport: 0 as the block enters, 1 while its words are being read, and falling back towards 0 as the block leaves the top. The picture reads `--a` by inheritance from its block (`data-asm` on the block). Parts come in from further out with a slight turn, and leave the same way. Both directions follow position only (no timers), so scrolling back replays it exactly. The scorecard's Assembly reverses check reads `[data-asm]` `--a`: it must be met.
- **Words stay still.** The board's "statement turns from muted to ink" is left out: words on the ground don't move or change colour on scroll (Stillness). Note it in your report.
- **Header: the pass docks.** A slim fixed strip at the top (about 44 to 52 px, the page colour behind it, no shadow, no border other than the one hairline if any) holds a small mark of the pass at the left (a static drawing or a scaled copy, `aria-hidden`, linking home only if a link already exists there) and the section links at 1440, or the existing word "Menu" (`siteCopy.header.menuButton`, now visible) at the right under 900 px. The strip never moves or hides (Stillness: the header must stay put). Sticky pictures start below it. On the opening screen, the full pass hangs as today. The dock is the strip's mark, not an animation of the pass shrinking (that would be an unmeasured mover); if you can make the full pass ease into the mark within the pass's own box (`.pass`, which counts nowhere), that's allowed.
- **Arrival.** None. The page opens still with the pass already hanging and the opening line whole.
- **Type.** Newsreader for each subject's name and its one line, at the title step and the prose step. Instrument Sans for role, dates and figures' labels. Prose 19. Five steps, four sizes a screen.
- **Ground.** Warm paper, as `--paper`, with three inks with their jobs.
- **Where I'm headed and Off the clock** assemble in flow (not on a stage), both ways.
- **Things I make's smaller projects:** a plain index of words (name in ink, line in the prose grey, year at the right), held by space with no rules or boxes.
- **Reduced motion and no script.** Nothing sticks: each picture sits whole beside (1440) or above (phone) its words, and the page is complete. Check it in the captures' reduced set.
- **The Role story** (`/work/bnp-paribas`): its scenes are the stage beside the prose, block by block.

## Measuring

- Scorecard (≤ 12 runs this round, shared with the Lead): `cd docs/review/2026-12-14-calm-climb/scorecard && source /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/env.sh && PATH=/usr/local/bin:$PATH node scorecard.mjs --base http://127.0.0.1:3645 --query "?v=3" --out results/r2-v3 [--only home-1440-light,...]`. Use `--only` while iterating, and finish with one full run (all eight cases).
- Target: all eight measures met in all eight cases, **Assembly reverses met** in all eight, gates clean, and length no longer than the baseline (home 10.92 / 9.89 screens; Role story 7.29 / 6.47).
- Captures (≤ 12 runs), in a shell **without** `env.sh` (its headless shell draws the flat pass; capture finds the full Chromium itself): `PATH=/usr/local/bin:$PATH node capture.mjs --base http://127.0.0.1:3645 --query "?v=3" --out ../shots/r2-v3 --only home-390-light,home-1440-light,bnp-390-light,home-1440-dark --sets motion,reduced`. Look at them yourself before you finish.
- Static gates: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm verify:copy`, `pnpm verify:craft` (`verify:type-scale` is expected to change).
- Playwright: `chromium-390-dark` and then `chromium-1440-light`, one worker, specs relevant to what you touched (opening, header, scroll assembly, contrast, the case studies you fixed). Start the server with `NEXT_PUBLIC_CALM_V=3` so a page with no `?v` shows variant 3. Read `docs/runbooks/local-testing.md` first (`E2E_PORT=3645`). Report specs that fail because they assert the old design separately from real regressions.

## Report (your final message, under 600 words)

1. Commits (hash and subject).
2. The scorecard summary table for `r2-v3` (all eight cases), and any measure not met with its reason.
3. Length and left edges.
4. Static gates; Playwright passed / failed / skipped per project, failures split into "asserts old design" and "real".
5. What you looked at in the captures and what still looks wrong.
6. What you left undone, and anything in this brief that couldn't be done as written.
7. Spend: scorecard runs, capture runs, Playwright invocations, minutes.
