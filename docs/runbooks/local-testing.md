# Local testing runbook

Read this before running Playwright, the verify scripts or a build on a laptop. CI runs the whole suite against a production build; locally, run the least that proves the change.

## Playwright

1. Run only the specs the change can affect, and one project at a time: `pnpm exec playwright test e2e/<spec>.ts --workers=1 --project=chromium-1440-light`. Project names are `<chromium|webkit>-<320|390|820|1440>-<light|dark>`.
2. Run WebKit in its own invocation, never alongside Chromium. Parallel runs froze an 8 GB laptop, which is why `playwright.config.ts` sets one worker locally.
3. To run several projects, use `scripts/e2e-matrix.sh` (build first). It runs one project at a time, waits for a low load average and swap, and stops a project early when the machine is struggling. `PROJECTS="chromium-390-dark webkit-820-light" scripts/e2e-matrix.sh hero` runs the named projects, and spec filters pass through to Playwright. Free memory is not a safe signal: it read 45% while the machine was thrashing.
4. Do not run the full suite or a full `pnpm build` without Elias's approval. A full build crashed this laptop before; if one is approved, cap its memory.

## The server the specs run against

The config starts `pnpm start` (a production build) on port 3100 if nothing is listening, and reuses whatever is already there. For a quick loop, start the dev server on 3100 instead: `BOARD_FIXTURES=1 pnpm exec next dev -p 3100 -H 127.0.0.1`. The `/fixtures` pages exist only with that variable, and the specs for Off the clock, the tokens and the worst-case data (`/fixtures/worst-case`) need them. Keep `-H 127.0.0.1`: the specs load `http://127.0.0.1`, and without it Next blocks the dev resources from that origin, so the page never hydrates and the specs that need script (Copy, arrival, decode, focus ring, AA) fail as if the build were broken.

- In a worktree, use its own port: `E2E_PORT=3101` (and up) for both the server and `playwright test`. Locally the config reuses any server already on the port, so two worktrees on 3100 means one tests the other's code, with nothing to say so. A T3 Code worktree is given its port when it is created (`t3.json`'s Setup Worktree runs `scripts/t3-worktree.sh setup`), in the gitignored `.dev-port`; its Dev script serves there, so use `E2E_PORT=$(cat .dev-port)`.
- The dev server is stopped when a turn ends. Check with `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3100/` and start it again if that is not `200`; the first request after a start compiles the page, so allow a minute.
- Restart it after changing `next.config.ts`.
- `pnpm verify:routes` can run against it with `CANONICAL_ROUTE_BASE_URL=http://127.0.0.1:3100`.
- `pnpm verify:release` needs a production build, so CI is where it first runs. It has caught real issues that no other check did (attribute entities, the sitemap list), so read its failures rather than re-running.

## Lighthouse

Lighthouse runs in CI only, never on the laptop. `.github/workflows/lighthouse.yml` is started by hand (Actions, Lighthouse, Run workflow, on the branch to measure). It builds the branch and runs Lighthouse 12.8.2's mobile simulation seven times per route (`scripts/lighthouse.mjs`), then prints each run and the medians. A run sometimes fails to record its trace and is skipped.

- The runner's speed varies, so compare two branches by running both, not against a figure from another day. On 10 December 2026 production's `/` measured a median LCP of 2.79 s this way.
- Runs swing between two levels (`main` read 2.78 s and 3.23 s), so read the median of seven, never one run.
- LCP counts every request that finishes before the largest text first paints, and every task before that paint, slowed fourfold. Anything that holds back the homepage's supporting line, its largest text, makes the whole page's scripts count. So does work before the first paint: style, layout and parsing (#612).

## The résumé PDF

`public/Elias-Bennett-Resume.pdf` is committed, and `pnpm verify:resume` (part of `pnpm check`) fails when its text no longer matches the sheet or it runs past two pages. After changing anything `/resume` shows (a Role story's résumé lines, `src/content/resume.ts`, the sheet's CSS), start the dev server on 3100 as above, run `pnpm resume:pdf` and commit the result. Playwright's Chromium renders it, so the Vercel build never needs a browser.

## When a spec fails only in dev

`next.config.ts` hides the dev badge and allows `eval()` in development only, so the contrast and focus-ring specs no longer fail under `next dev` because of Next's own overlay. A failure now is real until shown otherwise: reproduce it against a production build or in CI before dismissing it.

## Node

CI and Vercel run Node 24 (`engines` in `package.json`). The laptop has Node 22 at `/usr/local/bin`, where pnpm warns about the engine and carries on; use that one, since the Hermes symlinks on the default path are older.

## The weekly link check

`.github/workflows/link-check.yml` runs `scripts/check-external-links.mjs` against the deployed site every Monday, and on demand with `workflow_dispatch`. It is not a pull-request check. To try it locally, start `next dev` (any free port), then `pnpm links:check --base-url http://127.0.0.1:<port> --dry-run`: it requests every external link and prints the issue it would open, update or close, without calling GitHub. `--extra-url <url>` adds a link as if a page carried it, to see a failure. `pnpm verify:link-check` holds the offline cases and runs in `pnpm check`.
