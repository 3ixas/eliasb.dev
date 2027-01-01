# DESIGN.md: objects on a quiet page

The design contract for all of eliasb.dev: the homepage, the shell (header, theme and Say hello), the Role stories, the Case studies, the Work archive, the Résumé, the 404 and the share cards. It is the only live design reference. When this file and anything else disagree, a prototype included, this file wins.

**Where it stands.** Live since 26 December 2026, and made calmer on every page after it: smaller, quieter builds in place of the scroll assemblies that held the screen, one arrangement, fewer objects a page. The calmer version was climbed from outside feedback that the first was "too in your face, a bit too big and a bit too chaotic"; its record is `docs/review/2026-12-26-calmer/CLIMB.md`. It replaced passes and pictures (`history/PASSES-AND-PICTURES.md`).

**Keeping it current.** A tweak edits this file in place, in the same pull request as the change. A new direction first copies this file into `history/` with a superseded note at the top, then rewrites it. The directions it replaced are in `history/`: passes and pictures (`PASSES-AND-PICTURES.md`), passes and panels (`PASSES-AND-PANELS.md`), the quiet index (`QUIET-INDEX.md`), the Stretch direction (`STRETCH.md`), the Board (`BOARD.md`) and the Cabinet of Curiosities (`SELECTED-DIRECTION.md`).

**Where it comes from.** Elias chose it between 14 and 24 December 2026, on boards and on the preview ([Map: the work, running](https://github.com/3ixas/eliasb.dev/issues/651)). It keeps the Staff pass, the stories and the words of passes and pictures, and takes away the coloured fields: each subject is one real object on the page. The record, with its boards and screenshots, stays on the branch `prototype/calm-climb` ([CLIMB.md](https://github.com/3ixas/eliasb.dev/blob/prototype/calm-climb/docs/review/2026-12-14-calm-climb/CLIMB.md)). Rules from earlier directions carry no weight unless they are restated here.

**References.** The prototypes of passes and pictures, kept for the parts that came from them; where the built page differs, the page and this file win. Each folder holds the page, its CSS and script, and a `NOTES.md` or record of what was decided and measured. Serve the repository root with a static server (`python3 -m http.server`) and open a page; each takes `?still` and `?theme=light|dark`. Each round kept only its final, so links to other takes and to a round's own index lead nowhere.

| Surface | Reference |
|---|---|
| Homepage, BNP Paribas Role story, the Staff pass, header, section headings | `docs/review/2026-12-04-takes/take-d/` (`index.html`, `bnp.html`, `take.css`, `take.js`, `pass3d/`; the pass's source and its diff against the site in `pass3d-src/`), with `shared/`; the record is `CLIMB.md` |
| Joveen and Optegra Role stories; Threshold, Argus Risk and Flowtime case studies | `docs/review/2026-12-06-stories/final/` with `shared-stories/` |
| Work archive (`/things-i-make`) | `docs/review/2026-12-07-archive/final/` (`scale.html` is the 14-entry layout test), with `shared/` |
| Say hello, the 404, share cards | `docs/review/2026-12-07-endings/final/` (`hello/`, `404/`, `cards/`: the eight stills, their HTML in `cards/src/`, and `index.html` beside today's cards in `../cards/held/`) |
| Résumé | `docs/review/2026-12-07-resume/final/` (the PDF design in `pdf/final.pdf`) |

**Words** come only from the signed-off copy deck, `docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md` ([#594](https://github.com/3ixas/eliasb.dev/issues/594)). Its rows are in `docs/content/redesign-copy.md`, which `verify:copy` reads, and every surface is on in `scripts/copy-surfaces.mjs`, so the gate fails both ways: a visitor-facing string missing from the deck, and a deck line that has left the source. Where a prototype's wording differs from the deck, the deck wins. **Acceptance criteria** are in the build tickets under [What are the build slices, and in what order?](https://github.com/3ixas/eliasb.dev/issues/593); there is no build spec. The passes and panels specs in `docs/specs/` are history. Terms follow `GLOSSARY.md`.

## Principle

The product is Elias. A visitor stays for a few seconds, scans and scrolls, and should leave thinking that the site looks amazing, that he does, and that they should hire him. No line asks for work.

The page is near-white, set large, and quiet. On it lie real, beautifully made **objects**, one a subject, each doing what the subject does. The first screen is the opening line and the current **Staff pass** on its lanyard; under it is **the path**, his working life as one line, which shows how fast he learns; then the work.

## Qualities

Every surface is judged against these six ([#585](https://github.com/3ixas/eliasb.dev/issues/585)).

1. **The work performs.** A subject demonstrates itself: the plotter draws the pricing paths, Flowtime's timer follows the focus.
2. **Objects are real.** Drawn with weight, light and material, whole on the page with their own shadow, and never in a coloured box.
3. **Things worth handling.** The passes, the jar, the tags and the timer answer a hand; smaller finds sit in the prose of the stories.
4. **Made as you read, then still.** Every object comes together in its own place as it is scrolled to, once, and stays whole. It is smooth or it is not there.
5. **Objects do the talking.** They carry the page in one plain arrangement, words at the left and the object at the right, with few words in support.
6. **Calm ground, something going on.** A quiet page colour, colour that is neither dull nor harsh, and never an empty stretch.

## What this design avoids

1. Ruled indexes and ledger lists.
2. Figures as big bare numerals over labels, and spec-sheet framing.
3. Stark single-typeface fields.
4. Harsh saturated colour, and dull colour.
5. Coloured panels behind the work, and pills round every control.
6. Taking the screen over. Nothing holds the page still while it plays, and nothing is put together in front of a visitor but the scarf.
   Nor an object for every point: a page has the one it opens with and two or three more, where one says something the words don't.
7. Things too big. An object stays inside the text's column on a phone with the page showing round it, and type is no larger than it needs to lead: section headings 24 to 34 px, the address 52 px at most (Elias, 25 December 2026: "a lot of space to breathe").

## Hard gates

These hold whatever the design does, and a change that fails one is not finished: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion and forced colours (see "Craft bar" and "Accessibility"). Words, facts and claims change only with Elias.

## Layout

- **The page**: `max-width: 1216px` (`--frame`), with gutters of `clamp(20px, 3.8vw, 48px)` (`--gutter`). Prose keeps a measure of 640 px or less; objects are placed off-centre in the frame.
- **Breakpoints.** Three for the site, each written as the prototype writes it:
  - **Wide, from 1025 px** (`min-width: 1025px`; narrow is `max-width: 1024px`): objects and their words sit side by side, words in columns 1 to 4 and the object in 6 to 12, the same way round every time, and the archive hangs busy years in rows. At 1024 px and under, a subject's words come first with its object under them, and openings stack.
  - **Tablet, under 900 px** (`max-width: 899px`): the case studies' openings change their columns.
  - **Phone, 720 px and under** (`max-width: 720px`): its own sizes, in "The phone" below, and the header leaves "Things I make" to the page.
  A part may add a width of its own where its content needs one, named here when it shapes a page: the Résumé sheet off-centre from 1100 px and its phone layout under 760 px, a case study's opening words stacking between 900 and 1100 px. Smaller fixes (the opening line's underlined phrases wrapping under 360 px) stay local to their part.
- **Sections** open with a section heading (below) and share one distance between them (`--section-gap`, 112 to 160 px). Inside one, two subjects stand `--subject-gap` apart (88 to 120 px), an object and its words `--inside-gap` (32 to 40 px), and a heading 16 px above what it names. Empty space is what stops two things competing, so a page that feels crowded gets more of it before anything is made louder (Elias, 25 December 2026).
- **Length**: no fixed limit, but a screen has to earn its place. The homepage scrolls for about 8.5 screens at 1440 × 900 and 9.8 at 390 × 844, which `homepage-signoff.spec.ts` keeps; a story or a case study for 5 to 8.5.

## The phone

Designed for the phone, not the desktop squeezed into it (Elias, 1 January 2027: "a little too big, too in-your-face"). At 720 px and under:

- **Type** has its own scale in `tokens.css`, set round the 17 px a phone's own apps read at: heading 27 px, section 23, takeaway 19, aside 17, name 18, prose 17, interface text 15, note 14, label 13. The opening line is 28 to 32 px. Each step stays plainly apart from the next; nothing goes below 13 px.
- **Space**: gutters of 20 to 28 px, and 96 px between sections, 80 between subjects, 28 between an object and its words.
- **Objects** leave the page showing at their side: about 300 px wide on a 390 px screen, and never so small that their print drops under 13 px, which is the floor that decides how far an object may shrink (Elias, 26 December 2026: small detailed objects make him "constantly zoom in"). One whose print needs the width, such as a receipt or a price tape, keeps the full column.
- **Fewer, not smaller**: where an object can't shrink, it shows less. Argus Risk hangs two tags on the homepage and the archive, and all three in its case study. New event only ever prices a tag that is showing.
- **Results** stand in three rows, each figure beside its words.
- **A select** keeps 16 px type at every width, or an iPhone zooms the page when it is touched.

## Section headings

A section opens with its `h2` in Newsreader. Every one has a small drawing of its own beside it, on every page, as the sign that a new part starts (Elias, 25 December 2026); the Résumé, a printed document, has none. Nothing about a heading moves or changes as the page is read. Notes under a heading appear only where the copy deck keeps them.

## A subject

The block that holds one employer or project on the homepage and the archive, and opens its story.

| Part | Spec |
|---|---|
| Object | A real drawn thing on the page's own ground, with no field behind it. It does what the subject does, and is the same object wherever the subject is shown |
| Back | On the homepage and the archive a press on the object turns it over to its **drawn back**, a drawing of what is under the subject: how it was built, or the result behind the result. A press on the back, or Escape, turns it round again. The back may hold figures the front does not |
| Words | The name (`h3` in a section), the role and dates or a line, the one result to remember, and the link to its story |
| Choice | What a visitor can work: Run again, New event, the room sizes, the focus slider, the flag. It starts on the object's left edge, 32 px under what it shows |

- **Figures are drawn in their own unit**, to scale, never as numeral cards. Both sides are named and the values written out. A replay that is slowed says so.
- **"Illustrative"** marks a drawing whose numbers are not data. It is content, not helper text, and appears only where the copy deck puts it.

| Subject | Object | What it does | Drawn back |
|---|---|---|---|
| BNP Paribas | A plotter sheet under a clip | Draws 1,000 paths to one price; Run again | A pricer passing through the five phases into the engine |
| Joveen | Two film strips on a lightbox | The page load, before and after | Under the shop window: front end, API, database |
| Optegra | A trial lens over the homepage | Its ring turns 62% to 88% as the page comes into focus | Measured first, then built |
| Threshold | A savings jar with a tag | Fills for the room chosen; the tag is a working link | On paper first, then a day of slices |
| Argus Risk | Price tags on a rail | A new event changes a price; an old one is stamped stale | The services and the stream |
| Flowtime | A wind-up timer | Its dial follows the focus slider | The same session under two timers |

## The homepage, in order

1. **Header.**
2. **The opening**: the opening line as the `h1`, with a pen stroke under "BNP Paribas" (the bank's green) and one under "products of my own." (the brown of his own work), each phrase a link to its section; the supporting line; and the live **Staff pass**, at the right from 721 px and at the left above the words on a phone. There are no buttons.
3. **The path** (below).
4. **Work**: BNP Paribas, Joveen and Optegra, the words at the left and the object at the right of each.
5. **Things I make**: Threshold, Argus Risk and Flowtime; the other three projects as rows, newest first, each with its picture, all at one size (8:5, cropped at the foot), which opens large and whole; then the archive link with the true count.
6. **Where I'm headed**: one line, then the three things he is working towards in a row. It says what he wants to get better at, and never what he has done, which the path has told. Its anchor stays `#how-i-work`.
7. **Off the clock**: the running photo (it opens larger), the book and the film, side by side. From 1025 px each stands beside its words, the film on the edge of what he is building now and the book halfway between its neighbours, so no column is left empty; narrower, the words come under. Under them GitHub's year is a knitted scarf, one stitch a day, with what he is building now; it is knitted as it is scrolled to, and stays knitted. Every item is live with a fallback, and stale data says where and when it is from. Where the scarf can't be drawn (no script, no WebGL), the year is plain squares.
8. **Say hello**, with the **visitor's pass** beside it: printed as the Staff pass is, with which visitor this is where the counter answers. London closes the page.

Anchors stay `#work`, `#things-i-make`, `#how-i-work`, `#off-the-clock` and `#say-hello`; each employer in Work keeps its slug as its id.

### Read at a glance

Most visitors open the site, scan and scroll on, so every page is made for a few seconds (Elias, 24 December 2026).

- **The takeaway is on the first screen.** The homepage says how fast he got here; a Role story gives its three results under its lede, before anything has to be scrolled.
- **Bold leads and headings carry the point**, so a page read by them alone still says it. No paragraph runs past 35 words, and nothing is said twice on a page.
- **One thing is emphasised a paragraph, and one is loud a screen**: the fact to remember, what he built or what changed, said first where it can be. It is in ink at 500 against softer words, about as strong as a name: seen without looking for it, and never competing. A figure keeps its meaning inside the emphasis. Adjectives and skill names never get it, and a heading already large needs none beside it. Read on their own, the emphasised words still tell his story (Elias, 24 December 2026).
- **Short forms** live in `src/content/stretch/glance.ts`. They cut words and never add a fact.
- An empty shelf says nothing.
- **Every employer and project in the homepage's gallery has its object.** BNP Paribas's is the plotter sheet, the one its story opens with.

## The path

Under the opening, Elias's working life is one line, drawn to scale and whole on one screen, that branches with each thing he took on (`path-line.tsx`).

- **What it says**: how fast he learns. Everything in it is real: the dates are the Role stories', each line's length is its true length, and `verify:path` checks both.
- **It is drawn once**, over 2.6 s as it is first seen, and is still from then on. It never holds the page. With reduced motion it is there from the start.
- **The line's colours**: marketing in the soft ink, Joveen in ink, the bank in green, his own work in brown. An ended job's line goes on, thin and faint. The opening's two pen strokes are in the bank's green and the brown.
- **The time scale** runs along the foot: a rule of months with its years.
- **Under it** three short texts say what the opening doesn't: marketing, the first engineering job, the degree.

## The price line

BNP Paribas's Role story draws "The problems" as one green line, from the market data to one price, and each thing Elias worked on stands where it belongs along it (`price-line.tsx`).

- **What it says**: what he does at the bank. It never teaches a visitor about options or shows a price in pounds: the simulation is where he works, and he is the subject.
- **What stands along it**: the files through the loaders, the file the line no longer goes through, his code as one of around 70 projects, then the same paths on CPU and GPU, which come to one price. Its words are the story's own.
- **Drawn by the scroll with nothing to compute**: the drawing never moves. A sheet of the page's colour stands over what is still to come and slides down off it as the page scrolls, once. With reduced motion it is whole.
- **Two cuts**: beside its words from 1025 px, and running down beside them under that.

## Finds

- **Small finds** sit in the prose and beside the objects, each answering to its own gesture (press, hold or drag), and no two on a page alike: the book and the ticket off the clock, and the finds in the Role stories and case studies.
- **A tap plays the book and the ticket.** The book's cover opens, its pages turn and it closes; the ticket flicks round to his stars and back (`press-to-play.tsx`). Neither leaves the page: the title under each is the link. The press is for a pointer alone and does nothing with reduced motion.
- **Nothing is counted.**
- A find or an object that can be worked is always a real control: named, reachable by keyboard, at least 44 px unless it is a phrase inside running text, and complete with reduced motion and without script. Nothing a visitor needs is only in a find.

## The staff pass

A laminated ID card on a woven two-ply lanyard from a metal clip. It is an object, so it keeps its printed colours in both themes.

- **Print**: the employer's band in its colour, the white-tux portrait (`public/profile/elias-evening.webp`; greyscale on a returned pass), "Elias Bennett", the role and the dates, and the status: "Valid · present" with a hologram on the current pass, "Returned" on a past one. Who and when, never results. Every text on it is at least 13 px.
- **The back**: a hole punched for each month of the role (this month ringed on the current pass), and the line that says so. A returned pass's back has its own months.
- **Where it hangs**: the homepage opening (BNP Paribas, current) and each Role story beside its title (that employer's pass). The lanyard runs out of view at the top of the screen.
- **A strap never crosses a word in the top bar.** On a phone every strap hangs at `--strap-x`, between the name and Work; that one measure is in `calm-ground.css`, and `not-found.spec.ts` checks the 404's.
- **Handling**: the pass is a button. A tap, click, Enter or Space turns it to its back and again turns it back. With a mouse, a press that moves takes hold. With a finger, a quick swipe up or down scrolls the page as it does anywhere; a finger that rests on the card for 170 ms, trembling or not, or sets off slowly or sideways, takes hold. At the very top of the page a pull down is always the pass's, as there is nothing above to scroll to. Held, the card follows, swinging and tugging on a spring. Pulled down past 0.3 of its width and let go, it switches the theme; pulled further, the clip gives, and the card can be carried and put down anywhere on the screen. It goes home on a tap of its lanyard, or by itself after 8 s. A press can never leave it stuck: every end of a hold goes through one release.
- **In 3D** where the browser has WebGL 2 on a graphics chip and motion is on; otherwise the **flat pass**, the same print and back in the same box, which turns and switches the theme the same way. The flat pass stays in the page for the pass's accessible name and takes no press while the 3D one shows, and is what a visitor sees first: it hangs in the first frame, still, until the scene has drawn and fades in over it in the same place, and it stays if the scene fails or is lost. The pass is never missing while something loads (1 January 2027). The scene loads right after the first paint.
- **One input and spring module** drives every pass: `parts/press.ts` reads every press, and `spring.ts` springs the flat pass home. They let a vertical swipe scroll (`touch-action: pan-y`), and so does Optegra's magnifying glass, which is held by the same rule (`HAND_HELD`). Whose a touch is, is settled by its first move: Safari on iOS asks once, and only if the touch's `touchstart` met a listener that is not passive, so `press.ts` never registers a passive one (`e2e/support/finger.ts` plays Safari's rule).

## The header (every page)

At the top of the page, and it scrolls away with it. The name in Newsreader 500 at 20 px (18 px on a phone), a link to the homepage; then Work, Things I make and Say hello (on a phone, Work and Say hello) in a navigation landmark. It needs no script. On an inner page the links go to the homepage's sections.

**The end of every page** is London as it is now (`site-foot.tsx`). A skyline stands along the bottom edge under a sky the colour of the hour there, from the real sunrise and sunset of the day (`london-sky.ts`, checked by `scripts/verify-london-sky.mjs`), with "It's 14:05 here in London" on it. Its windows come on at dusk. The sky never follows the theme, only the clock (Elias, 25 December 2026). It repeats nothing from the header.

- **Eclipse**: the sun by day and a crescent moon by night, where London's hour has it in that sky: gold or pale whatever the theme, with no ground at rest, and it keeps its focus ring. Pressing it switches the theme and leaves the sky alone. Pulling the pass down is a second way to switch.
- **Arrival on load**: only the pass moves, a sway where it hangs. The pass and the words are there with the first frame, so the page can be read at once, with no layout shift. The content is in the HTML throughout.

## Controls

| Control | Spec |
|---|---|
| Button | One button everywhere (`shared.css`): 44 px tall, 12 px corners, 18 px side padding, Instrument Sans 16 px / 500 (15 px on a phone), a 1 px edge. A changing label (Copy → Copied) keeps the longer word's width, with zero shift |
| Link that leads on | The way back, "The … story", "Everything I've built": Instrument Sans 16 px / 500 (15 px on a phone) with one stroke of a pen under it |
| Row | Things I make's other projects: picture, name, line and arrow. The picture opens large; the rest of the row is its link |
| Choice | A row of words, the chosen one with a stroke of its subject's colour under it; "How long you focused" is a slider |
| Chip | A case study's stack item: small text in muted ink in a round outline of ink at 28% |
| Switch | The flag: a `button` with `role="switch"`, named by its path's words, 44 px around the drawn switch, which is never wider than a third of its diagram |
| Object | It turns over under a plain press, and a button with `aria-expanded` does the same for the keyboard and assistive technology, named as the copy deck gives it ("Look behind the {subject} picture" and, open, "Turn back the {subject} picture") |

- **Hover** applies only to a hovering fine pointer, and every control has one: `feedback.spec.ts` points at each and expects a change. Arrows move 4 px.
- **State colours live in `shared.css`.** The cascade layers run in order, so a hover colour in an earlier layer loses to any resting colour in a later one, whatever its selector.
- **Press**: 0.97 scale over 150 ms. Reduced motion drops the scale.
- **Feedback**: every control answers in 100 to 250 ms on `--out` and reverses from where it has reached.
- **Focus**: one ring, 2 px cobalt at 3 px offset; on a picture's field, its ink. The sun or moon's is white with a dark band inside it, because its sky goes by the hour and not by the theme.
- **Targets** are at least 44 px, except phrases inside running text.

## One of each

What repeats is drawn once and used everywhere. The inspection of 24 December 2026 found 48 small faults, and most were a second version of something the site already had, or an object cut off by its own box. So:

| Thing | The one version | Held by |
|---|---|---|
| Corners | 12 px (`--r-small`) on boxes, pictures and buttons; 6 px (`--r-thumb`) on thumbnails and small controls. Drawn objects (paper, card, wood, steel) keep the corners they are drawn with. A rounded box inside another takes the outer corner less the gap between them, so the rim stays even | `page-craft.spec.ts`, `craft-precision.spec.ts` |
| Buttons, links that lead on, the opening's lede and its line of facts | `shared.css`, the last cascade layer, so no page's sheet can draw another | `page-craft.spec.ts` |
| Facts with a dot between them | `DotLine` (`parts/dot-line.tsx`); never a dot typed in a string on the page | `page-craft.spec.ts` |
| The way back, the next page's panel | `StoryBack` and `NextPanel` (`story-parts.tsx`), on Role stories and case studies alike | `page-craft.spec.ts` |
| Run again and New event | On the left edge of their object, 32 px under what it shows. | side: `page-craft.spec.ts`; distance: by eye |
| A project's object | The same jar, tags and timer wherever the project is shown. The Résumé's are stills of them (`public/work/objects`, `pnpm share:assets`), taken again when an object changes | by eye |
| The next page's panel | One flat colour, no gradient, its line and its name on one centre line | `page-craft.spec.ts` |
| Siblings side by side (the path's steps, the things off the clock) | The same parts in the same order, and each part on its neighbours' line, however many lines the one over it takes; off the clock from 1025 px the words end on one line instead, so a long title grows upwards | `page-craft.spec.ts` |
| A chapter's text | One ink, the muted one, round its leads and finds | `page-craft.spec.ts` |
| The property types | One look, wherever they are chosen: 16 px, the chosen one heavier over a 2 px line | by eye |
| Months | Three letters ("Jun 2023") | `verify:path` |
| Edges | Headings and paragraphs start on the page's edge or a grid line; the gutter from the screen's edge on a phone | `page-craft.spec.ts` |

- **Only the screen's edge cuts anything off.** A page clips sideways on its outermost element and nowhere inside it, so a tilted paper, a tag or a shadow is always whole. An exception is a frame that is meant to crop, named with its reason in `e2e/support/page-craft.ts`.
- **Neighbours keep clear**: 24 px between words and the object beside them, 8 px between a label and any line, pin or handle.
- **The opening line keeps both its strokes**, green under "BNP Paribas" and the project's under "products of my own.".
- **What no check can see** is walked by eye before a visual change is published: `docs/runbooks/close-inspection.md`.

## Long-form pages

- **One arrangement** (`essay.tsx`, `essay.css`): a chapter's words start on the page's left edge, and the object they are about stands at their right, the same way every time. Under 1025 px the object comes under its words. A chapter without an object is words alone.
- **Few objects.** A page has its opening object and about three more: those that show what the words can't. A point that its own words make has no drawing (Elias, 26 December 2026: "too much happening").
- **A Role story** (`/work/[employer]`): `← Work`, the employer as the `h1`, the role and dates and the summary as the lede, beside its homepage object; its three results in a row; then its chapters. BNP Paribas's opens with the plotter, draws The problems as the price line, and has the flag, the tray of phases and the award. Joveen's has the cutaway, the two cabinets and the five devices; Optegra's the returned passes, the ticket rail and the split test. Small finds sit in the prose.
- **A case study** (`/things-i-make/[slug]`): "← Things I make", the title with the meta, lede, stack and actions beside the project's object, large and working. Threshold's calculator runs the product's own calculation, Argus Risk's numbers show the price they came from and its age, and Flowtime's dial follows the focus slider. The chapters read underneath with the sheet from the project's spec and two more objects. Threshold's working link stays in the body, under "The link is the save file.".
- **Endings**: the next role or project as a **panel** ("Next role" in the role's colour, "Next project" in one dark), then Say hello. The last Role story (Optegra) ends on `← Work`; the last case study (Flowtime) ends on an "All projects" panel to `/things-i-make`.
- Prose is Newsreader 19 px (17 px on a phone) at line height 1.5. No section numbers.

## The Work archive

`/things-i-make` is one page, the archive and the index of Elias's projects (`/work` redirects to it): the `h1` and its note, then every project on a timeline, newest first.

- **The strand** is one thin line that runs from under the title's note, past each year, to every project in turn with a knot at each, and inks in as the page is read. It is a pale hairline, and stays clear of the words.
- **A year** is a plain numeral on the strand and the section's `h2`; project names are `h3`. The year leaves each project's meta line.
- **Every project is an object.** Threshold, Argus Risk and Flowtime are their homepage objects, at the homepage's size, since the case study is where they are large; Home Secretary (a pinned noticeboard), Risk Event Tracker (a request sent and its 201 returned) and Ask Professor Past (an answer written by a quill) have scenes that can be replayed.
- **From 1025 px** the strand drops between each project's words and its object. A year shows its first four projects in full, then hangs the rest in rows of two or three. **Narrower**, the words come first, the object under them, and the strand crosses from side to side between projects.
- **Filters**: with more than ten projects, All, Products, Systems and Experiments appear as keys under the note. A filter keeps the order: projects of other kinds leave, a year with none left leaves with them, and the strand runs through what remains. With ten or fewer there are no filters.

## The Résumé

`/resume`: an A4 sheet of white paper (`#ffffff`, and `#eeede8` in the dark) on the desk, set in Newsreader and Instrument Sans. The name is larger with a cobalt pen line; experience runs down a strand with a knot and a date tag per job; Awards, Skills and Education sit in three columns at the foot and stack on a phone.

- **Each subject's object** sits on the sheet, screen only: each employer's pass hangs from the strand under its date tag, and Threshold's jar, Argus Risk's tags and Flowtime's timer stand beside their projects. Each is a link to its story, named by its subject and outside the Tab order (the text link is the keyboard's stop). The passes are live and drop onto the strand in order; the projects' objects are stills of the real ones. Under a hover, or while its text link has focus, an object lifts or swings. At rest nothing moves.
- **Screen and print share words, order and links, not spacing**: the screen sheet is roomier and slightly taller than A4. In print each project has a knot in its colour in its object's place, "Illustrative" never prints, and the page is one A4 sheet. `pnpm resume:pdf` regenerates `public/Elias-Bennett-Resume.pdf`, held by `verify:resume`.
- From 1100 px the sheet sits off-centre with Download PDF beside it; on a phone it keeps a paper edge and margin in both themes. The page around it takes the header, the page colour and Say hello (without its Résumé link).

## The 404

The `h1`, "This page doesn't exist.", and its line. The **Visitor pass** hangs as the homepage's pass does, at the same sizes, on a lanyard that runs up through the top bar without crossing a word: at the left above the words up to 720 px, its strap at `--strap-x`; in a column at the right from 721 px. It is the Staff pass itself, in 3D and in the hand, on the stock of the visitor's own pass beside Say hello, made out to nobody: "Visitor", the silhouette, the address asked for, struck through and shortened to the pass's text limit, where a name would be, and "Not on file" with no hologram, with "404" in cobalt by its corner. Its back is punched for this month. Under the words the homepage's five sections are a list, each with its small drawing. Without script the pass is named "Visitor. Not on file." and prints no address. There is one pass on the site: a page never draws its own.

## Say hello

The end of every page: the title; the email, large, set to the width of the page on an inner page; then one row: Copy (→ Copied, at one width, selecting the address if the clipboard is refused), Résumé (left out on `/resume`), GitHub and LinkedIn, each a link with a pen stroke. It is the page's last panel, on a ground of its own from edge to edge. On the homepage the visitor's pass hangs from the panel's top edge, above the words on a phone and at the right beside them from 721 px. Under it is London. It is still, and no page has any other footer.

## Share cards and favicon

- **Share cards**: 1200 × 630. The seven inner cards put one large object at the left and the page's words in a column from x 600 (so a centre-square crop keeps the name), "ELIAS BENNETT" at the top of the column; the homepage card keeps its headline at the left from x 80, "ELIAS BENNETT" at its foot, with the BNP Paribas pass hanging at the right. All use Newsreader 400 only and still images only, so the production renderer draws them. Every card is on the page's own near-white with one object, as the site is. Eight cards: the homepage, the three Role stories (their passes), the three case studies (Threshold's jar, Argus Risk's swing tag, Flowtime's timer) and Things I make (all three together); the Résumé and the 404 use the homepage's. Words hold AA. The stills live in `public/share/` with a manifest, taken from the pages by `pnpm share:assets` with the Résumé's, and held fresh by `verify:share-assets`.
- **Favicon**: an outlined Newsreader 18pt SemiBold "E" in cobalt (`#2443d6`) on paper (`#fbfbf9`) with a hairline tile edge (`src/app/icon.svg`), `#8c9eff` on `#0c0f17` in dark, with a 32 px PNG fallback and a 180 px Apple touch icon.

## Tokens

Dark follows the device unless a visitor has chosen. Once script runs, the theme controller decides, and a change crossfades.

| Token | Light | Dark | Role |
|---|---|---|---|
| page | `#f7f7f5` | `#0c0f17` | Page background |
| paper | `#fbfbf9` | `#1a202d` | Cards that follow the theme |
| ink | `#141416` | `#e8e7e3` | Text |
| muted | `#5f5e5a` | `#a2a4a8` | Secondary text |
| hair | ink at 14% | `#dee6f5` at 16% | Hairlines and 1 px outlines (not text) |
| tint | ink at 5% | `#dee6f5` at 7% | Hover fills |
| cobalt | `#2443d6` | `#8c9eff` | The accent |
| green | `#00965e` | `#56c596` | BNP Paribas's green as a mark on the page |
| GitHub year, 0 to 4 | tint, `#a8e6c4`, `#5fcf98`, `#1fae70`, `#00804f` | tint, `#1e5c42`, `#23845a`, `#2fb078`, `#46d996` | Contribution levels |

**The dark page** is a very dark blue, the colour the sky over London at the foot of every page starts from, and not a neutral black. What is nearer is lighter: page, then the page's end (`#131824`), then paper. Text stops at about 90% white. A next-page panel's top edge catches a hairline of light, and the charcoal panel (`CHARCOAL`, story.ts) takes the page's own paper there. White paper and screenshots with a white ground are printed on the pass's stock (`--stock`, `#eeede8`; `--screenshot`), the Résumé's sheet included, except in print and in the larger view, which keep their own white. There is no glow of a picture's colour behind a heading.

**Employer fields** (field, ink): BNP Paribas `#00965e`, `#04140d`; Joveen `#1a1a1f`, `#f4f4f2`; Optegra `#07535b` (or `#006765`), `#f0fbf9` / `#ffffff`. **Project fields**: Threshold `#c58f5e`, `#1a1714`; Argus Risk `#4f86f7`, `#060a14`; Flowtime `#2a211b`, `#ece4d8`. They are data on each Role story and project, worn by the pass's band, the pen strokes, the share cards and the next-page panel, never as a panel behind an object. Lanyards: BNP Paribas `#0b6b47`, Joveen `#2b2b2d`, Optegra `#00aa90`.

**Objects** are drawn in paper and brass with a crisp near-black edge, so the body or the edge holds 3:1 on any field (`--brass` in `tokens.css`; the rest of an object's colours are its own stylesheet's), and are the same in both themes, white paper aside. Every text pair passes WCAG 2.2 AA, measured on the rendered page, on every field and over every glow.

## Colour rules

- **Cobalt** is his own accent: the Résumé's pen line, focus, the Visitor passes' lanyard and "404", and the after side of a comparison on paper.
- **Employer and project colours** are on their objects, the pass's band and lanyard, the path's lines, and the one pen stroke under a link to that subject. They never colour text. They are never a stripe along one edge of a block, or a field behind an object.
- **The opening keeps both strokes**: green for the bank, brown for his own work.
- **GitHub's greens** appear only on the GitHub year.
- **Colour never carries meaning alone**: a bar has its value written, a level has a text alternative, a line has its name beside it.

## Type

- **Newsreader** (variable in weight and optical size) for the opening line, headings, names, figures, ledes, prose, the email and the Résumé's name; **Instrument Sans** for interface text, labels, captions and the rest of the Résumé. Both self-hosted through `next/font` (Newsreader subset by `scripts/subset-newsreader.sh`). No other face loads anywhere.
- **Scale**: one list, in `tokens.css`. Two headings (30 to 38 px, 26 to 30 px), a takeaway (22 to 27 px, the line to read on the way past), an aside (18 to 23 px, the words beside a drawing), a name (20 px), prose (19 px), interface text (16 px), a note (15 px) and a label (13 px). A phone has its own sizes for the same list ("The phone"). The other `--type-*` names say what a text is and point at one of those. A page's own title and the big moment may be larger, fluid from 24 px up.
- **Print on an object** is drawn to the object, in its own unit, so it may be any size from the floor up. `verify:type-scale` reads every size, in `font-size` and in the `font` shorthand, and names the stylesheets that draw objects.
- **One floor.** Nothing a visitor reads is smaller than 13 px: on the page, printed on a pass, on an object or in a drawn back. A drawing hidden from assistive technology behind a named link, such as a Résumé object drawn at its rail's size, is a picture: its print is part of the picture, as the Résumé prototype's stills were.
- **Figures** are lining and tabular wherever they are compared or roll.
- **No italics for emphasis and no uppercase display.** Emphasis is colour or the pen underline.
- **Lines of parts** (a role and its dates) are `DotLine`: they wrap between parts, and the dot goes with the break. A date stays whole.

## Motion

- **Easings**: `--out: cubic-bezier(.22, 1, .36, 1)` for things that settle, `--spring: cubic-bezier(.3, 1.5, .4, 1)` for things that swing; the passes' handling uses the spring module (`components/site/spring.ts`, held by `verify:springs`).
- **Every object builds once, as you scroll** (Elias, 27 December 2026: "everything needs motion and assembly when I scroll but not as excessive as it was before", with the scarf as his example). An object comes together from its own pieces, in its own place and at its own size, between a little of it showing and its middle standing over the window's. What is built stays built: scrolled back, nothing is undone, and once whole nothing of it listens to the scroll any more.
- **What keeps it calm**: pieces start a short way off (tens of pixels, nearer on a phone) and overlap, each on its way before the last is still; the page is never held, the object never grows past its place, and no words wait for it. An object in view when the page opens is whole, and so is one that a link or a search lands on. A hand or keyboard focus brings it whole at once.
- **Where the builds live**: the crafted objects each have one (`plotter-sheet-build.ts` and its like), every other drawing is a line or two in the table in `object-builds.ts`, and the scarf and BNP Paribas's price line keep to the scroll exactly. All of them run on `assembly-engine.ts`.
- **It flows, it never falls** (Elias, 25 December 2026): a piece travels on one continuous curve from where it starts to where it rests, never in legs. Everything eases out of rest and into it: no bounce, overshoot, knock, flicker or full spin, and nothing arrives from above under its own weight. A build follows the scroll a little behind and at no more than a set speed (`FOLLOWS` and `MOST`, assembly-engine.ts), so a thumb's stops and starts don't show. Swinging is kept for what really hangs, the passes, and for what a hand has just moved.
- **Nothing is painted by the scroll**: what moves with the page may only move, turn, scale or fade, as a native animation, and a shadow keeps its resting shape. Code, canvases and pictures are made ready once the page has settled (`ahead.ts`), not as the object comes near.
- **Nothing holds the screen.**
- **An object** holds still once it is whole, until it is worked or turned over; the turn plays the subject's own reveal.
- **The passes** sway once on arrival, where they hang, and swing, tug and turn on a spring when handled.
- **Nothing runs on its own** once it has arrived.
- **Figures** arrive once, in their own unit, and never roll. The simulation is plotted as its sheet is scrolled to; after that it runs only when Run again is pressed, and a screen reader is told each settled run.
- **Larger views**: a photo or illustration that opens larger grows from where it sits into a modal view and returns there ([#471](https://github.com/3ixas/eliasb.dev/issues/471)).
- **Between pages** only the title is carried across: a pass's employer, or a project's name on the homepage or in a next-page panel, becomes its page's title in under 300 ms, and at once with reduced motion (`transitions.css`). Everything else changes at once, and the page that opens plays its own arrival. Browser Back keeps native history.
- **Theme changes** crossfade over 0.3 s.
- **Reduced motion** shows every end state from the first frame: nothing comes in, swings or draws; the passes hang still and turn at once; finds still work. Content never waits for motion.

## Craft bar

What holds the finish in place. Each rule is checked by a gate, or by hand where feel is the point.

- **Largest paint**: the homepage's largest text paints with the first frame, and changes are measured against production, both built and measured in turn in the same job (`.github/workflows/lighthouse.yml`, by hand). The drawn design starts later than the one before it, which Elias accepted on 25 December 2026; from its release on, no change makes it slower.
- **Layout shift**: at most 0.01 over a first visit, scrolled to the bottom and back, at 390 and 1440 px, on every route the build reaches; the pass's arrival included.
- **Resize**: any layout measured in script gives the same answer on a second call. Every page with script-measured layout is checked by changing the viewport height 25 times while scrolling, in Chromium and WebKit, as a phone's toolbar does.
- **Reduced motion**: every scene, object and find has an end-state check.
- **Forced colours**: each surface keeps its data and drawings (bars, ticks, strands and knots take the text and highlight colours) and the passes keep the colours they were drawn in; checked per surface.
- **JavaScript size**: a route fails `check:built` when its gzipped scripts grow more than 10% over `scripts/js-budget.json`, and so does the pass's scene chunk. The baselines were re-measured when the handled pass was built (Take D 3), set per route as each was built, and measured whole at Close-out; raising them is Elias's decision, and so is raising a route's first-load limit (`scripts/verify-release.mjs`).
- **Spacing, type, feedback, press and focus** are the values in this file; `verify:craft` and `verify:type-scale` read the CSS for them.
- **The component checkpoint**: each shared part is the same on every route, in both themes, at 390 and 1440 px, across its variants, hover, press, focus and keyboard use.
- **States**: every fallback, slow and fast loading, the 404 and the clipboard refusal are complete, and none flashes an indicator.
- **Worst-case data** goes through the real boundaries and is kept as a fixture.
- **A real iPhone** at each sign-off: Elias tries each surface's preview on his phone before approving it.
- **Motion specs pause and seek.** They never wait out a transition, and never read animated or lazily laid-out state once straight after loading.

## Accessibility

- **One `h1` per page**: the opening line on the homepage, the title elsewhere. Section headings are `h2`; a name inside a section is `h3`. On the archive, years are `h2` and projects `h3`.
- **Every drawing has its content as text.** A pass's accessible name is its print, and its back has a description. A scene, a figure and a drawn back each have a description in the copy deck's words. A screen reader is told what changes (a run settled, a flag switched, a day chosen) in the deck's words.
- **Objects**: pressing one opens its drawn back, its name turns to the way back, the front goes inert, and Escape turns it back and returns focus. Finds work from keys: a press with Enter, a hold with Enter as a toggle, a drag with the arrow keys, Home and End.
- **Keyboard**: everything that can be pressed is reachable in reading order, and focus is always visible.
- **Forced colours**: see "Craft bar". The GitHub year keeps its five levels with a hairline on each cell.
- **The GitHub year is exempt from the 44 px target rule.** Its day cells are about 10 px because it is an information-only grid drawn as GitHub draws it, reachable as one named picture ([#533](https://github.com/3ixas/eliasb.dev/issues/533) D4).
- **The standing checks** hold: the skip link, content in the server HTML and complete without script, axe, AA contrast, 3:1 focus rings and marks, external links marked `↗` that open in a new tab, the theme rules, and each page's title, description and social image.
- **Overflow**: nothing scrolls sideways from 320 to 1440 px except the GitHub year on a phone, which scrolls inside itself. No state widens the page. 200% zoom holds.
