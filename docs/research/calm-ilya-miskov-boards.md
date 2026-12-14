# What do the Ilya Miskov boards show about calm?

Research for [#641](https://github.com/3ixas/eliasb.dev/issues/641) on [Map: calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631), the last of the seven reference canvases. It says what makes the boards calm, in values read off the image, and which details carry to passes and pictures. It is evidence for options rounds. It changes nothing in `DESIGN.md` or the copy deck.

**Source.** One image, `docs/review/2026-12-13-calm-references/sources/ilya-miskov-boards.png` on Elias's machine (2000 × 1111, shared on 13 December 2026, not committed). It shows four page boards side by side (Home, Resume, Photography, Cave) and a photo viewer under the last, on a grey design canvas. It was measured on 14 December 2026 with extract-taste's `measure.mjs image`, `crop` and `pick` (the reviewed copy at `9cbc21e`, run as in [the pilot's section 2](https://github.com/3ixas/eliasb.dev/blob/research/calm-atelier/docs/research/calm-atelier.md)), plus a small pixel-profile script of my own that reads the image's rows and columns (in the session scratchpad; it reads a BMP copy of the PNG and writes nothing). **No live site was opened.** The footer shows an email domain, but the brief allowed a live site only if the image gave its address, and an email is not one.

**Canvas.** `docs/review/2026-12-13-calm-references/taste/ilya-miskov-boards/index.html`, with `source.png` beside it on Elias's machine and left out of the committed copy. It has 14 pieces and `check` reports no problems.

## Short answer

- **The calm is one 14 px voice in a mid grey, with ink spent only on names and headings.** Nothing on any board is larger than 16 px. There is no headline. Inter 14/22 carries the prose and 14/20 the rows, and section headings are 16/24 at 500. Dates and counts are in a mono at 13 in a faint grey. About 85% of the words are the mid grey ≈ `#5e5e5e`, about 8% the ink ≈ `#171717`, and about 6% the faint ≈ `#a8a8a8`. That is the most grey-led of the seven sources.
- **Everything is drawn a step off white.** Row rules are 1px at about 8% ink, and link underlines 1px at about 12%, offset about 4. Pills and plates add a shadow of about 5% under them. Colour appears only in photos, drawn objects and 16 px company marks.
- **One beat, one ratio.** Sections sit about 80 apart and about 20 under their heading, so the section gap is 4 times the heading gap. Unlike things share one vertical beat of 52: a row is 16 + a 20 line + 16, and the testimonial pills are 36 tall and 16 apart. The same gaps hold on all four boards.
- **Five details carry to passes and pictures** (section 5):
  1. One 52 px beat for rows and chips. New.
  2. Rules at about 8% ink under each row, the last included. Repeats Atelier's paler lines; the closing rule is new.
  3. A soft lift for chips and pills (ring 6% plus a 5% shadow, radius 10) instead of an outline. New.
  4. A count in a soft ink beside a section heading, at the heading's size. New.
  5. Two sizes inside a block, 16 and 14, with weight and ink doing the rest. Repeats all six.
- **Only in a narrow column:** the whole page is a centred column about 720 wide. The centred links, the three-part row that spans the column, 16 px as the largest size and the three-column footer all rely on it. Section 6 lists them, and the canvas's Application piece shows two of them breaking on Elias's own copy.

## 1. The scale

The boards are shown scaled down, and nothing in the image gives a page width. The assumption is that **body text is 14 px**, which gives the scale:

| Reading | On the image | Gives |
|---|---|---|
| Cap height of body text, nav, rows, footer | ≈ 4.8 px (5 px with the blur) | 14 px × 0.727 (Inter's cap height) × s = 4.8, so **s ≈ 0.485** |
| Line pitch of the About paragraphs | 10.75 px | 10.75 ÷ 0.485 ≈ 22, so prose is 14/22 |
| A company mark in a row | ≈ 8 px | ≈ 16 px, the usual mark size |
| Cap height of section headings | ≈ 5.7 px | ≈ 11.8 px, so 16 px |
| Board width | 411 px (608–1018 on Resume) | ≈ 848 px |
| Content width | 347 px (640–987) | ≈ 716, so about 720 with about 64 px side padding |

So **1 image px ≈ 2.06 page px**. The checks agree to within a pixel, and each implies a round value (a 16 px mark, 22 px line height, a 720 content column), which is why I trust the assumption. The alternative, that body is 13 px, gives s ≈ 0.51, a page about 800 wide and prose at 13/21. Every scaled value below would then shrink by about 7%; the ratios would not change. Each value read off the image carries about ±0.5 image px of blur, so about ±1 page px at each edge. **Every value in this note is ≈**, whether or not the sign is written.

## 2. Feels and rules (the canvas header)

```
Feels:  white and still; one 14 px voice in a mid grey, ink only on names and headings; rows, pills and plates a step off white
Rules:  - Ink ≈#171717 for names and headings, ≈#5e5e5e for prose and roles, ≈#a8a8a8 for dates and counts: ≈85% of words are mid
        - Inter 14/22 prose, 14/20 rows, headings 16/24 at 500; dates and counts in mono 13; largest ÷ body ≈ 1.14, no hero size
        - Sections ≈80 apart, ≈20 from heading to content: 4×; rows and pill lines keep one 52 px beat (16 + 20 + 16)
        - Lines are 1px a step off white: row rules ink ≈8%, underlines ≈12% offset 4; pills and plates add a ≈5% shadow under
        - Work sits on #f6f6f6 plates, radius 16, a square and a 2.2× wide per row, 14 apart; photos radius 6, 3 columns 6 apart
        - Links centred on the page; the page you are on is the faintest link (≈#a8a8a8), and the contact sits alone at the right
Swaps:  the sans is read as Inter by eye (kept, OFL); the mono for dates is unidentified → Geist Mono (OFL)
Avoid:  a size above 16 or a display headline, weights above 500, colour outside photos and marks, lines darker than 12%, deep shadows
```

## 3. Values

"Image" is in the image's own pixels, and "page" is that × 2.06. Inks are the darkest pixel of a stroke corrected for blur, so they are estimates: a 14 px stroke covers well under one image pixel, and the raw pixels read lighter than the true ink.

### Type styles and their jobs

| Style | Family · weight · size/line · ink | Job | Read from |
|---|---|---|---|
| Section heading | Inter 500 · 16/24 · ink | About, Location, Work Experience, Testimonials, My photos, All photos, Articles, Bookshelf | Cap 5.7 image px; darkest stroke `#313131` |
| Heading count | Inter 400 · 16/24 · faint | "4" beside Work Experience, "21" beside Testimonials | Raw `#8f8f8f` to `#a4a4a6` |
| Name | Inter 500 · 14/20 · ink | The owner's name in the header, a photo's title in the viewer | Raw `#3b3b3d` |
| Row name | Inter 500 · 14/20 · ink, underlined | A company in a work row, with ↗ | Raw `#3a3a3b` |
| Prose | Inter 400 · 14/22 · mid | The intro and About paragraphs; about 15 between paragraphs | Raw `#555555`; pitch 10.75 |
| Row text | Inter 400 · 14/20 · mid | A row's role, an article's title, header links, the contact, the footer | Raw `#5e5e5e` to `#727272` |
| Current link | Inter 400 · 14/20 · faint | The header link for the page you are on (Resume on Resume, Photos on Photography, Cave on Cave) | Raw `#b2b2b2` |
| Small | Inter 400 · 13/20 · mid; off parts faint | A name in a testimonial pill, a control's label | Cap ≈ 4.5 image px; raw `#777777` |
| Date | mono 400 · 13/20 · faint, tabular | A row's dates flush right, an article's "07/22" | Raw `#adadad` to `#b8b8b8` |
| Chip | mono 400 · ≈ 10/16 · caps · mid, count faint | Social chips on Home; camera details in the viewer | Cap ≈ 3.5 image px; below the 13 px floor |

That is **10 styles in 4 sizes** across all four pages (16, 14, 13 and about 10), at two weights. One board, which is about 1.4 screens at 1440 × 900, holds 8 styles in 3 sizes. Largest ÷ body = 16 ÷ 14 ≈ 1.14.

### Ink by share of the words

From the Resume board's words, counted by character:

| Ink | Share | Where |
|---|---|---|
| Mid ≈ `#5e5e5e` (6.5:1 on white) | ≈ 85% | Prose, roles, pill names, links, footer |
| Ink ≈ `#171717` | ≈ 8% | The name, headings, linked company names |
| Faint ≈ `#a8a8a8` (≈ 2.4:1, under AA) | ≈ 6% | Dates, counts, the current link, off controls |

The boards together are 66% white, 7% plate grey (≈ `#f6f6f6`), 2% line and edge greys, and 18% photos and objects, mostly on Photography (`measure.mjs image` palette plus a share count inside the four boards).

### Gaps between sections against gaps inside

Box gaps are estimated by taking the half-leading off the gap between the ink. "Ink to ink" is what the eye sees, from one line's baseline or a rule to the next line's cap top.

| Gap | Image | Page | Ink to ink (page) |
|---|---|---|---|
| Board top to the header's line | 28 | ≈ 58 | n/a |
| Header to the first heading | 46 | ≈ 80 | ≈ 95 |
| Section to section: last line or rule to the next heading | 40 to 41 (Resume, Home, Photography); 26 on Cave | ≈ 76 to 80; ≈ 54 on Cave | ≈ 82 to 85 |
| Heading to its content | 16 to 18.5 | ≈ 20 (12 to the row box, which adds its own 16 of padding) | ≈ 33 to 38 |
| Paragraph to paragraph | +7.25 over the line pitch | ≈ 15 | n/a |
| A work row | pitch 25.33 | 52: 16 + 20 + 16, a rule under each | n/a |
| Testimonial pills | 18 tall, pitch 25.8 | 36 tall, 16 apart: 52 | n/a |
| An article row (Cave) | pitch 21 | ≈ 44 | n/a |
| Between plates (Home) | 5 to 7 | ≈ 12 to 14 | n/a |
| Between photos | ≈ 3 | ≈ 6 | n/a |
| Avatar to name, mark to company | 4 to 5 | ≈ 8 | n/a |
| Header links apart | ≈ 12 | ≈ 24 | n/a |
| Last line to the board's foot | 22.5 | ≈ 46 | n/a |

**Ratio.** Section 80 : heading 20 : item beat 52, or **4 : 1 : 2.6**. Ink to ink the eye sees about 83 against 35, or 2.4×. The section gap is about 6 times the gap between plates. Production's homepage is section 120 : heading 48 : between pictures 100 (2.5 : 1 : 2.1), and its Résumé sheet sets sections 20 apart ([`calm-production-measured.md`](https://github.com/3ixas/eliasb.dev/blob/research/calm-production-measured/docs/research/calm-production-measured.md)).

### Every line, border and shadow

| Line | Weight · ink | Where |
|---|---|---|
| Row rule | 1px, ink ≈ 8% (≈ `#ebebeb`); raw `#f7f7f7` over a third of an image pixel | Under every work row and article row, the last included; never above the first |
| Underline | 1px, ink ≈ 12%, offset ≈ 4 | Company names, inline links in the intro, the Instagram link, footer links; the ↗ sits outside it |
| Pill and chip | ring ≈ 6% plus a soft shadow under, ≈ 0 1px 2px at 5% (raw `#f3f3f3` fading over 5 image px); radius ≈ 10, chips fully round | Testimonial pills, social chips, the viewer's camera bar |
| Plate | fill ≈ `#f6f6f6`, an inner edge ≈ 3%, a darker lower edge ≈ 5% (raw `#e2e2e2`); radius ≈ 16 | Home's work tiles |
| Control ground | tint ≈ `#f4f4f4`; the chosen part white with the pill's ring and shadow; radius ≈ 10, or fully round for the year tabs and the select | Photos and Gear, Show: All photos, 2024 2025 2026 |
| Small picture tile | ring ≈ 8% plus ≈ 0 2px 6px at 5%; radius ≈ 10 | The Location map |
| Photo | no ring, no shadow; radius ≈ 6 | The photo grid, the viewer's thumbnails |
| Divider in a line | 1px, ink ≈ 14%, ≈ 12 tall | Between the place and the time in the footer |
| Shelf | a white plank with ≈ 0 6px 12px at 8% | Cave's bookshelf |
| Deep shadow | ≈ 0 16px 32px at 16%; radius ≈ 8 | The viewer's open photo, on a ≈ `#f0f0f0` ground: the only deep shadow and the only page that is not white |
| Board shadow | a soft shadow under each board | The design canvas's presentation, not the page; not counted |

**Counts, for the production note's columns.** Line values: 6 (rule, underline, ring, plate edge, map ring, small divider). Radii: 6 (≈ 4 on marks, 6, 8, 10, 16, fully round). Shadow recipes: 5 (pill, plate, map, shelf, viewer), and 2 or 3 on any one page at rest. Production's homepage has 8 border values with 5 underlines, 15 radii and 16 shadows; Atelier has 1, 3 and 0.

## 4. What it repeats, and what is new

**Repeats what the six live sources already show:**

| Detail here | Already in |
|---|---|
| Two weights, 400 and 500, and nothing above 16 | All six. Atelier tops out at 18, Noé 16, Timothy 15, Jakub 24, Raphael 14, Gavin 15 |
| A soft ink as the majority voice (85%) | Atelier 77%, Noé 64%, Timothy 72%, Raphael 66%. Gavin is the exception at 91% ink |
| A section gap about 4 times the heading gap | Atelier 4×, Noé 5.3×, Raphael 6×, Gavin 4×, Jakub 8× |
| 1px lines a step off white, with underlines a step stronger than rules | Atelier (`#f4f4f5` and `#e5e5e5`), Raphael (7%, 12% and 24% of one ink) |
| Work on a pale plate with no border, colour only inside it | Atelier's pale plates, Gavin's `#f4f4f5` plates, Raphael's stage |
| Marks at text size beside a name | Jakub's pixel marks at 0.85em, Raphael's 14 px brand marks |

**New in this source:**

1. **One beat for unlike things.** Work rows (16 + 20 + 16) and pill lines (36 + 16) both run at 52, so a list of rows and a cloud of pills read at the same pace. Jakub's rows are 37 with no gap, and Raphael's sit 4 apart with 10 of padding. None shares a beat across two kinds of item.
2. **A rule under every row, the last included.** It closes the list instead of leaving it open. Atelier's code draws rules only between rows.
3. **A soft lift on small things.** Pills, chips and the chosen part of a control all share one recipe: a ring of about 6% and a shadow of about 5% under, at radius 10. It is lighter than Noé's double frame and needs no hover, unlike Gavin's glass pill.
4. **A count beside a section heading** at the heading's own size, in a faint ink: "Work Experience 4", "Testimonials 21".
5. **The current page as the faintest link.** Where you are steps down in emphasis rather than up.
6. **Dates in a mono, flush right.** Jakub flushes tabular numbers right in a proportional face. Here it is a mono at 13, in the faint ink.
7. **Plates in pairs, a square and a 2.2× wide one, alternating sides, 14 apart.** It is a quiet stagger inside one column.

## 5. Details worth carrying to passes and pictures

Each is a value or a relation, never the source's identity. Each fits the fixed identity in the map (Newsreader, Instrument Sans, cobalt, the Staff pass, pictures as scenes, off-centre placement). Each is a candidate for an options round, not a decision.

1. **One beat for rows and chips: 52 = 16 + 20 + 16, and 36 + 16** (new). Things I make's three other projects are rows 66 tall and 10 apart (76 a beat), and the Résumé sheet's sections are 20 apart. A shared beat would give the rows, the case study stack chips and the Résumé's experience lines one pace. At passes and pictures' sizes that is about 16 + one 24 line + 16 = 56, and a 40 chip with 16 between.
2. **Rules at about 8% ink under each row, the last included** (Atelier's paler line repeats; the closing rule is new). On `--page` that is ink at 8% against `--hair`'s 14%; keep 14% for outlines that must reach 3:1 beside a control. This is the known clash with "What this design avoids: 1. Ruled indexes and ledger lists", and the boards' work rows are a ruled ledger in form: a mark, a name, a role and dates flush right. The form suits the Résumé, where a reader expects a CV. On the homepage only the pale rule would carry, not the ledger. Rewriting that rule is the map's decision.
3. **A soft lift for chips and pills: a ring at about 6% plus 0 1px 2px at about 5%, radius 10** (new). The contract's chip is "a round outline of ink at 28%". The lift reads as a thing lying on the page rather than a box drawn round words. Contrast does not depend on it, because the chip's text carries its meaning.
4. **A count beside a section heading, at the heading's size, in a soft ink** (new): Things I make followed by its project count would bring the archive link's true count up to the heading. The source's faint grey is 2.4:1, so here it would be `--muted` (5.5:1 on `--page`), never a fainter ink. The count is a new string, so it needs a copy-deck row.
5. **Two sizes inside a block, 16 and 14, with weight and ink doing the rest** (repeats all six). Passes and pictures keeps its large picture names and headings, which the first screen needs. Inside the words beside a picture, though, the name's line, the meta and the story link could share one size and step only by weight and ink. Today the BNP Paribas screen alone holds 8 sizes.

**Not carried:** the white ground; Inter and the mono; the 16 px ceiling for the page as a whole; the faint ink under AA; the pale plates as pictures (pictures here are scenes with their own fields, by contract); the current page as the faintest link (the contract marks the section you are in with a cobalt line, and a third ink faint enough to read as "here" would fail AA on `--page`); and the centred header (section 6).

## 6. What only works in a narrow single column

Every board is one centred column about 720 wide. These parts lean on it:

- **Centred links over a short column.** Four one-word links (≈ 165 px of text) fit centred between the name and the contact. Elias's four section links are about 331 px of text at the same 14 px, twice as wide. In the Application piece at 640 they no longer fit beside the name and Say hello, and drop to a line of their own. They would fit centred only with about 760 px of content.
- **A three-part row that spans the column** (name in the first ≈ 29%, role, dates flush right). It holds only when every name is short. "Optegra Eye Healthcare & Kensington Medical" wraps to two lines in the Application piece, and its row grows from 52 to 72, which breaks the beat.
- **16 px as the largest size and no headline.** It works because the page makes no first-screen claim. Passes and pictures' opening line has to say what the site is about (the map's cold read).
- **A three-column footer across the column**, and a 2-up plate grid that is only a stagger because the column is narrow.
- **The photo grid's three equal columns, 6 apart, at about 239 wide.** In a 1216 frame it would become a wall rather than a set.

What survives the width: the three inks and their jobs, the 4× section-to-heading ratio, the 52 beat, the pale rules and underlines, and the soft lift. None depends on the column.

## Canvas contents

14 pieces:

- Source.
- Palette, with shares inside the boards.
- Fonts: Inter, and Geist Mono for the unidentified mono.
- Type scale: ten styles, each with its job.
- Spacing: the Resume board's rhythm drawn at half size, with the gaps and the ratio.
- Lines: every rule, underline, ring and shadow.
- Signature: drawn work on pale plates in square and wide pairs, at page size, with six original drawn things. None is the source's.
- Header.
- List row: a work row and an article row.
- Pill: name pills and count chips.
- Segmented control: the chosen part white on a tint, a select, year tabs. Choosing a part moves the white; nothing animates.
- Photo grid: drawn photographs, not the source's.
- Footer.
- Application.

The **Application piece** is eliasb.dev's header over the Résumé's experience, in Elias's copy from `docs/content/redesign-copy.md`:

- **The header:** "Elias Bennett" with his portrait cut from `public/profile/elias-evening.webp`, inlined as a 48 px JPEG `data:` URI. Then Work, Things I make, Where I'm headed and Off the clock, with Say hello alone at the right.
- **Experience:** BNP Paribas, Software Engineer, Jul 2025 – now; Joveen, Full Stack Software Engineer, Aug 2024 – Jun 2025; and Optegra Eye Healthcare & Kensington Medical, Marketing Executive, Sep 2021 – Aug 2024.
- **Marks:** each employer has a 16 px mark in its own field colour from `DESIGN.md`.
- **What it uses:** only the boards' values: 14 and 16 px, three inks, 80 from the header to the section, 20 under the heading, 52 rows with an 8% rule under each, and underlines at 12%, offset 4.
- **Two departures:** the "3" beside Experience is not in the copy deck, and the links drop to a second line, which section 6 explains.

`check` reports no problems and no warnings. I compared each piece's shot with the matching part of the source by eye, in the skill's order: size, line height, inks, lines and radii, spacing.

## Not covered or not verified

- **The page's real width.** Everything scales from the assumption that body text is 14 px. If the boards are 800 px pages with 13 px text, every page value shrinks by about 7%. Ratios, shares and counts hold either way.
- **Inks are estimates.** A 14 px stroke is about 0.65 image px wide, so the darkest pixel is lighter than the true ink. The three levels and their jobs are clear; the exact hexes are not. The ink shares are counted from the Resume board's words, not measured on pixels.
- **Faces.** The sans is read as Inter from its letterforms, and the mono is unidentified. Neither was confirmed.
- **States and motion.** The image shows no hover, press, focus or movement. The canvas draws none, apart from the focus rings `check` requires, which are its own.
- **Dark theme, phone layout, the Work page and article pages:** not in the image.
- **No live site.** The footer's email domain was not followed, so no value here comes from a live page or its CSS.
- **Small marks and pictures.** The 16 px company marks, the avatars and the photos are the source's identity. Only their size, radius and position were measured.
- **Contrast** of the carried values on `--page` (`#eeede9`), such as an 8% rule and the 6% ring with its 5% shadow, was not calculated. Nor was the effect of a 52 or 56 beat on Things I make's rows.
- **Production's inner gaps on the Résumé** are taken from the production note, not re-measured.
