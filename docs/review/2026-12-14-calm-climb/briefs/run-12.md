# Run 12 brief: Joveen's lightbox, and BNP's finish

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:**
- `briefs/run-7.md`: constraints, measuring commands and report format.
- `briefs/run-11.md`: this round's rules, the surface and the bar. All of it still holds.
- The Run 11 row in `CLIMB.md`.
- Run 11's code: `git log --oneline 2a9d91ba..HEAD`, `src/components/site/plotter-sheet.tsx`, `plotter-parts.tsx` and `src/app/plotter.css`. The plotter sheet is now the house standard for how an object is built, assembled, lit and turned over. Follow its structure.

**Output paths:** `results/r4-b`, `../shots/r4-b`.

## 1. Joveen: 35 mm film on a lightbox

Build the board's Joveen object for real (`docs/review/2026-12-14-calm-climb/board-4/`, the Joveen section of `objects.js`). It must reach the staff pass's standard.

**Anatomy**
- A slim lightbox: a dark aluminium frame, a glowing opal diffuser with faint grid lines, rubber feet and a cord.
- Two cut strips of 35 mm film, five frames each:
  - true proportions: 36 × 24 mm frames and a sprocket pitch of 4.75 mm
  - a film base tinted in Joveen's colour
  - amber edge numbers, using numbers only and no brand
  - slight curl and a soft shadow on the diffuser
- The diffuser glows onto the ground in dark mode, contained by the light falloff and never by a box.

**Print**
- Ten frames of the page loading, cropped from `public/work/joveen/home-desktop.webp`. They run from blank to skeleton to whole; the page is whole by the sixth frame (`work-pictures.ts` `joveen.filmstrip.description`).
- Frame 6 is ringed in red grease pencil, with "page load −40%" written beside it in grease pencil.
- Draw the handwriting as stroke SVG, as the board's `hand.js` does. Never use a system handwriting font.
- Keep the words in live text for assistive technology through the picture's existing description.

**Assembly with `--a`, scrubbed and reversing**
1. The lightbox settles.
2. It switches on: the diffuser brightens.
3. The strips slide on one after the other.
4. The frames develop in order.
5. The grease-pencil ring draws itself, then the words.

Scrolling up reverses all of this. With reduced motion, the object is whole.

**Light, back and turning over**
- **Light:** a sheen across the film on fine pointers.
- **Back:** "Under the shop window.", the cross-section card (React, PHP to Spring Boot, MySQL) taped to the lightbox's underside. Use the words from `work-pictures.ts` `joveen.back`.
- The back must cover the old drawn back completely, as BNP's does.

## 2. BNP's finish

- **The clip's handles:** they read as a basket handle. Make them flat wire loops folded back over the body, seen almost edge-on, thin, with a bright specular line. Check against a photo-like reading at 1440 and 390.
- **At 390,** the brass chip hangs below the sheet's edge. Rest it on the ground beside the sheet's corner, inside the column.
- **Run again:** clear the readout's figures, or show them as pending, while the plot redraws, then print the new run's figures. Don't show the previous run's figures against the new plot.
- **One engine:** BNP's old canvas engine still renders hidden, so there are two live regions. Make one engine feed the sheet, and remove the hidden one under `?v=1` (`?v=0` must still render as `main`).

## Measuring and report

As in run 11, with this run's output paths: one full scorecard run, the four capture sets, the static gates, and Playwright (contrast and focus on `/`, plus the work and ground specs) at both projects, sorted.

Capture Joveen at 1440 and 390, in light and dark, including mid-assembly frames scrolling down and back up. Look at every frame against the staff pass, fix what fails, and name the frames in your report.

Commit in small commits starting "Calm climb, crafted objects: ".
