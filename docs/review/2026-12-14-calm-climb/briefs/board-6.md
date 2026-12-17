# Board 6 brief: the BNP Paribas story page

You are drawing a live design board for one page of a portfolio site: the BNP Paribas role story, `/work/bnp-paribas`. You work alone, in a fresh context, for at most 75 minutes of wall-clock time (`date` at the start). The Lead judges the board and takes it to Elias. **Nothing in `src/` changes.** Don't ask questions: if something can't be done as written, leave it out and say so.

## Where things are

- **Repository (read only for `src/`):** `/home/user/eliasb.dev`, branch `prototype/calm-climb`. Start every command with `export PATH="/opt/node24/bin:$PATH"`.
- **The live page to replace:** build and serve this branch (`BOARD_FIXTURES=1 pnpm build`, then `BOARD_FIXTURES=1 pnpm exec next start -p 3130 -H 127.0.0.1`), and open `/work/bnp-paribas?v=1` and `/?v=1`. One headless browser at a time; stop the server when done. Scripts outside the repo can import Playwright from `/tmp/calm/lead/` (`import pw from '@playwright/test'`).
- **The words:** `src/content/stretch/role-stories.ts`, the `"bnp-paribas"` entry, and what the live page shows. **Use only those words**, plus numbers, dates, ticks and marks. If an object needs a word that isn't there, draw it without and tell the Lead.
- **Output folder:** `docs/review/2026-12-14-calm-climb/board-6/`: a static page, `index.html`, `board.css`, `board.js`, one CSS and JS file per object, local `fonts/` and `img/` copied from `public/` (leave those two folders out of git: add a `.gitignore` in `board-6/` for them). No framework, no build step, no library, no network request.

## Why

The homepage is now a run of drawn objects that sit on the ground with true shadows, assemble as you scroll (both ways), do a real job by hand and turn over: a staff pass on a lanyard, BNP's plotter sheet (Monte Carlo paths plotted in green ink, Run again), a lightbox, a trial lens, a savings jar, swing tags, a wind-up timer, a rope, a still life, a visitor's pass. Follow the homepage's "The BNP Paribas story →" and you land on a long-form page of type with small figures. It is the first page a hiring engineer reads after the homepage, and it is where the homepage's promise should pay off.

Elias's bar: "one of the best portfolio sites in existence. Our purpose here is to exceed that bar." He judges by "whether the experience of going through the site is excellent, delightful, amazing". He likes quiet, simple sites with small delights, and dislikes a single central column.

**Study the bar before drawing:** walk `/?v=1` at 1432 × 850 from the top to the end of Things I make, then read how the plotter sheet, swing tags and wind-up timer are drawn (`src/components/site/plotter-sheet.tsx`, `plotter-parts.tsx`, `src/app/plotter.css`, `swing-tags*`, `wind-up-timer*`, `src/app/crafted.css`, `calm.css`, `calm-ground.css`). Reuse their techniques, light, shadows and tokens. Use the Mobbin tools if you have them for long-form case-study and story pages on desktop and phone (layout and pacing only); never copy a reference's look, and save no reference images.

## Two directions on one switch

**A. Take it apart (the Lead's lead).** The homepage's plotter sheet arrives at the top, whole, on its clip, beside the page's opening ("BNP Paribas", "Software Engineer", the dates, "Risk division · London", the summary). As you read down, the page takes the work apart: each section draws one thing out of it or puts one thing beside it, so that by the end the reader has handled the job.

1. **The role:** the simulation, as the sheet's own paths (the engines, around 70 projects, CPU and GPU). Keep it small; the sheet already said it.
2. **The decisions, the heart of the page.** Each decision is one real object you can work:
   - "Ship the risky change behind a flag, switched off." A real switch, off by default, in the hardware family of the homepage (the lightbox's switch, the timer's knob): throw it and the path changes from "Live pricing · today's path" to "New path · no stale file · cached", with "Protect the blast radius." as its caption. Off is the resting state.
   - "Validate the data before trusting it." Ten file types as physical records that link to each other; one is orphaned, and the check catches it on load. Pressing runs the check.
   - "Give AI work phases." The five stages (grill the problem, plan, build test-first, self-review, health review) as one object with five separate compartments or gates, each seeing only its own part; work passes through them in order when pressed.
3. **What changed:** the two before/after pairs ("about two weeks" to "a couple of days"; 30–40 min to under 5) drawn as measures of the same physical kind, to scale.
4. **What I took with me:** the Take Ownership certificate (`/work/bnp-paribas/take-ownership.png`) as a framed or pinned print, pressed to view; the closing habit set large.
5. The page ends as every page does: the "Say hello" ending (words and links only, no pass) and the next story.

**B. The rival: type first, one object.** The same page at its very best with only the plotter sheet at the top and the decisions as set type with one quiet figure each (as today, refined). It must be a fair rival: the best a type-led page can be, not a straw man.

## Rules (from the approved homepage)

- **Drawn, not 3D.** SVG, CSS, canvas where it earns it. On the ground: no panel, no card, no box round anything. Take the ground and ink values from the live page, light and dark. Objects keep their own colours in dark, lit for it.
- **Real things:** right anatomy, true proportions to each other, one light from the upper left, contact shadows that touch.
- **Nothing solid fades in or out.** Things arrive by moving, dropping, sliding, being laid or drawn. Words may fade.
- **Everything works** when touched, pressed or used by keyboard, the same on a phone. Each gesture has a plain button or is a button with a name and a visible focus ring (cobalt, as `DESIGN.md`). Reduced motion: everything rests finished; controls change state without movement.
- **Scroll puts things together**, backwards too. Scrub, don't trigger. Animate only `transform`, `opacity`, `clip-path` and canvas.
- Text at least 13 px. No eyebrows beyond the page's own labels. No central column: the frame is 1216 px at most, off-centre placement, the whole width used. Links are the live page's pen stroke; headings its larger section heading.
- Calm: one thing to look at first in each section, then the rest.
- **Phone, 390 × 844:** not the desktop shrunk. Each object full width under its words, targets at least 44 px.
- A small fixed bar for the reviewer with Light / Dark and A / B, hidden by `?bare`.

## Before you finish

Screenshots at 1432 × 850 and 390 × 844, light and dark, of each direction: the arrival of every object at five steps, at rest, and every object's other states. Make contact sheets in `/tmp/calm/board-6/`, **look at every one at full size**, and ask: would this stand beside the timer and the jar without looking like a first go? Is anything flat, generic or clip art? Is text cut, crowded or under 13 px? Sideways scroll? Redo what fails. Three objects drawn superbly beat five drawn adequately: the flag switch first.

Record one slow scroll at scale 1 for each direction: report frames over 20 ms after the first two, knowing this machine draws in software.

Commit `board-6/` and its `.gitignore` on `prototype/calm-climb` in commits starting "Calm climb, board 6: ", plain messages, no attribution. Don't push. No `vercel` commands. Stop every server and browser.

## Report

Under 400 words: what each object is and what makes it real; where you left the brief and why; any word you wanted and didn't have; frame results; what you think is still below the bar; the contact sheet paths; time taken.
