# Board 7 brief: the Joveen and Optegra story pages, taken apart

You are drawing a live design board for two pages of a portfolio site: the Joveen and Optegra role stories, `/work/joveen` and `/work/optegra`. You work alone, in a fresh context, for at most 75 minutes of wall-clock time (`date` at the start). The Lead judges the board and takes it to Elias. **Nothing in `src/` changes.** Don't ask questions: if something can't be done as written, leave it out and say so.

## Why

Elias approved the calm design for the homepage and for the BNP Paribas story (`/work/bnp-paribas?v=1`, built from board 6, "Take it apart"): "It's very good, I like it a lot." He now wants that design carried to the rest of the site. Under `?v=1` the Joveen and Optegra pages already have the calm ground (type, header, Say hello) but still the old structure: big framed picture panels and grey boxes. They should become the same kind of page as BNP's: the homepage's object for that job at the top, then each section draws one thing out of the work or puts one thing beside it, so that by the end the reader has handled the job. The direction is settled; **this board is about the objects**, so there is no rival direction.

Elias's bar: "one of the best portfolio sites in existence. Our purpose here is to exceed that bar." He judges by the experience and feel of walking the site.

## Where things are

- **Repository (read only for `src/`):** `/home/user/eliasb.dev`, branch `prototype/calm-climb`. Start every command with `export PATH="/opt/node24/bin:$PATH"`. Build and serve this branch (`BOARD_FIXTURES=1 pnpm build`, then `BOARD_FIXTURES=1 pnpm exec next start -p 3130 -H 127.0.0.1`); open `/?v=1`, `/work/bnp-paribas?v=1`, `/work/joveen?v=1`, `/work/optegra?v=1`. One headless browser at a time; stop the server when done. Scripts outside the repo can import Playwright from `/tmp/calm/lead/` (`import pw from '@playwright/test'`).
- **The model to follow:** board 6 (`board-6/`, its brief `briefs/board-6.md`, and the "Board 6" section of `CLIMB.md`) and what was built from it: `src/components/site/role-story.tsx`, `story-objects.tsx`, `story-decisions.tsx`, `flag-switch.tsx`, `story-replay.tsx`, `src/app/role-story-objects.css`. Reuse the same page skeleton, spacing, light, shadows and tokens, and board 6's `board.css`/`board.js` frame.
- **The homepage objects for these jobs:** Joveen's lightbox with two film strips (before and after, "page load −40%"), and Optegra's trial lens over the June 2024 homepage print ("Before 62%", "After 88%", "Core Web Vitals pass rate"), in `src/components/site/work.tsx` and their parts. Each page opens with its own, whole, beside the opening (employer, role, dates, summary), as BNP's opens with the plotter sheet.
- **The words:** `src/content/stretch/role-stories.ts`, the `joveen` and `optegra` entries, and what the live pages show. **Use only those words**, plus numbers, dates, ticks and marks. If an object needs a word that isn't there, draw it without and tell the Lead. Pictures: `public/work/joveen/`, `public/work/optegra/`.
- **Output folder:** `docs/review/2026-12-14-calm-climb/board-7/`: a static page, `index.html` with a Joveen / Optegra switch in the reviewer's bar, `board.css`, `board.js`, one CSS and JS file per object, local `fonts/` and `img/` copied from `public/` (leave those out of git with a `.gitignore` in `board-7/`). No framework, no build step, no library, no network request.

## The objects (the Lead's starting ideas; better ideas that fit the words win)

**Joveen** (front end, API, database; four decisions; monochrome identity):
1. **The role:** the three layers it spanned (React front end, Java API, MySQL database) as one small physical thing, such as a cutaway stack.
2. **"Make the front end do less up front."** The page filling in what it needs first: for example, a page proof that lays its parts in priority order, eager against lazy, pressable to run again. Don't repeat the lightbox.
3. **"Move PHP to Spring Boot in pieces."** Modules moved one at a time with a release between each: for example, a printer's type case or a rack of drawers, each block moved across in turn.
4. **"Test across browsers, then fix."** The bugs found on real phones and browsers, then fixed: for example, a row of devices with tags pinned to the broken ones that come off when fixed.
5. **"Measure the database."** Indexes: for example, a card-catalogue drawer whose index tabs let the right card come up at once, against a scan.
6. **What changed:** the measures as one physical family, to scale, in their own units: key API p95 520 → 230 ms, deploy 10 min → under 2, page load −40%, mobile retention +30%, cloud costs −18% (changes in per cent drawn from 100, as the live page says). BNP's steel rules are the model; don't make a different family unless it is better.
7. **What I took with me:** 1,000 code items reviewed at 97% QA precision, as an object (a tally, a stack of reviewed slips); the paragraph beside it.

**Optegra** (a marketing executive working with engineers; two decisions; teal identity):
1. **The role:** two employers in sequence (Kensington Medical from September 2021, Optegra from October 2022), small.
2. **The problems:** two, as type; an object only if it earns it.
3. **"Scope the fix so it can be built."** Fixes scoped and ticketed so each could be built and measured: for example, tickets on a spike or a ticket roll.
4. **"Test, then build."** A split test that guides what is built next: for example, two printed variants of the dry AMD page (`dry-amd-treatment.webp`) with a tally, the winner moved to the build pile.
5. **What changed:** Core Web Vitals pass rate 62% → 88%, p95 page load −30%, consultation conversion +15%, in the same family as Joveen's.
6. **What I took with me:** the closing story set large; no object unless one is truly better than none.

Both pages end as every page does: Say hello and the next story (Joveen's next is Optegra; Optegra has none).

## Rules (from the approved pages)

- **Drawn, not 3D.** SVG, CSS, canvas where it earns it. On the ground: no panel, no card, no box round anything. Ground and ink from the live page, light and dark. Objects keep their own colours in dark, lit for it.
- **Real things:** right anatomy, true proportions, one light from the upper left, contact shadows that touch.
- **Nothing solid fades in or out.** Things arrive by moving, dropping, sliding, being laid or drawn. Words may fade.
- **Everything works** when touched, pressed or used by keyboard, the same on a phone, with a named button and a visible cobalt focus ring. Reduced motion: everything rests finished; controls change state without movement.
- **Scroll puts things together**, backwards too. Scrub, don't trigger. Animate only `transform`, `opacity`, `clip-path` and canvas.
- Each decision on its own row with its object, as on BNP's page. No object crosses another row's words.
- Text at least 13 px; the decision leads at BNP's size. No central column: 1216 px frame at most, off-centre placement. Links are the pen stroke.
- **Phone, 390 × 844:** each object full width under its words, targets at least 44 px.
- A small fixed bar for the reviewer with Light / Dark and Joveen / Optegra, hidden by `?bare`.

## Before you finish

Screenshots at 1432 × 850 and 390 × 844, light and dark, of both pages: each object's arrival in five steps, at rest, and its other states. Make contact sheets in `/tmp/calm/board-7/`, **look at every one at full size**, and ask: would this stand beside the flag switch, the timer and the jar without looking like a first go? Is anything flat, generic or clip art? Is text cut, crowded or under 13 px? Sideways scroll? Redo what fails. Fewer objects drawn superbly beat more drawn adequately: Joveen's decisions first.

Commit `board-7/` and its `.gitignore` on `prototype/calm-climb` in commits starting "Calm climb, board 7: ", plain messages, no attribution. Don't push. No `vercel` commands. Stop every server and browser.

## Report

Under 400 words: what each object is and what makes it real; where you left the brief and why; any word you wanted and didn't have; what you think is still below the bar; the contact sheet paths; time taken.
