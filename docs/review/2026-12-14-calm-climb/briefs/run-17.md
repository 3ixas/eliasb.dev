# Run 17 brief: put right what Elias found

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), then "Checkpoint 7" at the end of `CLIMB.md` (his comments in his own words, the causes found, his answers), then `AGENTS.md`. All work is under `?v=1`; `?v=0` must still show `main` exactly.

**Output paths:** `results/r5-a`, `../shots/r5-a`.

The bar is the best portfolio sites there are. A fix that works but looks ordinary is not finished. Do the sections in this order; if time runs short, stop cleanly after a finished section.

## 1. The staff pass: shadow and strap
- The shadow ends in a hard horizontal edge near the top, and the edge moves when the pass is dragged. The wall that catches it (`backdrop` in `src/components/parts/lanyard/scene.ts`, `follow()`) stops in view. The strap also begins in mid-air, 69 px down: `measure()` reads `--rise`, which nothing sets.
- The strap and its shadow must run up past the top of the window, behind the top bar's words, with no visible edge at rest, mid-swing or at the furthest drag, in light and dark, at 390 and 1440. The bar's links must stay readable and pressable. The flat fallback pass must match.

## 2. The staff pass: free to drag
- Remove the "invisible box" (`LOOK.hold`, used near `scene.ts:557`, and the limits in `physics.ts` `pulled()` / `withinReach()`).
- Within the strap's natural stretch it behaves as now. Past it, the clip lets go: the strap springs back up and the card stays under the pointer, anywhere in the window, tilting with the movement. On release it flies back, the clip catches it, and it swings to rest. It must never be lost: release outside the window, pointer cancel, resize, tab switch and turning mid-flight all bring it home.
- The canvas must draw the card wherever it goes, with its shadow, and never be clipped. It must not cover or block anything when the card is home.
- Pulling the pass down switches the theme today. Keep that, but only when it is let go still clipped after the cord's click; a pull that unclips the card never changes the theme.
- On touch, a vertical swipe that starts on the pass must still scroll the page as it does now; a deliberate drag moves the pass. Say exactly how you tell them apart. The keyboard turn, the focus ring and reduced motion keep working.

## 3. The pass's back
- Comment 7: the month strip, the year line and the seven empty circles are not understood. Remove all three (and the pins a full set earns).
- Draw a year-by-month punch card instead: columns headed J F M A M J J A S O N D, one row per year with the year printed at its left, a clean punched hole for each month worked, the current month ringed in the pass's colour while the role is current, unworked months as faint printed dots. The dates stay printed beneath. It must explain itself at a glance, be well set, and read on the 3D card, at 390 as well. It must also work for a role that spans four years.
- Finds are still counted elsewhere for now; the pass's hidden description must no longer mention them.

## 4. The opening
- Remove "Work" and "Say hello" under the paragraph. Close the empty space beneath so the first object starts to show at the bottom of a 1432×850 window, without the pass colliding with it.
- The two links' blue underline looks "lazy", "like a really basic default browser hyperlink". Build three replacements behind `?link=a|b|c` (carried like `?v`; `a` is the default). Apply each to every text link on the ground, including the story links:
  - **a:** words in ink with a fine hairline rule in a soft ink, set clear of the descenders; on hover and focus it darkens from left to right.
  - **b:** a pen stroke under the words, drawn with slight pressure variation (`hand.tsx` is the house style), in the subject's own colour.
  - **c:** no rule; a small drawn mark carries the link (BNP's green tile, and one of equal quality for "products of my own."), with a clear hover and focus state. Links that already end in an arrow keep the arrow.
- All three need an affordance that does not rely on colour alone, 3:1 for any rule that carries meaning, and wrapping that looks right at 390.

## 5. Section headings
- "Work", "Things I make", "Where I'm headed", "Off the clock" and "Say hello" "go missing a little bit" as he scrolls; he does not want them massive. Today they are the smallest words in their sections.
- Build two answers behind `?head=a|b` (`a` is the default):
  - **a:** the heading becomes its section's one title: Newsreader 500 at the title step (about 30) with its drawn mark scaled to match. Subject names, the Where I'm headed statement and the email step down to the prose step in ink, so nothing in a section competes with its title.
  - **b:** sizes stay as they are, and the heading stays at the top left while its section is read, small and quiet, on the page's own ground, leaving with its section. Nothing may show through it or collide with it, and it must not shift or fade.
- Keep the frozen Steps, Heading gap and Inside gaps measures met in both.

## 6. The top bar
- "The Elias Bennett looks like a different font and font weight… The spacing looks slightly off". One typeface (Instrument Sans), one size, one weight and one baseline for the name, the greeting and the links. Equal visible space between neighbouring links, measured from glyph to glyph, with the theme control on the same step and its right edge on the frame's right edge. The name's left edge on the frame's left edge. Same care at 390 with "Menu". It still scrolls away.

## 7. The stamp
- Remove "Illustrative" from the front of BNP's plotter sheet under `?v=1`, with its part of the build.

## Not in this run
The brass icons, the receipt, the run photo, the copy, the assembly's speed and wiring. Do not touch them.

## Measuring and report
Scorecard: one full run on the defaults, then `--only home-1440-light,home-390-light` for `?v=1&head=b` and for `link=b` and `link=c`. Verify the four frozen hashes. Static gates as in run 7.

Captures, looked at one by one, light and dark at 1432×850 (2×) and 390: the opening at rest; the pass at four far corners mid-drag, at release, and home again; the pass's back for the BNP role, and a four-year role if one is shown; the three link styles; both heading styles at each section; the top bar enlarged. Save them in the scratchpad `r17/` folder named in your prompt.

Write the pass tests first where the behaviour is testable without a browser (the physics has no DOM): unclip past the stretch, return home from anywhere, theme only when still clipped. Put them beside the existing physics tests if there are any, and say if there are none.

Commit in small commits starting "Calm climb, put right: "; every commit must typecheck. Report as in run 7, and end with what still looks below the bar to you.
