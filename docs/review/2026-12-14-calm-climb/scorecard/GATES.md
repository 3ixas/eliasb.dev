# Fixed gate list for every round

Run against the round's dev server (`PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p $(cat .dev-port) -H 127.0.0.1`), from the repository root, one command at a time, never beside the scorecard or the capture script. Read `docs/runbooks/local-testing.md` first. A failure recorded on the baseline below is the baseline, not a regression; a new failure is.

## Static

```sh
PATH=/usr/local/bin:$PATH pnpm lint
PATH=/usr/local/bin:$PATH pnpm exec tsc --noEmit
PATH=/usr/local/bin:$PATH pnpm verify:copy
PATH=/usr/local/bin:$PATH pnpm verify:craft
PATH=/usr/local/bin:$PATH pnpm verify:type-scale   # expected to change in design rounds: five steps is the point
```

## Playwright, one project per invocation

The specs that guard what design rounds touch: the opening, header, Say hello, work pictures, Things I make, Off the clock, the Role story, motion, contrast, forced colours, layout shift, type, tokens, craft precision and the ground.

```sh
E2E_PORT=$(cat .dev-port) PATH=/usr/local/bin:$PATH pnpm exec playwright test e2e/opening.spec.ts e2e/header.spec.ts e2e/say-hello.spec.ts e2e/work.spec.ts e2e/things-i-make.spec.ts e2e/off-the-clock.spec.ts e2e/role-story.spec.ts e2e/motion.spec.ts e2e/contrast.spec.ts e2e/forced-colors.spec.ts e2e/layout-shift.spec.ts e2e/type.spec.ts e2e/tokens.spec.ts e2e/craft-precision.spec.ts e2e/ground.spec.ts --workers=1 --project=chromium-1440-light
E2E_PORT=$(cat .dev-port) PATH=/usr/local/bin:$PATH pnpm exec playwright test e2e/opening.spec.ts e2e/header.spec.ts e2e/say-hello.spec.ts e2e/work.spec.ts e2e/things-i-make.spec.ts e2e/off-the-clock.spec.ts e2e/role-story.spec.ts e2e/motion.spec.ts e2e/contrast.spec.ts e2e/forced-colors.spec.ts e2e/layout-shift.spec.ts e2e/type.spec.ts e2e/tokens.spec.ts e2e/craft-precision.spec.ts e2e/ground.spec.ts --workers=1 --project=chromium-390-dark
```

The spec list is written out in full: the shell here is zsh, which does not split a `$SPECS` variable (a first attempt found no tests that way).

The scorecard's own gates (overflow, console errors, stuck hidden, the 13 px floor, AA contrast on the ground, length) are in every `results/<round>/scorecard.md`.

## Final confirmation only

Left out of the per-round list (too slow on this laptop, or untouched by design rounds): WebKit projects, the 320 and 820 sizes, `e2e/pass.spec.ts`, `e2e/standing-checks.spec.ts`, `e2e/first-frame.spec.ts`, `e2e/homepage-shell.spec.ts`, `e2e/materials.spec.ts` (visual baselines). Run them once at the end, through `scripts/e2e-matrix.sh` as the runbook says.

## Baseline (run 1, `prototype/calm-climb` before any design change)

Against `next dev` (`BOARD_FIXTURES=1`) on this laptop, 14 December 2026.

| Gate | Result | Time |
|---|---|---|
| `pnpm lint` | pass | 8 s |
| `pnpm exec tsc --noEmit` | pass | 5 s |
| `pnpm verify:copy` | pass | 1 s |
| `pnpm verify:craft` | pass | under 1 s |
| `pnpm verify:type-scale` | pass (19 type tokens) | 1 s |
| Playwright, `chromium-1440-light` | 333 passed, 10 failed, 12 skipped | 8.9 min |
| Playwright, `chromium-390-dark` | 300 passed, 10 failed, 45 skipped | 7.7 min |

The 1440 failures, all pre-existing and baseline:

- Seven are the font-family name under `next dev`: the computed family reads `newsreader, "newsreader Fallback", …` and the specs expect `/^Newsreader/` (`opening.spec.ts:27`, `role-story.spec.ts:100` ×3, `say-hello.spec.ts:43`, `type.spec.ts:23`, `type.spec.ts:111`). Very likely dev-only (the production build names the face); confirm in CI before reading one as a regression.
- Three are the BNP Paribas engine's count under `next dev`: "This visit: 1,000 paths priced" not reached in 5 s (`work.spec.ts:95`, `:194`, `:203`).

The 390-dark failures, also baseline: the same eight (font-family name ×6 there: `opening.spec.ts:27`, `role-story.spec.ts:100` ×3, `say-hello.spec.ts:43`; the engine count ×3: `work.spec.ts:95`, `:194`, `:203`; the `type.spec.ts` pair is skipped at 390), plus two contrast runs off the climb's pages, `contrast.spec.ts:24` on `/things-i-make` and `/things-i-make/flowtime` (a text run under AA in dark at 390; not investigated in run 1).

A round passes this list when it adds no failure to these. The whole list takes about 9 minutes per project against `next dev`; it stays the per-round list because each round can afford two such runs, but run it once per round, after the scorecard, not per variant.
