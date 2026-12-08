# Résumé final: the sheet redrawn, with its subjects' objects

PROTOTYPE. Option 3's redrawn sheet on option 3's desk, joined with option 2's idea: each subject has a thing you can
click to read its story. Open `index.html` from a static server at the repo root (for example
`python3 -m http.server 8975 --bind 127.0.0.1`, then `/docs/review/2026-12-07-resume/final/index.html`). It takes
`?theme=dark|light` and `?still`. Take D's CSS and JS, and the settled Say hello, load unmodified from
`../../2026-12-04-takes/` and `../../2026-12-07-endings/final/`. Everything else is in this folder: `build.mjs` writes
`index.html` from `src/` and `content.json` (the site's own words); `shared/final.css` is the desk, the sheet and the
objects; `shared/resume.css` is the site's sheet CSS, copied; `assets/` holds the six objects, cropped from the round's
stills. The options in `../` are untouched.

## What it is

The sheet is option 3's: the name in Newsreader with the cobalt pen line, the roles on a strand with a knot and a date
tag each, the section marks, Awards, Skills and Education in three columns at the foot. At 1100 px and wider it sits
left of centre with Download PDF beside it; on a phone it keeps a paper edge and a 16 px margin. It arrives as option 3
did: put down, the pen line drawn, the strand inked down, the knots filled, the tags swung in.

New: each subject's own object sits in the sheet's rail, the column under the knots that option 3 left empty.

- **The three passes hang from the strand**, each under its role's date tag on a short cord from the strand to its
  lanyard. On arrival, once the strand is built, the cords reach out and the passes drop onto them in order (BNP
  Paribas, Joveen, Optegra) and swing to rest.
- **Each project's object stands in its row**, where option 3's colour blobs were: Threshold's jar, Argus Risk's tag,
  Flowtime's dial. They drop in as the projects come up.
- Every object sits on one axis, the date tags' centre, at both widths. At rest each hangs or stands a degree or two
  off square, and nothing moves.
- Pointed at, a pass or the tag swings on its string and lifts; the jar lifts and tips; the dial turns. The story's text
  link gives the same answer when it is hovered or focused, and the object, pointed at, darkens its text link's
  underline, so the two read as one thing.

### Why it is one mechanism at both widths

Option 2 changed form at 1100 px (flags into tabs) and its phone tabs were too small to read. Here the rail exists at
both widths (110 px at 1440, 94 px at 390), so the same objects sit in the same place. Measured sizes, picture and touch
target:

| Object | 1440 picture | 1440 target | 390 picture | 390 target |
| --- | --- | --- | --- | --- |
| BNP Paribas, Joveen, Optegra passes | 70–72 × 77–79 | 88 × 75 | 74–76 × 81–84 | 78 × 79–80 |
| Threshold jar | 30 × 81 | 44 × 81 | 29 × 79 | 44 × 79 |
| Argus Risk tag | 84 × 51 | 82 × 49 | 78 × 48 | 76 × 45 |
| Flowtime dial | 57 × 57 | 56 × 57 | 59 × 59 | 58 × 59 |

(The pictures include each one's rest tilt.) The rows grow to fit the object, by a flexible last grid row in the rail,
so the words never move for it. On screen the roles grow by up to 17 px at 1440, and the projects by about 70 px in all.

### Links: one keyboard stop per story

Each object is one link, named by its subject ("BNP Paribas" and so on), to the same address as that subject's text link
on the sheet (checked: all six equal). **The object is out of the tab order** (`tabindex="-1"`), and the text link stays
the keyboard's stop:

- A keyboard user meets one stop per story, on the visible address they can read, and the object answers there (lifts
  and swings), so focus still shows the picture. Two stops a few lines apart for one address would double the Tab path
  through the sheet (from 10 sheet stops to 16) for nothing.
- A screen reader still finds the object as a real, named link ("BNP Paribas, link") when it browses, which says plainly
  where it goes. It sits after the role's heading and before the results, so it is never next to the text link. Its
  picture is `alt=""`. When a screen reader moves focus onto it, a cobalt ring is drawn round the object.
- Pointer and touch users get the large target.

### Argus Risk's figures: kept, and marked

The tag is the existing still and shows invented figures (AAPL, +$1,344, 182.40 USD), so on screen it keeps Take D's
**"Illustrative"** under it, as Take D marks the stream. I kept the still rather than drawing a figure-free tag because
the brief asks for each subject's existing object, and a tag with dashes for numbers reads as a placeholder. The mark is
`aria-hidden`: the picture is `alt=""`, so a screen reader is never given the figures it qualifies. Threshold's jar also
carries amounts (£1,496, £2,500), but at this size they render 4–5 px tall and cannot be read, so they are not figures to
a reader and carry no mark. Worth knowing for the build, which would use the live jar.

### Print: the objects are screen only

The printed page and PDF hold exactly the sheet's text and links, in order, on one A4 page: the strand, knots and date
tags print; the objects, their cords and "Illustrative" do not. In print each project gets a knot in its colour where
its object was, the same mark the roles have, so the rail reads as one column and there are no holes. Why not print
them:

1. The passes carry Elias's photo three times. A UK CV usually leaves the photo off, and a recruiter's printout should
   not repeat it.
2. Argus Risk's tag would print invented figures without their mark, since "Illustrative" must not print.
3. On paper they link nowhere; they would be pictures of buttons.

Print rhythm is option 3's (a little tighter than the screen's), and the page holds with about 5 mm to spare above the bottom margin.

## What changed from option 3

1. **The objects**, above. The three project colour blobs are gone.
2. **White paper** (`#ffffff`) on screen and in print, and option 3's warm wash is gone. Print goes back to the site's
   own page (A4, 12 × 13 mm margins, sheet padding 0) instead of option 3's paper-to-the-edge.
3. **Date ranges break after the dash or not at all**: "Aug 2024 –" and "Jun 2025" each hold together (same characters,
   in `white-space: nowrap` spans). Every tag is now the same width (88 px; 78 px on a phone), so the three read as a set.
4. **Date tag edge** darkened to `#8f8b82` (3.4:1 on white; option 3's `#b9b4a8` was 2.1:1, which held only on warm
   paper with a lighter ground).
5. **The strand's ends**: it starts at the first knot and now trails off over its last 44 px below the last role, where
   it used to stop dead at the Optegra link. It inks down with the same soft tip.
6. **Section marks** made lighter: 21 × 16 (were 28 × 21) with finer edges, so they lead the titles instead of weighing
   on them. Flowtime's tile in the projects mark now uses Flowtime's colour.
7. **The foot's three columns** are sized to their content: Awards 132 px (so "Take Ownership" stays whole), Skills the
   rest, Education 206 px, with `text-wrap: pretty`, so "BSc (Hons)" no longer breaks and "Kafka" no longer sits alone.
   On a phone they stack, with a rule and 20 px between.
8. **Rhythm**: 16 px between roles (was 8), 14 px between projects, 20 px between sections, 22 px above the foot's rule,
   on screen.
9. **The name and pen line**: the name at 44 px (38 on a phone); the pen line runs about 10 px past the name, as a hand
   would, and is a touch finer (2.4). "London" gets a little room after "Software Engineer" and no added character.
10. **Phone contacts**: 8 px between their wrapped rows, so each small link keeps its 24 px of room (WCAG 2.2, 2.5.8).
11. **Forced colours**: the strand and the knots' strings are backgrounds, which forced colours drop, so they are kept,
    and every word inside goes back to the system colours (option 3 kept neither the strand nor, here, the words).
12. **No review bar.**

Kept unchanged: every word, date, figure and link, and their order; the timeline; the larger name and pen line; the
columns at the foot; the desk; Say hello as settled, without the Résumé link and its object, LinkedIn at
`https://linkedin.com/in/elias-t-bennett/`.

## For Elias's approval

No new visible words and no new accessible names beyond these, both already approved:

| Name or label | Where | Kind |
| --- | --- | --- |
| "BNP Paribas", "Joveen", "Optegra", "Threshold", "Argus Risk", "Flowtime" | each object's link (`aria-label`) | accessible names, approved |
| "Illustrative" | under Argus Risk's tag, screen only, `aria-hidden` | Take D's existing mark |

## Gates

Measured in `report.json` (summary first), from `gates.mjs` (Chromium full, WebKit subset), `resize.mjs` (both) and
`print.mjs` (Chromium, as `scripts/render-resume-pdf.mjs` prints).

| Gate | Chromium | WebKit |
| --- | --- | --- |
| Overflow at 390 and 1440, at rest and through a full scroll | 0 px | 0 px |
| Console errors, failed requests | none | none |
| Text under 13 px | none | none |
| Text contrast (smallest, off Say hello) | 7.01:1 | 7.01:1 |
| Say hello over its glows (pixels) | text 9.29:1, marks 3.54:1 | not measured |
| Drawn edges on the white paper | strand 3.59, knot ring 18.4, date tag 3.4, pass cord 3.59 | same |
| Sheet edge on the desk, phone | light 3.24:1, dark 19.42:1 (1440: shadow only, as the site) | same |
| Objects' strongest marks on the paper | 19.7–21:1 for each (pass headers, jar outline, tag ink, dial) | same |
| Keyboard (Tab through the page) | 24 stops at 1440, 20 at 390; every one has a visible ring and a name | not run: macOS WebKit's Tab skips links |
| Text link focus moves its object | yes (dial turned 28°, lifted 2 px) | yes |
| Object focused (as a screen reader moves it) | 2 px cobalt ring, `:focus-visible` | same |
| Every object and sheet link clicked at its centre, right address | 16/16 at 1440 and 390 | 16/16 at both |
| Each object's address equals its text link's | 6/6 | 6/6 |
| Object targets ≥ 44 px | all (smallest 44 × 79, the jar; 76 × 45, the tag at 390) | same |
| Small text links (WCAG 2.2, 2.5.8) | the 10 sheet links (16–18 px tall) pass by the spacing exception: no 24 px circle meets another target, both widths | same |
| Unnamed controls | none | none |
| Sheet text selectable | yes (double-click selects; nothing `user-select: none`) | yes |
| `?theme=dark` / `?theme=light` | applied against the opposite system scheme | same |
| Reduced motion and `?still`: end state on the first frame | yes, both widths | yes |
| Moves by default | yes | yes |
| Anything still hidden after a full scroll | none | none |
| Layout shift, load and scroll | 0 and 0, both widths | not measured (no API) |
| Resize: same answer twice, and after 25 toolbar-like resizes | stable, both widths (65 measures, incl. every object's place and every `--a`) | stable |
| Forced colours | sheet edge kept (1 px outline), objects shown, strand and cords shown, date tags' edges CanvasText | same |
| Print hides header, Download PDF, objects, Illustrative, desk glows, Say hello | yes | yes |

The only script that measures layout here is endings.js's assembly, which reads rectangles and writes `--a`, and the
resize gate covers it. Nothing places the objects in script; the grid does.

## Print

`pdf/final.pdf`: **1 page, 594.96 × 841.92 pt** (the committed PDF's size). **Extracted text equals
`public/Elias-Bennett-Resume.pdf`'s** (whitespace dropped, as `scripts/verify-resume-pdf.mjs` compares) and matches
`resumeText()` in order. **Link set equals the committed PDF's**: the four contacts and the six stories, nothing more.
Pixels differ from the committed page by 13.6 %, as expected for a redrawn sheet (`shots/print-final-diff.png`).
Captures: `shots/print-final.png`, `shots/print-final-grey.png` (greyscale: the knots and pins read by their rings).

## Captures (`shots/`)

`final-{390,1440}-{light,dark}-{top,rest-full}`; `final-{390,1440}-motion-01…06` (from load);
`final-1440-drop-01…06` (the strand and passes, 2×); `final-{390,1440}-object-hover` (mid-swing) and
`-object-hover-settled`; `final-{390,1440}-object-focus` (Argus Risk's tag focused); `final-{390,1440}-focus` (Tab on
Joveen's text link, its pass answering); `final-{390,1440}-{light,dark}-{strand,projects}-crop` (2×);
`final-{390,1440}-forced`; `print-final.png`, `print-final-grey.png`.

## Not checked

- Real iOS Safari and Android devices (WebKit and touch are emulated headless).
- Screen readers by ear (names, tab order and `aria-hidden` are read from the DOM).
- The site's own next/font metrics in print; the review page uses a local copy of the fonts, as the round did.

## What I would still change

- The jar is narrow beside the other objects (30 px wide at 80 tall). A live jar in the build could be drawn a little
  squatter for this slot.
- In the build, the passes, jar, tag and dial should be the live components, not stills, so they stay sharp and the
  Argus tag's figures can come from the same illustrative source as Take D's stream.
- The pass cord could sag slightly (a shallow curve) instead of running straight; I kept it straight to match the date
  tags' strings.
