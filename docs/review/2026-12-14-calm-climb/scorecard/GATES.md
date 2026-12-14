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

Pending.
