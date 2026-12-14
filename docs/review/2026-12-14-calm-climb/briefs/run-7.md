# Run 7 brief: "Pale fields", the approved direction

You are the implementer for one run of a Hill Climb on Elias's portfolio site (eliasb.dev). You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work afterwards from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

## Where you are

- Worktree `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`, branch `prototype/calm-climb`. It's a prototype: commit on this branch with plain messages (no tool attribution, no Co-Authored-By). Don't push, don't open a PR, and don't run `vercel`.
- The dev server is already running on `http://127.0.0.1:3645`. If `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3645/` isn't 200, start it in the background with `PATH=/usr/local/bin:$PATH BOARD_FIXTURES=1 pnpm exec next dev -p 3645 -H 127.0.0.1`.
- Node is at `/usr/local/bin`: prefix commands with `PATH=/usr/local/bin:$PATH`.
- The machine has 8 GB. Use one headless browser at a time. Playwright runs with one worker, one project per invocation and only the relevant specs. No `next build`, and no full suite.

Read first, in this order:

1. `AGENTS.md`, and the Next.js docs it points to before you write Next code.
2. `docs/review/2026-12-14-calm-climb/CLIMB.md`: the agreement, the gates, the Rounds table, both checkpoints, "Direction for round 3" and Elias's answers under it.
3. `docs/review/2026-12-14-calm-climb/VARIANTS.md`.
4. `docs/review/2026-12-14-calm-climb/scorecard/README.md`, above all "Freeze", which covers **Assembly reverses** and `[data-picture]`.
5. `docs/design/DESIGN.md` and `GLOSSARY.md`.
6. `src/app/calm.css`, `src/components/parts/calm.ts`, `src/components/parts/scroll-assembly.tsx` and `assembly.ts`.
7. `src/components/site/opening.tsx`, `homepage.tsx`, `site-header.tsx`, `section-links.tsx`, and the plate and picture components for Work and Things I make.
8. Runs 4 to 6 built the current variants. Read `git log --oneline 26acf19d..HEAD`.

**The spec** is the direction board Elias approved, a local page: `/private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/board2/index.html`.

- Open it in the headless browser at 390 and at 1440. Scroll through its homepage sketches in light and dark, with pale and full-colour fields. Scroll back up too: each picture comes apart in reverse.
- `ref/` holds the seven quiet sites it draws on. `docs/review/2026-12-13-calm-references/taste/*/index.html` holds their measured canvases (colours, sizes, gaps, frames).
- The sketch is a drawing, not code to copy. Where it and the text below differ, the text wins.

Elias's words on it: "This feels like a step in the right direction … combines my take on D design with the quiet, calm and refined look and feel of the quiet index sites. Move forward with this design and build on it." Hold the highest standard: this should be the best version of the site so far.

## Constraints that never move

- **Words, facts and figures never change.** The only exceptions are the two opening links: "BNP Paribas" goes to `#bnp-paribas` and "products of my own." to `#things-i-make`.
  - Both links are pressable the same way, with hover, focus and a phone-sized tap area.
  - A word may move from hidden to visible if the copy already has it (example: "Menu", `siteCopy.header.menuButton`).
  - Never invent a label, a caption, a separator word or punctuation that joins two labels.
- **The gates** in CLIMB.md ("Gates") must not regress:
  - WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion, forced colours.
  - Both typefaces, cobalt, the Staff pass, a picture per subject in its own colour, finds and the receipt.
  - **Off-centre placement, the 1216 px frame, no central column.**
  - No length beyond the baseline, no horizontal overflow, no console errors, nothing stuck hidden after a full scroll.
- **The scorecard is frozen.** Never edit anything in `docs/review/2026-12-14-calm-climb/scorecard/` except `results/`. Check with `shasum -a 256 scorecard.mjs page.js cdp.mjs capture.mjs` against the README.
- Add nothing to `package.json` or CI.
- `?v=0` (or no variant) must still show `main` exactly.

## 1. Clear out round 2 first

Gallery (v1), the Working sheet (v2) and Stage (v3) are rejected. Remove all of their CSS and every piece of machinery only they used:

- the JetBrains Mono load
- the sheet's grid, ruler and readout (`sheet-parts.tsx`)
- Stage's fixed strip and `.pass-mark`
- the `stage` assembly kind and `stageProgress`
- the `.essay__block` wrappers, if nothing else needs them

Delete dead code rather than leaving it hidden.

**Keep the shared base** (`:root[data-v]`): ground stillness, the header in flow, the steps and inks, two-way assembly through `--a`, `data-picture` on the strands and Off the clock, and the contrast fixes from runs 3 and 4. Also keep `?v` and its `sessionStorage` carry.

The new variant is **`?v=1`**. The boot script sets `data-v` for 1 only, and `?v=2` or `?v=3` falls back to the baseline.

## 2. Variant 1, "Pale fields" (`:root[data-v="1"]`)

The ground reads like the quiet sites: one reading size, two inks, space instead of lines. Take D's things sit on that ground (the pass, the brass objects, each subject's picture in its own colour) and assemble as you scroll down, coming apart in reverse as you scroll up.

### Type

Five steps, at most four sizes a screen. In the sketch:

- interface 15–16 (Instrument Sans)
- prose 19–20 (Newsreader)
- subject names, Where I'm headed's statement and Say hello's email about 30 (Newsreader)
- the opening line about 38 at 1440 and 30 at 390
- small 13–14

Route them through the existing type tokens.

### Section titles

Each section's title becomes its word at the interface step, weight 500, with its existing drawn glyph beside it, as in the sketch's Work and Things I make. Its content starts 12 px below. This drops Take D's 56 px titles.

### Two inks

- **Opening:** the line in ink, the paragraph in grey.
- **Subject lines:** "6 months" in ink, the rest in grey.
- **Figures:** each comparison's title in ink, its words in grey and its values in ink. For example: "Usually" grey, "about two weeks" ink. Give each pair its own line or a gap; add no punctuation.
- **Where I'm headed's statement:** the six marked phrases ("judgement", "depth", "range", "decide what to build", "build it well", "get it used") in ink, the rest in grey. If those phrases react today (hover, focus or a link to their strand), keep that and its focus style; drop the dotted underline at rest.
- **Notes:** the title in ink and the body in grey.

The grey is whichever of `--prose` or `--muted` the Inks measure assigns that job; keep three inks, each with one job.

### Opening

- The header is in flow, has no line and scrolls away. At 1440: the name, the greeting and the section links. Under 900 px: the name and "Menu".
- The pass hangs on its lanyard at the right, as on `main`, swinging in. At 1440 it must not cover the header's links: hang it from just under the header row.
- "BNP Paribas" carries a small drawn mark before it: `aria-hidden`, part of the link, in BNP green. It is a small rounded square or a tiny pass, as in the sketch.
- "Work" and "Say hello" are text links: ink, with a cobalt underline. They are no longer a pill.

### Work and Things I make

**Composition from 1025 px.** Every subject is the same grammar:

- **Words on columns 1–5:**
  - the name
  - role and dates
  - its line
  - its figures, as two-ink lines
  - its story or case-study link
  - its control (Run again, New event, City / District / Place)
- **Its field on columns 6–12**, always on the right.
- **Notes** sit under the words, or under the field when the sketch puts them there ("Measure whether it works.", Threshold's two notes side by side).
- **Under 1025 px:** the words first, then the field across the column.

**Each field.**

- One radius, no border and no shadow on the field itself.
- Inside it:
  - the subject's brass object resting in a paper tile (Atelier's app-icon tile: paper, a radius of about 22%, one soft shadow)
  - the subject's own demo or screen
- Pictures are exempt from the ground measures, but keep their text at AA on both kinds of field.

**Each field builds differently,** all scrubbed from `--a` and reversed exactly on the way up:

| Subject | What it does |
|---|---|
| BNP Paribas | The paths draw across. The readout and the chip settle last. |
| Joveen, Optegra | The screen rises from the bottom edge, cropped by it, and the object drops in with a small turn. |
| Threshold | The calculator screen rises, the key drops in and the jar fills. |
| Argus Risk | The dashboard lifts into place and the three tickers are dealt along the bottom. |
| Flowtime | The break screen rises and the cup settles. |

Keep each picture's live demo and its find. Re-tint any drawing that loses contrast on a pale field: for example, BNP's paths become deep green on pale green.

**Phases**, as in the sketch:

| Part | `--a` range |
|---|---|
| Field tint | 0 to 0.3 |
| Screen rise | 0.12 to 0.74 |
| Object drop and turn | 0.45 to 0.85 |
| Live parts (readouts, tickers, jar fill) | 0.7 to 1 |

`--a` follows the field's place in the viewport only: 0 while its top is below the fold, 1 once its top reaches about 40% of the viewport height. It needs no timers or stickiness, and nothing pins. Use ScrollAssembly's existing scrubbed kind in `assembly.ts`, the canonical module. Under reduced motion or with no script, every field sits whole.

### The field switch

**`?fields=pale|full|auto`**, carried in `sessionStorage` (`calm-fields`) like `?v`. Set it before paint as `data-fields` on the root, in the same boot script.

- **pale** (default): each subject's colour as a pale tint in light (about 14–18% of the colour into the paper) and a deep tint in dark (about 15–20% into the dark page). Match the sketch's values as a starting point: BNP `#d6ebe1` / `#13281f`.
- **full**: Take D's own fields, unchanged.
- **auto**: pale in light, full in dark.

Both kinds work in both themes. Elias will choose on the preview.

### Where I'm headed

- The statement is at the title step, in two inks.
- Each strand's coloured top rule becomes a short drawn line ending in a dot, in the strand's colour. The line draws from `--a`, as a picture (`data-picture`, `aria-hidden`).
- Each strand's line is in ink at the prose step, its sentence in grey at the interface step, then its link.
- At 1440 the three strands sit off-centre, starting at column 3, as in the sketch.

### Off the clock

- The run photo and the two covers share one frame, after Noé Chagué: a 4–5 px paper well, a 6% ring and one soft shadow.
- The day tiles become words, the day over its session, with no boxes. The chosen day has an ink dot under it, which still hops to a pressed day.
- Keep the history, the GitHub year and the visit receipt line, with fewer boxes.
- Photo and covers settle in from `--a`.

### Things I make's other projects

Rows held by space, with no rules or boxes. Each row has:

- a small framed thumbnail
- the name in ink
- the line in grey
- the year at the right

Then "Everything I've built (6) →".

### Say hello

The email at the title step with its Copy control, then Résumé, GitHub and LinkedIn as plain links. The receipt stays.

### Role story (`/work/bnp-paribas`)

The same ground: two inks, section titles at the interface step and one reading size. Its scenes are fields that follow the switch. Keep its layout otherwise. Fix "The role" label (3.4:1 at 390 dark in run 5) if it still fails.

### Delights

Small and wordless. When you point at one field, its neighbours in the same section dim slightly (Timothy Maarv), but only on hover-capable pointers, and not under reduced motion. Add nothing that moves on the ground.

## 3. VARIANTS.md

Rewrite it to describe v1 Pale fields, the field switch and the shared base, and nothing removed.

## Measuring

**Scorecard** (at most 12 runs this round, shared with the Lead):

```
cd docs/review/2026-12-14-calm-climb/scorecard && source /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/env.sh && PATH=/usr/local/bin:$PATH node scorecard.mjs --base http://127.0.0.1:3645 --query "?v=1" --out results/r3-v1 [--only home-1440-light,...]
```

- Use `--only` while you iterate.
- Finish with one full run of all eight cases on the default (pale) fields.
- Add one `--query "?v=1&fields=full" --only home-1440-dark,home-390-light` to show the ground is the same.

**Targets:**

- All eight measures met in all eight cases.
- **Assembly reverses** met in all eight cases.
- Gates clean.
- Length no longer than the baseline: home 10.92 / 9.89 screens, Role story 7.29 / 6.47.

**Captures** (at most 12 runs). Use a shell **without** `env.sh`: its headless shell draws a flat pass, and capture finds the full Chromium itself.

```
PATH=/usr/local/bin:$PATH node capture.mjs --base http://127.0.0.1:3645 --query "?v=1" --out ../shots/r3-v1 --only home-390-light,home-1440-light,bnp-390-light,home-1440-dark,home-390-dark --sets motion,reduced
```

Add one more set: `--query "?v=1&fields=full" --out ../shots/r3-v1-full --only home-1440-dark,home-390-light --sets motion`. Look at the captures yourself before you finish, against the board's sketches.

**Static gates:** `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm verify:copy`, `pnpm verify:craft`. `verify:type-scale` is expected to change.

**Playwright:** run `chromium-390-dark`, then `chromium-1440-light`.

- One worker, with only the specs relevant to what you touched: opening, header, scroll assembly, contrast, Role story, habits.
- Start the server with `NEXT_PUBLIC_CALM_V=1` so that a page with no `?v` shows variant 1.
- Read `docs/runbooks/local-testing.md` first (`E2E_PORT=3645`).
- Report failures that assert the old design separately from real regressions.

## Report (your final message, under 600 words)

1. Commits (hash and subject).
2. The scorecard summary table for `r3-v1` (all eight cases), the full-fields check, and any measure not met with its reason.
3. Length and left edges.
4. Static gates. Playwright passed / failed / skipped per project, with failures split into "asserts old design" and "real".
5. What you looked at in the captures, against the board, and what still looks wrong.
6. What you left undone, and anything in this brief that couldn't be done as written.
7. Spend: scorecard runs, capture runs, Playwright invocations, minutes.
