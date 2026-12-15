# Run 15 brief: Argus Risk's swing tags

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` (constraints, measuring, report format), `briefs/run-11.md` (the round's rules and the bar), `briefs/run-14.md` (how the last object was specified), and the Run 11–14 rows in `CLIMB.md`. Then read the code of the four built objects and `crafted.css`. Run 14's jar (`git log --oneline cb86457c..HEAD`) is the freshest model for structure, scrubbing, steps and the back. Build the same way.

**Output paths:** `results/r4-e`, `../shots/r4-e`.

## 1. Argus Risk: three paper swing tags on a rail

Build the board's Argus object for real (`docs/review/2026-12-14-calm-climb/board-4/`, the Argus section of `objects.js`), to the standard of the jar and the lens.

### Anatomy
- A brushed-steel rail on two mounts with real screws, casting a thin shadow on the ground.
- Three swing tags of thick uncoated card, with chamfered top corners and a faint deckled edge. Each has:
  - a punched hole with a gummed reinforcement ring
  - a looped string through it, tied in a real knot with two tails, hung over the rail
- The tags hang with slight, different angles and overlap a little.

### Print
- Each tag prints its ticker, P&L, price and age from today's content, exactly as now (AAPL, HSBA.L, TTE.PA and their values, "Illustrative"), in live text set like a receipt: Instrument Sans, tabular, with ruled rows and a barcode. Argus's blue (`#4f86f7`) is the printed band.
- "Stale" is a rubber stamp on TTE.PA: uneven ink, a slight rotation, live text. It appears on whichever tag the existing rule says is stale, and moves when the rule moves.
- Every print size respects the 13 px floor. The tags may need to be larger on a phone: two in front and one behind, or a tighter overlap, rather than shrinking the print.

### Behaviour
- **New event** updates values exactly as now. The tag whose price changed swings on its string (spring, damped) and its values change at the top of the swing. Ages tick as now; "Stale" moves with its rule.
- **Assembly with `--a`, scrubbed and reversing:** the rail arrives; the tags are hooked on one after another, each swinging to rest; the print settles; the stamp lands last. Reduced motion: whole and still.
- **Light:** on fine pointers, a sheen over the steel, and a tag under the pointer tips slightly towards it.
- **Back:** "Four services and a stream." as a wiring card, hung from the same rail: Prices and FX, Trades, Kafka, Risk engine, SignalR, Dashboard, PostgreSQL, joined by printed traces, with the labels ("A snapshot every second", "History replays at up to 60 times speed"), from `things-pictures.ts` `argus.back`. It covers the old drawn back completely.
- Argus's hourglass object keeps its place and its find.

## 2. Two small finishes

- **BNP's routing-slip stamps:** their numerals render at about 9 px on a phone. Draw the stamp marks as strokes or make them big enough to pass the 13 px floor; no type under 13 px.
- **Threshold:** the District step gets so little scroll that a normal scroll skips it. Give each of the three steps an even share of the build.

## Measuring and report

As in run 14, with this run's output paths. Capture Argus at 1440 and 390, light and dark: whole, the back, after New event (at rest and mid-swing), and the build scrolling down and back up (light and dark). Look at every frame against the jar, the lens and the staff pass; fix what fails; name the frames. Save close-ups under the scratchpad `r15/` folder named in your prompt.

Commit in small commits starting "Calm climb, crafted objects: "; every commit must typecheck.
