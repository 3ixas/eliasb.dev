# DESIGN.md: passes and pictures

The design contract for all of eliasb.dev: the homepage, the shell (header, theme and Say hello), the Role stories, the Case studies, the Work archive, the Résumé, the 404 and the share cards. It is the only live design reference. When this file and anything else disagree, a prototype included, this file wins.

**On `main`.** Passes and pictures was built slice by slice on `integration/passes-and-pictures` and reached `main` whole when Close-out ([#608](https://github.com/3ixas/eliasb.dev/issues/608)) merged that branch, so production never showed half of it and half of passes and panels (`history/PASSES-AND-PANELS.md`). Close-out deleted the passes and panels parts this build replaced, and `verify:retired` bans their names.

**Keeping it current.** A tweak edits this file in place, in the same pull request as the change. A new direction first copies this file into `history/` with a superseded note at the top, then rewrites it. The directions it replaced are in `history/`: passes and panels (`PASSES-AND-PANELS.md`), the quiet index (`QUIET-INDEX.md`), the Stretch direction (`STRETCH.md`), the Board (`BOARD.md`) and the Cabinet of Curiosities (`SELECTED-DIRECTION.md`).

**Where it comes from.** Elias approved the prototypes below between 4 and 7 December 2026 ([Map: the next level, from Mobbin references](https://github.com/3ixas/eliasb.dev/issues/581)); they are the design, and this file is written from them, from `CLIMB.md` and from the resolutions of [#585](https://github.com/3ixas/eliasb.dev/issues/585), [#586](https://github.com/3ixas/eliasb.dev/issues/586) and [#588](https://github.com/3ixas/eliasb.dev/issues/588) to [#592](https://github.com/3ixas/eliasb.dev/issues/592). Rules from earlier directions carry no weight unless they are restated here.

**References.** Each folder holds the page, its CSS and script, and a `NOTES.md` or record of what was decided and measured. Serve the repository root with a static server (`python3 -m http.server`) and open a page; each takes `?still` and `?theme=light|dark`. Each round kept only its final, so links to other takes and to a round's own index lead nowhere.

| Surface | Reference |
|---|---|
| Homepage, BNP Paribas Role story, the Staff pass, header, section headings, scroll assembly | `docs/review/2026-12-04-takes/take-d/` (`index.html`, `bnp.html`, `take.css`, `take.js`, `pass3d/`; the pass's source and its diff against the site in `pass3d-src/`), with `shared/`; the record is `CLIMB.md` |
| Joveen and Optegra Role stories; Threshold, Argus Risk and Flowtime case studies | `docs/review/2026-12-06-stories/final/` with `shared-stories/` |
| Work archive (`/things-i-make`) | `docs/review/2026-12-07-archive/final/` (`scale.html` is the 14-entry layout test), with `shared/` |
| Say hello, the 404, share cards | `docs/review/2026-12-07-endings/final/` (`hello/`, `404/`, `cards/`: the eight stills, their HTML in `cards/src/`, and `index.html` beside today's cards in `../cards/held/`) |
| Résumé | `docs/review/2026-12-07-resume/final/` (the PDF design in `pdf/final.pdf`) |

**Words** come only from the signed-off copy deck, `docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md` ([#594](https://github.com/3ixas/eliasb.dev/issues/594)). Its rows are in `docs/content/redesign-copy.md`, which `verify:copy` reads, and every surface is on in `scripts/copy-surfaces.mjs`, so the gate fails both ways: a visitor-facing string missing from the deck, and a deck line that has left the source. Where a prototype's wording differs from the deck, the deck wins. **Acceptance criteria** are in the build tickets under [What are the build slices, and in what order?](https://github.com/3ixas/eliasb.dev/issues/593); there is no build spec. The passes and panels specs in `docs/specs/` are history. Terms follow `GLOSSARY.md`.

## Principle

The work is the design. The first screen is the opening line and my current **Staff pass**, a real card on a lanyard you can handle. After it, each subject is a **picture**: a scene in its own colour that assembles as it is scrolled to, shows what the subject is by doing it, and holds one **object** that turns it to its **drawn back**. Things to find are scattered through the site, and the visit keeps count of them.

## Qualities

Every surface is judged against these six ([#585](https://github.com/3ixas/eliasb.dev/issues/585)).

1. **The work performs.** A subject demonstrates itself in the motion: the pricing engine runs its paths, Flowtime's dial follows the focus.
2. **Pictures are scenes.** A picture has atmosphere (light, gradient, depth) and holds a real drawn thing; both, not one. Figures belong in it, drawn.
3. **Discoveries worth finding.** One signature piece a visitor can play with (the objects, their drawn backs, the receipt and the pins), and smaller finds scattered through the pages.
4. **Choreographed scroll.** How things arrive and assemble as the page scrolls is part of the look. The ceiling is a full-screen takeover, which this site never reaches.
5. **Pictures do the talking.** Imagery and objects carry the page in staggered, off-centre arrangements, with type in support. No forced central column.
6. **Calm ground, something going on.** A quiet page colour, colour that is neither dull nor harsh, and never an empty stretch.

## What this design avoids

1. Ruled indexes and ledger lists.
2. Figures as big bare numerals over labels, and spec-sheet framing.
3. Stark single-typeface fields.
4. Harsh saturated colour, and dull colour.
5. Full-screen cinematic takeovers.

## Hard gates

These hold whatever the design does, and a change that fails one is not finished: WCAG 2.2 AA, the 13 px floor, layout shift, the JavaScript budget, reduced motion and forced colours (see "Craft bar" and "Accessibility"). Words, facts and claims change only with Elias.

## Layout

- **The page**: `max-width: 1216px` (`--frame`), with gutters of `clamp(20px, 3.8vw, 48px)` (`--gutter`). Prose keeps a measure of 640 px or less; pictures take the frame and are placed off-centre.
- **Breakpoints.** Three for the site, each written as the prototype writes it:
  - **Wide, from 1025 px** (`min-width: 1025px`; narrow is `max-width: 1024px`): pictures and their words sit side by side in the gallery's stagger, the BNP Paribas scene is held, and the archive hangs busy years in rows. At 1024 px and under, a picture sits over its words, inset from alternate sides, and openings stack.
  - **Header, under 900 px** (`max-width: 899px`): the section links go behind the menu.
  - **Phone, 720 px and under** (`max-width: 720px`).
  A part may add a width of its own where its content needs one, named here when it shapes a page: Say hello's two columns from 1280 px, the Résumé sheet off-centre from 1100 px and its phone layout under 760 px, a case study's opening words stacking between 900 and 1100 px. Smaller fixes (the header's spacing under 420 px, the opening line's underlined phrases wrapping under 360 px) stay local to their part. The 1260 and 960 px breakpoints are retired: the hanging pass's rail takes its hairline at the 1024 px breakpoint.
- **Sections** open with a section heading (below) and are spaced as the prototype spaces them (`--section-gap`).
- **Length**: no fixed limit. A screen past 9 at 1440 × 900 or 12 at 390 × 844 is spent on a held scene, and every pull request that changes the homepage reports its length at both. Since Take D 6 it measures about 9.2 and 11.0.

## Section headings

Each section opens with its `h2` in Newsreader 500 at `clamp(40px, 2.2vw + 26px, 58px)`, beside a small drawing of the section in its own colours (the same miniature the menu draws, so the heading and the way around agree). Under the section you are in, a cobalt line marks it. A heading assembles as it arrives: its mark draws and the words settle. Notes under a heading appear only where the copy deck keeps them; Work has none.

## The picture

The block that holds one subject on the homepage, the case studies and the archive.

| Part | Spec |
|---|---|
| Field | The subject's own colour and ink, with its own light: a lit top edge, a soft cast shadow, and atmosphere (gradient, glow, texture) drawn from the subject. 28 px radius; contents clipped |
| Scene | A real drawn thing that does what the subject does (below). Screenshots may sit in it as part of the scene, never as the whole of it |
| Name and words | The name (`h3` in a section), then role and dates or a line, the figures in their own units, and the link to its story. From 1025 px they sit beside the picture; narrower, under it. On a phone the name sits in a notch at the picture's lower corner, which never covers part of a screenshot or a control |
| Object | One small drawn thing of the subject's own, sitting in the scene. Pressing it turns the picture to its drawn back, the way the subject would; pressing it again turns it back |
| Drawn back | A drawing of what is under the subject: how it was built, or the result behind the result. It may hold figures the front does not (Optegra's p95 page load and consultation conversion live there) |
| Habits | A habit heading and its line sit beside the picture that proves it: Ship it so it's safe to undo (with the flag) on BNP Paribas, Measure whether it works on Optegra, Start from a real problem and Write it down first on Threshold |

- **Figures are drawn in their own unit**, to scale, never as numeral cards: working days crossed off a calendar, minutes on a clock, a latency on a stopwatch, a page load as a filmstrip, a rate as an iris of ticks. Both sides are named and the values written out. A replay that is slowed says so.
- **"Illustrative"** marks a drawing whose numbers are not data. It is content, not helper text, and appears only where the copy deck puts it (the simulation, Argus Risk's price tags and sum, Flowtime's 38-minute session, the Joveen shop's back).
- **What each picture is**, from the prototype:

| Subject | Scene | Assembles | Object | Drawn back |
|---|---|---|---|---|
| BNP Paribas | The pricing engine: simulated paths to the horizon, "One price", the readout and Run again | From square tiles; then held while the engine runs 10, 100, then 1,000 paths | Chip | A pricer passing through the five phases into the engine |
| Joveen | The shop on desktop and phone; page load as a filmstrip; the key API on stopwatches | Skeleton first, then paint | Stopwatch | A cross-section: front end, API, database |
| Optegra | The homepage; Core Web Vitals as an iris | Through a lens, from fog into focus | Eye | Measured first, then built: p95 page load and consultation conversion |
| Threshold | The jar filling as the steps advance | Thirteen slices drop in, then the jar draws up | Key | On paper first: the user stories and the slices |
| Argus Risk | A rail of ageing price tags; New event | Streams in | Hourglass | The services and the stream |
| Flowtime | The dial, driven by the focus slider | A timer's sweep | Tomato timer | The same session under two timers |

## The homepage, in order

1. **Header.**
2. **The opening**: the opening line as the `h1`, with a drawn pen underline in BNP Paribas green on "BNP Paribas" and "products of my own." in cobalt; the supporting line; the actions, Work and Say hello (Say hello as a cobalt link); and the live **Staff pass** on its lanyard, at the right from 1025 px and under the words on a rule narrower, with 324 px kept under the rule for it. The opening draws nothing else.
3. **Work**: the heading, then a staggered gallery of three pictures, BNP Paribas, Joveen and Optegra. Pictures span six to eight of twelve columns and alternate sides. BNP Paribas is first and given the most room, and is the only **held scene**: from 1025 px, with motion, it holds for 0.8 of a screen while its paths run.
4. **Things I make**: the heading in the gallery's run, then Threshold, Argus Risk and Flowtime as pictures; the other three projects as rows with a thumbnail, newest first; then the archive link with the true count.
5. **Where I'm headed**: the lead, whose three phrases each light their part of a strand below; the three parts, each with its heading, line and story link. Its anchor stays `#how-i-work`.
6. **Off the clock**: the running photo (it opens larger); the training week, whose days can be pressed or dragged to show that day's session, with the heading saying the day; the book and the film, each a picture; this week in history, whose date is a calendar leaf that turns to the next fact; the GitHub year with **Now making**. Every item is live with a fallback, and stale data says where and when it is from. It follows the theme.
7. **The receipt**: one line above Say hello that keeps the visit's count: paths priced, objects found (a drawn socket for each of the seven), flags flipped, and New seed, which runs the engines again.
8. **Say hello.**

Anchors stay `#work`, `#things-i-make`, `#how-i-work`, `#off-the-clock` and `#say-hello`; each picture in Work keeps its employer's slug as its id.

### Read at a glance

Under `?v=1` only, until it ships. Most visitors open the site, scan and scroll on, so every page is made for a few seconds (Elias, 24 December 2026).

- **The takeaway is on the first screen.** The homepage says how fast he got here; a Role story gives its three results under its lede, before anything has to be scrolled.
- **Bold leads and headings carry the point**, so a page read by them alone still says it. No paragraph runs past 35 words, and nothing is said twice on a page.
- **One thing is emphasised a paragraph, and one is loud a screen**: the fact to remember, what he built or what changed, said first where it can be. It is in ink at 500 against softer words, about as strong as the path's ruler: seen without looking for it, and never competing. A figure keeps its meaning inside the emphasis. Adjectives and skill names never get it, and a heading already large needs none beside it. Read on their own, the emphasised words still tell his story (Elias, 24 December 2026).
- **Where I’m headed** says only what he wants to get better at next, as the path has told the rest.
- **Short forms** live in `src/content/stretch/glance.ts`, each standing for longer words that `main`'s page keeps. They cut words and never add a fact.
- **A hold is only as long as its scene needs.** An empty shelf says nothing.
- **Every employer and project in the homepage's gallery has its object.** BNP Paribas's is the plotter sheet, the one its story opens with.

## The path

Under `?v=1` only, until it ships. The homepage holds for 8.1 screens (7.7 on a phone) under the opening while the scroll draws Elias's working life to scale, as one line that branches with each thing he took on. It is the page's one takeover, and the one place that may be.

- **What it says**: how fast he learns. Everything in it is real: the dates are the Role stories', each line's length is its true length, and `verify:path` checks both.
- **In order**: a caption a beat, with what that step led to beside it, as large as the page allows, out of the line's tip and back into it; then a row a line, each leading to its story; then the lines gather into the two he follows now, the bank's and his own, each ending at what he does there today.
- **The line's colours**: marketing in the soft ink, Joveen in ink, the bank in green, his own work in brown. An ended job's line goes on, thin and faint. The opening's two pen strokes are in the bank's green and the brown.
- **The time scale** runs along the foot: a rule of months with its years, in ink as far as the story has got and faint from there to today. A stem drops to it from the lines' tips, and the month they have reached stands there in the page's boldest small type. A caption that names a month comes in that month.
- **The scroll is the only clock.** It runs both ways and stops when the visitor does. Nothing plays by itself.
- **Smooth before anything else.** An effect that can't glide on a phone is made simpler or taken out. Each line is filled as one shape, never stroked piece by piece; words have their resting width before they move; the turn to the rows and the gathering take twice the scroll of the other beats (`PACE`, path-model.ts); and only the objects near the screen hold running animations (assembly-engine.ts).
- **Focus** on a row takes the page to where the rows stand. What is not shown takes no press.
- **Still** (reduced motion, or a screen under 600 px tall): nothing holds. The captions, the finished drawing, the rows and what he does now stand in order.

## The price line

Under `?v=1` only. BNP Paribas's Role story draws "The problems" as one green line, from the market data to one price, and each thing Elias worked on stands where it belongs along it (`price-line.tsx`).

- **What it says**: what he does at the bank. It never teaches a visitor about options or shows a price in pounds: the simulation is where he works, and he is the subject.
- **What stands along it**: the files through the loaders, the file the line no longer goes through, his code as one of around 70 projects, then the same paths on CPU and GPU, which come to one price. Its words are the story's own.
- **Drawn by the scroll with nothing to compute**: the drawing never moves. A sheet of the page's colour stands over the foot of the screen and the drawing scrolls out from under it, both ways. With reduced motion it is whole.
- **Two cuts**: beside its words from 1025 px, and running down beside them under that.

## Finds, objects and the receipt

- **Seven objects** count: one on each of the six homepage pictures, and the data file on the BNP Paribas Role story. Finding one fills its socket on the receipt and on the Staff pass's back; with all seven found they are pins on the pass. The count lasts for the visit, across both pages.
- **Each other page has an object of its own** that turns a scene to its drawn back (Joveen's shopping bag, Optegra's eye chart, Threshold's moving box, Argus Risk's price tag, Flowtime's cup). These are not counted, so the receipt and the pins stay at seven.
- **Small finds** sit in pictures and prose, each answering to its own gesture (press, hold or drag), and no two on a page alike: the pencil that writes Threshold's PRD line, the strand phrases, the training week, the history leaf, and the finds the Role story and case study references list.
- An object or find is always a real control: named, reachable by keyboard, at least 44 px unless it is a phrase inside running text, and complete with reduced motion and without script (without script, a picture shows its front and nothing hides content).

## The staff pass

A laminated ID card on a woven two-ply lanyard from a metal clip. It is an object, so it keeps its printed colours in both themes; its stock is a step darker in dark.

- **Print**: the employer's band in its colour, the white-tux portrait (`public/profile/elias-evening.webp`; greyscale on a returned pass), "Elias Bennett", the role and the dates, and the status: "Valid · present" with a hologram on the current pass, "Returned" on a past one. Who and when, never results. Every text on it is at least 13 px.
- **The drawn back**: a hole punched for each month of the role (this month ringed on the current pass), and seven sockets that fill with found objects. A returned pass's back has its own months.
- **Where it hangs**: the homepage opening (BNP Paribas, current) and each Role story beside its title (that employer's pass). The lanyard is plainly visible and runs out of view at the top; on a phone about 150 px of strap rises from the opening's rule.
- **Handling** (CLIMB round 14): the pass is a button. A tap, click, Enter or Space turns it to its back and again turns it back. Only the card as drawn and a band along each strap take a touch, so a swipe beside the pass scrolls the page. A press that lifts within 10 px turns it; one that moves further takes hold, and the card follows within a clamp, swinging and tugging on a spring. Pulled down past 0.3 of the card's width, it switches the theme once. Every end of a hold goes through one release, with a 1 s watchdog and a spring home, so it can never stay held. The focus ring is drawn on the card and follows it.
- **In 3D** where the browser has WebGL 2 on a graphics chip and motion is on; otherwise the **flat pass**, the same print and back in the same box, which turns and switches the theme the same way. The flat pass stays in the page for the pass's accessible name, and shows if the scene fails, is lost or takes more than 5 s. The scene loads right after the first paint.
- **One input and spring module** drives the Staff pass and the Visitor pass: `parts/press.ts` reads every press, and the site's spring module (`spring.ts`) springs the flat pass home. The Visitor pass lets a vertical swipe on it scroll (`touch-action: pan-y`); the Staff pass takes every touch that starts on its card or straps (`touch-action: none`), so a pull down never scrolls the page.

## The header (every page)

Fixed at the top. The name in Newsreader 500 at 20 px, a link to the homepage; the greeting with its scene, a button that says the time in London; the five section links (Work, Things I make, Where I'm headed, Off the clock, Say hello) in a navigation landmark; and the Eclipse theme control. Once the page has scrolled, its parts sit on paper pills; it hides on the way down and returns on the way up, and is hidden while the held scene holds. On an inner page the links go to the homepage's sections.

- **Under 900 px** the links are behind the menu: a drawn miniature of the page, with no word on screen (its name is "Menu"), that opens the five sections as rows, each with its section's small drawing. Escape or choosing one closes it and returns focus. Without script the links show.
- **The greeting** is the existing one, whole: its lines by the visitor's time, its icon-sized scene in one line weight (the clock's pivot, the bulb and its light are the site's only amber, `--sun`). It shows at every width, tightened under 420 px.
- **Eclipse**: a sun while light and a crescent moon while dark, redrawn, with no ground at rest; it keeps its focus ring. Pulling the pass down is a second way to switch.
- **Arrival on load**: the hairline and name, the greeting draws, the opening line reads in word by word, the pass drops onto its lanyard and settles, then the line and actions rise; the line, the page's largest text, rises without fading, so it paints with the first frame. The page is readable by 1.3 s, with no layout shift. The content is in the HTML throughout.

## Controls

| Control | Spec |
|---|---|
| Button | 44 px tall, 20 px side padding, Instrument Sans 15 px / 500, a 1 px outline at 3:1; fills with ink on hover. A changing label (Copy → Copied) keeps one width, with zero shift |
| Text link | Newsreader; the words underlined in hair, turning ink on hover; the arrow is not underlined |
| Row | Things I make's other projects: thumbnail, name, line and arrow; the whole row takes the tint on hover |
| Chip | A case study's stack item: small text in muted ink in a round outline of ink at 28% |
| Switch | The flag: a `button` with `role="switch"`, named by its path's words, 44 px around the drawn switch |
| Object | A button with `aria-expanded`, named as the copy deck gives it ("Look behind the {subject} picture" and, open, "Turn back the {subject} picture" on the homepage; each long-form object has its own pair) |

- **Hover** applies only to a hovering fine pointer. Arrows move 4 px.
- **Press**: 0.97 scale over 150 ms. Reduced motion drops the scale.
- **Feedback**: every control answers in 100 to 250 ms on `--out` and reverses from where it has reached.
- **Focus**: one ring, 2 px cobalt at 3 px offset; on a picture's field, its ink.
- **Targets** are at least 44 px, except phrases inside running text.

## Long-form pages

- **A Role story** (`/work/[employer]`): `← Work`, the employer as the `h1`, the role and dates, the summary as the lede, and that employer's Staff pass hanging beside them, handled as on the homepage. No banner, evidence strip or chapter rail. The chapters keep their order and titles in narrow, off-centre prose that alternates sides with drawn scenes in the employer's colour. Every number in its evidence is drawn once, in its own unit and to scale, with its scale caption. BNP Paribas's story carries the simulation and the seventh object; Joveen's and Optegra's carry their own object. Small finds sit in the prose.
- **A case study** (`/things-i-make/[slug]`): opens with its words above its homepage picture, which follows large and playable at the frame's width: "← Things I make", then the title with the meta, lede, stack chips and actions beside it (stacked under the title from 900 to 1100 px). Under 900 px the order is title, meta, picture, lede, actions. Threshold's calculator runs the product's own calculation, Argus Risk's numbers show the price they came from and its age, and Flowtime's dial follows the focus slider. The chapters read underneath with a few drawn scenes; a sentence can set the opening picture to the state it describes, with "Back to {chapter}" to return. Threshold's working link stays in the body, under "The link is the save file.". Its own object and small finds as above.
- **Endings**: the next role or project as a **panel** in its own colour ("Next role" or "Next project" and its name), then Say hello. The last Role story (Optegra) ends on `← Work`; the last case study (Flowtime) ends on an "All projects" panel to `/things-i-make`.
- Prose is Newsreader 19 px (18 px under 720 px) at line height 1.5. No section numbers.

## The Work archive

`/things-i-make` is one page, the archive and the index of Elias's projects (`/work` redirects to it): the `h1` and its note, then every project on a timeline, newest first.

- **The strand** runs from a red push pin under the title through each year's tag and down past every project in that year, and inks in as the page is read, down to a line about two thirds of the way down the screen. Reaching a tag, the tag swings and a soft glow rises behind it; reaching a project, its knot and its tile on the tag take the project's colour.
- **A year tag** is a drawn paper card on a string, resting a degree or two off square, with one tile per project that year; it is the year's `h2`, and project names are `h3`. The year leaves each project's meta line. Tags alternate sides and never overlap the previous year's last picture.
- **Every project is a picture** that assembles its own way. Threshold, Argus Risk and Flowtime are their homepage pictures; Home Secretary (a pinned noticeboard), Risk Event Tracker (a request sent and its 201 returned) and Ask Professor Past (an answer written by a quill) have scenes their own object replays, with no drawn back.
- **From 1025 px** the strand drops into the gutter between each picture and its words and ties to the picture's edge with a knot. A year shows its first four projects in full, then hangs the rest in rows of two or three from a level run of strand. **Narrower**, each picture is inset from alternate sides and the strand runs down the open lane; rows dissolve into the lanes.
- **Filters**: with more than ten projects, All, Products, Systems and Experiments appear as outline pills under the note. A filter keeps the timeline: projects of other kinds leave it, a year with none left leaves with them, and the strand runs through what remains, newest first. With ten or fewer there are no filters.

## The Résumé

`/resume`: an A4 sheet of white paper (`#ffffff`) on the desk, in both themes, set in Newsreader and Instrument Sans. The name is larger with a cobalt pen line; experience runs down a strand with a knot and a date tag per job; Awards, Skills and Education sit in three columns at the foot and stack on a phone.

- **Each subject's object** sits on the sheet, screen only: each employer's pass hangs from the strand under its date tag, and Threshold's jar, Argus Risk's tag and Flowtime's dial stand beside their projects. Each is a link to its story, named by its subject and outside the Tab order (the text link is the keyboard's stop). They are the live components, not stills. On arrival the passes drop onto the strand in order; under a hover, or while its text link has focus, an object lifts or swings. At rest nothing moves.
- **Screen and print share words, order and links, not spacing**: the screen sheet is roomier and slightly taller than A4. In print each project has a knot in its colour in its object's place, "Illustrative" never prints, and the page is one A4 sheet. `pnpm resume:pdf` regenerates `public/Elias-Bennett-Resume.pdf`, held by `verify:resume`.
- From 1100 px the sheet sits off-centre with Download PDF beside it; on a phone it keeps a paper edge and margin in both themes. The page around it takes the header, the page colour and Say hello (without its Résumé link).

## The 404

The `h1`, "This page doesn't exist.", and its line. Beside them the **Visitor pass** hangs on a lanyard (at `min(304px, 100vw − 72px)` on a phone): it prints "Visitor", a grey silhouette, the address asked for, struck through and shortened to the pass's text limit, and "Not on file", with "404" in cobalt by its corner. It drops in on arrival, glances at its back once fully in view, and turns, like the Staff pass, to show the five sections as links on its back. The same five follow as a list, each with the menu's drawing of its section. Without script the pass is a picture named "Visitor. Not on file." and prints no address.

## Say hello

The closing scene of every page, after everything else: the title, the email at display size with its cobalt underline, and Copy (→ Copied, at one width, selecting the address if the clipboard is refused); then Résumé (left out on `/resume`), GitHub and LinkedIn, each under a small drawn object of paper and brass (a clipped sheet, a tag, a calling card; never a logo). From 1280 px it is two columns, the email at the left and the three at the right. Its ground has soft glows of cobalt, brass and pale light, values in `2026-12-07-endings/final/NOTES.md`; text over them holds at least 9:1 measured on rendered pixels, and every mark 3:1. No page has any other footer.

## Share cards and favicon

- **Share cards**: 1200 × 630. The seven inner cards put one large object at the left and the page's words in a column from x 600 (so a centre-square crop keeps the name), "ELIAS BENNETT" at the top of the column; the homepage card keeps its headline at the left from x 80, "ELIAS BENNETT" at its foot, with the BNP Paribas pass hanging at the right. All use Newsreader 400 only and still images only, so the production renderer draws them. Eight cards: the homepage, the three Role stories (their passes), the three case studies (Threshold's jar, Argus Risk's tags with "Illustrative", Flowtime's dial) and Things I make (a year tag); the Résumé and the 404 use the homepage's. Each keeps its page's field and ink at AA. The stills live in `public/share/` with a manifest, held fresh by `verify:share-assets`; the year tag dates its card and is recaptured when the timeline changes.
- **Favicon**: an outlined Newsreader 18pt SemiBold "E" in cobalt (`#2443d6`) on paper (`#fbfbf9`) with a hairline tile edge (`src/app/icon.svg`), `#8c9eff` on `#0d0d0f` in dark, with a 32 px PNG fallback and a 180 px Apple touch icon.

## Tokens

Dark follows the device unless a visitor has chosen. Once script runs, the theme controller decides, and a change crossfades.

| Token | Light | Dark | Role |
|---|---|---|---|
| page | `#eeede9` | `#0d0d0f` | Page background |
| band | `#e4e1da` | `#14151a` | Say hello's ground, under its glows |
| paper | `#fbfbf9` | `#19191c` | Cards and pills that follow the theme |
| ink | `#141416` | `#f0efeb` | Text |
| muted | `#5f5e5a` | `#a3a29c` | Secondary text |
| hair | ink at 14% | ink at 16% | Hairlines and 1 px outlines (not text) |
| tint | ink at 5% | ink at 7% | Hover fills |
| cobalt | `#2443d6` | `#8c9eff` | The accent |
| green | `#00965e` | `#3ecf8e` | BNP Paribas's green as a mark on the page |
| GitHub year, 0 to 4 | tint, `#a8e6c4`, `#5fcf98`, `#1fae70`, `#00804f` | tint, `#1e5c42`, `#23845a`, `#2fb078`, `#46d996` | Contribution levels |

**Employer fields** (field, ink): BNP Paribas `#00965e`, `#04140d`; Joveen `#1a1a1f`, `#f4f4f2`; Optegra `#07535b` (or `#006765`), `#f0fbf9` / `#ffffff`. **Project fields**: Threshold `#c58f5e`, `#1a1714`; Argus Risk `#4f86f7`, `#060a14`; Flowtime `#2a211b`, `#ece4d8`. They are data on each Role story and project, and a field keeps its colour in both themes. Lanyards: BNP Paribas `#0b6b47`, Joveen `#2b2b2d`, Optegra `#00aa90`.

**Objects** are drawn in paper and brass with a crisp near-black edge, so the body or the edge holds 3:1 on any field (from `take.css`: `--brass-light`, `--brass`, `--brass-glint`, `--brass-deep`, `--brass-line`, `--object-paper` and `--object-edge` in `tokens.css`, the same in both themes). Every text pair passes WCAG 2.2 AA, measured on the rendered page, on every field and over every glow.

## Colour rules

- **Cobalt** marks "products of my own.", the opening's Say hello link, the current section's line under its heading, the email's underline, the Résumé's pen line, focus, and the after side of a comparison on paper.
- **Green** on the page is only the pen underline on "BNP Paribas" and the rule of the Ship it note on its picture. BNP Paribas's picture and pass carry it as their field.
- **Employer and project colours** are whole pictures and their scenes, pass bands, lanyards, the strand's knots, a year tag's tiles and glow, a working figure's tint and keys, a habit note's rule, and Where I'm headed's strands. As text they appear only in Where I'm headed's lead, where a lit phrase takes its strand's text tone, a darker one that holds 4.5:1 in each theme. They are never a stripe along one edge of a block.
- **GitHub's greens** appear only on the GitHub year.
- **Colour never carries meaning alone**: a bar has its value written, a level has a text alternative, a knot has its project's name beside it.

## Type

- **Newsreader** (variable in weight and optical size) for the opening line, headings, names, figures, ledes, prose, the email and the Résumé's name; **Instrument Sans** for interface text, labels, captions and the rest of the Résumé. Both self-hosted through `next/font` (Newsreader subset by `scripts/subset-newsreader.sh`). No other face loads anywhere.
- **Scale**: page titles as each prototype sets them (a Role story `clamp(56px, 9vw, 132px)` at weight 400, Optegra's long title `clamp(32px, 3.6vw, 52px)`, so its longest word fits at 320 px; a case study `clamp(56px, 7.4vw, 108px)`, `clamp(50px, 14vw, 88px)` under 900 px; the Work archive in the section-heading style at `clamp(44px, 2.8vw + 26px, 68px)`; the 404 `clamp(40px, 4.4vw, 64px)`; the Résumé's name 44 px, 38 px to 760 px); section headings `clamp(40px, 2.2vw + 26px, 58px)` at weight 500; the opening line, names, figures and ledes as the prototype sets them; prose 19 px (18 px under 720 px); interface 15 to 16 px; small text 13 to 14.5 px. `verify:type-scale` holds the tokens.
- **One floor.** Nothing a visitor reads is smaller than 13 px: on the page, printed on a pass, on an object or in a drawn back. A drawing hidden from assistive technology behind a named link, such as a Résumé object drawn at its rail's size, is a picture: its print is part of the picture, as the Résumé prototype's stills were.
- **Figures** are lining and tabular wherever they are compared or roll.
- **No italics for emphasis and no uppercase display.** Emphasis is colour or the pen underline.
- **Lines of parts** (a role and its dates) wrap between parts; a date range breaks only after its dash.

## Motion

- **Easings**: `--out: cubic-bezier(.22, 1, .36, 1)` for things that settle, `--spring: cubic-bezier(.3, 1.5, .4, 1)` for things that swing; the passes' handling uses the spring module (`components/site/spring.ts`, held by `verify:springs`).
- **Scroll assembly**: each picture assembles its own way (see "The picture"), driven by the scroll rather than a timer, and finishes near the middle of the screen (46% of its height at 390 px, 52% at 1440 px). Headings, Where I'm headed's strand, Off the clock and the archive's strand assemble too. A picture that has assembled stays whole.
- **Nothing is painted by the scroll** (calm climb): what builds as the page moves may only move, turn, scale or fade. Each object whose stylesheet builds it from `--a` is posed once while the page is still, and what its parts do is played as native animations (`scroll-bake.ts`, on the assembly engine). A wipe comes in as a fade, a shadow keeps its resting shape, and a drawing whose shapes would move inside one `<svg>` is split into a drawing for each part, or rises whole. Code, canvases and pictures are made ready once the page has settled (`ahead.ts`), not as the object comes near, which is just as the one before it leaves.
- **The held scene**: from 1025 px with motion, BNP Paribas's picture holds in place for 0.8 of a screen while its engine runs 10, then 100, then 1,000 paths. Nowhere else holds, and nothing takes over the screen.
- **Objects** catch the light once and stir as their picture comes whole, each in its own way; the turn to the drawn back plays the subject's own reveal.
- **The passes** drop onto their lanyards on arrival, glance at their back once on first arrival, and swing, tug and turn on a spring when handled.
- **The glows** behind Say hello and the Résumé's desk drift slowly, each pass taking 19 to 29 s, the only motion that runs on its own. They are light behind content, never on it, and hold still with reduced motion.
- **Figures** arrive once, in their own unit. The simulation runs as its picture is scrolled; after that it moves only when Run again or New seed is pressed, and a screen reader is told each settled run.
- **The greeting's scene** plays one arrival on load and again on hover or focus, within 1.2 s.
- **Larger views**: a photo or illustration that opens larger grows from where it sits into a modal view and returns there ([#471](https://github.com/3ixas/eliasb.dev/issues/471)).
- **Between pages** only the title is carried across: a pass's employer or a picture's name becomes its page's title in under 300 ms, and at once with reduced motion (`transitions.css`). Everything else changes at once, and the page that opens plays its own arrival. Browser Back keeps native history.
- **Theme changes** crossfade over 0.3 s.
- **Reduced motion** shows every end state from the first frame: nothing assembles, holds, swings, rolls, drifts or draws; the passes hang still and turn at once; finds still work. Content never waits for motion.

## Craft bar

What holds the finish in place. Each rule is checked by a gate, or by hand where feel is the point.

- **Largest paint**: the homepage's largest text, the supporting line, paints with the first frame, and its Lighthouse LCP is no slower than production's, both built and measured in turn in the same job (`.github/workflows/lighthouse.yml`, by hand).
- **Layout shift**: at most 0.01 over a first visit, scrolled to the bottom and back, at 390 and 1440 px, on every route the build reaches; the load assembly and the fixed header included.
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
- **Every drawing has its content as text.** A pass's accessible name is its print, and its back has a description. A scene, a figure and a drawn back each have a description in the copy deck's words. A screen reader is told what changes (a find found, a run settled, a flag switched) in the deck's words.
- **Objects**: pressing one opens its drawn back, its name turns to the way back, the front goes inert, and Escape turns it back and returns focus. Finds work from keys: a press with Enter, a hold with Enter as a toggle, a drag with the arrow keys, Home and End.
- **Keyboard**: everything that can be pressed is reachable in reading order, and focus is always visible. The menu closes on Escape and returns focus to its button.
- **Forced colours**: see "Craft bar". The GitHub year keeps its five levels with a hairline on each cell.
- **The GitHub year is exempt from the 44 px target rule.** Its day cells are about 10 px because it is an information-only grid drawn as GitHub draws it, reachable as one named picture ([#533](https://github.com/3ixas/eliasb.dev/issues/533) D4).
- **The standing checks** hold: the skip link, content in the server HTML and complete without script, axe, AA contrast, 3:1 focus rings and marks, external links marked `↗` that open in a new tab, the theme rules, and each page's title, description and social image.
- **Overflow**: nothing scrolls sideways from 320 to 1440 px except the GitHub year on a phone, which scrolls inside itself. No state widens the page. 200% zoom holds.
