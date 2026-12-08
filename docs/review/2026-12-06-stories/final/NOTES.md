# Stories · final round (PROTOTYPE)

Five story pages built to Elias's choice from the options round: **option 1 for Role stories** (Joveen, Optegra) and
**option 2 for case studies** (Threshold, Argus Risk, Flowtime). Throwaway HTML, untracked. Nothing outside
`docs/review/2026-12-06-stories/` was changed; `o1/`, `o2/`, `o3/` rebuild byte-identical (checked 6 December 2026).

- Pages: `final/joveen.html`, `optegra.html`, `threshold.html`, `argus-risk.html`, `flowtime.html`, with `final.css` and
  `final.js`. Built from `src/final/*.html`, `src/final/parts/` and `src/partials/` with `node build.mjs final`.
- Serve from the repo root with `python3 -m http.server 8906 --bind 127.0.0.1` and open
  `http://127.0.0.1:8906/docs/review/2026-12-06-stories/final/joveen.html`. Add `?still`, `?theme=light|dark`.
- Take D's system (`take.css`, `take.js`, `shared/`, `pass3d/`) is loaded unmodified by relative path, with
  `shared-stories/stories.css|js` from the options round.
- Scripts: `finallib.mjs` (helpers), `finalgates.mjs` (gates, writes `report.json`), `finalwords.mjs` (words audit, writes
  `words.json`), `finalcap.mjs` (captures and contact sheets).

- Report: `final/report.json` (every gate per page; `summary` at the end), `final/frames.json`, `final/words.json`.
- Captures: `shots/final/`, 283 JPEGs, all under 1 MB (24 MB in all). Contact sheets `{page}-{width}-sheet.jpg`.

## Every page

- Take D's header, section headings (`sec-h`: large Newsreader heading, a drawn mark per section, the cobalt "you are
  here" line), Say hello and footer.
- Chapters in today's order with today's titles.
- One turn-to-back object of the page's own, drawn in Take D's gold, distinct from the homepage's seven and not counted
  by them (it is not a `[data-under]`, so take.js never counts it and the pass's sockets stay at 7):

  | Page | Object | Turns over |
  |---|---|---|
  | Joveen | shopping bag | the shop, to its four decisions |
  | Optegra | eye chart | the 2024 homepage, to the 36 months behind it |
  | Threshold | moving box | the calculator, to what you pay before you get the keys |
  | Argus Risk | price tag | the stream, to the sum a number comes from |
  | Flowtime | cup | the timer, to the break at each setting, a third to an eighth |

- Small finds in the prose, a different gesture each:

  | Page | Finds |
  |---|---|
  | Joveen | drag "module by module" (eight modules to Spring Boot); hold "fell by 18%" (the cloud shrinks); press "1,000 code items" (the grid of a thousand lights) |
  | Optegra | press "split tests" (the two pages swap); drag "ticketed them" (tear the stub); hold "I started coding in my spare time" (code types in) |
  | Threshold | press "five weeks’ deposit in London, or three months’ in Switzerland" (five weeks, then thirteen); hold "19 Wohnviertel"; the three map phrases set the working link below (press) |
  | Argus Risk | hold "up to 60 times speed" (a minute in a second); press "under 500 ms" (a tick each 100 ms) |
  | Flowtime | press "Twenty-five minutes in" (the ticks are cut off); hold "A sleeping tab never loses minutes." |

- Links: Joveen → Optegra → `← Work`. Threshold → Argus Risk → Flowtime → "All projects: Things I make"
  (`https://www.eliasb.dev/things-i-make`).

## Joveen (Role story, option 1's pattern)

`← Work`, the h1, the meta line and lede, Joveen's Staff pass hanging beside them (Take D's 3D pass in Joveen's band
#1a1a1f, ink #f4f4f2, strap #2b2b2d, printed "Returned"). Prose off-centre, alternating left and right.

- **The shop, full width:** three strata labelled with The role's own phrases, the real desktop and phone screenshots on
  top, `joveen.com ↗`. The bag turns it to the four decisions (their leads as written), marked Illustrative.
- **After Decisions, full width: the front end's two results.** Page load as the real joveen.com page in ten frames, a
  frame for each tenth of the old load; Before whole at the tenth, After at the sixth, labelled −40%. Mobile retention as
  a phone for every ten, ten then thirteen, the three new ones in cobalt, +30%. Caption today's: "Bars to scale. A
  change in per cent is drawn from 100."
- **After What changed, full width: the back end's two results.** Key API p95 on a line ticked every 100 ms, 520 ms and
  230 ms. Time to deploy on two ten-minute dials, 10 min and under 2. Caption "Bars to scale."

**Changed against option 1.**
- The three result scenes were small and thin; they are now full width at the size and weight of Take D's BNP Paribas
  scenes, on Joveen's dark field, two units each, with the same captions.
- The 1,000-code-items scene (a grid reviewed on the scroll) claimed a review order and a split the site does not hold.
  It is now a press find on the words "1,000 code items".
- Option 1's back object was the homepage's stopwatch; it is now the page's own shopping bag.
- The press on "broke on some phones and browsers" is dropped, so the three finds use three gestures.

## Optegra (Role story, Joveen's pattern)

h1 "Optegra Eye Healthcare & Kensington Medical", "Marketing Executive · Sep 2021 – Aug 2024", the lede, Optegra's pass
(band #006765, "Returned", a hole a month on its back, Sep 2021 to Aug 2024).

- **The 2024 homepage, full width,** arriving soft with a trial lens passing over it, credited "Optegra’s homepage in
  June 2024, on the Wayback Machine ↗". The eye chart turns it to 36 months, a mark a month, keyed with the site's own
  four phrases (Kensington Medical, Optegra, the click, coding for a living).
- **Beside "Test, then build": the dry AMD page,** credited "Optegra’s dry AMD page in June 2024, on the Wayback
  Machine ↗".
- **After What changed, full width: three results in their own units.** Core Web Vitals pass rate as an iris of a
  hundred ticks, 62 then 88. p95 page load drawn from 100 on one line, −30%. Consultation conversion drawn from 100, a
  booking for every five, 20 then 23, +15%. Caption today's.
- Ends on `← Work`.

## Threshold (case study, option 2's pattern)

The page opens on the homepage's Threshold picture grown large and working, inside the page with the header visible.

- **The calculator** runs on the product's own calculation (below). Defaults are the site's own answer: a room in
  Hackney with two others, £2,400 a month, £2,500 saved → £5,492 upfront, £904 monthly, "three months until you can
  move in", £2,992 still needed upfront, £1,496 monthly surplus (the homepage picture's alt in `projects.ts`). Because
  every answer is the product's own, no "Illustrative" mark is shown on it.
- At 390 the totals and the answer come first, then the pay and savings inputs: the answer and the first control are
  both on the first screen (answer at about 480 px, first control at about 590 px of 844).
- The moving box turns the picture to "The rent is the easy part.": deposit as its five weeks, first month's rent,
  moving costs, furniture & setup, from the same calculation.
- Answer phrases in Decisions ("Move now", "not yet…", "or your income doesn’t cover…") and "Upfront and monthly stay
  separate." set the picture at the top and offer "Back to Decisions".
- **Drawn scene 1, after Decisions: the two totals kept apart,** piled to one scale for a 1-bed in the City of London,
  just you: £8,562 upfront (deposit £2,712, first month £2,350, moving £1,000, furniture £2,500) and £3,104 monthly
  (rent £2,350, council tax £89, utilities £154, broadband £32, TV licence £15, contents insurance £15, transport £149,
  food £300). Caption today's: "Upfront and monthly totals, kept apart."
- **Drawn scene 2, after How it's built: the link is the save file,** working. City, district and place rewrite
  `threshold-beta.vercel.app/london?district=hackney&type=room`; Copy link and Open this scenario.

**Changed against option 2.** The two drawn scenes are back in the body; the calculator is the product's calculation,
not an approximation, so its "Illustrative" pill is gone; the answer phrases set the picture rather than cycling in
place; the key handle became the page's own moving box.

### Where the calculation and defaults came from

Threshold repository, read-only, HEAD `82547f5`, April 2026 snapshot:

- `src/data/london.ts` 33–42: defaults (utilities 154, broadband 32, food 300, contents insurance 15, moving 1,000,
  furniture 2,500, TV licence 15; transport 172 fallback). 46–53: TfL annual travelcards by zone. 55–309: the 33
  districts (zone, council tax Band D, rent by type). All 33 checked by script against the port: 0 mismatches.
- `src/lib/calculate.ts` 18–35 `calculateUpfront` (five weeks' deposit for London), 37–100 `calculateMonthly`
  (shared costs divided by occupants, 25% single-person council-tax discount, TfL zone lookup).
- `src/lib/affordability.ts` 25–40 `calculateAffordability` (three statuses, months rounded up).
- Product labels used as control names: `AffordabilityPanel.tsx` (Monthly take-home pay, Current savings, until you
  can move in, monthly surplus), `ConfigPanel.tsx` (Property type, Living arrangement, Just me, With 1–3 others),
  `ResultsPanel.tsx` (Total upfront, Total monthly, Security deposit, First month's rent, Moving costs, Furniture &
  setup, Council tax, Utilities, Broadband, TV licence, Contents insurance, Transport, Food).
- **The pairing checked:** City of London 1-bed, just you. Deposit 2,350 × 12 ÷ 52 × 5 = 2,711.54; upfront 2,711.54 +
  2,350 + 1,000 + 2,500 = **8,561.54 → £8,562**. Monthly 2,350 + 1,788 ÷ 12 (149) + 154 + 32 + 1,419 ÷ 12 × 0.75 (88.69)
  + 15 + 300 + 15 = **3,103.69 → £3,104**. Both agree with the scene.
- Note: City of London's room rent (1,100) is marked `[est]` in the product (ONS suppressed); it is the product's own
  default and is used as is.

## Argus Risk (case study)

Opens on the playable Argus picture: the dashboard and a stream of three price tags (AAPL, HSBA.L, TTE.PA) from the
site's `argus-provenance.ts`. Press a number to see the price it came from, its currency conversion and its age; a price
older than 5 seconds reads Stale (Argus `src/Argus.Domain/Services/RiskCalculator.cs` 17 and 75–76, `4b7faeb`). "New
event" brings a new price for the oldest one. The price tag turns it to the sum behind the open number. The stream is
marked Illustrative. Only a `Code` action. "Every change is an event." and "Freshness sits next to the value." set the
picture. The positions screenshot sits beside Decisions with today's caption.

## Flowtime (case study)

Opens on the playable Flowtime picture: the timer's sweep brings it in, then the dial follows the "How long you
focused" slider (5–90, starting at 45). Break = a fifth of the focus rounded up to the minute (Flowtime
`calculateBreakDuration`, `880c56d:src/hooks/useTimer.ts` 76–79; `DEFAULT_BREAK_RATIO = 5`,
`880c56d:src/lib/constants.ts` 29), against a Pomodoro's 25 and 5. Today's caption kept exactly. The cup turns it to
the break at each setting, a third to an eighth. "The break follows the focus." sets the picture to the site's
38-minute session. "Where it stands" carries the site's own screenshot (38 minutes, 8-minute break). Ends on "All
projects: Things I make". Note: the Flowtime repository's `main` is now `0059598` (a new app foundation); the cited
lines are at `880c56d`, the commit the site's `flowtime-break.ts` names.

## Fixed in this pass

What the interrupted draft left broken or unfinished, and what changed:

- **Flowtime "Where it stands":** the screenshot rendered at a third of its field because the field inherited the opening
  picture's two-column grid. It now fills the field (`final.css`, `.fo-shot .fo-field--flo`). Page length at 1440 went
  from 4.65 to 5.04 screens as a result.
- **Joveen, Mobile retention at 390:** the thirteen After phones wrapped onto a second line, so ten and thirteen no
  longer compared to one scale. Both rows are now a thirteen-column grid (`.fj-phones`).
- **Joveen, the "1,000 code items" find:** its glyph (an SVG pattern, one unit per item) rendered as a solid block at
  1x and 2x. Redrawn as a masked CSS grid of 50 × 20 squares that reads on a phone and a laptop.
- **Joveen had four finds, two of them presses.** The press on "broke on some phones and browsers" (a shared partial,
  so unwrapped at load like Threshold's answer) is dropped; drag, hold and press remain.
- **Threshold, "income doesn't cover" and "Move now":** the answer showed "−£104 monthly surplus" and an upfront gap the
  product does not show in those states. Now as `AffordabilityPanel.tsx` has it: the upfront gap only while saving, and
  a negative surplus as "£104 monthly shortfall" (the product says "/mo shortfall"). The announcement follows.
- **Argus Risk at 390:** the "Stale" chip spilled past its tag's edge; it is now contained.
- **Accessible names that paraphrased the site** (Joveen's back and four result units, Optegra's back and three results,
  Threshold's piles and box) now use the site's own words. Argus's dashboard alt is the site's (`projects.ts`).
- Gates had only run on Threshold, and there were no capture script, no notes, no contact sheets: all written and run.
- `finallib.mjs` pointed at a font folder in an old scratchpad that a reboot wiped; it now points at fonts copied from
  the repo (`src/app/fonts/newsreader`, `.next/dev/static/media` Instrument Sans) into this session's scratchpad.

## Page lengths (with motion, light)

| Page | 1440 × 900 | 390 × 844 |
|---|---|---|
| Joveen | 5.38 | 5.95 |
| Optegra | 5.36 | 5.45 |
| Threshold | 5.75 | 6.72 |
| Argus Risk | 5.13 | 5.39 |
| Flowtime | 5.04 | 4.82 |

## Gates

All five pages, headless Chromium, one browser and one page at a time (`finalgates.mjs`, results in `report.json`).

| Gate | Joveen | Optegra | Threshold | Argus Risk | Flowtime |
|---|---|---|---|---|---|
| Text contrast, both themes, 1440 and 390 (min) | 6.29 | 6.29 | 5.47 | 5.73 | 7.01 |
| Text under 13 px | 0 | 0 | 0 | 0 | 0 |
| Horizontal overflow 320 / 390 / 1440, moving and still | 0 | 0 | 0 | 0 | 0 |
| Layout shift (max of three widths) | 0.0008 | 0.0009 | 0 | 0 | 0 |
| Console errors, failed local requests | 0 | 0 | 0 | 0 | 0 |
| Stuck or faded after a full scroll, a jump to the end and back, a fresh jump, a fast flick | 0 | 0 | 0 | 0 | 0 |
| `prefers-reduced-motion` first frame and `?still`: whole | yes | yes | yes | yes | yes |
| Standalone targets under 44 px (inline phrases exempt) | 0 | 0 | 0 | 0 | 0 |
| Inputs under 16 px | 0 | 0 | 0 | 0 | 0 |
| Touch swipe on or beside each interactive part scrolls (390) | 8/8 | 7/7 | 10/10 | 6/6 | 6/6 |
| Tab stops without a CSS focus ring | the 3D pass | the 3D pass | 0 | 0 | 0 |
| p95 frame, full scroll, 4x CPU slowdown, 390 / 1440 (ms, 3 runs) | 16.8–33.4 / 16.8 | 16.8 / 16.8 | 16.8 / 16.8 | 16.8 / 16.8 | 16.8 / 16.8 |

- **Marks and control borders (3:1):** 30 drawn colour pairs, all pass (lowest: Optegra's lit corner, 3.35).
- **Keyboard:** each page's own object opens with Enter, its name turns to the way back, the front goes inert, Escape
  closes it and returns focus. Every find works from keys (press: Enter; hold: Enter toggles; Joveen's modules: arrows,
  Home, End; Optegra's ticket: a switch). Threshold's inputs, sliders and selects, Argus's numbers and New event,
  Flowtime's slider (Home 5 min / 1-minute break, End 90 min / 18-minute break) all work from keys; refer-backs move
  focus to "Back to {chapter}" and back.
- **Announcements:** Threshold says each settled answer once (typing 800: "Your income doesn’t cover the monthly costs.
  £104 monthly shortfall."; 32 arrow presses on the pay slider: one announcement). Argus says each new event once.
- **Frame time:** the first gate run, minutes after an unplanned reboot (load average near 300), gave p95s of 33–50 ms
  on some pages. Re-measured three times per page once the machine settled (`finalframes.mjs`): 16.7–16.8 ms everywhere
  except two of three Joveen 390 runs at 33.3–33.4 ms. The figure is headless with the GPU on; it is not a phone.
- **Header:** visible at the top of every page with the opening picture inside the page (no takeover). It hides on
  scroll down, as Take D's header does by Elias's choice (CLIMB, rounds 5–7).
- **Forced colours:** full captures at 1440 and 390 for every page (`*-forced-full.jpg`); text, controls and links stay
  legible. The finds' small glyphs and the drawn fields keep their own colours, as in options 1 and 2.
- **The one focus flag** is Take D's own 3D pass: its button takes focus, but the ring is drawn on the card in the 3D
  canvas, which the script cannot see. Inherited from Take D; not changed.

## Added strings

Everything visible is the site's own (`src/content`, `src/components/site`), Take D's chrome, or a control name. The
words audit (`finalwords.mjs`, `words.json`) lists every string not found; after removing block joins of site strings,
these remain.

**Visible, control names (the products' own labels):**
- Threshold calculator, from the product: Monthly take-home pay, Current savings, District, Property type (Room,
  Studio, 1-bed, 2-bed, 3-bed), Living arrangement (Just me, With 1 other, With 2 others, With 3 others), Total upfront,
  Total monthly, Security deposit, First month’s rent, Moving costs, Furniture & setup, Rent, Council tax, Utilities,
  Broadband, TV licence, Contents insurance, Transport, Food, and "monthly shortfall" (the product's "/mo shortfall").
- Threshold link: Copy link, Open this scenario ↗ (from the options round).
- Argus: New event, From, Age, Stale, "Converted at {ccy}/USD {rate}" (`argus-provenance.ts` holds the rates).
- Refer-backs: "Back to {chapter title}".

**Accessible names and descriptions only (not shown):**
- Every page: "(opens in a new tab)"; "Shows it in the picture at the top" (describes each refer-back); the object's
  names: Look behind the Joveen shop / Turn back the Joveen shop; Look behind the Optegra homepage / Turn back …;
  Look inside the moving box / Close the moving box; Look behind the Argus Risk picture / Turn back …; Look behind the
  Flowtime picture / Turn back ….
- Joveen and Optegra: the pass's name, "{employer} staff pass: Elias Bennett, {role}, {dates}, Returned" (fields from
  `staff-pass.ts`); Take D's pass back ("On its back: a hole punched for each month …"); Joveen's modules slider value
  "{n} of 8".
- Threshold: "Threshold’s calculator" (the form's heading); the box: "Before you get the keys, for a {type} in
  {district}: security deposit £…, five weeks’ deposit; …"; the piles: "Upfront and monthly totals, kept apart: 1-bed,
  City of London, Just me. Total upfront £8,562: …".
- Argus: "{symbol}, {P&L}" on each number; the sum "{qty} × ({price} − {cost}) × {rate} = {P&L}. Illustrative."
- Flowtime: the ratios back, "{n} minutes of focus. The break at each setting, rounded up to the minute: a third, …
  min; … A fifth is the default."
- Take D's chrome: Home yet?, Dark theme, Profiles and résumé, Enlarged image.

## Marked Illustrative

- Joveen: the shop's back (the counts of cards, modules and devices are not data).
- Argus Risk: the stream and the sum (the site's own sample positions; the simulator's prices are generated).
- Threshold: nothing. Every answer is the product's own calculation on its April 2026 data.
- Flowtime: nothing. The rule and the Pomodoro are the product's and the site's.

## Not verified

- **Nothing was tried on a real iPhone or in Safari.** Rounds 13 and 14 of Take D showed headless touch is not proof:
  the swipes above are synthesised CDP touch gestures in Chromium. Elias's phone remains the test.
- **The server on port 8123 for Elias's phone is not running.** The laptop rebooted mid-session (around 18:46); 8123
  was gone after it. I did not restart it. My own 8906 server is stopped.
- Screen readers: names, roles, states and live-region text were read from the DOM; no VoiceOver or NVDA run.
- The 3D pass's focus ring (drawn in WebGL) and its look were not re-inspected beyond the captures.
- Optegra's 3D pass printing "Returned" out of colour: in the keyboard run the 3D print copy had not been created
  (`returnedPrint: "no print copy"`), so only the flat pass's greyed photo and the re-drawn back (36 holes, checked) are
  verified. Joveen's uses option 1's verified path.
- Frame time is headless Chromium on this Mac with 4x CPU throttling, not a phone.
- Joveen's scenes against Take D's BNP Paribas scenes were compared by eye in captures, not side by side live.
- Motion frames are three stills per opening and scene; the movement itself was not recorded as video.

## With another pass

- Put Joveen's three scenes beside Take D's BNP Paribas scenes on one screen and tune weight (Joveen's dark field reads
  heavier than BNP's green) and the empty "Before 10 min" dial, which reads as a solid disc.
- Optegra's 23 bookings wrap at 390 (15 a row, both rows alike, so still comparable); one row of smaller cards would
  read better.
- Threshold at 390 is the longest page (6.72 screens); the totals scene's monthly pile is very short beside the upfront
  one (true to scale), so its eight labels crowd. A leader-line layout would help.
- Threshold's three map phrases set the working link below; they are presses like the deposit find. If Elias wants
  strictly one gesture per find, they become refer-downs instead.
- Check the City of London room rent, which the product marks `[est]` (ONS suppressed), before it appears anywhere.
