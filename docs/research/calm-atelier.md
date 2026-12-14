# What makes Atelier feel calm, and does extract-taste work here?

Research for [#632](https://github.com/3ixas/eliasb.dev/issues/632), the pilot ticket on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). It covers what Atelier's calm is made of, in exact values, and settles how the other six reference canvases get built. It is evidence for options rounds. It changes nothing in `DESIGN.md` or the copy deck.

Sources: the Atelier repository at [`Nexvyn/atelier@eb1039b`](https://github.com/Nexvyn/atelier/tree/eb1039b1f203725aa617438a359ca9659c32657f) (MIT), the files the ticket names (cited by path below); the live site https://nexvyn.dev, measured on 14 December 2026 with extract-taste's `measure.mjs site` at 1440 × 900 and 390 × 844, plus a small probe of my own for exact geometry (described under Setup); and extract-taste at [`ibelick/skills@9cbc21e`](https://github.com/ibelick/skills/tree/9cbc21ecaadc099e4ba6478b051b615cbe9d066a/skills/extract-taste).

The canvas is at `docs/review/2026-12-13-calm-references/taste/atelier/index.html`. On Elias's machine it sits in the main checkout with `source.png` beside it. The committed copy leaves `source.png` out, so its Source piece shows no picture.

## Short answer

- **Extract-taste works on this laptop** once a headless Chromium is installed. `measure.mjs` is safe to run: it uses only Node's built-in modules, makes no network calls of its own, and sends nothing anywhere. It starts a headless Chromium with a throwaway profile, which loads only the URL it is given. One canvas took about 11 minutes from fetching the skill to a clean `check`. The load average peaked at 6.5 on 8 cores during the site capture, and the laptop sits at about 1.7 when idle.
- **Atelier's calm comes from restraint inside a block, not from a narrow column.** The live site is now two columns: a 320 px intro column that stays put, 80 px of gap, and a 672 px column of pictures. Only the open-source repository is the old 640 px single column. Three things hold the calm in both versions:
  1. One ink at two levels: 77% of the words are grey `#737373`, and only names and links get the ink `#0a0a0a`.
  2. Inter at two weights and three sizes, with nothing on the page bigger than 18 px.
  3. Colour only inside pictures, on pale plates with no border and no shadow.

  Lines are rare and pale. Hovers change colour only, and the page rises in once.
- **Five details carry to passes and pictures** without touching its identity (details below):
  1. A name and its line set at the same size, told apart by weight and ink.
  2. A soft ink for everything that is not a name or a link.
  3. Paler row lines than `--hair`, which also answers the known "ruled indexes" conflict.
  4. A 1px dashed underline on words that hide something, as the marker for small finds in prose.
  5. A section gap of four times the gap under its heading, with the gap inside an item half the gap between items.
- **What only works in a narrow column:** a single 16 px size for everything, one uniform 64 px rhythm, and a page with no headline at all. The ink restraint and pale lines do not need the column: the live two-column page keeps them.

## 1. The script review (`measure.mjs` at 9cbc21e)

Before running anything, I read all of `measure.mjs` (626 lines) and grepped `canvas/canvas.js`, `canvas/annotate.js` and `canvas/index.html` for network, storage and eval calls.

| Question | Finding |
|---|---|
| Imports | `node:child_process`, `node:fs`, `node:os`, `node:path`, `node:url` only. There are no npm dependencies and no `fetch`, `http` or dynamic `import()` (lines 12–16) |
| Launches | One Chromium, found from `CHROME_PATH` or the usual install paths, including Playwright's cache (lines 20–41). The flags are `--headless=new --use-mock-keychain --password-store=basic --user-data-dir=<new temp dir> --remote-debugging-pipe --no-first-run --disable-extensions --disable-sync --mute-audio` (line 47). Control runs over a pipe, not a TCP port, so nothing listens on the network. The browser is killed in a `finally` and its profile deleted (lines 93–99) |
| Network | Node makes no network calls itself. Chromium loads the URL it is given and whatever that page requests. It sends a desktop Chrome 131 user agent, or an iPhone one for the phone shots (lines 126–130). No telemetry and no reporting |
| Code it runs | Its own fixed JavaScript strings, run inside the page through `Runtime.evaluate`: the scroll-settle, the style digest, a consent-banner click, hover targeting and the canvas checks. It evaluates nothing it fetched |
| Page actions | It scrolls the page, moves the mouse over up to four links or buttons on the first screen, and clicks an obvious accept or reject button on a consent banner (lines 247–263). Nothing else is clicked or submitted |
| Reads | The image you name for `image`, `grid`, `crop` and `pick`, and the canvas `index.html` and its folder for `check` |
| Writes | PNG shots plus `digest.json` and `digest.md` in the output folder you give it. `check` writes PNG shots to its folder, or to `$TMPDIR/taste-check` by default. The temp profile is removed afterwards |
| Canvas files | `canvas.js` loads `annotate.js` from beside itself and uses `localStorage` for the view and piece positions, the clipboard to copy a piece's name, and `postMessage` to a parent frame. `annotate.js` is a minified MIT build of `@neueface/annotate` with no network calls. `index.html` only loads a font stylesheet if you uncomment the link |

Verdict: safe to run on a personal laptop. It has the same footprint as opening the page in a private window. The "Without Chrome" path was not needed.

One side effect came from my setup, not from the skill. The repository has no `node_modules`, and Playwright's cache held no Chromium. Running `npx playwright@1.63.0 install chromium-headless-shell` added `chromium_headless_shell-1243`, and Playwright's cache clean-up then removed `webkit-2388` and `ffmpeg-1013`, which no installed Playwright referenced. The next local WebKit spec run will need `pnpm exec playwright install webkit` after `pnpm install`.

## 2. Setup for the next six tickets

| Item | Value |
|---|---|
| Reviewed skill | `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/skill/` (`SKILL.md`, `measure.mjs`, `canvas/`), commit `9cbc21ecaadc099e4ba6478b051b615cbe9d066a` (also in `skill/COMMIT`) |
| Chromium | `~/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell` (Chrome Headless Shell 153). `findChrome()` does not look for the headless shell's folder name, so pass `CHROME_PATH` every time |
| Node | `/usr/local/bin/node` (22.12) |
| Canvas folder | `/Users/elias/_LifeOS/03_ENGINEERING/repos/personal/eliasb.dev/docs/review/2026-12-13-calm-references/taste/<source>/`, with `source.png` and a `.gitignore` of `source.*` |
| Scratch output | `~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste/measure-<source>/` and `check-<source>/`, outside the repository |

Commands, in order:

```sh
S=~/.agents/handoffs/eliasb.dev/2026-12-13-extract-taste
export CHROME_PATH=$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell
C=/Users/elias/_LifeOS/03_ENGINEERING/repos/personal/eliasb.dev/docs/review/2026-12-13-calm-references/taste/<source>

/usr/local/bin/node $S/skill/measure.mjs site https://<site> $S/measure-<source>      # a URL source
/usr/local/bin/node $S/skill/measure.mjs image <file> $S/measure-<source>             # an image source (the Miskov boards)
/usr/local/bin/node $S/skill/measure.mjs pick $S/measure-<source>/desktop-1.png 700,200 …
/usr/local/bin/node $S/skill/measure.mjs crop $S/measure-<source>/desktop-1.png x,y,w,h <scratch>/crop.png --zoom 4

mkdir -p $C && cp $S/skill/canvas/canvas.js $S/skill/canvas/annotate.js $C/
cp $S/measure-<source>/desktop-1.png $C/source.png && printf 'source.*\n' > $C/.gitignore
# write $C/index.html from $S/skill/canvas/index.html
/usr/local/bin/node $S/skill/measure.mjs check $C/index.html $S/check-<source>
```

Time and load for this canvas: the skill was fetched at 23:59:40, Chromium installed at 00:00:36, the `site` capture finished at 00:01:12, and `check` passed at 00:10:00. That is about 11 minutes. The `site` run pushed the 1-minute load average to 6.5 on 8 cores and 8 GB, with one Chromium. It fell back to 1.9 within ten minutes. `check` is lighter.

What to do differently next time:

1. **Read the live site, not only the code.** Atelier's repository is an older template of nexvyn.dev: Geist rather than Inter, one 640 px column rather than two, zinc tokens rather than neutral ones. The ticket said the code values beat measurement, but here they describe a different page. Take code values where the live page still uses them, and say per value which one it is.
2. **The digest misses geometry.** It lists spacing values without saying what they space. A small probe of computed boxes (a throwaway CDP script in the session scratchpad, launched the same way as `measure.mjs`) gave the column widths, gaps and per-element type. Keep that step.
3. **Elias's own picture in the Application piece** has to be inlined as a `data:` URI. `check` rejects any picture file beside the canvas other than `source.*`, and any `src` to one outside the Source piece. A 31 KB WebP becomes about 42 KB inline.
4. **The ticket's extra cards fit the skill.** The lines card and the gaps card are reference cards like Type scale, so the captions are allowed. `check` still allows 6–14 pieces; this canvas has 13.
5. **Measure the dark theme on the live site** if it has one. This canvas takes Atelier's dark values from the repository only.

## 3. Feels and rules (the canvas header)

```
Feels:  white, even and unhurried; one ink at two levels, colour only inside pictures, almost nothing moves
Rules:  - Ink #0a0a0a for names and links, #737373 for everything else: 77% of the words on the page are the grey
        - One face at two weights, Inter 400/500, three sizes: 18/29.25, 16/24, 14/20; nothing on the page is bigger than 18
        - Pictures sit on pale plates (#cddeff, #f0f9ff, #fbf1de) at radius 16: no border, no shadow, the name 8 px under
        - Sections 64 apart, 16 from heading to content, 24 between items, 8 inside one: section gap = 4× the inner gap
        - Lines are rare and pale: 1px #e5e5e5 or #f4f4f5 between rows only; words carry a 1px dashed underline, offset 4
        - Hover changes colour only, in 120–200 ms; sections rise 6–8 px over 400–550 ms, 50 ms apart, once
Swaps:  none (Inter and Caveat are OFL; the repository's Geist is OFL too)
Avoid:  weights above 500, any size above 18, borders or shadows on pictures, more than one accent ink, uppercase labels
```

## 4. Exact values

"Code" means the repository at eb1039b; "live" means nexvyn.dev as rendered at 1440 × 900.

### Type styles and their jobs

| Style | Family · weight · size/line · tracking · ink | Job | From |
|---|---|---|---|
| Name | Inter 500 · 18/29.25 · 0 · `#0a0a0a` | The site owner's name, top of the intro column | Live (`button`, 18 px, 500) |
| Intro | Inter 400 · 18/29.25 · 0 · `#737373` | The role and two intro paragraphs (`text-pretty`) | Live |
| Contact link | Inter 400 · 18/29.25 · 0 · `#0a0a0a` | Email (underlined) and four links stacked at the foot of the first screen | Live |
| Project name | Inter 500 · 16/24 · 0 · `#0a0a0a`, turning `#4c7795` on hover | A picture's `h3` | Live; code `font-medium text-fg` (`project-grid.tsx`) |
| Project line | Inter 400 · 16/24 · 0 · `#737373`, one line, truncated | What the project is | Live (`truncate px-1`); code `text-sm` 14 px |
| Meta | Inter 400 · 14/20 · 0 · `#737373`, tabular | Star counts, dates, the tab pill (400) and the outlined pill (500) | Live; code `text-sm tabular-nums` (`work-history.tsx`, `latest-post.tsx`) |
| Section title (code) | Geist 500 · 16/24 · `text-fg` | `h2` above each section, 16 px over its content | Code (`section.tsx`: `mb-4 font-medium`) |
| Small | Inter 400 · 12/16 · `#737373` | The footnote | Live |
| Aside | Caveat 400 · 17/27.6 · `#4c7795` | One handwritten aside beside a link | Live |

Nothing on the page is larger than 18 px; the only page `h1` is visually hidden (`page.tsx`). The hierarchy is carried by weight (400 and 500) and ink (two levels), not by size.

### Gaps between sections against gaps inside

| Gap | Code (one column) | Live (two columns at 1440) |
|---|---|---|
| Between sections | 64 (`main.space-y-16`, `page.tsx`) | One section per column; 80 between the columns |
| Header to first section | 24 (`header.mb-6`, `site-header.tsx`) | 24 between the intro blocks (`space-y-6`) |
| Heading to its content | 16 (`h2.mb-4`, `section.tsx`) | 28, from the tab pill to the first picture |
| Between items | 24 (`grid gap-6`, `project-grid.tsx`); rows 12 tall padding (`py-3`) | 16 between pictures (picture stride 425 = 409 + 16) |
| Inside an item | 8 (`space-y-2`); 16 between an opened row's image, text and link (`space-y-4`) | 8 from plate to name; 0 from name to line |
| Page frame | `max-w-screen-sm` (640), `px-4`, `pt-12 sm:pt-20`, `pb-20` (`layout.tsx`) | `max-w-6xl` (1152), `px-10`, `pt-16`; the intro column is sticky at `top-16` and as tall as the screen less 7.5 rem, so the links sit at the foot of the first screen |

**Ratio.** The section gap is four times the heading gap (64 : 16). Items are 1.5 times the heading gap (24), and the gap inside an item is half of that (8). Together that is 4 : 1.5 : 1 : 0.5. The live page has no second section in either column, so it shows only the inner end of the scale: 16 between pictures and 8 inside one, a ratio of 2 : 1.

### Every line, border and shadow

| Line | Weight · ink | Where | From |
|---|---|---|---|
| Outlined pill | 1px `#e5e5e5` (`--border`), fully round | "See more" under the pictures: the only border on the live page | Live digest: `Borders: 1px lab(90.95) ×4` |
| Row divider | 1px zinc-100 `#f4f4f5` (`divide-line`) | Between work history rows | Code `work-history.tsx`, `--line` in `globals.css` |
| Screenshot ring | 1px zinc-200 at 60% (`ring-1 ring-zinc-200/60`) | Around a screenshot in an opened row | Code `work-history.tsx` |
| Word underline | 1px dashed, offset 4, a pale tint per word (≈ `#a9c08a`, ≈ `#8f9ff0`, read by eye from a 4× crop) | Words that open a note on hover ("Design", "Engineer") | Live: `underline decoration-dashed decoration-1 underline-offset-4` |
| Email underline | 1px solid, offset 2, ink | The email, which copies on click | Live: `underline underline-offset-2`, `cursor-copy` |
| Focus | 2px zinc-900 `#18181b`, offset 3 (zinc-100 in dark) | Every link, button and summary | Code `globals.css` "Focus" |
| Default border colour | gray-200 | Fallback for any unset border | Code `globals.css` base layer |
| Shadows | none | No element on the live page has a `box-shadow` (the digest's shadow list is empty); plates have neither border nor shadow | Live digest |
| Backdrop | `rgb(0 0 0 / .4)` | The lightbox behind a larger screenshot | Code `globals.css` "Lightbox" |

### Colour and motion (for completeness)

- **Ground `#ffffff`.** Ink `#0a0a0a` and soft ink `#737373` (live, neutral), where the code uses zinc-900 and zinc-500. By characters: 77% grey, 17% ink, 3% at 70% ink, 2% blue ink. The tint is `#0a0a0a` at 5%. The plates are `#cddeff`, `#e4edf4`, `#f0f9ff` and `#fbf1de`, read from rendered pixels. Each plate holds a white 64 px icon tile at radius 16, 74 px from its top. A product screen (`#f5f5f5`, top radius 10) is inset 40 px from each side, starts 212 px down and runs off the plate's lower edge. The plate is 672 × 353.
- **Dark (code only):** page zinc-950, surface zinc-900, line zinc-800, soft ink zinc-400, ink zinc-100 (`globals.css` `.dark`).
- **Hover:**
  - Live: colour only. The tab pill takes 120 ms, a name turns `#4c7795` in 200 ms, and the role words take 320 ms, all on `cubic-bezier(.4, 0, .2, 1)`.
  - Code: the row hover is `hover:bg-surface` in 150 ms.
- **Arrival:**
  - Code: `fade-up`, 8 px over 400 ms on `cubic-bezier(.23, 1, .32, 1)`, 50 ms between sections.
  - Live: `slideIn`, 6 px over 550 ms on `cubic-bezier(.22, 1, .36, 1)`.
- **Accordion (code):** opens over 250 ms and closes over 150 ms. Its contents reveal 60 ms plus 50 ms per item after it opens.
- **Reduced motion:** turns all of it off (`globals.css` "Reduced motion").

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, never Atelier's identity. Each fits the fixed identity in the map: Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes, and off-centre placement. Each is a candidate for an options round, not a decision.

1. **A name and its line share one size, separated by weight and ink.** Atelier sets a project's name at 16/24 500 in ink, its line directly under it at 16/24 400 in soft ink with no gap, and meta at 14/20 to the right, 8 px under the picture. On passes and pictures this applies to a picture's name and words, a row in Things I make, and the opening's supporting line. The name keeps Newsreader; role and dates follow at the same size in `--muted`, with no third size between them. Value: same size, 0 gap name to line, 8 from the picture edge.
2. **A soft ink for everything that is not a name or a link.** On Atelier 77% of the words are the soft ink, and the ink is spent only where a reader might act or look first. The site already has `--muted` `#5f5e5a` (5.5:1 on `--page` `#eeede9`, against Atelier's 4.7:1 for `#737373` on white). The carry-over is the share: supporting lines, picture lines, meta and the intro paragraphs in `--muted`; ink only on names, headings and links. Measure today's ink share with the same digest (the map's like-for-like note) before choosing.
3. **Paler lines between rows.** Atelier's row divider is 1px `#f4f4f5` on white, about 4% of the ink. Its one outline is `#e5e5e5`, about 10%. `--hair` is ink at 14%. A row divider at about 6 to 8% of the ink, keeping 14% for outlines that must meet 3:1 next to controls, gives Things I make's other projects their separation without a ledger look. This is the known conflict with "What this design avoids: 1. Ruled indexes and ledger lists". The rule would be rewritten to forbid the heavy ruled index and allow a pale divider. That rewrite is the map's decision.
4. **A dashed underline marks a word that hides something.** Atelier underlines two role words with a 1px dashed line in a pale tint per word, offset 4, and the words open notes on hover. Passes and pictures has small finds in prose that answer to a press, a hold or a drag. A 1px dashed underline in the subject's own colour at a pale tint, offset 4, turning ink on hover, is a quiet, consistent "something here" marker. It is distinct from the text link's hair underline and the pen underline. The tint must still reach 3:1 as a mark, or the find needs another cue: colour never carries meaning alone.
5. **Section gap is four times the heading gap; inside an item, half the item gap.** Atelier's scale runs 64 / 16 / 24 / 8. Today `--section-gap` is `clamp(76px, 8.5vw, 120px)`, 56 px on a phone. By the 4× relation, the gap from a section heading to its first picture would be about 30 px at 1440 (120 ÷ 4) and 14 px on a phone. Inside a picture's words: about half the gap between pictures. I did not measure today's inner gaps, so this is a relation to test, not a prescribed change.

Not carried: the white ground, Inter, the pale plates with an icon tile and a screen rising from the lower edge (Atelier's own picture style, against "Pictures are scenes"), no shadow anywhere (pictures here have light and a cast shadow by contract), Caveat asides, and the sticky intro column (passes and pictures' opening is the line and the Staff pass).

## 6. What only works in a narrow single column

- **One size for everything (16 px in the code).** It works only because a 640 px column holds about 70 characters a line and nothing competes for the eye. In a 1216 px frame with pictures beside the words, passes and pictures needs its Newsreader headings and the opening line for the page to read at a glance.
- **A uniform 64 px between every section.** In one column the reader meets sections one after another, so an even beat reads as calm. With staggered, off-centre pictures the gap has to change with what sits beside it, which is what `--section-gap`'s clamp and the gallery's stagger already do.
- **No headline.** The page's only `h1` is visually hidden, which is fine for a short single column but not for a first screen that has to say what the site is about (the map's cold read).
- **The row accordion** (the code's work history). Opening one row pushes the rows below it down. That is readable in one column, but beside a picture it would shift the picture's words.

What survives the wide layout: the live nexvyn.dev is two columns at 1440, and it keeps the two ink levels, the size restraint inside a block, the pale lines and colour-only hovers. Calm here does not depend on the column.

## Canvas contents

13 pieces: Source; Palette (light, and dark from the code); Fonts; Type scale (seven styles, each with its job); Spacing (code and live gaps and the ratio); Lines (each border, underline, ring, focus and the absence of shadows); Signature (the project plate, at 1:1); Layout (the two columns at 50%, with the picture column scrolling past the held intro); Pill; Link; List row (code); Motion; and Application.

The Application piece is Threshold's picture with its words from the copy deck: "Threshold", "A clearer view of what moving could cost.", "The Threshold case study →". It shows Threshold's own `answer.webp` rising from a plate in a pale tint of Threshold's field (`#f5ebe2`), with a drawn key (Threshold's object) in the white tile. It uses only Atelier's values and rules. `check` reports no problems and no warnings. I compared each piece's shot with the source's capture.

## Not covered or not verified

- **Dark theme on the live site.** Not measured; dark values are from the repository's `.dark` tokens only. The live site has a theme dot; it may differ.
- **Hover of the outlined pill** on the live site. Only the tab pill was captured, at rest and hovered: its fill stays `#f3f3f3` (it is the selected tab), so the canvas leaves it unchanged. The outlined pill's hover tint is marked ≈.
- **The word-underline colours** (≈ `#a9c08a`, ≈ `#8f9ff0`) were read by eye from a 4× crop. Their exact values are in the live site's CSS, which is not in the repository.
- **The live page's own source.** The live nexvyn.dev code (Inter, two columns, crayon filters, the pond footer, games) is not in `Nexvyn/atelier`. I could not check its tokens beyond computed styles.
- **The live phone layout** was captured at 390 × 844 but not probed for exact gaps. It stacks the intro, the links, the tab and the pictures.
- **eliasb.dev was not measured** with the same instrument. The comparisons in section 5 use its tokens in `src/app/tokens.css`, not a digest of the rendered page. Like-for-like measurement of production is still to do.
- **Contrast** of the proposed paler divider and the dashed find marker on `--page` and on picture fields was not calculated.
- **Performance and the 13 px floor:** Atelier's 12 px footnote is under the floor, and none of the carry-overs use it.
