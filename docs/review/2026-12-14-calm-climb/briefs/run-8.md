# Run 8 brief: Pale fields, polish before checkpoint 3

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

**Everything in `docs/review/2026-12-14-calm-climb/briefs/run-7.md` still applies:**

- where you are
- what to read
- the constraints that never move
- the spec board
- the measuring commands
- the report format

Read it first, then the Run 7 row in `CLIMB.md` and run 7's commits (`git log --oneline 4e661f3c..HEAD`).

**Output paths:**

- Scorecard results: `results/r3-v1b`
- Captures: `../shots/r3-v1b` and `../shots/r3-v1b-full`

Pale fields is approved and built. After this run, Elias reviews it on his phone, so every frame of the scroll has to look finished. The Lead looked at run 7's captures (`shots/r3-v1`, `shots/r3-v1-full`) and found the problems below. Fix them in order of the list, keeping all eight measures and Assembly reverses met.

## 1. Every frame of a field's build looks composed

At any `--a` between 0 and 1, a field must read as a calm picture on its way in. It must never show a broken state. The ones seen:

- **BNP Paribas on a phone** (`r3-v1/home-390-light/motion-02`): the histogram's dots show huge and fully coloured before the field has its tint. Parts arrive at their own size and place: they fade and move a short way, and never scale up from large.
- **Joveen** (`home-390-light/motion-03`, `home-1440-light/motion-03`): a grey skeleton ghosts over its screenshot while it builds. Pick one: the real screen rising, with the skeleton gone or only before any screen shows.
- **Flowtime** (`home-1440-light/motion-07`): its dark break screen fills the field edge to edge as a slab while rising. The screen keeps its final size and inset, and rises from below the field's bottom edge, clipped by the field. The rest of the field stays the pale tint.
- **Every field:** screens rise from the bottom edge and are cropped by it, as on the board (Atelier). Objects drop in their paper tile with a small turn. Check each field at about `--a` 0.25, 0.5 and 0.75 at both sizes.

## 2. Off the clock

- **Close the dead gap** at 1440 between the week and the covers (`home-1440-light/motion-08`). Compose the right column as today's workout and the week, then the two covers, then the GitHub year and "What I'm building now", with even space between them.
- **History** goes on its own row beneath, with the run photo above it. Give the visit receipt line its own quiet line under it, with its seven sockets aligned on the text's baseline.
- **Covers** share the run photo's frame: a paper well, a 6% ring and one soft shadow. Their titles sit beside them as on the board.
- **Fewer boxes:** the history date's pill and any card backgrounds on the ground go. Keep the receipt.

## 3. Smaller fixes

1. **Say hello's links** (Résumé, GitHub, LinkedIn) are at the interface step in Instrument Sans, like the other plain links. They are currently in the serif.
2. **Threshold's two notes** at 1440: each title sits the same distance above its body. The left one is pushed down by the right one's pencil drawing; align on the top of each note, not on a shared row.
3. **Threshold's jar** shows "£1,496" twice on a phone. Show it once.
4. **The hairline above the pass on a phone** (`home-390-light/motion-00` and the Role story): remove it, unless it is the lanyard's anchor. In that case draw the anchor as part of the pass, not as a rule across the column.
5. **Focus rings that fail:**
   - the pressed day in Off the clock (the run 7 Playwright focus spec on the Mon day)
   - New event on a pale field in dark
   - the Flowtime object on `/things-i-make/flowtime`

   Each needs a 3:1 ring against what is behind it on every field kind. If `verify:craft` pins a colour, satisfy it with a second ring rather than changing the pinned one.
6. **Joveen's Role story "The role"** at 390 dark: 3.78:1 against its worst sample. Diagnose it (which element, which background) and fix it to 4.5:1.

## 4. The full-colour fields

Re-run the full-fields scorecard check on `home-390-light` after the Say hello fix, so both kinds are shown 8/8. Capture `?v=1&fields=full` at home-1440-dark and home-390-dark, and `?v=1&fields=auto` at home-390-light, to confirm auto chooses pale in light.

## Measuring and report

Measure and report as in the run 7 brief, with these output paths:

- Scorecard: `results/r3-v1b`
- Captures: `../shots/r3-v1b`, `../shots/r3-v1b-full`, `../shots/r3-v1b-auto`

Finish with one full scorecard run (all eight cases). For Playwright, run only the specs that failed for real in run 7, plus whatever you touched. In the captures, report the frames you checked for item 1 by name.
