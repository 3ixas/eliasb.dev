# Personal site

Language for Elias's public presence at eliasb.dev.

## Language

**Personal site**:
Elias's public corner of the internet, containing professional work, interests, and ideas in a thoughtful, beautiful, personal experience.
_Avoid_: Online CV, LinkedIn replacement

**Passes and pictures**:
The site's direction from 8 December 2026 ([#592](https://github.com/3ixas/eliasb.dev/issues/592); `docs/design/DESIGN.md`), built from the approved Take D prototypes ([#586](https://github.com/3ixas/eliasb.dev/issues/586), [#588](https://github.com/3ixas/eliasb.dev/issues/588) to [#591](https://github.com/3ixas/eliasb.dev/issues/591)). The opening keeps a handled **Staff pass**; after it each subject is a **Picture**, and things to **Find** are scattered through the site. It is judged against six qualities and five exclusions ([#585](https://github.com/3ixas/eliasb.dev/issues/585)), not the four rules of **Passes and panels**. It was built on `integration/passes-and-pictures` and reached `main` whole with Close-out ([#608](https://github.com/3ixas/eliasb.dev/issues/608)).
_Avoid_: Take D (the name of the prototype, not of the built site)

**Picture**:
The block that holds one subject on the homepage, a **Case study**'s opening and the **Work archive**: a field in the subject's own **Employer colour** or **Project colour**, with its own light and atmosphere, holding a **Scene**. On the homepage and the archive its name, role or line, figures and story link sit beside it from 1025 px and under it narrower (a case study's words sit above it); on a phone the name sits in a notch at its corner. Each picture on the homepage holds one **Object** that turns it to its **Drawn back**. A picture is not a **Surface**: it is lit by its own scene.
_Avoid_: Panel (now only the endings of the long-form pages), plate and scene (for the block itself), tile, card

**Scene**:
What plays inside a **Picture**: a real drawn thing that does what the subject does, such as BNP Paribas's engine running its paths, Threshold's jar filling or Flowtime's dial following the focus. It assembles in its own way (**Scroll assembly**). Screenshots may sit in a scene, never stand in for it. On a long-form page a drawn scene is a drawing in the prose that carries a figure or a moment of the story.
_Avoid_: Illustration, animation (a scene can hold still), hero image

**Object**:
A small drawn thing of a subject's own that sits in its **Picture** and turns it to its **Drawn back**: on the homepage a chip (BNP Paribas), a stopwatch (Joveen), an eye (Optegra), a key (Threshold), an hourglass (Argus Risk) and a tomato timer (Flowtime), and on the BNP Paribas **Role story** a data file. These seven are counted by the **Receipt** and become **Pins** on the **Staff pass**. Every other long-form page has an object of its own that is not counted (Joveen's shopping bag, Optegra's eye chart, Threshold's moving box, Argus Risk's price tag, Flowtime's cup), and on the **Résumé** each subject's object is a link to its story. Drawn in paper and brass with a near-black edge. A button, named as the copy deck gives it (on the homepage, "Look behind the {subject} picture").
_Avoid_: Handle, icon, badge, the retired 44 px objects of the **Quiet index** (history)

**Drawn back**:
What a **Picture** or a pass shows when turned over: a drawing of what is under the subject, such as the phased workflow BNP Paribas's pricers pass through, or the result behind the result. A picture's back may hold figures its front does not (Optegra's p95 page load and consultation conversion). The **Staff pass**'s back has a hole punched per month of the role and seven sockets for found **Objects**; the **Visitor pass**'s back lists the homepage's five sections.
_Avoid_: Underside, tooltip, popover, hidden content (nothing a visitor needs is only there)

**Find**:
A hidden thing a visitor discovers by playing: pressing, holding or dragging. The seven counted **Objects** are the signature finds; smaller finds sit in pictures and prose, each with its own gesture and no two alike on a page (the pencil that writes Threshold's PRD line, the phrases that light Where I'm headed's **Strand**, the training week, the history leaf, the Role stories' and case studies' phrases). Every find is a real, named control that works from the keyboard and with reduced motion.
_Avoid_: Discovery (the quality a find serves), Easter egg, secret

**Receipt**:
The line above Say hello on the homepage that keeps the visit's count: paths priced, **Objects** found (a drawn socket for each of the seven), flags flipped, and New seed, which runs the engines again. It counts across the homepage and the BNP Paribas **Role story** for the visit. Its words are in the copy deck.
_Avoid_: Footer, score, stats

**Pin**:
A found **Object** as it sits on the **Staff pass**: each fills its socket on the pass's **Drawn back**, and with all seven found they are pins on the pass. A new thing with an old name, unrelated to the retired **Pass pin** and the Board's **Pin** (history).
_Avoid_: Badge, award, achievement

**Strand**:
A drawn line that ties things in order. Where I'm headed's three parts sit on one, which its lead's three phrases light. The **Work archive**'s strand runs newest first from a push pin under the title through each **Year tag** and past every project, inking in as the page is read, with a knot in each project's colour. The **Résumé**'s experience runs down one with a knot and a date tag per job.
_Avoid_: Timeline (the page's arrangement, not the line), thread, rule

**Year tag**:
A year on the **Work archive**: a drawn paper card on a string that hangs on the **Strand**, rests a degree or two off square, glows softly in that year's project colours and carries one tile per project that year. It is the year's `h2`, so the year leaves each project's meta line. The Things I make share card carries one.
_Avoid_: Year heading, label, a bare numeral

**Scroll assembly**:
How things arrive on this site: each **Picture** assembles in its own way as it is scrolled to (BNP Paribas from tiles, Optegra through a lens into focus, Flowtime by a timer's sweep), driven by the scroll rather than a timer and whole near the middle of the screen. Headings, **Strands** and Off the clock assemble too; the header and opening have a load assembly, readable by 1.3 s. Reduced motion and no script show the end state from the first frame.
_Avoid_: Reveal on scroll, fade-in, a full-screen takeover

**Held scene**:
The one place the page holds: from 1025 px with motion, BNP Paribas's **Picture** stays in view for 0.8 of a screen while its engine runs 10, 100, then 1,000 paths. The header hides while it holds. No other surface holds, and the homepage's length past 9 and 12 screens is spent only on it.
_Avoid_: Pinned section, scroll-jacking, takeover

**Panel**:
In **Passes and pictures**, only the endings of the long-form pages: the next role or next project in its own colour, and Flowtime's "All projects" panel to `/things-i-make`. Everywhere else the block that holds a subject is a **Picture**. Its passes and panels sense is in History.
_Avoid_: Using it for a picture, card (a card sits inside a panel)

**Surface**:
The light the next-page **Panel** and a certificate's mat are drawn in ([#476](https://github.com/3ixas/eliasb.dev/issues/476); `parts.css` `.surface`): lit from above, with edges that catch the light and a shadow tinted by its own field. A surface tunes its knobs, never its own shadows. A **Picture** is not a surface; it carries its scene's own light.
_Avoid_: Elevation, shadow (one layer of it), material (the **Staff pass**'s own)

**Cobalt accent**:
The site's one accent colour (`#2443d6` in light, `#8c9eff` in dark). It marks "products of my own.", the way to say hello, the section you are in, the Résumé's pen line, focus, and the after side of a comparison on paper. It never colours a project or an employer.
_Avoid_: Using it for project or employer fields, or as decoration

**Eclipse**:
The theme control in the header: an icon-only sun while the page is light and a crescent moon while it is dark, which eclipse one into the other as the page changes ([#156](https://github.com/3ixas/eliasb.dev/issues/156)). Redrawn in Take D, with no ground at rest; it keeps its focus ring and is announced as "Dark theme", pressed while dark. Pulling the **Staff pass** down is a second way to switch.
_Avoid_: Lights pill, "Lights on / Lights off" (retired wording), a metaphor that needs a second look

**Project colour**:
The colours a project already has in its own interface: Threshold gold, Argus Risk blue, Flowtime copper. Its **Picture** takes it as its field, and the archive's **Strand** knots and **Year tag** tiles carry it. The work carries the colour; the page stays neutral.
_Avoid_: Recolouring projects in the Cobalt accent

**Employer colour**:
An employer's own hue (BNP Paribas green, Joveen black, Optegra teal), worn the way a **Project colour** is: by its **Picture** in **Work**, its **Role story**'s drawn scenes, its pass's band and its lanyard. A hue only, never a logo. The page stays neutral and the Cobalt accent stays Elias's own.
_Avoid_: Employer logos, recolouring employers in the Cobalt accent

**Case study**:
A project's own page at `/things-i-make/[slug]`. It opens with its words, "← Things I make" and the title with the meta, the outcome as the lede, stack chips and Live site and Code actions beside it, above the project's homepage **Picture**, large and playable (on a phone: title, meta, picture, lede, actions). The chapters follow underneath, in order: Where it started, On paper, Decisions, How it's built, Where it stands, What's next. A few drawn **Scenes** sit in them, and a sentence can set the opening picture to the state it describes, with "Back to {chapter}". It has an **Object** of its own and small **Finds** in the prose, and ends on the next project's **Panel**. Every number comes from the project's own records, and "Where it stands" says plainly what isn't launched or measured ([#112](https://github.com/3ixas/eliasb.dev/issues/112)).
_Avoid_: Case file, long write-up

**Working figure**:
A slice of a product a visitor can use rather than read about, with the product's real options and output. A **Case study**'s opening **Picture** is its main one (Threshold's calculator running the product's own calculation, Argus Risk's numbers with their price and its age, Flowtime's dial on the focus slider); Threshold's link that rewrites itself, with Copy link and Open this scenario ↗, stays in the body ([#462](https://github.com/3ixas/eliasb.dev/issues/462)). Without script it is its own still, or the screenshot it stands in for.
_Avoid_: Demo, widget, embed, interactive

**How I work**:
Elias's four habits: start from a real problem, write it down first, ship it so it's safe to undo, measure whether it works. In **Passes and pictures** they are not a section: each habit's heading and line sit beside the **Picture** that proves it (Ship it, with the flag, on BNP Paribas; Measure on Optegra; Start and Write it down on Threshold). The name stays in `/index.md`; the header link and the `#how-i-work` section are **Where I'm headed**.
_Avoid_: Claims of users or impact, a section of habit cards

**Work**:
The first section after the opening: a staggered gallery of three **Pictures**, BNP Paribas, Joveen and Optegra, each with its name, role and dates, figures in their own units and the link to its **Role story**. BNP Paribas is first and given the most room, and is the **Held scene**. Each picture carries its employer's slug as its id. Employment leads, so Work comes before **Things I make** ([#157](https://github.com/3ixas/eliasb.dev/issues/157)).
_Avoid_: Experience, CV, calling Elias's own projects "Work"

**Staff pass**:
A laminated ID card on a woven two-ply lanyard from a metal clip (DESIGN.md "The staff pass"). Its front prints the employer's band in its **Employer colour**, Elias's portrait with his name, role and dates, and the status: "Valid · present" with a hologram on the current pass, "Returned" in greyscale on a past one. Who and when, never results ([#493](https://github.com/3ixas/eliasb.dev/issues/493)). Its **Drawn back** has a hole punched per month of the role and sockets for the found **Objects**, which become **Pins**. It hangs in the homepage's opening (the current BNP Paribas pass) and beside each **Role story**'s title. It is a button: a tap, click or key press turns it over, a hold moves it on its spring, and pulling it down switches the theme. In 3D where the browser can draw it and motion is on; otherwise the flat pass, the same print and back, which stays in the page as its name and fallback. **Print** on a pass follows the 13 px floor. It shares its input and spring module with the **Visitor pass**.
_Avoid_: Badge, "Expired" (it can read as "let go"), employer logos, results on a pass

**Visitor pass**:
The 404's object: a pass on a lanyard that prints "Visitor", a grey silhouette, the address asked for, struck through, and "Not on file". It is handled like the **Staff pass** (it turns, swings and tugs, on the same module) and its **Drawn back** lists the homepage's five sections as links. A vertical swipe on it scrolls the page. Without script it is a still picture with no address.
_Avoid_: Error card, Staff pass (it is no employer's)

**Print**:
The text on an object, such as a **Staff pass**'s band, dates and status, a **Drawn back**'s labels, or an image credit. It follows the same 13 px floor as the page, so an object never gets smaller text for the sake of realism ([#244](https://github.com/3ixas/eliasb.dev/issues/244)).
_Avoid_: Fine print, small print as an exception to the floor

**Things I make**:
The homepage section for Elias's own projects: **Featured work** as three **Pictures** continuing Work's gallery, then the other projects as rows with a thumbnail, newest first, then the link to the **Work archive** with the true count. It follows **Work**: reordered, not reduced. The archive and every **Case study** live under `/things-i-make`, and `/work` and the old case-study paths redirect there permanently ([#157](https://github.com/3ixas/eliasb.dev/issues/157), [#158](https://github.com/3ixas/eliasb.dev/issues/158)).
_Avoid_: Work (that means employment), On my own

**Off the clock**:
The homepage section for Elias's own time, following the theme: the Central London running photo (it opens larger); the training week, whose days can be pressed or dragged to show that day's session, the heading saying the day; the book he is reading and the film he last watched, each a picture; this week in history, whose date is a calendar leaf that turns to the next fact; and his GitHub year with **Now making**. Each item is a **Live signal** with a fallback, and stale saved data says where and when it is from.
_Avoid_: Library, Personal signals, Board, a static schedule

**Now making**:
What I'm building now, beside the GitHub year in **Off the clock**, that follows Elias's latest pushed public GitHub repository (not forks, archives, the profile repository or `personal-portfolio-v1`), refreshed with the page and cached for six hours. A repository that is one of his projects shows the project's name and links to its case study; any other shows its name and GitHub description and links to GitHub. With no year and nothing being made, it shows the GitHub profile link instead.
_Avoid_: Experiments, Lab

**One-page home**:
The canonical scrollable homepage, where the primary navigation moves between the sections of one narrative: the opening, **Work**, **Things I make**, **Where I'm headed**, **Off the clock** and Say hello, with the **Receipt** above Say hello ([#106](https://github.com/3ixas/eliasb.dev/issues/106), reordered in [#157](https://github.com/3ixas/eliasb.dev/issues/157), renamed in [#592](https://github.com/3ixas/eliasb.dev/issues/592)).
_Avoid_: Making Library, Lab, or About separate primary destinations

**Featured work**:
The three projects with a **Case study** (Threshold, Argus Risk and Flowtime), chosen by hand and shown first in **Things I make** as **Pictures** in their **Project colour**. A featured project needs a case study, a scene and its colours.
_Avoid_: Treating the homepage as a complete project archive

**Work archive**:
The `/things-i-make` page, one page for the archive and the index of Elias's projects (`/work` redirects to it, [#589](https://github.com/3ixas/eliasb.dev/issues/589)): its title and note, then every project as a **Picture** on a timeline, newest first, hung from a **Strand** with a **Year tag** per year. Busy years hang their later projects in rows of two or three from 1025 px. The three with a **Case study** link to it; the others link to the live site or the code, marked ↗, and their **Objects** replay their scenes. With more than ten projects, filters (All, Products, Systems, Experiments) appear as outline pills, and the timeline keeps the years that still hold a project.
_Avoid_: Limiting the archive to the homepage selection, a grid of cards

**Primary audience**:
People seeking founding engineers or product engineers who care about product thinking, design, UI, UX, and code. Elias's title is **Software Engineer**. **How I work** shows that he also decides what is worth building and checks whether it works, so the evidence makes the product claim, not the title. Fellow builders are also an important audience.

**Role story**:
An employer's own page at `/work/[employer]` (`bnp-paribas`, `joveen`, `optegra`), telling what Elias did and achieved there, as a **Case study** does for a project: Summary (the lede), The role, The problems, Decisions, What changed, then What I took with me, which bridges to the next role. It opens on `← Work`, the employer as the `h1`, the role and dates, the lede, and that employer's **Staff pass** hanging beside them, handled as on the homepage. No banner, evidence strip or chapter rail: narrow, off-centre prose alternates with drawn **Scenes** in the employer's colour, and every number is drawn once, in its own unit and to scale. BNP Paribas's story carries the pricing simulation and the seventh counted **Object**; Joveen's and Optegra's have objects of their own. It ends on the next role's **Panel**, newest to oldest, and Optegra's on `← Work`. Every employer gets one, including marketing, which is the product edge a typical computer science graduate lacks. Detail is anything he could reasonably brag about in an interview, and never proprietary. Freelance work through platforms is not an employer and gets a line inside the Joveen story ([#158](https://github.com/3ixas/eliasb.dev/issues/158)). Outside the page it reads as "{role} at {employer} · Elias Bennett", is described by its Summary, and shares as a card with its pass ([#162](https://github.com/3ixas/eliasb.dev/issues/162)).
_Avoid_: Job description, CV entry, a confidentiality disclaimer, employer logos

**Résumé**:
Elias's career on one printable sheet at `/resume`, for a recruiter who wants it in the usual form: an A4 sheet of white paper on the desk, in Newsreader and Instrument Sans, redrawn in Take D ([#591](https://github.com/3ixas/eliasb.dev/issues/591)): a larger name with a pen line, experience on a **Strand** with a date tag per job, awards, skills and education at the foot. Each subject's **Object** sits on the sheet on screen only, as a link to its story. Screen, print and its PDF share words, order and links, not spacing: the screen sheet is roomier, and print fits one A4 page. Each employer's results belong to its **Role story**, so the Résumé is another view of the same facts. It is linked from Say hello, never from the opening or the main navigation, because the homepage is not a CV ([#247](https://github.com/3ixas/eliasb.dev/issues/247)).
_Avoid_: Online CV, CV page, a Google Drive link, a separately written résumé

**Where I'm headed**:
Who Elias wants to become as an engineer: the homepage section after **Things I make**, at `#how-i-work`, and the header's third link ([#592](https://github.com/3ixas/eliasb.dev/issues/592)). Its lead names judgement, depth and range; each phrase lights its part of a **Strand** below, and the three parts each have a heading, a line and a link to the story that proves it. Written as a direction of growth for product-minded builders, not a particular job or company, with no destination label, job title, ask or availability ([#352](https://github.com/3ixas/eliasb.dev/issues/352)).
_Avoid_: Timeline, CV in chronological order, level titles ("aspiring Staff"), any ask or availability signal ("Not yet issued", "Valid from", "open to"), named companies, criticism of large organisations, words that claim drive instead of showing it ("passionate", "driven")

**Maker of clarity**:
Elias's positioning. He builds everyday software, end to end, that makes complicated things simple, useful, and beautiful. It is an aspiration, never a claim of adoption or impact. Since [#159](https://github.com/3ixas/eliasb.dev/issues/159) it introduces **Things I make** rather than heading the opening.
_Avoid_: Claims of users, traction, or "can't live without" as a fact

**Live signal**:
A recently refreshed piece of personal or professional activity, displayed with its update time and a deliberate fallback when its source is unavailable.
_Avoid_: Widget

**Snapshot**:
A small site-owned record derived from an external source and retained as the last known good state for public display.
_Avoid_: Live API response

**Interaction island**:
A focused interactive component inside an otherwise pre-rendered page, used for experiences such as a **Scene**, the **Staff pass** or a data visualisation.
_Avoid_: Making an entire page client-rendered for one interaction

**Authored content**:
Project stories, the training week, status, and other material Elias maintains directly in version-controlled typed data.
_Avoid_: CMS content

**Illustrative**:
The visible mark on a drawing whose numbers are not data: the pricing simulation, Argus Risk's price tags and sums, Flowtime's 38-minute session and the Joveen shop's drawn back, and nowhere else (the copy deck lists each). It is content that keeps a drawing honest, not helper text, and never prints on the **Résumé**.
_Avoid_: "Example", "Demo", marking live data

**Craft bar**:
The written rules and gates that keep the finish: the one focus ring, the two curves, feedback within 100 to 250 ms, the type scale with its 13 px floor, layout shift, the resize check, reduced-motion end states, forced colours and JavaScript size. The values are in `docs/design/DESIGN.md`; `verify:craft`, `verify:type-scale` and the standing checks hold them. Feel is checked by the **Interruption walk** and on Elias's iPhone.
_Avoid_: Treating a passing test run as proof the site feels finished

**Interruption walk**:
The eleven-step check, in `docs/runbooks/interruption-walk.md`, run by hand on a real iPhone and a laptop at each sign-off. It interrupts things (a double tap, a reopened fold, a pointer leaving mid-reaction) and passes when nothing jumps, restarts from zero or is left stuck.
_Avoid_: Calling it a stress test or an automated check

## History

Terms the earlier directions retired: **Passes and panels** ([#592](https://github.com/3ixas/eliasb.dev/issues/592)), before it the **Quiet index** ([#409](https://github.com/3ixas/eliasb.dev/issues/409)), and before that the Stretch-era pages ([#300](https://github.com/3ixas/eliasb.dev/issues/300)). They stay here so older issues and `docs/design/history/` still read.

**Passes and panels** (superseded):
The site's direction from 13 November to 8 December 2026 ([#409](https://github.com/3ixas/eliasb.dev/issues/409)): the **Staff pass** in the opening, then a **Panel** per subject sized by importance with its proof drawn on its face, under four rules (rank by importance; proof visible without a click; text earns its place; motion has a job, nothing loops). Replaced by **Passes and pictures**; its contract is `docs/design/history/PASSES-AND-PANELS.md`, and Close-out ([#608](https://github.com/3ixas/eliasb.dev/issues/608)) deleted its parts.

**Panel** (passes and panels sense, superseded):
The block that holds one subject in the passes and panels direction, Elias's approved redesign ([#409](https://github.com/3ixas/eliasb.dev/issues/409); `docs/design/DESIGN.md`). It is sized by how much the subject matters, takes the subject's own field and ink (an **Employer colour** or **Project colour**) or paper that follows the theme, and carries its proof on its face: a display figure, a chart, bars to scale or a screenshot. BNP Paribas's is the largest. A panel never carries a **Staff pass**'s furniture ("Valid · present", a barcode).
Superseded by the **Picture** on 8 December 2026 ([#592](https://github.com/3ixas/eliasb.dev/issues/592)); the word now means only a long-form page's ending.
_Avoid_: Card (a card sits inside a panel), tile, section

**Project index** (superseded):
The newest-first list under **Featured work** that holds every other project worth talking through in an interview. Each row has a number, name, one-line outcome, type, and year, with a screenshot that previews on hover or focus. It shows about ten rows, then links to the **Work archive**.
Superseded by Things I make's rows with a thumbnail and by the **Work archive**'s timeline.
_Avoid_: Grid of every project, filters on the homepage

**Signature motion** (superseded):
The one motion a surface is remembered by, and the only motion that belongs to it: the **Signature entrance** (in the history below) for the hero, an employer's **Staff pass** lean (a pendulum on touch screens) for **Work** and each **Role story**, the screenshot straightening for **Things I make**, **Margin notes** (in the history below) drawing for **How I work**, the Now making pulse for **Off the clock**, Elias filling with cobalt in the footer for the end of the page ([#200](https://github.com/3ixas/eliasb.dev/issues/200)), and nothing on the 404, which holds still. An object brings its signature with it wherever it appears. The self-issued pass for **Where I'm headed** holds still, so Work's one signature stays the employer passes' lean ([#190](https://github.com/3ixas/eliasb.dev/issues/190)). Everything else that moves is shared (scroll sway, a **Fastener**'s reaction, the theme crossfade) or feedback (a state change that only shows what is hovered, focused or chosen, such as an index row turning cobalt with its arrow nudge), and never counts against a surface's one. A signature is defined by what moves, not by what starts it: a hover can start a signature, as it starts the lean and the straightening ([#199](https://github.com/3ixas/eliasb.dev/issues/199)).
Superseded on the homepage: the **Quiet index**'s signature is the **Margin** itself, and each **Closer look** moves the way its own thing would ([#279](https://github.com/3ixas/eliasb.dev/issues/279)). The inner pages followed on 26 October 2026 ([#301](https://github.com/3ixas/eliasb.dev/issues/301)); in the Passes and panels refinement ([#521](https://github.com/3ixas/eliasb.dev/issues/521), R-52), both the homepage opening and each Role story keep the hanging 3D **Staff pass** (`PassLight` + `StaffPass`).
Superseded on 8 December 2026 by **Scroll assembly**, in which every **Picture** arrives its own way, and by the handled passes, including the 404's **Visitor pass**, which no longer holds still ([#592](https://github.com/3ixas/eliasb.dev/issues/592)).
_Avoid_: Calling shared or feedback motion a section's signature, two signatures on one surface

**Stretch direction** (superseded):
The visual direction chosen for the from-scratch redesign on 8 October 2026 ([#107](https://github.com/3ixas/eliasb.dev/issues/107)). It has a clean neutral base with enough expressiveness to stay interesting: the **Cobalt accent** used large, Bricolage Grotesque condensed at display size with JetBrains Mono for metadata, **Featured work** tiles in each **Project colour**, and **Fasteners** on cards. It replaces the Board.
Superseded on the homepage and the site shell on 26 October 2026 by the **Quiet index** ([#278](https://github.com/3ixas/eliasb.dev/issues/278)), and on the inner pages the same day ([#301](https://github.com/3ixas/eliasb.dev/issues/301)). Kept as history in `docs/design/history/STRETCH.md`.
_Avoid_: Board, a playful theme of props (its play comes from scale, colour and a few paper objects from one desk, each carrying real content; [#242](https://github.com/3ixas/eliasb.dev/issues/242))

**Dock** (retired):
Retired ([#302](https://github.com/3ixas/eliasb.dev/issues/302)). It was a compact **Closer look** fixed at the bottom of a phone screen. On phones a closer look now opens inline, under the row or paragraph that was tapped, and only when tapped.
_Avoid_: Bottom sheet, drawer, a closer look that appears as the page scrolls

**Reading line** (retired):
Retired ([#302](https://github.com/3ixas/eliasb.dev/issues/302)). It was the line 38% down a phone screen that put the row crossing it in focus. Nothing on a phone now happens because of where a row sits on the screen.
Since 8 December 2026, **Scroll assembly** and the Work archive's **Strand** follow where things sit on the screen again, under their own names.
_Avoid_: Scroll trigger

**Quiet index** (retired):
The site's direction from 26 October to 13 November 2026 ([#278](https://github.com/3ixas/eliasb.dev/issues/278), [#301](https://github.com/3ixas/eliasb.dev/issues/301)): one quiet column of **Rows**, with character found in **Closer looks**. The passes and panels direction replaced it ([#409](https://github.com/3ixas/eliasb.dev/issues/409)); its contract is `docs/design/history/QUIET-INDEX.md`. Its 44 px objects, pen and enamel pins are not the **Objects**, pen lines and **Pins** of **Passes and pictures**, which are new things with old names.

**Row** (retired):
The **Quiet index**'s one shape: a 44 px object, a title, one line and quiet metadata. Retired with it ([#420](https://github.com/3ixas/eliasb.dev/issues/420)). A row now is a plain line of the shared part (`.row`: a name, a line, the year or an arrow), with no object, on the 404 and under Things I make. In **Passes and pictures** rows remain only under Things I make; the 404's become a list with the menu's drawings.

**Closer look** (retired):
A **Row**'s detail, shown in the **Margin** on desktop and inline on phones when tapped. Retired with the **Quiet index** ([#420](https://github.com/3ixas/eliasb.dev/issues/420)): what the closer looks held is now on the page (the simulation, the comparisons) or on the inner page (the certificate, the screenshots).

**Margin** (retired):
The 300 px space to the right of the **Quiet index**'s column where a **Closer look** appeared on hover or focus ([#279](https://github.com/3ixas/eliasb.dev/issues/279)). Retired with it ([#420](https://github.com/3ixas/eliasb.dev/issues/420)). Not to be confused with **Margin notes**.

**Reveal word** (retired):
A word in the opening or a Role story that named something real and opened its **Closer look**, with a dotted underline. Retired in [#412](https://github.com/3ixas/eliasb.dev/issues/412) (the homepage) and [#417](https://github.com/3ixas/eliasb.dev/issues/417) (the Role stories); the certificate it showed is drawn on its Role story. A **Find** in the prose is a different thing: a real control with its own gesture.

**Missing row** (retired):
The **Quiet index** 404's first **Row**: the address asked for, struck through, with an empty object slot. The 404 now shows the address struck through with "Not on file" and "404" on one line ([#419](https://github.com/3ixas/eliasb.dev/issues/419)).

**Pass pin** (retired):
An enamel pin with a gilt rim and a glyph on the **Quiet index**'s employer **Staff pass**, three per employer ([#285](https://github.com/3ixas/eliasb.dev/issues/285)). Retired with that pass ([#417](https://github.com/3ixas/eliasb.dev/issues/417), [#420](https://github.com/3ixas/eliasb.dev/issues/420)): the printed pass carries three points instead, and the pins' words remain in the Markdown mirror. Not the **Pin** of **Passes and pictures**, which is a found **Object**.

**Award pin** (retired):
A **Pass pin** for an award (BNP Paribas's Winner, Take Ownership and AI Champion). Retired with the Pass pins; the awards are on BNP Paribas's printed pass as points.

**First glance**:
What a skimming recruiter takes from the first screen at a glance: who Elias is, what he does now, and his strongest proof. The **Signature entrance** names BNP Paribas within about a second and completes the First glance at about 4 s ([#160](https://github.com/3ixas/eliasb.dev/issues/160)). It reuses the hero's slots ([#159](https://github.com/3ixas/eliasb.dev/issues/159)): the headline "I build pricing and risk engines at BNP Paribas, and *products of my own.*", so it lands in the entrance's first beat; under the name, the role line "Software Engineer"; a supporting line with the stack and both awards; and the portrait label "Based in London". On the screen the headline is the only line that names the employer; the others refer back to it ("the bank's") rather than repeat it ([#243](https://github.com/3ixas/eliasb.dev/issues/243)). It serves a second audience alongside the **Primary audience** without replacing it, and never repeats the proofs that lead Work's Now. The same story carries off the page: the home title is "Elias Bennett, Software Engineer at BNP Paribas", and the description and social image lead with the BNP pricing and risk engines and products of my own, so a search result or a shared link does the First glance's job ([#162](https://github.com/3ixas/eliasb.dev/issues/162)).
Superseded on 26 October 2026: the **Quiet index** has no hero layout. The opening line does the First glance's job, and the off-page title, description and social image keep doing theirs ([#278](https://github.com/3ixas/eliasb.dev/issues/278)).
_Avoid_: Treating the whole site as a CV for skimmers, a separate Now section, naming the employer twice on the screen

**Signature entrance**:
The Commissioner-style opening on every load and reload ([#109](https://github.com/3ixas/eliasb.dev/issues/109)), in two acts inside one typed sentence ([#160](https://github.com/3ixas/eliasb.dev/issues/160)): Act 1, "I build pricing and risk engines at BNP Paribas,", types alone on a blank page so BNP is readable in about a second; the comma is the act break; "and" types and Act 2, "*products of my own.*", drops in with its underline; the finished sentence holds alone for a beat, then moves up into the hero as the name settles with the role line, the portrait swings in, the label presses on, and the rest of the page arrives, in about 4.6 s. The name is capped at about 45% of the screen's height so the First glance fits on the first screen. Any scroll, tap, click or key press fast-forwards it to the finished page ([#241](https://github.com/3ixas/eliasb.dev/issues/241)), it doesn't replay on back-navigation, and reduced motion gets the finished page. The content is in the HTML throughout.
Retired on 26 October 2026: no surface holds the page. The arrival is the underline drawing, the greeting's scene and the GitHub total counting up, over a page that is already complete ([#280](https://github.com/3ixas/eliasb.dev/issues/280)).
_Avoid_: Loader, interaction gate, anything else that holds the page

**Margin notes**:
How I work's hand-drawn layer: a circled number for each beat, an arrow from each beat to the next, one underline under the strongest phrase of each proof, and an arrow to the PRD. Ink only, and it marks what's already there rather than adding words ([#195](https://github.com/3ixas/eliasb.dev/issues/195)).
Superseded on 26 October 2026: How I work's pen does the same job on four habit rows, ringing the numbers, joining the habits and underlining each proof ([#296](https://github.com/3ixas/eliasb.dev/issues/296)).
_Avoid_: Doodles, decoration that marks nothing, highlighting in the Cobalt accent

**Featured tile** (retired):
The big tile in a project's **Project colour** at the top of **Things I make**, tilted at rest, straightening on hover and carrying a **Fastener**. Retired from the homepage by the **Quiet index** ([#278](https://github.com/3ixas/eliasb.dev/issues/278)): the featured three are the first **Rows** of Things I make, and swipeable cards on phones ([#295](https://github.com/3ixas/eliasb.dev/issues/295)).
_Avoid_: Tile, card (for a **Row**)

**Pass rail** (retired):
The rail on the homepage's Work section from which every employer's **Staff pass** hung, the current one largest, with the History note beneath. Retired from the homepage ([#279](https://github.com/3ixas/eliasb.dev/issues/279)): each employer is a **Row** with a mini pass, and the full pass arrives as its **Closer look**. A **Role story** still opens on the full pass.
_Avoid_: Timeline, a rail on any other surface

**How I got here** (superseded):
Superseded by the **Staff passes** ([#194](https://github.com/3ixas/eliasb.dev/issues/194)); its note survives under the Work heading. Was the last part of **Work**: the earlier roles as compact rows, newest first, in the **Project index** style (dates, role, organisation, a one-line note), each linking to its **Role story**. History has a row but no link. A one-line note frames the changes of craft as evidence for the direction rather than as a record. It replaces the **Career ruler** ([#157](https://github.com/3ixas/eliasb.dev/issues/157)).
_Avoid_: Timeline, oldest first, the full CV

**Where I've been** (superseded):
The homepage section that told Elias's path on a **Career ruler**, with his story as one-line notes and CV-level milestones as markers. It replaced the **About section**. Superseded on 11 October 2026 by **Work**, with **Where I'm headed** and **How I got here** inside it ([#157](https://github.com/3ixas/eliasb.dev/issues/157)); kept for history.
_Avoid_: About, long biography

**Fastener** (retired):
The single small prop on a card's edge: tape, a paperclip, or a push pin. It fastens only what would be held to a surface (a screenshot on its tile, a sheet of paper on a wall), so a card that is simply a card has none ([#242](https://github.com/3ixas/eliasb.dev/issues/242)). There is at most one per object, the card itself stays clean, and the image carries the colour.
Retired from the homepage by the **Quiet index** ([#278](https://github.com/3ixas/eliasb.dev/issues/278)), and from every other page on 26 October 2026 ([#301](https://github.com/3ixas/eliasb.dev/issues/301)).
_Avoid_: Prop that stands in for content, more than one per card, a Fastener on every card, "pin" alone for a push pin (a **Pin** is now a found object on the **Staff pass**)

**Career ruler** (superseded):
Where I've been, shown as a vertical log, oldest first: each stage has its dates, a bar (cobalt for the current role), the role, and the organisation, with story beats as one-line notes and milestones as marked lines beneath it ([#110](https://github.com/3ixas/eliasb.dev/issues/110)). Superseded on 11 October 2026 by **How I got here** ([#157](https://github.com/3ixas/eliasb.dev/issues/157)); kept for history.
_Avoid_: Red string, timeline pins

**Board** (superseded):
The site's organising metaphor: a well-kept studio wall where Elias pins things he is making, reading, watching, and thinking about. Pins sit at slight angles, can overlap a little, and are swapped as life changes. Replaces Cabinet of Curiosities as the name of the visual direction. Superseded on 8 October 2026 by the **Stretch direction** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history.
_Avoid_: Cabinet, dashboard, widget grid

**Board pin** (superseded):
One item placed on the Board, such as a project, a book, a film, a playlist, or this week's history clipping. A pin earns its place only while it has something current or meaningful to show; a stale or empty pin is removed rather than displayed. Superseded on 8 October 2026 by the **Stretch direction** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history. Called **Pin** at the time; not the **Pin** of **Passes and pictures**.
_Avoid_: Widget, card (when meaning the Board item)

**Living area** (superseded):
The parts of the site that can grow through notes, experiments, cultural entries, or discoveries without a publishing schedule. Superseded on 8 October 2026 by the **Stretch direction** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history.
_Avoid_: Blog, feed

**Lab** (superseded):
The legacy name for experiments, works in progress, making notes, and playful technical experiences. Superseded on 8 October 2026 by **Now making** under **Off the clock** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history.
_Avoid_: Treating Lab as a separate publishing destination or confusing it with the main Work archive.

**Making pin** (superseded):
The Pin showing what Elias is building right now, in one line with one image. It replaces the Experiments section. When nothing is current, it shows his latest public repository instead. Superseded on 8 October 2026 by the **Stretch direction** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history.
_Avoid_: Experiments section, Lab

**Weekly clipping** (superseded):
This week's history Pin: one surprising, source-linked fact shown like a newspaper cutting, which opens to reveal the week's other two. Superseded on 8 October 2026 by the **Stretch direction** ([#107](https://github.com/3ixas/eliasb.dev/issues/107)); kept for history.
_Avoid_: History widget, history panel

**Experiments section** (retired):
A former compact homepage section for Lab material. It is replaced by **Now making**.

**Library** (superseded):
The public primary-navigation label for the unified Personal signals section. It takes visitors to the existing one-page collection and does not create a separate Library page. Superseded on 8 October 2026 by the six-section homepage ([#106](https://github.com/3ixas/eliasb.dev/issues/106)); kept for history.
_Avoid_: Treating the legacy `/library` path as a separate content system.

**Personal signals section** (superseded):
The single homepage section reached by the **Library** navigation item. Its stable anchor remains #outside-work. It gathers current building, London status, training, fantasy football, reading, cinema, music, and history as personal signals alongside the case studies. Its cards can be grouped and arranged according to the material rather than a fixed taxonomy. Superseded on 8 October 2026 by the six-section homepage ([#106](https://github.com/3ixas/eliasb.dev/issues/106)); kept for history.
_Avoid_: Splitting personality across separate Now and Library sections, or presenting science fiction as a standalone category without enough material to support it.

**About section** (superseded):
The homepage's long-form personal section containing Elias's professional context, connecting thread, interests, portrait, and contact links. The white-tux portrait is the chosen primary image for this section. Superseded on 8 October 2026 by the six-section homepage ([#106](https://github.com/3ixas/eliasb.dev/issues/106)); kept for history.
_Avoid_: A detached profile page that repeats the homepage story.
