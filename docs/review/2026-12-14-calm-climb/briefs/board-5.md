# Board 5 brief: the lower homepage

You are drawing a live design board for the last three sections of a portfolio homepage: **Where I'm headed**, **Off the clock** and **Say hello**. You work alone, in a fresh context, for at most 60 minutes a part. The Lead judges the board and takes it to Elias. **Nothing in `src/` changes.** Don't ask questions: if something can't be done as written, leave it out and say so.

Two parts, two agents, one after the other, on one page:

- **Part 1:** the page, its files and **Off the clock**.
- **Part 2:** **Where I'm headed** and **Say hello**, in the places part 1 left for them.

## Where things are

- **Worktree (read only):** `/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476`
- **Output folder:** given in your prompt. A static page: `index.html`, `board.css`, `board.js` (shared), `clock.js`, `headed.js`, `hello.js`, each section's own CSS beside it, `fonts/`, `img/`. Everything local: the finished page makes no network request. No framework, no build step, no library.
- **The page as it is now:** http://127.0.0.1:3645/?v=1 (leave it running). Run `export PATH=/usr/local/bin:$PATH` first. One headless browser at a time; close it when done. Playwright loads from the worktree's `node_modules`; copy the pattern in the scratchpad's `walk.mjs` and `join.mjs`.

## Why

Six objects above these sections are finished: a plotter's sheet, a lightbox with two films, a trial lens, a savings jar, three swing tags, a wind-up timer, and a staff pass on a lanyard at the top. They are drawn, sit straight on the page's ground with true shadows, put themselves together as you scroll, do a real job by hand, and turn over. Then the page drops to small type, boxes for days, a photo bigger than any object, and an ending that is three links.

Elias's goal: "The bar is set at one of the best portfolio sites in existence. Our purpose here is to exceed that bar." And: "What matters is whether the experience of going through the site is excellent, delightful, amazing."

**Before you draw, study the bar:** look at the live page from the top at 1432×850, then read how one or two objects are drawn: `wind-up-timer*` and `timer-layers.tsx` (metal, enamel, light), `swing-tags*` (paper, string, stamp), `glass-jar*`, `staff-pass.tsx`, `pass.css`, `calm.css`, `calm-ground.css`. Reuse their techniques and tokens.

## Rules

- **Drawn, not 3D.** SVG, CSS, canvas where it earns it. On the ground: no panel, no card, no box round anything. Ground `#efece8` light, `#0d0d0f` dark; take the exact values from the live page. Objects keep their own colours in dark, lit for it.
- **Real things:** right anatomy, true proportions **to each other**, one light from the upper left, contact shadows that touch. Material you can name: steel, paper, cloth, board.
- **Nothing solid fades in or out.** Things arrive by moving, dropping, sliding, being laid or drawn. Words may fade.
- **Everything works** when touched, pressed or used by keyboard, the same on a phone. Every gesture also has a plain button or is itself a button with a name and a visible focus ring. Reduced motion: everything rests finished, and controls change state without movement.
- **Scroll puts things together**, backwards too. Scrub, don't trigger. Movement only with `transform`, `opacity`, `clip-path` and canvas.
- **Words: only those listed here.** No new sentence, label, caption, joke, brand or lorem. Numbers, dates, ticks and marks without words are fine. If an object needs a word that isn't listed, draw it without, and tell the Lead.
- Text at least 13 px. No eyebrow labels above headings beyond those listed. No central column: the frame is 1216 px wide at most, set as the live page sets it, and the composition uses its whole width. Links are the live page's pen stroke; headings its larger section heading.
- Calm: one thing to look at first in each section, then the rest. Space is part of it.

## Part 1: Off the clock

**One still life on one ground line.** After six objects shown one at a time, this is a single scene: what he puts down at the end of the day. Every thing stands or leans on the same line, overlapping a little where real things would, set down one after another as you scroll. At 1432×850 the whole scene and its heading fit in one window.

1. **The weight stack: the main object, tallest and most finished.** Seven steel plates from a cable machine in their guide rods, the cable up out of the top, a selector pin on its cord. Each plate carries its day, stamped or painted as on a real stack: Mon to Sun, top to bottom. The pin is in today's plate. Move the pin, by dragging, pressing a plate or with the arrow keys, and the stack lifts from that plate up, with weight in the movement, settles, and the words beside it change. A press on the pin's plate lifts it once more.
   - Words: "Today's workout", or "Monday's workout" and so on for another day; the session, set large. Mon "Upper body gym", Tue "Lower body gym", Wed "Zone 2, assault bike", Thu "Upper body gym", Fri "Lower body gym", Sat "Skipping rope intervals", Sun "Assault bike intervals". Short cues if a plate has room: Upper, Lower, Zone 2, Upper, Lower, Rope, Bike. "My training week" is the group's name for assistive tech.
   - Today is the visitor's own day. The default on load must be right.
2. **The tear-off calendar block:** a thick pad on its board, perforations, the stubs of torn leaves. The leaf has the date and the fact: "14 December 1782", "The Montgolfier brothers first test fly an unmanned hot air balloon in France; it floats nearly 2.5 km (1.6 mi).", with the portrait printed on it. Label, on or beside it: "Odd but true, from this week in history". Credit: "Live from Wikipedia", "Image: Unidentified painter · Public domain". Pull or press the leaf and it tears off and falls away, showing the next. Get the week's other facts from the live page (press the date button), each with its own image and credit; use only what it gives.
3. **The book:** a real paperback standing or leaning, with thickness, a spine and page edges, its live cover on the front. "Now reading", "A Game of Thrones", "George R.R. Martin", link. Pressed, it goes to Goodreads; on hover or focus it tips out a little.
4. **The film:** "Last watched 16 Dec · ★★★", "Dune: Part Three", link to Letterboxd. Choose the truest small object for a watched film: a torn cinema ticket with the poster printed on it, or the poster as a folded one-sheet. Say why.
5. **The run photo:** `/signals/running-central-london.webp` as a small print, no bigger than the book, leaning against something, with "Out on a run, central London." written on its white edge in the site's handwriting (`hand.js` in `board-4/`, or the jar's label). Pressed, it comes up large in place and goes back.
6. **What I'm building now:** words on the ground, quiet: "What I'm building now", "ekit", "Elias's personal agent skills and shared instructions for Codex, Claude Code and OpenCode.", "Live from GitHub".
7. **A switch for Elias: "GitHub, the past year", on or off (default off).** On: a length of eight-channel **punched paper tape**, one row of seven holes a week, 53 weeks, hole size by how busy the day was, with the sprocket holes real tape has, lying along the front of the scene. Use his real public data (fetch `https://github.com/users/3ixas/contributions` once while drawing and save what you need locally).

**Phone, 390×844:** not the desktop scene made small. The stack at full width with its words, then the rest in pairs on ground lines of their own, every target at least 44 px.

**The page:** build the shell too. In order: a bare lead-in strip (the live page's "Everything I've built (6) →" line, so the sections are seen where they sit), then `#headed`, `#clock`, `#hello` with a plain placeholder for part 2, the scroll driver, and a small fixed bar for the reviewer with Light / Dark and the switches. The bar is the reviewer's tool: plain, small, out of the way, hidden by `?bare`.

## Part 2: Where I'm headed

**Three strands, one rope.** The section already calls its three parts strands. Three cords in the subjects' colours, Optegra `#07535b`, BNP Paribas `#00965e`, Threshold `#c58f5e`, come in apart, each by its own words, and are laid into one rope that runs on off the edge of the window: where he's headed. The scroll lays it: the point where the three close moves along, each cord turning as it goes in, as a ropemaker's top does it. The rope is the picture and the layout. It is big, as thick as the timer's handle at least, with yarns you can see in each cord, a whipping at each cut end, and true over and under.

- The statement is the section's main thing, set large: "I'm working towards the judgement, depth and range to be trusted to **decide what to build**, **build it well** and **get it used**." The three ends are buttons. Press or hover one, or take hold of its cord in the rope, and that strand is drawn out of the lay, the others easing apart, and its words come forward; let go and it lays back in.
- Its three parts, each with its strand:
  - "Close enough to users to know what's worth building." "At Optegra, split tests and dashboards guided what the engineers built next." "The Optegra story →"
  - "Knowing it well enough that people can rely on it." "Six months from never writing C# to shipping production code, in a pricing engine of around 70 projects." "The BNP Paribas story →"
  - "All the way, from first idea to how it gets used." "Threshold, from 57 user stories to a live site." "The Threshold case study →"
- On a phone the rope runs down the page: each part gives its cord to it, so it thickens as you read, and it runs off the edge at the end.
- **Switch: "Rope" or "Type only".** Type only is the same section with no object, at its very best: the statement very large, the three parts under it. It must be a fair rival.

## Part 2: Say hello

It ends the page, which began with his staff pass. Two live options on a switch; both have the heading "Say hello", the email `eliasthebennett@gmail.com` at display size with Copy (Copied), and Résumé →, GitHub ↗, LinkedIn ↗ as links.

- **A. Your visitor pass.** The answer to his staff pass: a pass of your own, on a lanyard from the top of the section. The same family as his, but the kind a front desk prints: paper in a clear holder, "Visitor" as on the site's 404 (`visitor-pass.tsx`), today's date, and what you did here, printed as it changes: "This visit:" "1,000 paths priced", "0 flags flipped". "New seed" beside it stays a button. **You sign it:** a line on the pass takes a pen, by pointer or finger, in the site's ink; the signature stays on this device. It must also be whole for someone who never signs, and by keyboard. It turns over like his.
- **B. The desk bell.** A brass reception bell beside the email. Press it: the plunger goes down, the dome shivers, and the address is copied (Copy turns to Copied). No sound.
- The section closes every page, so say how much each weighs (KB of code and drawing), and what the light form for the other pages would be.

## Before you finish, each part

Screenshot at 1432×850 and 390×844, light and dark: the arrival at five or six steps, at rest, and every object's other states. Make contact sheets, **look at every one at full size**, and ask: would this stand beside the timer and the jar without looking like a first go? Are the proportions true beside each other? Is anything flat, generic or clip art? Is text cut, crowded or under 13 px? Is there sideways scroll at 390 or 1432? Redo what fails. Three things drawn superbly beat six drawn adequately: the main object first.

Record frames through one slow scroll of your sections: no frame over 20 ms after the first two.

## Report

Under 400 words: what each object is and what makes it real; where you left the Lead's idea and why; any word you wanted and didn't have; frame times; what you think is still below the bar; time taken.
