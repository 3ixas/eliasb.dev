# Final: Say hello, the 404 and the share cards

Throwaway prototypes in Take D. Open `index.html` here from a static server at the repo root. Every page takes `?still`
and `?theme=dark|light`; the 404 also takes `?path=`. Take D's CSS and JS load unmodified from
`../../2026-12-04-takes/`. Pages are stitched from `src/` by `node build.mjs`; cards by `cards/build.mjs` then
`cards/cap.mjs`. Gate results are in `report.json`, captures in `shots/`.

Picks: Say hello option 2 (The last scene), 404 option 1 (The pass, handled), share cards option 2.

## Say hello · `hello/index.html`, `hello/short.html`

The email at display size on a glowing ground, with Résumé, GitHub and LinkedIn each beside a small paper-and-brass
object. `index.html` has Take D's Off the clock above it; `short.html` has it under a brief page.

Changes from option 2, and why:

1. **Stronger dark glows.** Cobalt `rgba(112,136,255,.34)`, brass `rgba(228,168,92,.27)`, pale `rgba(176,192,255,.14)`
   (were roughly half that). Light glows were raised a little to match. Measured on rendered pixels with the text made
   transparent, the worst text pixel over the brightest glow is 9.31:1. They still drift at the same slow pace.
2. **One family with Take D's objects.** The three drawings now use Take D's paper, ink and brass tokens and its
   edge weight. The calling card was moved down 8 units so its body, rule lines and brass corners sit on the same
   baseline as the sheet and the tag; the sheet moved 2 units left to centre on its word. All three are neutral
   drawings: a clipped sheet, a tag on a branching strand, a calling card. No logo or trademark shape.
3. **Edges hold 3:1 over the glows.** The paper edge was 2.6–3.0:1 where it crossed a glow, so `.ho2` sets
   `--paper-edge: #5f5d58` (dark `#a3a29c`). Worst mark pixel now 3.54:1.
4. **Alignment.** Each word is a block with its arrow hung absolutely off its right edge, so object, word and arrow
   share one centre line at every width and the arrow never pushes the word. At 720 px and below the three things are
   equal thirds, so LinkedIn's arrow keeps its margin at 390.
5. **1440 composition.** From 1280 px the scene is a two-column grid: heading, email and Copy on the left, the three
   things in the right column aligned to its end, more space above and below (128/136 px). It stays off-centre; the
   glows were re-placed to sit behind each column. (The first try at 1200 px wrapped Copy under the email.)

Kept unchanged: `mailto:`, Copy showing "Copied" with no shift, selecting the address when the clipboard is refused,
the three links and their names.

## 404 · `404/index.html`

Take D's 404 with the visitor pass that can be turned to show the homepage's five sections on its back, the full list
beside it, and the final Say hello at the end.

Changes from option 1, and why:

1. **The back is usable at 390.** The pass is larger on a phone (`min(304px, 100vw − 72px)`, was 248) and its back's
   five rows are 19 px text in 48 px rows. Measured: 285×52 per row at 390, 269×51 at 1440. The 404 numeral moved under
   the pass's right corner so the larger pass still fits.
2. **It plainly turns, without words.** As the Staff pass does: the pass drops in on arrival, and once fully in view it
   glances at its back (turns to 0.72 for 620 ms) and settles. A mouse hover sways it, scrolling nudges it, and the
   cursor is a pointer.
3. **Input rules (Staff pass rounds 11–14).** Tap or click turns it, again turns it back; Enter and Space work; Escape
   turns it back and keeps focus on the card; the focus ring sits on the card, front or back. Every hold ends through
   one `release()` path (pointer up, cancel, lost capture, window blur, page hidden, and a 1 s watchdog), so a hold
   cannot stick. The pass and its back are `touch-action: pan-y`, so a vertical swipe on or beside it scrolls.
4. **No script.** The turn button starts `hidden` and is shown by script; without script the front is a picture named
   "Visitor. Not on file.", prints no address, and the list beside it still works.

Kept: all listed copy; the address from `location.pathname` or `?path=`, middle-shortened to 32 characters.

**Header pills over the `h1` at 390.** This matches Take D's settled pages: the BNP Paribas page overlaps the same
way, and the homepage scrolls the same header over its own heading. Left as it is. Evidence:
`shots/404-390-header-pills-{take-d-home,take-d-bnp,final-404}.jpg`.

## Share cards · `cards/`

Eight 1200×630 PNGs with option 2's names, `cards/index.html` (each final large beside today's) and
`cards/previews.html` (the round's three generic preview frames, light and dark surrounds, and the 240 px strip).

Changes from option 2, and why:

1. **Mirrored: object left, words right** in a column starting at x 600, so the name sits inside the centre square
   that some apps crop to. "ELIAS BENNETT" at the top of the column on every card; name and second line at the foot.
2. **Names read at 240 px.** Role-story employers at 56 px (Optegra at 52), case studies at 64, Things I make at 52.
   Smallest cap height at 240 px wide: 7.15 px. Optegra was fixed by layout: its name gets a 315 px measure and breaks
   over three lines, words unchanged.
3. **Second lines read at 390 px.** 30 px in a 380 px measure (350 for Argus Risk). Smallest cap height at 390 wide:
   6.97 px, just under 7; it is the x-height-heavy serif, and the strip shows it reading.
4. **Name and object as one.** Each object is scaled and placed to lean into the words' column: the pass hangs from
   the top edge behind the column's edge, the jar and dial fill the left half to the same foot line as the name, the
   Argus Risk tags hang from a rail at the name's height, and the 2026 tag hangs at the heading's height.
5. **Argus Risk keeps "Illustrative"** as Take D's mark beside the tags (24 px). The tags start 48 px in so it clears
   the 40 px safe area.
6. **The tag still** had a clipped shadow that showed as a faint line; `cards/fade.mjs` fades it at the edges.
7. **BNP Paribas,** in the homepage headline is held on one line, as in source.

Centre square (crop to 630×630 at the centre), per card:

| Card | Name | Second line | Other |
|---|---|---|---|
| Homepage | cut (the headline is left of centre) | cut | the pass shows "BNP Paribas" and the name |
| BNP Paribas, Joveen, Optegra | kept | kept | |
| Threshold | kept | kept | |
| Argus Risk | kept | cut at the right | "Illustrative" cut |
| Flowtime | kept | cut at the right | |
| Things I make | kept | cut at the right | |

Sizes: 51.5–214.8 KB, all under 300 KB. Words checked by script against `cards/data.mjs` (copied from source).

## Added names

No new words. Names on the finals are existing ones: "Copy email address", "Copied", "opens GitHub in a new tab",
"opens LinkedIn in a new tab", the pass's existing label, and "Visitor. Not on file." (existing pass copy) reused as the
no-script picture name. The Things I make card's alt is "Things I make · Elias Bennett", as briefed. The proto bar's
labels (Final, Say hello, Short, 404, Cards) are review chrome only.

## Illustrative

Argus Risk's card keeps "Illustrative" beside its tags. Off the clock above Say hello keeps Take D's own marks.
Nothing new is illustrative.

## Carried into the build

- **Stills for `public/share/`**, each with a `manifest.json` entry: `pass-bnp-paribas`, `pass-joveen`,
  `pass-optegra` (already there, unchanged); `jar-home` (Threshold's jar); `argus-stream` (cropped to the two tags);
  `dial-flowtime`; `tag-2026`. `tag-2026` should be recaptured with room for its shadow, so the fade is not needed.
  `shot-threshold`, `shot-argus-risk` and `shot-flowtime` are no longer used by any card.
- `pnpm share:assets` must learn to capture the four new stills from the adopted Take D pages, and
  `verify:share-assets` to hold them fresh.
- **Card layout** (`cards/build.mjs` is the reference): flex and absolute positions only, Newsreader 400 from today's
  `og-400-opsz72.ttf`, no second font. The 2026 tag dates the Things I make card; it needs recapturing when the
  timeline changes.
- **The 404 pass and the Staff pass.** The production visitor pass (`src/components/site/visitor-pass.tsx`) is a
  still card today. This final makes it the flat pass from Take D with the Staff pass's spring model (swing, tug,
  turn) and its round-14 input rules (single release path, watchdog, Escape, focus on the card). It should share that
  pass's input and spring code rather than copy it, with one difference to decide: this pass uses `touch-action:
  pan-y` (the Staff pass uses `none`) so a page that is mostly this pass still scrolls on a phone. Production shortens
  the address by width units (`TEXT_LIMITS.passName`); the prototype uses 32 characters and should follow production.
- **Résumé on `/resume`.** Say hello's Résumé link is omitted on the résumé page itself; the other two stay.
- **Say hello values:** the dark and light glow values above and the `.ho2` `--paper-edge` override.

## Decisions taken where the brief was open

- Cards mirrored (object left, words right), so names survive the centre crop.
- The glance shows on every arrival with motion; with reduced motion or `?still` there is no glance and the pass is
  still.
- `pan-y` on the pass rather than the Staff pass's `none`.
- Without script the turn button stays hidden, as the back is reachable only by script.

## Not checked

- No real phone, no screen reader. Touch was emulated (Chromium CDP) and the resize check stands in for a phone's
  toolbar.
- Layout shift in WebKit (no API there); measured in Chromium.
- Touch in WebKit was taps only.
- Keyboard order in WebKit: macOS WebKit's Tab skips links by default, so its pass check focuses the back's first
  link directly; the full tab order was walked in Chromium.
- Cards were laid out in the browser with Satori's rules, not rendered by Satori.
- Forced colours in Chromium emulation only.
- The preview frames are generic, not each app's own.

## Still weak

- The homepage card's name is cut by a centre-square crop; the pass carries the employer there.
- Argus Risk's "Illustrative" and three second lines are cut by the centre square.
- With reduced motion the pass gives no cue that it turns; its button name and the cursor are the only signs.
- Take D's calendar leaf in Off the clock is 183×38, under 44 px; it is above Say hello on `hello/index.html`, unchanged.
