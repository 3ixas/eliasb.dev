# Run 24 brief: the timer keeps its answer beside it, the tags rest fresh, the finds go, and nothing restyles the page

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history, and its length limit and "finds and the receipt" gate are lifted), `briefs/run-18.md` (engine, "everything works when touched", smoothness), "Checkpoint 7" to the end of `CLIMB.md`, `AGENTS.md`. Then the files each part names.

All work is under `?v=1`; `main`'s page (no variant) must not change. **Output paths:** `results/r6-a`, `../shots/r6-a`.

**What matters, in Elias's words:** "What matters is whether the experience of going through the site is excellent, delightful, amazing". Judge by watching the page as a visitor; the numbers are a background check. Nothing solid ever fades in or out as a ghost; words may.

This is the first of two polish runs on the six objects. The second takes the lens, the backs of the sheet and the lightbox, and small leftovers: leave those alone. Do the parts in this order.

## 1. The timer keeps its answer beside it
`flowtime` in `things-i-make.tsx` and `things-plates.tsx`, `wind-up-timer*`, `timer-*`, `use-timer.ts`, `wind-up-timer.css`; the model is `jar-answer.tsx`, `jar.css` and how `glass-jar-build.ts` brings its panel in.

Today the slider sits above the opening timer and has left the screen by the time it closes, so the finished timer stands alone on an almost empty screen.
- The name, the line and the case study link stay above. "How long you focused", its slider and the Focus and Break reading move **beside the closed timer**, to its left at 1440, centred on the dial, and stay with it for as long as it is still. They arrive as the case closes, when the parts have left that space, the way the jar's answer arrives. On a phone they stand under the timer, as the jar's answer does.
- Set it as an answer, not a form: the break is what Flowtime gives you, so "Break 8 min" is the large line at the jar's answer size and "Focus 38 min" is the small one by the slider. Same words, no new ones. While it runs, rings or offers the break, the reading still tells the truth.
- It should look like the jar's sibling without being its copy: same type sizes and spacing, the timer's own colour on the slider.
- With reduced motion, no script or focus inside, the timer is whole with its answer beside it. Tab order follows what is seen.
- **Its back:** the two cards stick out past the case, and the keyboard focus ring cuts through "Pomodoro", "cut off at 25 min" and "a sleeping tab keeps". Put the ring around everything that is drawn, with no words crossed, at both sizes.
- **The opening on the light ground:** the pale case back nearly disappears into the page. Give it enough edge, shade and turned-metal tone to be as solid as the parts beside it.

## 2. The tags rest with one stale number, not three
`swing-tags*.ts(x)`, `swing-tags.css`, `argus-prices.ts`.

Today the clock starts as the tags open, so within a few seconds all three read STALE and the picture says the opposite of its sentence.
- At rest the print is still: ages 1 s, 3 s and 7 s, and only the third stamped. Time starts when the visitor asks for a price, by a pull or by "New event". From then every age runs and Argus's own five-second rule stamps as it does now. Turning a tag to its source does not start the clock.
- When the object has left the screen completely it goes back to the resting print, so it is whole when the visitor returns. Never while any of it can be seen.
- **Dark:** on the dark ground the shadows almost vanish and the tags look pasted on. Give the wall something for a shadow to fall on: a soft, still pool of light behind the rail, as the lightbox gives its own glow, or a better idea you can show works. No visible bands or edges in the gradient at 2×, and the light scheme unchanged.

## 3. The finds go
`receipt.tsx`, `finds.ts`, `visit.ts`, `pass-back.tsx`, `visitor-hang.ts`, `story-finds.tsx` and anything else that counts.

Elias asked for the brass icons and the empty circles to go. Under the variant one find is left, the data file on the BNP Paribas story, and the receipt reads "1 to find" beside an empty circle.
- Under the variant nothing counts finds any more: no circle, no "to find" or "found" on the receipt, no sockets and no mention of them in the pass's description, no "Found the …" announcement. The data file on the BNP Paribas story keeps working as the control for its own scene.
- The receipt keeps its other parts, with no stray separator. Remove the code this makes dead under the variant rather than hiding it; `main`'s counts stay as they are.

## 4. Nothing restyles the page
`calm.css` and `calm-ground.css` scope their rules with `body:has(.opening)` and `body:has(.opening, [id="role-story-title"])`. The browser then restyles the whole page whenever an element is added.
- First measure: insert and remove one empty `<i>` in the middle of the homepage and record the style recalculation, in a trace, before and after.
- Scope those rules by an attribute the page itself renders (for example on the `data-site` element), with the same specificity, so no rule changes what it wins over. Include what sits outside that element, if anything does. Prove nothing moved: full-page captures of the homepage, `/work/bnp-paribas`, `/things-i-make`, one case study and `/resume`, light and dark at both sizes, before and after, compared pixel by pixel (reduced motion, so they are still). Explain every difference.
- Then look for what still drops a frame: the lightbox as its tube strikes, the tags going up and down again, the timer. Name the cause from a trace before you change anything, and fix it if it is small. If you can't find it, say so.

## Measuring and report
Smoothness as in run 18 for all six objects, three runs, all given: no frame over 20 ms after the first two, p95 at most 17 ms. One full scorecard; "Inside gaps" on home is expected to miss because the room above objects is set by eye. Static gates as in run 7, and keep the state modules' tests true. Playwright: only the Things I make and receipt specs, one project.

Contact sheets at 1432×850 light and dark and at 390: the timer at eight steps down, settled with its answer, winding, running, ringing, and its back with focus on it; the tags at rest after 20 seconds untouched, after one new price, after ten more seconds; the receipt and the pass's back. Also 1024 and 1920 for the timer. Look at every frame at full size and fix what is below the bar. Save them in the scratchpad `r24/` folder named in your prompt.

Update `VARIANTS.md`. Commit in small commits starting "Calm climb, the polish: "; every commit must typecheck. Don't push. Report as in run 7, and end with what still looks below the bar to you.
