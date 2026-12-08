# Final: the gallery on a timeline

## What the page is

- `/things-i-make` as one page: option 1's six scenes, each assembling as you scroll, hung on option 3's timeline.
- Newest first. Each year is a drawn tag: a paper card on a string, with one coloured tile per project in that year.
- One strand runs from a red pin under the title, through each year's tag, then down past every project in that year.
- The strand inks in as you read (a line two thirds down the screen). When the ink reaches a tag, the tag swings and a soft glow rises behind it. When it reaches a project, that project's knot and its tile on the tag take its colour.
- Header, "Things I make" with its mark and note, and Say hello are the round's, unchanged.
- `scale.html` is the layout test: 14 entries over four years (6, 4, 3, 1), built by repeating the six real projects.
- Reduced motion and `?still` show the whole strand inked, every tag lit and every scene assembled from the first frame.

## How a project belongs to its year

- **1440:** the strand leaves the year's tag sideways and drops into the gutter between each project's picture and its words. A knot in the project's colour ties it to the picture's edge. Everything below a tag and above the next one sits on that year's run of strand. The tag's tiles count that year's projects and light one by one as the ink reaches each.
- **390:** each picture is inset on one side, so it leaves an open lane. The lanes alternate. The strand runs down the open lane and ties to the picture's edge with a knot. Each tag sits in the strand's path, so no project can be reached without passing its year.
- **Busy years (wide):** a year shows its first four projects in full, then hangs the rest in rows of two or three from a short level run of strand, like a washing line. Each hangs from its own knot and stitch. A year with a single project shows it in full, so 2023 on the layout test reads as a full entry, not a leftover.

## Changes from options 1 and 3, and why

- **Timeline as structure (from 3):** each year is a `section` with an `h2` year. Project names drop from `h2` to `h3`, so the outline reads year → project.
- **The year lives on the tag, not the meta line:** option 1's meta lines lost their year. Everything else in them is unchanged.
- **Drawn year markers:** a card, eyelet, string and loop in Take D's paper and brass, a slight tilt that alternates by year, and a pale glow in that year's project colours. This replaces option 3's ruled year headings, so a year reads as an object, not a ledger rule or a bare numeral.
- **Strand in the choreography:** the ink follows the reading line. It does not run on a timer. The arrival draw takes 1.1 s, then the strand follows scroll.
- **Words padded 28 px off the gutter (wide):** this makes room for the strand between picture and words. Option 1's staggered placements are otherwise kept.
- **Phone lanes replace option 1's free offsets:** each plate's inset alternates sides (11–15%). This keeps the stagger and the name notches while giving the strand a clear path.
- **Rows for busy years:** pairs barely shortened the layout test (−1%). Rows of two or three took it from about 10,050 px to 8,623 px at 1440. Below 1025 px, rows dissolve into the normal lanes.
- **Take D's controls on repeated plates:** `final.js` wires the copies of Threshold, Argus Risk and Flowtime on the layout test, because `take.js` wires only the first of each. It reuses Take D's announcement wording.

## Added names

None. Every control name is option 1's, Take D's, or an approved name ("Add event", "Send the request again", "Ask again", "(opens in a new tab)"). The layout test's banner, "Layout test: repeated projects", is the brief's wording.

On the layout test, the years 2024 and 2023 and the repeated entries are test data. They are not real dates.

## Illustrative

Argus Risk's price tags keep Take D's visible "Illustrative" mark. Nothing new on this page is illustrative.

## Carried into the build

- **Tag position:** each year's tag is placed by hand (`--tx` wide, `--tx-n` narrow). A real build needs a rule, for example: alternate sides, and keep clear of the previous year's last picture.
- **Reading line:** at 0.66 of the viewport height wide and 0.7 narrow. Tune it on a real phone.
- **Frame time:** the layout test's 95th percentile is 33 ms at 1440 under 4x CPU slowdown, against 16.8 ms on the final page. Hiding the strand did not change it at 1440, so the cost is likely the 14 assembling scenes. At 390 the figure varied from 16.8 to 50 ms between runs on this laptop. Profile it on a phone before the archive reaches about 14 entries.
- **Wiring for repeats:** take the per-instance wiring for repeated controls into the component itself, not a page script.
- **Headings and lists:** year headings are `h2` and project names `h3`. Keep that outline. Each year is a `section` labelled by its year.
- **Phone name notches:** the strand passes under them by design.

## Not checked

- A real iPhone or Android phone. Phone widths were emulated in Chromium and WebKit only.
- VoiceOver, NVDA or any screen reader. Names, the heading outline and live announcements were checked in the DOM only.
- Windows High Contrast. Only Chromium's forced-colours emulation was used.
- Layout shift in WebKit, which has no layout-shift API.
- Frame time in WebKit.
