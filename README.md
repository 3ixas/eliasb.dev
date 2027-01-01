# eliasb.dev

The source of [eliasb.dev](https://www.eliasb.dev), my personal site: what I build, how I work, and what my time looks like away from the keyboard.

![The homepage at desktop width in the light theme: the headline "I build pricing and risk engines at BNP Paribas, and products of my own." beside my BNP Paribas staff pass on a green lanyard, above a line of my working life from marketing in 2021 to now.](docs/screenshots/home-desktop-light.webp)

The design is **objects on a quiet page**. Most people who open a portfolio scan it for a few seconds, so the first screen carries the main point: what I do, my current **Staff pass** (a real ID card you can pick up, in 3D where the browser has WebGL 2), and **the path**, a line drawn to scale that shows how I got from marketing to a bank. Under it, each employer and project has one drawn object that does what the subject does: a plotter sheet draws pricing paths, a savings jar fills for the room you choose, a timer follows its slider. Each one builds once as you scroll to it, then stays still. The terms I use in the code and docs are defined in [`GLOSSARY.md`](GLOSSARY.md), and the design contract is [`docs/design/DESIGN.md`](docs/design/DESIGN.md).

| Light | Dark |
| --- | --- |
| <img src="docs/screenshots/home-phone-light.webp" alt="The homepage at phone width in the light theme: the BNP Paribas staff pass above the headline, with the path below." width="260"> | <img src="docs/screenshots/home-phone-dark.webp" alt="The homepage at phone width in the dark theme, with the same staff pass, headline and path on a very dark blue page." width="260"> |

![The homepage at desktop width in the dark theme, with the headline, staff pass and path on a very dark blue page.](docs/screenshots/home-desktop-dark.webp)

## How the site changed

I have rebuilt the site seven times since the first version, five of them between October and December 2026. Twice it grew until there was too much on the page, and twice I cut it back: Stretch led to the quiet index, and the first version of today's design led to a calmer one.

The screenshots are 1440 px wide, each from that version's last commit in its default theme. Up to passes and panels they show the first screen. After that the first screen stays much the same, so they show how each version draws the same job, BNP Paribas. The written design for each direction since the Cabinet is in [`docs/design/history/`](docs/design/history).

### V1: the first coding project (January 2025)

![V1: a dark page with a nav bar, the greeting "Good afternoon, I'm Elias!" and the headline "A Full Stack Software Engineer based in the UK."](docs/screenshots/history/v1.webp)

My first coding project, written by hand in HTML, SCSS and JavaScript: a greeting for the time of day, a skills grid, tabbed experience and a projects grid. It lives on in its own repository, [`3ixas/personal-portfolio-v1`](https://github.com/3ixas/personal-portfolio-v1), and the screenshot is its last content commit. I archived it on 14 September 2026, the day the Cabinet of Curiosities began.

### The Cabinet of Curiosities (September 2026)

![The Cabinet of Curiosities: a cream page with a dotted grid, a large serif headline "I build software to make everyday things easier, and more enjoyable.", and a tilted yellow note with a photograph.](docs/screenshots/history/cabinet.webp)

The first Next.js build, chosen on 14 September 2026: a clear editorial layout, with tactile objects, real artefacts and a serif display face on top for personality. When I came back to refine it, I judged that it looked good but was "not fully there", and the Board was my answer.

### The Board (September to October 2026)

![The Board: a cream page with a headline on a pinned card, "I build everyday software, and make complicated things feel simple.", a taped polaroid portrait under a desk lamp, and a light switch in the header.](docs/screenshots/history/board.webp)

A well-kept studio wall that I pin things to: the work pinned carefully and clearly, the life around it pinned more loosely, with a typed headline, a lamp and a light switch for the theme. It shipped on 8 October 2026 and I replaced it two days later. I chose a complete redesign over refining it, because the design I first wanted resembled my reference sites and the build had drifted away from them.

### Stretch (October 2026)

![Stretch: a neutral page with "ELIAS BENNETT" in huge cobalt condensed capitals, the headline "I build pricing and risk engines at BNP Paribas, and products of my own.", and a tilted portrait labelled "Based in London".](docs/screenshots/history/stretch.webp)

A neutral page with one cobalt accent used large, a condensed display face at poster scale, each project in the colours of its own interface, and a two-act typed entrance. My employment came to lead the site, with a Role story for each employer. It grew by addition: every pass added a well-made object and none took one away, until the homepage was a stack of set pieces. The quiet index kept the content and the data layer, and introduced a removal rule ([`QUIET-INDEX.md`](docs/design/history/QUIET-INDEX.md)) so the page stayed small.

### The quiet index (October to November 2026)

![The quiet index: the headline "I build pricing and risk engines at BNP Paribas, and products of my own." above a Work section with a row for each employer, each with a small staff pass.](docs/screenshots/history/quiet-index.webp)

One 600 px reading column, one 300 px margin, rows instead of set pieces, closer looks instead of extra blocks, and a length budget the tests enforce. It made the site calm and focused; the next step was to give the strongest work more room and draw its proof on the page.

### Passes and panels (November to December 2026)

![Passes and panels: the headline "I build pricing and risk engines at BNP Paribas, and products of my own." beside the BNP Paribas staff pass hanging on a green lanyard.](docs/screenshots/history/passes-and-panels.webp)

The opening hung the single current BNP Paribas pass, and each subject drew its proof on a panel sized by how much it mattered, rather than hiding it behind a hover or click. Refined in late November 2026 with full-bleed tonal bands, concentric optical bezels, sticky chapter rails on long-form pages, and a full readiness audit ([`2026-11-25-final-pass/APP-AUDIT.md`](docs/review/2026-11-25-final-pass/APP-AUDIT.md)).

### Passes and pictures (December 2026)

![Passes and pictures: a large green panel with black simulated price paths fanning out across it, beside the name BNP Paribas, two pairs of before and after figures, and a "Run again" button.](docs/screenshots/history/passes-and-pictures.webp)

The panels became pictures: a drawn scene in each subject's own colour that assembled as you scrolled, with small objects to find and a receipt that counted them. The long pages became narrow prose between drawn scenes. It went live on 13 December 2026, and the same day I went back to the sites that had informed the quiet index. I wanted their calm, but not the quiet index itself.

Making the panels paler got most of the calm, but it also showed me the bigger problem. The staff pass was the only thing on the site with real detail and thought in it, and next to it everything else looked like a first attempt: a coloured panel with an image on top. So I took the panels away and had every subject redrawn as an object to the standard of the pass, straight on the page ([`PASSES-AND-PICTURES.md`](docs/design/history/PASSES-AND-PICTURES.md)).

### Objects on a quiet page, at full size (26 to 28 December 2026)

![The first version of objects on a quiet page: a large sheet of plotter paper tilted in space, with green price paths lifting off it towards a wall of pins, a clip and a steel calliper loose around it.](docs/screenshots/history/objects-full-size.webp)

Each subject became one real object on a near-white page. The biggest change was to what the homepage is about. I had planned to build it around a working pricing engine, and had a sketch of it running, but it was telling people about options and not about me. So I dropped the engine and used the path instead, because I wanted the page to show how fast I learn.

The objects came apart and went back together at full size as you scrolled, and the homepage went from about 10 screens long to about 25. Once it was live, the feedback was that the design and approach were good but I'd taken them too far: a bit too big, a bit too chaotic and too in your face, especially on a phone. I agreed.

### Objects on a quiet page, calmer (28 December 2026 to now)

![The live version: the same plotter sheet lying flat and smaller at the right, finished, with the name BNP Paribas and one sentence about the work at its left.](docs/screenshots/history/objects-calmer.webp)

I compared three ways to calm it down: the same page turned down, every object still, and a shelf of small objects. I chose the still one. I quite liked the shelf, but at that size you'd have to keep zooming in to see any detail. Then I scrolled through the still version on my phone and it felt too static, so some movement came back.

The GitHub scarf had the right amount: it knits itself once as you scroll to it, then stays knitted. Every object now works that way, in its own place and at its own size, and nothing holds the screen. The homepage is about 8.5 screens on a laptop and just under 10 on a phone, down from about 25 on both. The rounds, with what was kept and what was dropped, are in [`2026-12-26-calmer/CLIMB.md`](docs/review/2026-12-26-calmer/CLIMB.md).

Since then the changes have been small: lining up things that should match, cutting words that repeated, giving dark mode a very dark blue page in place of near-black, giving the phone its own type and object sizes, and showing the staff pass from the first frame.

## What is on the site

| Route | What it is |
| --- | --- |
| `/` | The homepage: the opening, current Staff pass and the path, then Work, Things I make, Where I'm headed, Off the clock, and Say hello. Complete from its first frame. |
| `/work/bnp-paribas`, `/work/joveen`, `/work/optegra` | Role stories: one page per employer, opening on its hanging Staff pass, then its three results and short chapters, with words at the left and a drawn object at the right. BNP Paribas's opens on its Monte Carlo simulation. |
| `/things-i-make` | The Work archive of every project, newest first, hung on a strand that runs past each year. `/work` redirects here permanently. |
| `/things-i-make/threshold`, `/things-i-make/argus-risk`, `/things-i-make/flowtime` | Case studies: the project's homepage object, large and working, then its chapters, from where it started to what's next. |
| `/resume` | The résumé sheet, with a committed PDF (`public/Elias-Bennett-Resume.pdf`) that `pnpm verify:resume` keeps in step with the page. |
| `/index.md`, `/llms.txt` | The homepage as Markdown, and a plain-text guide for language models. |
| 404 | A not-found page with a Visitor pass showing the address asked for, and links to the homepage's five sections. |

`/about` redirects to `/#work`, `/lab` and `/library` redirect to `/#off-the-clock`, `/work` and `/work/<case-study>` redirect to `/things-i-make`, and `/favicon.ico` redirects to `/icon1.png`.

**Off the clock** shows a running photo, what I'm reading (Goodreads), the last film I watched (Letterboxd), and my past year on GitHub as a knitted scarf with a stitch for each day, beside what I'm building now. At the foot of every page is London at its current hour, with a skyline under a sky worked out from the day's real sunrise and sunset. The visitor's pass beside Say hello says which visitor you are.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router) and React 19, written in TypeScript
- Tailwind CSS 4 for the reset, with the design in plain CSS custom properties (`src/app/tokens.css`, `parts.css`, and route-split stylesheets)
- Self-hosted Newsreader (subsetted variable Latin WOFF2) and Instrument Sans through `next/font`, used across the whole site including the Résumé sheet and PDF
- [Three.js](https://threejs.org) for the interactive 3D Staff pass, loaded after first paint with parallel texture fetches. A printed CSS pass shows in the first frame, and stays where 3D isn't available
- CSS custom-property curves (`--out`, `--spring`) for UI motion; [`motion`](https://motion.dev) is a dev-only dependency used by `verify:springs`
- [`@vercel/speed-insights`](https://vercel.com/docs/speed-insights) on the free tier for real-visitor performance data (no cookies)
- A small inline script sets light or dark before paint, so nothing flashes or waits on hydration
- [Playwright](https://playwright.dev) and [`@axe-core/playwright`](https://github.com/dequelabs/axe-core-npm) for end-to-end, visual, forced-colours and WCAG 2.2 AA accessibility tests
- pnpm 10 and Node 24, deployed on Vercel

The architecture decisions are in [`docs/adr/`](docs/adr).

## Run it

You need Node 24 and pnpm 10 (`corepack enable` will pick the pnpm version from `package.json`).

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000). The site works with no configuration; every live signal falls back to authored content.

To run the production build:

```bash
pnpm build
pnpm start
```

### Environment

None of these is needed to run the site. `.env.example` has the first two.

| Variable | Default | What it does |
| --- | --- | --- |
| `GITHUB_SIGNAL_TOKEN` | unset | Optional, server-only, `read:user` scope. Lets the GitHub year show the contribution calendar from my profile. Without it the site reads the calendar on my public profile. |
| `SITE_INDEXABLE` | `false` | Set `true` only for the production deployment. When false, the site is served with `noindex` and robots disallows crawling. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | unset | Optional, server-only. The Redis store that holds the visitor count, which is one number and nothing about the visitor. Without it the visitor's pass leaves its number off. |

Public source identifiers (GitHub, Letterboxd and Goodreads accounts) live in `src/content/integration-config.ts`.

## Live signals and their fallbacks

Each signal is fetched on the server, never in the browser, with a short timeout, a cache window and a shape check. A failure shows authored content instead of an empty row or an error.

| Signal | Source | Cache | If it fails |
| --- | --- | --- | --- |
| GitHub contributions | GitHub GraphQL with the token, else the calendar on my public profile | 6 hours | The last good year, marked with its date once it is 3 days old; with none, the scarf is left out |
| Reading | Goodreads shelf widget | 30 minutes | "Between books." |
| Last watched | Letterboxd RSS | 15 minutes | "Nothing logged yet." |
| Now making | The latest pushed public GitHub repository | 6 hours | Left out; with no GitHub year either, a link to my profile |
| Visitor number | One count in a Redis store | Not cached | The pass leaves the number off |

The homepage itself revalidates every 15 minutes. The contracts are in [`docs/integrations/SIGNALS.md`](docs/integrations/SIGNALS.md) and the troubleshooting steps in [`docs/runbooks/integration-fallbacks.md`](docs/runbooks/integration-fallbacks.md).

## Tests

End-to-end tests run against a production build, so build first. The suite covers first paint, layout shift, motion, forced colours, worst-case data, theme, contrast, phone layouts, the path, object builds, Work, Things I make, Where I'm headed, Off the clock, Role stories, Case studies, the archive, the résumé, redirects and the 404, with axe (WCAG 2.2 AA) on every public route and interactive open state. It runs in Chromium and WebKit at 320, 390, 820 and 1440 px wide, in light and dark: 16 projects, so run only what you need.

```bash
SITE_INDEXABLE=true pnpm build
pnpm exec playwright install chromium webkit
pnpm exec playwright test --project=chromium-1440-light e2e/work-archive.spec.ts
```

Playwright starts `pnpm start` itself on port 3100 (change it with `E2E_PORT`) and sets `BOARD_FIXTURES=1`, which turns on the `/fixtures` pages some specs use. Locally it runs one worker at a time; [`docs/runbooks/local-testing.md`](docs/runbooks/local-testing.md) says what to run and what to avoid on a laptop.

`e2e/homepage-signoff.spec.ts` enforces the homepage's length budget (8.7 screens at 1440 × 900, 10 at 390 × 844), and `pnpm verify:retired` fails if a retired font, token or component from an earlier design comes back.

Static and build checks run by CI (`pnpm check` runs the first group together):

```bash
pnpm lint                    # eslint with --max-warnings 0
pnpm exec tsc --noEmit       # strict TypeScript (no unused locals or parameters)
pnpm verify:signals          # signal adapters and fallbacks
pnpm verify:catalogue        # project catalogue and links
pnpm verify:copy             # site and machine surfaces match docs/content/redesign-copy.md
pnpm verify:simulation       # Monte Carlo simulation invariants
pnpm verify:path             # the path's dates and lengths match the Role stories
pnpm verify:flowtime-break   # Flowtime break calculation
pnpm verify:threshold-calculator # Threshold's deposit calculation
pnpm verify:springs          # spring module matches Motion's spring
pnpm verify:craft            # spacing, press, feedback and focus tokens match DESIGN.md
pnpm verify:type-scale       # type scale and 13 px floor
pnpm verify:retired          # nothing retired has come back
pnpm verify:share-assets     # committed share-card assets are fresh
pnpm verify:resume           # the résumé PDF matches /resume
pnpm verify:link-check       # offline tests for the weekly external link check
pnpm verify:playwright-image # Playwright Docker image tag matches pnpm-lock.yaml
pnpm verify:ci-coverage      # every verify script is wired into CI
pnpm check:built             # canonical routes, release headers and JS budget (needs a build)
pnpm verify:first-load       # first-load bytes on a Turbopack build
```

CI (`.github/workflows/quality.yml`) runs `pnpm check` and `pnpm verify:codex-gate`, checks `pnpm check:built` on a webpack build and `pnpm verify:first-load` on a Turbopack build, and splits the Playwright matrix into eight shards. A separate weekly workflow (`.github/workflows/link-check.yml`) checks external links against production. Before pushing to or merging a pull request, read [`docs/runbooks/merging.md`](docs/runbooks/merging.md).

## Project documents

- [`GLOSSARY.md`](GLOSSARY.md): the project's terms, with the retired ones under History
- [`docs/design/DESIGN.md`](docs/design/DESIGN.md): the live design contract, and [`docs/design/history/`](docs/design/history) for the directions it replaced
- [`docs/content/redesign-copy.md`](docs/content/redesign-copy.md): the approved copy
- [`docs/content/IMAGE-CREDITS.md`](docs/content/IMAGE-CREDITS.md): where each image comes from
- [`docs/review/APP-AUDIT.md`](docs/review/APP-AUDIT.md): the latest readiness audit, Lighthouse medians and CI gates
- [`docs/adr/`](docs/adr): architecture decisions
- [`docs/runbooks/`](docs/runbooks): local testing, merging, interruption walk, visual baselines and integration fallbacks
- `docs/discovery`, `docs/review` and the earlier specs are history from earlier designs and passes, kept for reference

## Licence and images

This repository has no licence file, so nothing here is offered for reuse. The photographs and project screenshots are my own; credits are in [`docs/content/IMAGE-CREDITS.md`](docs/content/IMAGE-CREDITS.md).
