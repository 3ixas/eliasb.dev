# DESIGN.md: objects on a quiet page

The design contract for all of eliasb.dev: the homepage, the shell (header, theme and Say hello), the Role stories, the Case studies, the Work archive, the Résumé, the 404 and the share cards. It is the only live design reference. When this file and anything else disagree, a prototype included, this file wins.

**Where it stands.** Live since 26 December 2026. It replaced passes and pictures (`history/PASSES-AND-PICTURES.md`).

**Keeping it current.** A tweak edits this file in place, in the same pull request as the change. A new direction first copies this file into `history/` with a superseded note at the top, then rewrites it. The directions it replaced are in `history/`: passes and pictures (`PASSES-AND-PICTURES.md`), passes and panels (`PASSES-AND-PANELS.md`), the quiet index (`QUIET-INDEX.md`), the Stretch direction (`STRETCH.md`), the Board (`BOARD.md`) and the Cabinet of Curiosities (`SELECTED-DIRECTION.md`).

**Where it comes from.** Elias chose it between 14 and 24 December 2026, on boards and on the preview ([Map: the work, running](https://github.com/3ixas/eliasb.dev/issues/651)). It keeps the Staff pass, the stories and the words of passes and pictures, and takes away the coloured fields: each subject is one real object on the page. The record, with its boards and screenshots, stays on the branch `prototype/calm-climb` ([CLIMB.md](https://github.com/3ixas/eliasb.dev/blob/prototype/calm-climb/docs/review/2026-12-14-calm-climb/CLIMB.md)). Rules from earlier directions carry no weight unless they are restated here.

**References.** The prototypes of passes and pictures, kept for the parts that came from them; where the built page differs, the page and this file win. Each folder holds the page, its CSS and script, and a `NOTES.md` or record of what was decided and measured. Serve the repository root with a static server (`python3 -m http.server`) and open a page; each takes `?still` and `?theme=light|dark`. Each round kept only its final, so links to other takes and to a round's own index lead nowhere.

| Surface | Reference |
|---|---|
| Homepage, BNP Paribas Role story, the Staff pass, header, section headings, scroll assembly | `docs/review/2026-12-04-takes/take-d/` (`index.html`, `bnp.html`, `take.css`, `take.js`, `pass3d/`; the pass's source and its diff against the site in `pass3d-src/`), with `shared/`; the record is `CLIMB.md` |
| Joveen and Optegra Role stories; Threshold, Argus Risk and Flowtime case studies | `docs/review/2026-12-06-stories/final/` with `shared-stories/` |
| Work archive (`/things-i-make`) | `docs/review/2026-12-07-archive/final/` (`scale.html` is the 14-entry layout test), with `shared/` |
| Say hello, the 404, share cards | `docs/review/2026-12-07-endings/final/` (`hello/`, `404/`, `cards/`: the eight stills, their HTML in `cards/src/`, and `index.html` beside today's cards in `../cards/held/`) |
| Résumé | `docs/review/2026-12-07-resume/final/` (the PDF design in `pdf/final.pdf`) |

**Words** come only from the signed-off copy deck, `docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md` ([#594](https://github.com/3ixas/eliasb.dev/issues/594)). Its rows are in `docs/content/redesign-copy.md`, which `verify:copy` reads, and every surface is on in `scripts/copy-surfaces.mjs`, so the gate fails both ways: a visitor-facing string missing from the deck, and a deck line that has left the source. Where a prototype's wording differs from the deck, the deck wins. **Acceptance criteria** are in the build tickets under [What are the build slices, and in what order?](https://github.com/3ixas/eliasb.dev/issues/593); there is no build spec. The passes and panels specs in `docs/specs/` are history. Terms follow `GLOSSARY.md`.

## Principle

The product is Elias. A visitor stays for a few seconds, scans and scrolls, and should leave thinking that the site looks amazing, that he does, and that they should hire him. No line asks for work.

The page is near-white, set large, and quiet. On it lie real, beautifully made **objects**, one a subject, each doing what the subject does. The first screen is the opening line and the current **Staff pass** on its lanyard; one big moment follows, **the path**, which shows how fast he learns; then the work.

## Qualities

Every surface is judged against these six ([#585](https://github.com/3ixas/eliasb.dev/issues/585)).

1. **The work performs.** A subject demonstrates itself: the plotter draws the pricing paths, Flowtime's timer follows the focus.
2. **Objects are real.** Drawn with weight, light and material, whole on the page with their own shadow, and never in a coloured box.
3. **Things worth handling.** The passes, the jar, the tags, the timer and the weight stack answer a hand; smaller finds sit in the prose of the stories.
4. **Choreographed scroll.** How things arrive as the page scrolls is part of the look, and it is smooth or it is not there. The path is the one place that takes the screen.
5. **Objects do the talking.** They carry the page in staggered, off-centre arrangements, with few words in support.
6. **Calm ground, something going on.** A quiet page colour, colour that is neither dull nor harsh, and never an empty stretch.

## What this design avoids

1. Ruled indexes and ledger lists.
2. Figures as big bare numerals over labels, and spec-sheet framing.
3. Stark single-typeface fields.
4. Harsh saturated colour, and dull colour.
5. Coloured panels behind the work, and pills round every control.
6. Any second takeover beside the path.
7. Things too big. An object stays inside the text's column on a phone with the page showing round it, and type is no larger than it needs to lead: homepage headings 36 to 64 px, the GitHub year's figure 80 to 112 px, the address 52 px at most (Elias, 25 December 2026: "a lot of space to breathe").

## Hard gates

These hold whatever the design does, and a change that fails one is not finished: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion and forced colours (see "Craft bar" and "Accessibility"). Words, facts and claims change only with Elias.

## Layout

- **The page**: `max-width: 1216px` (`--frame`), with gutters of `clamp(20px, 3.8vw, 48px)` (`--gutter`). Prose keeps a measure of 640 px or less; objects are placed off-centre in the frame.
- **Breakpoints.** Three for the site, each written as the prototype writes it:
  - **Wide, from 1025 px** (`min-width: 1025px`; narrow is `max-width: 1024px`): objects and their words sit side by side in the gallery's stagger, and the archive hangs busy years in rows. At 1024 px and under, a subject's words come first with its object under them, and openings stack.
  - **Tablet, under 900 px** (`max-width: 899px`): the case studies' openings change their columns.
  - **Phone, 720 px and under** (`max-width: 720px`): 20 px gutters, and the header leaves "Things I make" to the page.
  A part may add a width of its own where its content needs one, named here when it shapes a page: the Résumé sheet off-centre from 1100 px and its phone layout under 760 px, a case study's opening words stacking between 900 and 1100 px. Smaller fixes (the opening line's underlined phrases wrapping under 360 px) stay local to their part.
- **Sections** open with a section heading (below) and share one distance between them (`--section-gap`, 144 to 176 px). Inside one, two subjects stand `--subject-gap` apart (120 to 144 px), an object and its words `--inside-gap` (32 to 40 px), and a heading 16 px above what it names. Empty space is what stops two things competing, so a page that feels crowded gets more of it before anything is made louder (Elias, 25 December 2026).
- **Length**: no fixed limit, but a screen has to earn its place. The homepage scrolls for about 22 screens at 1440 × 900 and 21 at 390 × 844, of which the opening and the path take about 8. Without its holds (reduced motion) it is about 13.9 and 18, which `homepage-signoff.spec.ts` keeps.

## Section headings

A section opens with its `h2` in Newsreader. Every one has a small drawing of its own beside it, on every page, as the sign that a new part starts (Elias, 25 December 2026); the Résumé, a printed document, has none. A cobalt line under the drawing marks the chapter being read. A heading assembles as it arrives. Notes under a heading appear only where the copy deck keeps them.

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
4. **Work**: BNP Paribas, Joveen and Optegra, a staggered gallery. BNP Paribas is first and has the most room.
5. **Things I make**: Threshold, Argus Risk and Flowtime; the other three projects as rows with a thumbnail, newest first; then the archive link with the true count.
6. **Where I'm headed**: one line, then the three things he is working towards, beside the three ends of a rope. The phrase to remember in each is a button that draws its cord out of the lay. It says what he wants to get better at, and never what he has done, which the path has told. Its anchor stays `#how-i-work`.
7. **Off the clock**: a still life. The training week is a weight stack whose plates are the days, with the pin in today's; beside it the running photo (it opens larger), the book, the film, and this week in history on a tear-off calendar. Under them GitHub's year is a knitted scarf, one stitch a day, with what he is building now. Every item is live with a fallback, and stale data says where and when it is from. Where the scarf can't be drawn (no script, no WebGL), the year is plain squares.
8. **Say hello**, with the **visitor's pass** beside it: printed as the Staff pass is, with which visitor this is where the counter answers. London closes the page.

Anchors stay `#work`, `#things-i-make`, `#how-i-work`, `#off-the-clock` and `#say-hello`; each employer in Work keeps its slug as its id.

### Read at a glance

Most visitors open the site, scan and scroll on, so every page is made for a few seconds (Elias, 24 December 2026).

- **The takeaway is on the first screen.** The homepage says how fast he got here; a Role story gives its three results under its lede, before anything has to be scrolled.
- **Bold leads and headings carry the point**, so a page read by them alone still says it. No paragraph runs past 35 words, and nothing is said twice on a page.
- **One thing is emphasised a paragraph, and one is loud a screen**: the fact to remember, what he built or what changed, said first where it can be. It is in ink at 500 against softer words, about as strong as the path's ruler: seen without looking for it, and never competing. A figure keeps its meaning inside the emphasis. Adjectives and skill names never get it, and a heading already large needs none beside it. Read on their own, the emphasised words still tell his story (Elias, 24 December 2026).
- **Short forms** live in `src/content/stretch/glance.ts`. They cut words and never add a fact.
- **A hold is only as long as its scene needs.** An empty shelf says nothing.
- **Every employer and project in the homepage's gallery has its object.** BNP Paribas's is the plotter sheet, the one its story opens with.

## The path

The homepage holds under the opening (8.1 screens with it, 7.7 on a phone) while the scroll draws Elias's working life to scale, as one line that branches with each thing he took on. It is the page's one takeover, and the one place that may be.

- **What it says**: how fast he learns. Everything in it is real: the dates are the Role stories', each line's length is its true length, and `verify:path` checks both.
- **In order**: a caption a beat, with what that step led to beside it, as large as the page allows, out of the line's tip and back into it; then a row a line, each leading to its story; then the lines gather into the two he follows now, the bank's and his own, each ending at what he does there today.
- **The line's colours**: marketing in the soft ink, Joveen in ink, the bank in green, his own work in brown. An ended job's line goes on, thin and faint. The opening's two pen strokes are in the bank's green and the brown.
- **The time scale** runs along the foot: a rule of months with its years, in ink as far as the story has got and faint from there to today. A stem drops to it from the lines' tips, and the month they have reached stands there in the page's boldest small type. A caption that names a month comes in that month.
- **The scroll is the only clock.** It runs both ways and stops when the visitor does. Nothing plays by itself.
- **Smooth before anything else.** An effect that can't glide on a phone is made simpler or taken out. Each line is filled as one shape, never stroked piece by piece; words have their resting width before they move; the turn to the rows and the gathering take twice the scroll of the other beats (`PACE`, path-model.ts); and only the objects near the screen hold running animations (assembly-engine.ts).
- **Focus** on a row takes the page to where the rows stand. What is not shown takes no press.
- **Still** (reduced motion, or a screen under 600 px tall): nothing holds. The captions, the finished drawing, the rows and what he does now stand in order.

## The price line

BNP Paribas's Role story draws "The problems" as one green line, from the market data to one price, and each thing Elias worked on stands where it belongs along it (`price-line.tsx`).

- **What it says**: what he does at the bank. It never teaches a visitor about options or shows a price in pounds: the simulation is where he works, and he is the subject.
- **What stands along it**: the files through the loaders, the file the line no longer goes through, his code as one of around 70 projects, then the same paths on CPU and GPU, which come to one price. Its words are the story's own.
- **Drawn by the scroll with nothing to compute**: the drawing never moves. A sheet of the page's colour stands over the foot of the screen and the drawing scrolls out from under it, both ways. With reduced motion it is whole.
- **Two cuts**: beside its words from 1025 px, and running down beside them under that.

## Finds

- **Small finds** sit in the prose and beside the objects, each answering to its own gesture (press, hold or drag), and no two on a page alike: the pencil that writes Threshold's PRD line, the rope's phrases, the weight stack's pin, the calendar's leaf, and the finds in the Role stories and case studies.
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
- **In 3D** where the browser has WebGL 2 on a graphics chip and motion is on; otherwise the **flat pass**, the same print and back in the same box, which turns and switches the theme the same way. The flat pass stays in the page for the pass's accessible name and takes no press while the 3D one shows, and shows if the scene fails, is lost or takes more than 5 s. The scene loads right after the first paint.
- **One input and spring module** drives every pass: `parts/press.ts` reads every press, and `spring.ts` springs the flat pass home. They let a vertical swipe scroll (`touch-action: pan-y`), and so does Optegra's magnifying glass, which is held by the same rule (`HAND_HELD`). Whose a touch is, is settled by its first move: Safari on iOS asks once, and only if the touch's `touchstart` met a listener that is not passive, so `press.ts` never registers a passive one (`e2e/support/finger.ts` plays Safari's rule).

## The header (every page)

At the top of the page, and it scrolls away with it. The name in Newsreader 500 at 20 px, a link to the homepage; then Work, Things I make and Say hello (on a phone, Work and Say hello) in a navigation landmark. It needs no script. On an inner page the links go to the homepage's sections.

**The end of every page** is London as it is now (`site-foot.tsx`). A skyline stands along the bottom edge under a sky the colour of the hour there, from the real sunrise and sunset of the day (`london-sky.ts`, checked by `scripts/verify-london-sky.mjs`), with "It's 14:05 here in London" on it. Its windows come on at dusk. The sky never follows the theme, only the clock (Elias, 25 December 2026). It repeats nothing from the header.

- **Eclipse**: the sun by day and a crescent moon by night, where London's hour has it in that sky: gold or pale whatever the theme, with no ground at rest, and it keeps its focus ring. Pressing it switches the theme and leaves the sky alone. Pulling the pass down is a second way to switch.
- **Arrival on load**: only the pass moves, dropping onto its lanyard. The words are there with the first frame, so the page can be read at once, with no layout shift. The content is in the HTML throughout.

## Controls

| Control | Spec |
|---|---|
| Button | One button everywhere (`shared.css`): 44 px tall, 12 px corners, 18 px side padding, Instrument Sans 16 px / 500, a 1 px edge. A changing label (Copy → Copied) keeps the longer word's width, with zero shift |
| Link that leads on | The way back, "The … story", "Everything I've built": Instrument Sans 16 px / 500 with one stroke of a pen under it |
| Row | Things I make's other projects: thumbnail, name, line and arrow; the whole row takes the tint on hover |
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
| Corners | 12 px (`--r-small`) on boxes, pictures and buttons; 6 px (`--r-thumb`) on thumbnails and small controls. Drawn objects (paper, card, wood, steel) keep the corners they are drawn with | `page-craft.spec.ts` |
| Buttons, links that lead on, the opening's lede and its line of facts | `shared.css`, the last cascade layer, so no page's sheet can draw another | `page-craft.spec.ts` |
| Facts with a dot between them | `DotLine` (`parts/dot-line.tsx`); never a dot typed in a string on the page | `page-craft.spec.ts` |
| The way back, the next page's panel | `StoryBack` and `NextPanel` (`story-parts.tsx`), on Role stories and case studies alike | `page-craft.spec.ts` |
| Run again and New event | On the left edge of their object, 32 px under what it shows. An object whose box keeps empty room under its drawing says how much with `--foot` | side: `page-craft.spec.ts`; distance: by eye |
| A project's object | The same jar, tags and timer wherever the project is shown. The Résumé's are stills of them (`public/work/objects`, `pnpm share:assets`), taken again when an object changes | by eye |
| Months | Three letters ("Jun 2023"), on the path's ruler too | `verify:path` |
| Edges | Headings and paragraphs start on the page's edge or a grid line; 20 px from the screen's edge on a phone | `page-craft.spec.ts` |

- **Only the screen's edge cuts anything off.** A page clips sideways on its outermost element and nowhere inside it, so a tilted paper, a tag or a shadow is always whole. An exception is a frame that is meant to crop, named with its reason in `e2e/support/page-craft.ts`.
- **Neighbours keep clear**: 24 px between words and the object beside them, 8 px between a label and any line, pin or handle.
- **The opening line keeps both its strokes**, green under "BNP Paribas" and the project's under "products of my own.".
- **What no check can see** is walked by eye before a visual change is published: `docs/runbooks/close-inspection.md`.

## Long-form pages

- **A Role story** (`/work/[employer]`): `← Work`, the employer as the `h1`, the role and dates, the summary as the lede, and that employer's Staff pass hanging beside them, handled as on the homepage. No banner, evidence strip or chapter rail. The chapters keep their order and titles in narrow, off-centre prose that alternates sides with drawn objects. Every number in its evidence is drawn once, in its own unit and to scale, with its scale caption. Its three results stand under the lede. BNP Paribas's opens with the plotter and draws The problems as the price line. Small finds sit in the prose.
- **A case study** (`/things-i-make/[slug]`): "← Things I make", the title with the meta, lede, stack chips and actions beside the project's object, large and working. On a phone the words come first. Threshold's calculator runs the product's own calculation, Argus Risk's numbers show the price they came from and its age, and Flowtime's dial follows the focus slider. The chapters read underneath with a few drawn objects; a sentence can set the opening object to the state it describes, with "Back to {chapter}" to return. Threshold's working link stays in the body, under "The link is the save file.".
- **Endings**: the next role or project as a **panel** ("Next role" in the role's colour, "Next project" in one dark), then Say hello. The last Role story (Optegra) ends on `← Work`; the last case study (Flowtime) ends on an "All projects" panel to `/things-i-make`.
- Prose is Newsreader 19 px (18 px under 720 px) at line height 1.5. No section numbers.

## The Work archive

`/things-i-make` is one page, the archive and the index of Elias's projects (`/work` redirects to it): the `h1` and its note, then every project on a timeline, newest first.

- **The strand** is one thin line that runs from under the title's note, past each year, to every project in turn with a knot at each, and inks in as the page is read. It stays clear of the words.
- **A year** is a plain numeral on the strand and the section's `h2`; project names are `h3`. The year leaves each project's meta line.
- **Every project is an object** that arrives in its own way. Threshold, Argus Risk and Flowtime are their homepage objects; Home Secretary (a pinned noticeboard), Risk Event Tracker (a request sent and its 201 returned) and Ask Professor Past (an answer written by a quill) have scenes that can be replayed.
- **From 1025 px** the strand drops between each project's words and its object. A year shows its first four projects in full, then hangs the rest in rows of two or three. **Narrower**, the words come first, the object under them, and the strand crosses from side to side between projects.
- **Filters**: with more than ten projects, All, Products, Systems and Experiments appear as keys under the note. A filter keeps the order: projects of other kinds leave, a year with none left leaves with them, and the strand runs through what remains. With ten or fewer there are no filters.

## The Résumé

`/resume`: an A4 sheet of white paper (`#ffffff`) on the desk, in both themes, set in Newsreader and Instrument Sans. The name is larger with a cobalt pen line; experience runs down a strand with a knot and a date tag per job; Awards, Skills and Education sit in three columns at the foot and stack on a phone.

- **Each subject's object** sits on the sheet, screen only: each employer's pass hangs from the strand under its date tag, and Threshold's jar, Argus Risk's tags and Flowtime's timer stand beside their projects. Each is a link to its story, named by its subject and outside the Tab order (the text link is the keyboard's stop). The passes are live and drop onto the strand in order; the projects' objects are stills of the real ones. Under a hover, or while its text link has focus, an object lifts or swings. At rest nothing moves.
- **Screen and print share words, order and links, not spacing**: the screen sheet is roomier and slightly taller than A4. In print each project has a knot in its colour in its object's place, "Illustrative" never prints, and the page is one A4 sheet. `pnpm resume:pdf` regenerates `public/Elias-Bennett-Resume.pdf`, held by `verify:resume`.
- From 1100 px the sheet sits off-centre with Download PDF beside it; on a phone it keeps a paper edge and margin in both themes. The page around it takes the header, the page colour and Say hello (without its Résumé link).

## The 404

The `h1`, "This page doesn't exist.", and its line. The **Visitor pass** hangs as the homepage's pass does, at the same sizes, on a lanyard that runs up through the top bar without crossing a word: at the left above the words up to 720 px, its strap at `--strap-x`; in a column at the right from 721 px. It is the Staff pass itself, in 3D and in the hand, on the stock of the visitor's own pass beside Say hello, made out to nobody: "Visitor", the silhouette, the address asked for, struck through and shortened to the pass's text limit, where a name would be, and "Not on file" with no hologram, with "404" in cobalt by its corner. Its back is punched for this month. Under the words the homepage's five sections are a list, each with its small drawing. Without script the pass is named "Visitor. Not on file." and prints no address. There is one pass on the site: a page never draws its own.

## Say hello

The end of every page: the title; the email, large, set to the width of the page on an inner page; then one row: Copy (→ Copied, at one width, selecting the address if the clipboard is refused), Résumé (left out on `/resume`), GitHub and LinkedIn, each a link with a pen stroke. It is the page's last panel, on a ground of its own from edge to edge. On the homepage the visitor's pass hangs from the panel's top edge, above the words on a phone and at the right beside them from 721 px. Under it is London. It is still, and no page has any other footer.

## Share cards and favicon

- **Share cards**: 1200 × 630. The seven inner cards put one large object at the left and the page's words in a column from x 600 (so a centre-square crop keeps the name), "ELIAS BENNETT" at the top of the column; the homepage card keeps its headline at the left from x 80, "ELIAS BENNETT" at its foot, with the BNP Paribas pass hanging at the right. All use Newsreader 400 only and still images only, so the production renderer draws them. Every card is on the page's own near-white with one object, as the site is. Eight cards: the homepage, the three Role stories (their passes), the three case studies (Threshold's jar, Argus Risk's swing tag, Flowtime's timer) and Things I make (all three together); the Résumé and the 404 use the homepage's. Words hold AA. The stills live in `public/share/` with a manifest, taken from the pages by `pnpm share:assets` with the Résumé's, and held fresh by `verify:share-assets`.
- **Favicon**: an outlined Newsreader 18pt SemiBold "E" in cobalt (`#2443d6`) on paper (`#fbfbf9`) with a hairline tile edge (`src/app/icon.svg`), `#8c9eff` on `#0d0d0f` in dark, with a 32 px PNG fallback and a 180 px Apple touch icon.

## Tokens

Dark follows the device unless a visitor has chosen. Once script runs, the theme controller decides, and a change crossfades.

| Token | Light | Dark | Role |
|---|---|---|---|
| page | `#f7f7f5` | `#0d0d0f` | Page background |
| paper | `#fbfbf9` | `#19191c` | Cards that follow the theme |
| ink | `#141416` | `#f0efeb` | Text |
| muted | `#5f5e5a` | `#a3a29c` | Secondary text |
| hair | ink at 14% | ink at 16% | Hairlines and 1 px outlines (not text) |
| tint | ink at 5% | ink at 7% | Hover fills |
| cobalt | `#2443d6` | `#8c9eff` | The accent |
| green | `#00965e` | `#3ecf8e` | BNP Paribas's green as a mark on the page |
| GitHub year, 0 to 4 | tint, `#a8e6c4`, `#5fcf98`, `#1fae70`, `#00804f` | tint, `#1e5c42`, `#23845a`, `#2fb078`, `#46d996` | Contribution levels |

**Employer fields** (field, ink): BNP Paribas `#00965e`, `#04140d`; Joveen `#1a1a1f`, `#f4f4f2`; Optegra `#07535b` (or `#006765`), `#f0fbf9` / `#ffffff`. **Project fields**: Threshold `#c58f5e`, `#1a1714`; Argus Risk `#4f86f7`, `#060a14`; Flowtime `#2a211b`, `#ece4d8`. They are data on each Role story and project, worn by the pass's band, the pen strokes, the share cards and the next-page panel, never as a panel behind an object. Lanyards: BNP Paribas `#0b6b47`, Joveen `#2b2b2d`, Optegra `#00aa90`.

**Objects** are drawn in paper and brass with a crisp near-black edge, so the body or the edge holds 3:1 on any field (`--brass` in `tokens.css`; the rest of an object's colours are its own stylesheet's), and are the same in both themes. Every text pair passes WCAG 2.2 AA, measured on the rendered page, on every field and over every glow.

## Colour rules

- **Cobalt** is his own accent: the current chapter's line, the Résumé's pen line, focus, the Visitor passes' lanyard and "404", and the after side of a comparison on paper.
- **Employer and project colours** are on their objects, the pass's band and lanyard, the path's lines, the rope's strands, and the one pen stroke under a link to that subject. As text they appear only where the path names "At BNP Paribas" and "In my own time", in tones that hold 4.5:1 in each theme. They are never a stripe along one edge of a block, or a field behind an object.
- **The opening keeps both strokes**: green for the bank, brown for his own work.
- **GitHub's greens** appear only on the GitHub year.
- **Colour never carries meaning alone**: a bar has its value written, a level has a text alternative, a line has its name beside it.

## Type

- **Newsreader** (variable in weight and optical size) for the opening line, headings, names, figures, ledes, prose, the email and the Résumé's name; **Instrument Sans** for interface text, labels, captions and the rest of the Résumé. Both self-hosted through `next/font` (Newsreader subset by `scripts/subset-newsreader.sh`). No other face loads anywhere.
- **Scale**: one list, in `tokens.css`. Two headings (30 to 38 px, 26 to 30 px), a takeaway (22 to 27 px, the line to read on the way past), an aside (18 to 23 px, the words beside a drawing), a name (20 px), prose (19 px at every width), interface text (16 px), a note (15 px) and a label (13 px). The other `--type-*` names say what a text is and point at one of those. A page's own title and the big moment may be larger, fluid from 24 px up.
- **Print on an object** is drawn to the object, in its own unit, so it may be any size from the floor up. `verify:type-scale` reads every size, in `font-size` and in the `font` shorthand, and names the stylesheets that draw objects.
- **One floor.** Nothing a visitor reads is smaller than 13 px: on the page, printed on a pass, on an object or in a drawn back. A drawing hidden from assistive technology behind a named link, such as a Résumé object drawn at its rail's size, is a picture: its print is part of the picture, as the Résumé prototype's stills were.
- **Figures** are lining and tabular wherever they are compared or roll.
- **No italics for emphasis and no uppercase display.** Emphasis is colour or the pen underline.
- **Lines of parts** (a role and its dates) are `DotLine`: they wrap between parts, and the dot goes with the break. A date stays whole.

## Motion

- **Easings**: `--out: cubic-bezier(.22, 1, .36, 1)` for things that settle, `--spring: cubic-bezier(.3, 1.5, .4, 1)` for things that swing; the passes' handling uses the spring module (`components/site/spring.ts`, held by `verify:springs`).
- **Scroll assembly**: each object comes together in its own way, driven by the scroll rather than a timer, and spends the climb from its first edge showing to well above the middle of the screen on it. It starts as it comes into view and never waits and then rushes (Elias, 25 December 2026): the rope is capped at 0.4 of its build a second (`PACE`, rope-state.ts), however fast the page is flung. Something with more to show than that stretch gives, such as the training week or Give AI work phases, stands still in view while it builds (`data-stay`), with its section's heading over it, so nothing assembles off screen or in a rush. Headings, the rope, Off the clock and the archive's strand assemble too. What has assembled stays whole.
- **It flows, it never falls** (Elias, 25 December 2026): a piece travels on one continuous curve from where it starts to where it rests, with its slide, its drop and its turn happening together, and never in legs. The next piece is already on its way as the last one lands. Everything eases out of rest and into it: no bounce, overshoot, knock, flicker or full spin, and nothing arrives from above under its own weight. The build follows the scroll a little behind and at no more than a set speed (`FOLLOWS` and `MOST`, assembly-engine.ts), so a thumb's stops and starts don't show and what is on its way glides home. An object built by its stylesheet has its parts' stretches lengthened and eased for it (`flowing`, scroll-bake.ts). Swinging is kept for what really hangs, the passes, and for what a hand has just moved.
- **Nothing is painted by the scroll**: what builds as the page moves may only move, turn, scale or fade. Each object whose stylesheet builds it from `--a` is posed once while the page is still, and what its parts do is played as native animations (`scroll-bake.ts`, on the assembly engine). A wipe comes in as a fade, a shadow keeps its resting shape, and a drawing whose shapes would move inside one `<svg>` is split into a drawing for each part, or rises whole. Code, canvases and pictures are made ready once the page has settled (`ahead.ts`), not as the object comes near, which is just as the one before it leaves.
- **The path** is the only thing that holds the screen (see "The path").
- **An object** holds still once it is whole, until it is worked or turned over; the turn plays the subject's own reveal.
- **The passes** drop onto their lanyards on arrival, and swing, tug and turn on a spring when handled.
- **Nothing runs on its own** once it has arrived.
- **Figures** arrive once, in their own unit, and never roll. The simulation runs as its sheet is scrolled to; after that it moves only when Run again is pressed, and a screen reader is told each settled run.
- **Larger views**: a photo or illustration that opens larger grows from where it sits into a modal view and returns there ([#471](https://github.com/3ixas/eliasb.dev/issues/471)).
- **Between pages** only the title is carried across: a pass's employer, or a project's name on the homepage or in a next-page panel, becomes its page's title in under 300 ms, and at once with reduced motion (`transitions.css`). Everything else changes at once, and the page that opens plays its own arrival. Browser Back keeps native history.
- **Theme changes** crossfade over 0.3 s.
- **Reduced motion** shows every end state from the first frame: nothing assembles, holds, swings or draws; the passes hang still and turn at once; finds still work. Content never waits for motion.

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
