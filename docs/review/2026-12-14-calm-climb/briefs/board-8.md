# Board 8 brief: the three product case studies, taken apart

You are drawing a live design board for three pages of a portfolio site: the case studies `/things-i-make/threshold`, `/things-i-make/argus-risk` and `/things-i-make/flowtime`. You work alone, in a fresh context, for at most 75 minutes of wall-clock time (`date` at the start). The Lead judges the board and takes it to Elias. **Nothing in `src/` changes.** Don't ask questions: if something can't be done as written, leave it out and say so.

## Why

Elias approved the calm design for the homepage and the BNP Paribas story ("very good, I like it a lot"), and asked for it on the rest of the site. The three role stories now share one pattern (`/work/bnp-paribas?v=1`, `/work/joveen?v=1`, `/work/optegra?v=1`): the homepage's object for that job, working, at the top beside the opening; then each section draws one thing out of the work or puts one thing beside it, each decision on its own row with its object; measures as steel rules; the closing words set large; Say hello. Under `?v=1` the case studies have the calm ground but the old structure: coloured product panels between sections and a big next-project band. Carry the pattern to them. The difference from the role stories: these are Elias's own products, and their live, working pieces (Threshold's calculator and its link, Argus's ticking numbers, Flowtime's timer) are the best objects there are. Use them as the objects where they fit, set on the ground the way the homepage sets its objects, and draw new objects only where a decision has none.

Bar: "one of the best portfolio sites in existence. Our purpose here is to exceed that bar." Elias judges by the experience and feel of walking the site.

## Where things are

- **Repository (read only for `src/`):** `/home/user/eliasb.dev`, branch `prototype/calm-climb`. Start every command with `export PATH="/opt/node24/bin:$PATH"`. Build and serve (`BOARD_FIXTURES=1 pnpm build`, then `BOARD_FIXTURES=1 pnpm exec next start -p 3130 -H 127.0.0.1`); open `/?v=1`, the three role stories and the three case studies with `?v=1`. One headless browser at a time; stop the server when done. Scripts can import Playwright from `/tmp/calm/lead/` (`import pw from '@playwright/test'`).
- **The model:** boards 6 and 7 (`board-6/`, `board-7/`, their briefs, the "Board 6" and "Board 7" sections and runs 35 to 39 in `CLIMB.md`) and what was built: `src/components/site/role-story.tsx`, `story-objects.tsx`, `story-decisions.tsx`, `joveen-objects.tsx`, `optegra-objects.tsx`, `src/app/role-story-objects.css`, `joveen-objects.css`, `optegra-objects.css`. Reuse board 7's frame, light, shadows, tokens and the steel rules.
- **The homepage objects for these products:** Threshold's savings jar, Argus's swing tags on a rail, Flowtime's wind-up timer (`src/components/site/things-plates.tsx` and their parts). Each page opens with its own, whole, beside the opening.
- **The pages now:** `src/components/site/case-study.tsx` and its parts, `src/app/case-study.css`.
- **The words:** `src/content/stretch/case-studies.ts` and `case-study.ts`, and what the live pages show. **Use only those words**, plus numbers, dates, ticks and marks. If an object needs a word that isn't there, draw it without and tell the Lead. **Invent no facts:** no made-up results, counts or users.
- **Output:** `docs/review/2026-12-14-calm-climb/board-8/`: a static page, `index.html` with a Threshold / Argus Risk / Flowtime switch in the reviewer's bar, `board.css`, `board.js`, one CSS and JS file per object, local `fonts/` and `img/` copied from `public/` and left out of git with a `.gitignore`. No framework, no build step, no library, no network request. Where a live product piece is too big to rebuild, a faithful drawing or a screenshot of it in its place is fine on the board; say which.

## What each page needs (the Lead's starting points; better ideas that fit the words win)

For each: the opening with its homepage object; "Where it started" and "On paper" (the quoted spec as a real sheet of paper, as now, but on the ground); each decision on its own row with one object (a live piece where one fits); "How it's built" as one object (Threshold's link as the save file; Argus's four services and a stream; Flowtime's browser storage); "Where it stands"; "What's next" as type or one quiet object; the next project as a plain line, not a big coloured band, unless the band is better; Say hello.

Pay most attention to the decisions: Threshold's four ("Upfront and monthly stay separate", "The answer is one of three", "Each city keeps its own rules", "Suggestions show what would help"), Argus's four ("Every change is an event", "Freshness sits next to the value", "The maths is plain functions", "Check the answer"), Flowtime's four ("Time comes from a timestamp", "The break follows the focus", "Every state has a name", "Ask, don't assume").

## Rules (from the approved pages)

- Drawn, not 3D. On the ground: no panel, no card, no box round anything; a product's own colour lives on the product (its screen, its jar), not as a band across the page. Objects keep their colours in dark, lit for it.
- Real things: right anatomy, true proportions, one light from the upper left, contact shadows that touch.
- Nothing solid fades in or out. Things arrive by moving, dropping, sliding, being laid or drawn. Words may fade.
- Everything works by hand and keyboard, the same on a phone, named buttons, cobalt focus ring. Reduced motion: everything rests finished.
- Scroll puts things together, backwards too. Animate only `transform`, `opacity`, `clip-path` and canvas.
- Each decision on its own row with its object; no object crosses another row's words. Text at least 13 px; the decision leads at BNP's size. No central column; 1216 px frame; off-centre placement. Phone at 390 × 844: each object full width under its words, targets at least 44 px.
- A small fixed bar with Light / Dark and the three products, hidden by `?bare`.

## Before you finish

Screenshots at 1432 × 850 and 390 × 844, light and dark, of all three pages: each object's arrival in five steps, at rest, and its other states. Contact sheets in `/tmp/calm/board-8/`; look at every one at full size and ask whether it would stand beside the flag switch, the timer and the jar. Redo what fails. Fewer objects drawn superbly beat more drawn adequately: Threshold first, then Flowtime, then Argus.

Commit `board-8/` and its `.gitignore` on `prototype/calm-climb` in commits starting "Calm climb, board 8: ", plain messages, no attribution. Don't push. No `vercel` commands. Stop every server and browser.

## Report

Under 400 words: what each object is and what makes it real; which are live product pieces and which are drawings; where you left the brief and why; any word you wanted and didn't have; what is still below the bar; contact sheet paths; time taken.
