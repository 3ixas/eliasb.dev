# App audit

- **Date:** 11 December 2026
- **Commit:** the Close-out branch, `take-d/608-close-out`, before passes and pictures merged into `main` (the commit is in the pull request that adds this file)
- **Pass:** Close-out ([#608](https://github.com/3ixas/eliasb.dev/issues/608)), the last slice of the Take D build. The previous pass, on passes and panels, is in [2026-11-25-final-pass/APP-AUDIT.md](2026-11-25-final-pass/APP-AUDIT.md).

Browser work ran in CI only: a production build in the Playwright image, Chromium, every public route from the sitemap plus the 404. No physical device, NVDA, VoiceOver or Windows machine was used: the screen reader walk read Chromium's accessibility tree, and the High Contrast walk used Chromium's forced-colours emulation.

## Areas

| Area | Result | Evidence and limits |
|---|---|---|
| Delivery and discoverability | Pass | Every sitemap route answers 200 with its own title, description, absolute canonical on `www.eliasb.dev`, `summary_large_image` card and an `og:image` that answers 200; `lang` is `en-GB`. The 404 answers 404 with `noindex`. `robots.txt` and the sitemap name the same host. `/about`, `/lab`, `/library` and `/work` redirect permanently. The fixtures need `BOARD_FIXTURES=1` and 404 without it |
| Product behaviour | Pass | Held by the Take D slices' specs, which every slice passed in CI. The only console error on any route is Vercel's speed-insights script, which a local build does not serve |
| Stateful risks | Not applicable | No accounts, forms or saved server state. The page's own state (the flag, the receipt, the objects found) lives in the visit |
| Screen reader | Fixed | The accessibility tree of every route at 320, 390, 820 and 1440 px: one `h1` and landmarks on each, named regions, every control and link named. The homepage's dials were exposed as an unnamed image inside their named block; they are now hidden from the tree, as their block's description already says. One finding ticketed: the Now reading and Last watched links repeat the title, because the cover's and poster's descriptions are inside the link ([#626](https://github.com/3ixas/eliasb.dev/issues/626)) |
| Windows High Contrast | Fixed | Every route in forced colours at 390 and 1440 px, both themes, reviewed by eye, on top of `forced-colors.spec.ts`'s assertions per route. The Résumé's name sat inside its pen line, which keeps its drawn colours, so it stayed the sheet's dark ink on a dark system canvas; it now takes the system's text colour, and the spec holds it |
| Accessibility gates | Pass | axe, AA contrast and keyboard focus rings on every route and open state, in CI on every pull request (`standing-checks.spec.ts`) |
| Copy | Fixed | The two-way copy gate is on for all 13 deck surfaces; the picture viewer was the last, and its Close button's word is now in the copy document |
| Performance | Pass | See below |
| Security | Pass | `pnpm audit --prod` finds no known vulnerabilities |
| Types and code | Fixed | The passes and panels parts, styles and specs are deleted, and `verify:retired` fails on their names |

## Budgets

Measured on CI's production builds of the Close-out branch: JavaScript and first-load bytes at `db6c911d`, the deletion ([quality run 48683065991](https://github.com/3ixas/eliasb.dev/actions/runs/48683065991)); later commits changed no route's scripts or styles beyond the Résumé's one forced-colours rule.

| Route | JavaScript, gzipped | Baseline | First-load CSS | First-load transfer |
|---|---|---|---|---|
| `/` | 220,052 | 204,470 | 28,768 (limit 29,000) | 55,235 (limit 55,800) |
| `/work/bnp-paribas` | 212,282 | 202,158 | 28,226 | 48,990 |
| `/things-i-make` | 207,319 | 207,200 | 22,316 (limit 22,600) | 39,635 (limit 40,200) |
| A case study | 218,407 | 218,173 | 33,623 | 49,950 to 52,766 |
| `/resume` | 196,975 | 185,433 | 19,860 | 34,731 |
| The 404 | 189,640 | 189,601 | 16,673 | 26,359 |
| The lanyard's scene chunk | 144,702 | 144,702 | | |

Every route is inside its JavaScript limit (its baseline plus 10%), and Close-out raised no baseline. Across the build, the baselines moved three times. The handled pass re-measured `/`, `/work/bnp-paribas` and Threshold inside the 10% allowance ([#613](https://github.com/3ixas/eliasb.dev/pull/613)). The case studies' picture and essay took their shared bundle from 194,917 to 218,173, past the allowance, which Elias approved on 10 December 2026 ([#618](https://github.com/3ixas/eliasb.dev/pull/618)). `/things-i-make`, the 404 and the Résumé are new entries, set at their first measurement. Deleting the passes and panels styles took about 700 bytes off every route's first-load CSS, and the `/` and `/things-i-make` limits came down to the new measurement.

## Lighthouse

`/` at `3aff05ac` against `main`, mobile, simulated throttling, both built in the same job, 9 runs each, in two jobs (`lighthouse.yml`'s method, #623).

| Job | Close-out, median LCP | `main`, median LCP |
|---|---|---|
| 1 | 3.16 s | 3.21 s |
| 2 | 3.39 s (6 runs; 3 reported no LCP) | 2.79 s |

The runner's speed moves more between runs than the deletion could: the medians sit either side of `main` and the ranges overlap (2.71 to 3.71 s against 2.73 to 3.33 s). The deletion did not measurably move LCP, and it was not expected to: #612 found the homepage's LCP is set by when its largest text first paints, not by its CSS bytes.

## Gates

All run in the `Quality` workflow.

| Gate | Guards |
|---|---|
| `verify:retired` | The passes and panels parts and styles stay deleted |
| `verify:copy` | Every deck surface, both ways |
| `verify:first-load` | `/` and `/things-i-make` at their Close-out bytes |
| JavaScript budget | Every route within 10% of its baseline |
| `standing-checks.spec.ts` | One `h1`, skip link, content without script, axe, contrast, focus rings, links and no sideways scroll on every route |
| `forced-colors.spec.ts` | What each route must keep in forced colours |
