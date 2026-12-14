# Run 9 brief: Pale fields, the quieting pass

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. The Lead judges your work from the scorecard, the captures and the code. Do the work and report it. Don't ask questions: if something can't be done as written, leave it out and say so.

**Everything in `docs/review/2026-12-14-calm-climb/briefs/run-7.md` still applies:** where you are, what to read, the constraints that never move, the spec board, the measuring commands and the report format. Read it first. Then read the Run 7 and Run 8 rows and Checkpoint 3 in `CLIMB.md`, and run 8's commits (`git log --oneline 7ebfeb46..HEAD`).

**Output paths:** `results/r3-v1c`, `../shots/r3-v1c` and `../shots/r3-v1c-full`.

## Why this run

Elias looked at the preview of runs 7 and 8 on his phone and kept the direction. His words: "Refine it further. Things still feel quite chaotic and like different parts of the page are shouting for your attention. The diagrams are big and clunky."

He also settled two open choices:

- **The header** sits in flow and scrolls away.
- **The opening line paints whole**, with no word-by-word arrival; only the pass swings in. Make that the default under `?v=1`, and keep `?arrive=1` as the way to see the old arrival.

The Lead's audit of `shots/r3-v1b/home-390-light/reduced-03` to `reduced-07` and the 1440 frames found these as what shouts:

- **The figures' drawings:** calendars, clocks, laps and the iris, 100–200 px on a phone.
- **Fields with three or four focal things:**
  - Threshold: a calculator screen, the jar and the key tile.
  - Argus Risk: the dashboard, a rule, three large tickers, a black New event pill, "Illustrative" and the hourglass tile.
  - Flowtime: the break screen, the large dial and the tomato tile.
  - Joveen: the desktop, the phone, a row of bars, "−40%" and the stopwatch tile.
- **Loud controls:** filled black pills (Place, New event), tinted chips (Today's path), a large toggle, and Run again.
- **A mono URL line.**
- **Heavy weights:** 600–700 on the figure values.
- **Object tiles** about 70 px on a phone.
- **Two cobalt underlines** under each section's glyph.

## The rules for this pass

Apply them across the homepage and the Role story under `?v=1`. Keep all eight measures and Assembly reverses met.

### 1. One focal point per field

Each field holds its object tile and **one** main thing. Take either the subject's live demo, if it has one that a control on the page drives or that carries the subject's figures as text, or else its screen. Everything else in the field goes.

Two limits:

- **Never drop a fact from the page.** A word or figure may leave a field only if it still shows elsewhere on the page. Drawings with no words can go freely.
- **Live means interactive.** If a control drives the demo you keep (Run again, New event, City / District / Place, the focus slider), the control stays and still works.

The Lead's reading per subject (confirm in the code and adjust if a fact or control forces it):

| Subject | Keeps |
|---|---|
| BNP Paribas | The paths and their small readout. The dot column at the horizon is smaller. |
| Joveen | The desktop screen rising. Drop the phone, the bars and "−40%" if those words are only that drawing's. |
| Optegra | The screen rising. Drop the large lens. |
| Threshold | The jar (it carries £1,496 and £2,500 as text). Drop the calculator screenshot. |
| Argus Risk | The three tickers, at the interface step, not as large serif figures. Drop the dashboard screenshot and the rule above the tickers. |
| Flowtime | The dial that the focus slider drives, at a modest size. Drop the break screenshot. |

**Sizes:**

- The kept thing sits in the field with generous margin.
- The object tile is about 56 px at 1440 and 44 px at 390, with a softer shadow.
- Fields may get shorter, but no shorter than they need to stay calm.

Each field still builds from `--a` and reverses: tint, then the main thing arriving at its own size, then the tile dropping in.

### 2. The figures read as words

On the homepage, the figures' drawings go:

- calendars
- clocks and stopwatches
- laps
- the iris rings
- the Core Web Vitals dial

Each comparison is its title in ink, then its pair as two lines or two spans with a gap, as the board draws them. For example, "Usually about two weeks" and "With my phased agentic workflow a couple of days". Values are weight 500 in the prose grey, the same size as their line.

The Role story keeps its own figures unless they break the rules below.

### 3. One quiet control style

Every control on the ground uses the same style:

- Run again, New event, City / District / Place, the flag toggle and its two path chips, Copy, and the day words.
- A hairline outline at the interface step, about 32–36 px tall, with a 44 px hit area through padding or a pseudo-element.
- **No filled black or tinted fills.** The chosen one is ink text with an ink hairline. The flag toggle shrinks to match.
- Focus rings stay 3:1 on every background.

The Threshold URL line moves from the mono to Instrument Sans at the small step, in grey.

### 4. Fewer things asking for attention

- **Weights on the ground:** 400 and 500 only, except subject names, which keep theirs.
- **Links:** a 1 px cobalt underline, offset 4 px. Story links stay at the interface step.
- **Section glyphs:** no cobalt line under them. Cobalt is for links, focus and nothing else here.
- **Say hello:** sits on the same ground as the rest. No band colour and no hairline above it.
- **The pass on a phone:** about 70% of the column's width, still hanging, still swinging in.
- **Rhythm:** clearly more space between subjects than inside a subject, and more between sections than between subjects. Use one rhythm throughout.

### 5. Carry-overs from run 8

- Diagnose and fix Joveen's Role story "The role" (3.78:1 at 390 dark): find the element and the background the contrast spec samples.
- Fix the Flowtime object's focus ring on `/things-i-make/flowtime` at 1440 light.
- Check whether Flowtime's "Next.js" chip (2.11:1) fails under `?v=0` too. If it does, say so; if not, fix it.

## Measuring and report

As in run 7, with the run 9 output paths above. Finish with one full scorecard run (all eight cases) and one full-fields check (`home-390-light`, `home-1440-dark`).

Captures: home-390-light, home-1440-light, home-390-dark and bnp-390-light (motion and reduced), and full fields at home-1440-dark.

Look at every capture frame of the homepage at 390 yourself. For each frame, ask whether anything shouts: something bigger, darker, bolder or busier than the words it serves. Fix what does. In the report, name the frames you looked at and what you changed because of them.

Static gates: lint, tsc, `verify:copy` and `verify:craft`. For Playwright, run the contrast and focus specs on `/`, `/work/joveen` and `/things-i-make/flowtime`, plus whatever you touched, at `chromium-390-dark` and `chromium-1440-light`.
