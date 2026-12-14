# Hill Climb record: the calm pass

Ticket: [What do the homepage and the shared ground look like with the calm carried over?](https://github.com/3ixas/eliasb.dev/issues/644), on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). Brief: `~/.agents/handoffs/eliasb.dev/2026-12-14-calm-climb-brief.md`. Branch `prototype/calm-climb`, off `origin/main` at `45b6ea96`. A prototype: nothing merges, no pull request.

## Agreed with Elias, 14 December 2026

- **Outcome:** all eight calm measures met on the **ground** of the homepage and `/work/bnp-paribas`, at 390 × 844 and 1440 × 900, light and dark, with the two opening links drawn, and nothing on the must-not-regress list lost. The ground is everything outside pictures, the Staff pass and objects.
- **Scorecard:** from the resolution of [Which qualities of calm carry over to passes and pictures?](https://github.com/3ixas/eliasb.dev/issues/642): Steps, Cobalt, Inks, Heading gap, Inside gaps, Edges, Rules, Stillness. Targets to meet; only Elias waives or moves one, at a checkpoint, with a reason.
- **Opening links:** from [What does the opening line say?](https://github.com/3ixas/eliasb.dev/issues/643): "BNP Paribas" links to `#bnp-paribas`, "products of my own." to `#things-i-make`, both pressable in the same way. No other word, fact or figure changes.
- **Report every round, no target:** length at both sizes; distinct left edges per screen.
- **Expected to change:** `verify:type-scale` (five steps is the point).
- **Allowance:** 12 implementer runs (1 scorecard and baseline, up to 10 design rounds, 1 final confirmation), each capped at 60 minutes; at most 12 scorecard runs and 12 capture runs per round. Stop early when two successive rounds add nothing. One Claude Opus 5.5 `high` implementer at a time, fresh context. No extension without Elias.
- **First round:** three variants behind one switch (tune and trim; a middle step; open composition), each naming the canvas detail it carries; the checkpoint also shows the strands and Off the clock still and assembling, and the opening with and without its word-by-word arrival.
- **Checkpoints:** after the three variants, about midway, at the end. Pushing `prototype/calm-climb` is authorised for the Vercel preview.

## Gates (must not regress, never waived by an agent)

The six qualities and five exclusions in `DESIGN.md`; WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion, forced colours; the fixed identity (both typefaces, cobalt, the Staff pass, a picture per subject in its own colour, finds and the receipt, off-centre placement, the 1216 px frame, no central column); length no longer than the baseline at either size; no horizontal overflow; no console errors; nothing stuck hidden after a full scroll with motion on.

## Baseline

`src/` = `main` `45b6ea96`, `next dev`, measured on the frozen scorecard (`scorecard/README.md`, hashes there; results `scorecard/results/baseline/`; captures `shots/baseline/`).

| Measure | home 390 | home 1440 | bnp 390 | bnp 1440 |
|---|---|---|---|---|
| Steps | unmet: 13 sizes across both pages, 7 on one screen | unmet: 18 sizes, 8 on one screen | unmet: 6 on one screen | unmet: 6 on one screen |
| Cobalt | unmet: 12 light / 11 dark ("products of my own." ×4 words, flag chips, Off the clock dot, Say hello mark and glow) | unmet: 12 / 11 | unmet: 3 / 2 | unmet: 3 / 2 |
| Inks | unmet: 4 inks (Work pill's light text), 98 job violations | unmet: 4, 103 | unmet: 2 inks (no mid tone), 5 | unmet: 2, 10 |
| Heading gap | unmet: 29 under a 56 section gap | unmet: 51 under 120 (0.43) | unmet: 22 under 48 | met: 22 under 100.8 |
| Inside gaps | unmet: section 56 / inside 96 = 0.58× | unmet: 120 / 121.5 = 0.99×; one section gap 276 | unmet: 0.55× | unmet: 0.74×; section gap 100.8, not 120 |
| Edges | unmet: 8 borders, 9 shadows, 14 radii, 6/6 fields edged | unmet: 8 / 9 / 12, 6/6 | unmet: 2 / 7 / 8, 4/4 | unmet: 2 / 7 / 8, 4/4 |
| Rules | met: 0 | met: 0 | unmet: 1 (the CPU/GPU underlines, `span.runs__p::after`) | unmet: 1 |
| Stillness | unmet: 91 movers (header hide, 10 heading parts, plate words, notes, Where I'm headed, Off the clock, Say hello glows) | unmet: 82 | unmet: 30 | unmet: 32 |

Every cell is the same in both themes except the cobalt and shadow counts noted. Report only: length 10.92 screens at 390, 9.89 at 1440 (9.09 reduced motion), Role story 7.29 / 6.47; left edges per screen, median / max, 4 / 14 and 7 / 19 on the homepage, 2 / 8 and 3 / 12 on the Role story. Script gates: no overflow, no console errors, nothing under 13 px, ground AA passes; one stuck-hidden text inside the Threshold picture ("£1,496" on the jar), pre-existing. GATES.md set: lint, tsc, `verify:copy`, `verify:craft`, `verify:type-scale` pass; Playwright 333/10/12 at `chromium-1440-light` and 300/10/45 at `chromium-390-dark`, every failure pre-existing (font-family name under `next dev`, the engine's 1,000-path count within 5 s, two dark contrast runs on `/things-i-make` pages).

**Proof the scorecard discriminates:** the baseline fails every measure production is known to fail; a temporary heading-margin rule flipped Heading gap alone on the homepage at 1440 (51 → 27), then was reverted (`scorecard/README.md`).

**Lead's corrections before the freeze** (run 1's agent chose strict readings that mis-scored three targets; I changed the instrument, re-ran the baseline, re-froze the hashes): a picture's field box is part of its picture, so it is not a Stillness mover (run 1 counted 11); runs of boxed chips, keys and day tiles are frames judged by Edges, not row rules; the Role story's next panel is a field like a picture (a block in Joveen's colour and ink), so its words are exempt and its own box must be bare. Run 1's uncorrected results are in `scorecard/results/baseline-run1-uncorrected/`.

**Readings the targets imply, for Elias at the first checkpoint:** link text is in ink with cobalt as its underline (inks put links in ink, and cobalt text would be a fourth ink); the header's hide-and-return and Say hello's drifting glows are motion on the ground, so they stop unless he waives them; the prose step is 19 px at 390 too (the contract had 18).

## Rounds

| # | Hypothesis | Result (agent-reported) | Seen by me | Spend | Kept |
|---|---|---|---|---|---|
| Run 1 | A ground-only scorecard from the taste probe can score the eight measures and tell the baseline from a fix. | Built `scorecard/` (scorecard, capture, gate list); baseline measured and captured; heading-gap flip proved and reverted; four targets flagged as hard as written. | Captures look right at both sizes and themes. Three of its four flags were scoring readings, not real conflicts; I corrected them (above). Radii at three is meetable if `50%`, `999px` and the 2 px line collapse. | Implementer: 258k tokens, 51 min, 5 scorecard runs, 2 capture runs, 3 Playwright invocations. Lead: 1 scorecard run. | Kept, frozen |
| Run 2 (round 1, part 1) | The calm values, applied as values (v1), meet the eight measures without losing the identity; a regrouping inside sections (v2) can meet them too while reading as one grammar. | Switch `?v=0..3` (sessionStorage carries it to the Role story; `NEXT_PUBLIC_CALM_V` sets a dev default for Playwright), `src/app/calm.css`, `VARIANTS.md`. v2: 8/8 in all eight cases. v1: 62/64 on its last full run, the two misses fixed and re-run light-only at 1440 (8/8). Length: home 10.19 / 8.92 (v1), 10.16 / 8.87 (v2) against 10.92 / 9.89; Role story about 6.75 / 5.9. Left edges unchanged (home 1440 median 8, max 18). Static gates pass, `verify:type-scale` included (steps routed through the existing tokens). Not done: GitHub month labels, Flowtime and cover repeats, the dot that hops to a pressed day, Playwright. Say hello's glows removed. | The opening links read as one pair of links; the Work pill as an outline reads calmer. Picture fields bare; the steps hold. Problems: the fixed, non-hiding header puts its pills (with shadows the scorecard does not see, since its static pass reads the page at the top where the pills are absent) over content, badly on a phone (`r1-v2/bnp-390-light/motion-02`: "The role" under the pills); Where I'm headed's lead was pushed to the title step and now shouts louder than its heading; v2's Things I make rows are still bordered boxes stacked like a ledger, not rows held by space. | Implementer: 266k tokens, 47 min, 8 scorecard runs, 2 capture runs, 0 Playwright. | Kept, pending run 3 and the checkpoint |
| Run 3 (round 1, part 2) | Fixing run 2's header, lead size and rows, and adding an open composition (v3: Where I'm headed after the opening, one gallery on shared column lines, the receipt inside Say hello, Off the clock as one band) gives Elias three real choices that all meet the measures. | Shared base: header in normal flow, scrolls away (no pills, no shadow); Where I'm headed's lead and Say hello's email on the opening's step; Flowtime's figures and the cover titles demoted to the interface step; Krehel rows in v2/v3; the Off the clock dot hops to a pressed day (ink, not cobalt: a day is a radio, outside the scorecard's pressable list). v3 built; switches `?assemble=1` and `?arrive=0`. Scorecard: v1, v2, v3 each 8/8 in all eight cases. Length home 10.24 / 8.83 (v1), 10.11 / 8.72 (v2), 10.14 / 8.51 (v3). Left edges home 1440 max 18 (v1, v2), 21 (v3: the day tiles). Static gates pass. Playwright (`chromium-390-dark`, v1, five specs): 104 / 22 / 5; 13 assert the old design (header, opening links, forced-colour edges); regressions: dark contrast inside picture fields (fixed on `/`, the Role story and `/things-i-make`), still failing on `/resume` and the three case studies, a focus ring with no contrast on Threshold's "Open this scenario", and a text-spacing overflow (`opening.spec.ts:99`) on the homepage. GitHub labels: chart widened and scrolls, unseen locally (the chart does not render in dev). | v3's first screen is the opening with Where I'm headed's heading rising under it; the gallery alternates cleanly on two column pairs; Off the clock as one band leaves dead space between the week and the covers. The header at the top of the page reads quiet. The regressions are on pages outside the climb but caused by the shared values; the chosen variant's next round fixes them before anything else. | Implementer: 255k tokens, 55 min, 7 scorecard runs, 3 capture runs, 2 Playwright invocations. | Kept, pending checkpoint 1 |

## Checkpoints

## Routing
