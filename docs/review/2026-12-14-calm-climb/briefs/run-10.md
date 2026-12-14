# Run 10 brief: Pale fields, the last loud parts and the real faults

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

**Everything in `docs/review/2026-12-14-calm-climb/briefs/run-7.md` still applies:** where you are, what to read, the constraints that never move, the spec board, the measuring commands and the report format. Read it first, then `briefs/run-9.md` (its rules all still hold), then the Run 9 row and Checkpoint 3 in `CLIMB.md`, and run 9's commits (`git log --oneline c5092c28..34fe81ca`).

**Output paths:** `results/r3-v1d`, `../shots/r3-v1d` and `../shots/r3-v1d-full`.

## Why this run

Run 9 quieted the page and met every measure. This run finishes that pass before Elias sees it again on his phone. It fixes the parts that still pull the eye, and the two real faults run 9's opening spec found. No new direction: keep everything run 9 built unless an item below changes it.

## 1. Parts that still shout (the Lead's audit of `shots/r3-v1c`)

| Where | What is wrong | Do |
|---|---|---|
| BNP Paribas field (`home-390-light/reduced-02`) | The "One price" label sits on top of the paths and is hard to read; the chip overlaps the field's bottom edge; the paths are dense and dark for a pale field. | Give "One price" a clear place: at the dashed line's end, past the paths, or on a quiet backing in the field colour. Keep the chip inside the field with the same margin as every other field. Lighten the path ink in the pale field so the readout and the line lead. |
| Joveen field (`home-1440-light/reduced-03`, `home-390-dark/reduced-03`) | "−40%" floats alone at the field's bottom left with no label. | Pair it with its own label from content: `{ value: "−40%", label: "page load" }` (`src/content/stretch/role-stories.ts`, also `staff-pass.ts`). Set it as the field's one caption, same style as BNP's readout. Don't invent words. |
| Flowtime field (`home-1440-light/reduced-05`, `home-390-light/reduced-06`) | The dial's near-black face is the heaviest thing on the page. | In pale fields, a light face (the field colour or the ground) with ink ticks and the focus arc in the subject colour; smaller shadow. Full fields may keep a dark face if it reads right in dark mode. |
| Threshold notes, 390 (`home-390-light/reduced-05`) | A large gap after "Write it down first." before Argus Risk; the pencil floats at the right edge of the heading. | Use the one rhythm (space between subjects, not more). Put the pencil where Threshold's other object marks sit, or at the heading's start, at the tile size. |
| Off the clock, GitHub (`home-1440-light/reduced-07`) | "●What I'm building now" runs straight into "Live from GitHub"; the dot touches the words. | Space them as the other Off the clock labels are spaced (label, then source in grey, with a gap or on its own line). |
| Role story pass, 390 | Still 256 px. | About 70% of the column width, as run 9's brief asked. |
| Off the clock workout, "Zone 2" (`src/content/stretch/off-the-clock.ts`) | Wraps to three lines. | One line, or two at most, at 390 and 1440, without shrinking it below the small step. |

Then look at every 390 frame again, light and dark, and the 1440 light frames, with the same question as run 9: is anything bigger, darker, bolder or busier than the words it serves? Fix what is. Check mid-build (motion) frames in dark too; run 8 only checked light.

## 2. Real faults

- **Text spacing overflow at 390:** with the WCAG text-spacing overrides, the page is 456 px wide because of the header's "Menu" word. Fix it so nothing overflows at 390 under text spacing.
- **The "no script" check in `opening.spec`:** it fails at both widths under `?v=1`. Find what it asserts, then fix the page if the page is wrong. If it asserts the old design, say which assertion and why.
- **Flowtime's "Next.js" chip** at 2.11:1: run 9 didn't check `?v=0`. Check it. If `main` fails too, report it as baseline; if not, fix it.

## 3. Specs not yet run under `?v=1`

Run the header, scroll-assembly, habits and Off the clock specs at `chromium-390-dark` and `chromium-1440-light`, one project per invocation, one worker. For each failure, sort it into:

- (a) a real fault → fix it, or
- (b) an assertion on the old design (pen underline, arrival, rail width, header hide-and-return, and so on) → list it with the assertion and the reason.

Don't edit the specs.

## Measuring and report

As in run 7, with the run 10 output paths above. Finish with one full scorecard run (all eight cases) and one full-fields check (`home-390-light`, `home-1440-dark`).

Captures:

- home-390-light, home-1440-light, home-390-dark and bnp-390-light (motion and reduced)
- full fields at home-1440-dark

Static gates: lint, tsc, `verify:copy` and `verify:craft`. Playwright, at `chromium-390-dark` and `chromium-1440-light`:

- contrast and focus on `/`, `/work/joveen` and `/things-i-make/flowtime`
- opening
- the four specs above
- whatever you touched

In the report, name every frame you looked at and what you changed because of it, and give the Playwright counts per spec and project, with the (a)/(b) sorting.
