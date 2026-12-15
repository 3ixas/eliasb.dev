# Run 18 brief: assembly that moves like Apple's, proven on a drawn timer that works

You are the implementer for one run of a Hill Climb on Elias's portfolio site. You work alone, in a fresh context, for at most 60 minutes. Don't ask questions: if something can't be done as written, leave it out and say so.

**Read first:** `briefs/run-7.md` ("Where you are", "Constraints that never move", "Measuring", report format; its design sections are history), "Checkpoint 7" in `CLIMB.md`, `plan-7/research.md` (part B and the recommendation), `AGENTS.md`. Then `src/components/parts/scroll-assembly.tsx`, `assembly.ts`, `src/components/site/wind-up-timer.tsx`, `wind-up-timer-parts.tsx`, `src/app/wind-up-timer.css`, and Flowtime's plate in `things-i-make.tsx` and `things-plates.tsx`. Open `plan-7/index.html` in the browser and scroll past its second timer: that is the pace and the kind of opening-out that is meant, as a rough sketch. Yours must be far better drawn.

All work is under `?v=1`. **Output paths:** `results/r5-b`, `../shots/r5-b`.

Elias: "the assembling animations happen so quick. There's so much stutter… Apple. Their assembly animations are top-tier. That is the bar to meet and surpass". And the approved idea: **everything on the page works when you touch it**, the same on phone and desktop.

## 1. The engine
- **The cause, measured:** writing `--a`, an inherited property, restyles every node in the object on every frame (2 to 23 ms). An unused inherited property costs the same; moving 12 parts directly costs 0.04 ms.
- Build a small assembly engine for crafted objects: each object declares its parts and, per part, a window of the progress and its `transform` / `opacity` keyframes. Prefer native animations on one shared `ViewTimeline` (Web Animations API), which the browser can run off the main thread; fall back to setting the same animations' time from scroll where it is missing. No inherited custom property changes during a scroll. No filter, mask, shadow or clip is animated; if a shadow must change, cross-fade two.
- It follows the scroll exactly, both ways, with no added lag. Reduced motion and no script show the object whole. Focus inside holds it whole, as today.
- Keep the old path for the objects not converted yet. The new one must be easy to move the other five to in the next runs.

## 2. The pace
- The object gets its own row under its words, off-centre on the site's grid, so no text passes beside it.
- It starts opening when about a quarter is on screen, has about 1.3 screens of scroll to open and close, then about a quarter of a screen of complete stillness before it leaves. It gains that room by rising more slowly than the page (about 40% of scroll speed), never by pinning. At 390 the same, scaled to what fits.
- Few things move at once (eight at most), each part's window overlapping the next, every part settling with weight and none arriving late.

## 3. The drawn timer
- It opens like a product teardown: case back, plated movement with a real gear train, mainspring, dial, hand, bezel with its crystal, knob, separating along one axis while the whole turns from three-quarter view to face on, then closing in working order. Each layer must be worth seeing alone: correct gear meshing, engraving, screws, one light direction, honest thickness at the edges when tilted (a flat disc seen at an angle is not good enough).
- It keeps today's face, colours and proportions when whole.

## 4. The timer works
- Wind it by dragging the knob or the dial, by the slider, or by arrow keys. Minutes click softly under the hand. Let go and it **runs in real time**: the dial creeps back and something visibly beats once a second so it is plainly alive. At zero it rings: a brief physical shake of the bell, silent, once. Then it offers the break length the same way.
- It keeps running while off screen (by the clock, not by frames) and for the visit. Touching it again winds it anew. Nothing starts until the visitor winds it.
- A horizontal or circular drag on it winds; a vertical swipe still scrolls the page on a phone.
- The state (idle, winding, running, ringing, remaining time) lives in one module with no DOM, tested, because run 19 builds a 3D version on the same module.
- Words, facts and figures: only those already in the copy ("Focus", "Break", "min", the link and labels). Assistive technology hears changes when winding ends and when it rings, not every second.
- Remove Flowtime's brass tomato here. Its back turns by a plain press on the object instead (a press, not a drag), by keyboard too, with the existing label.

## Measuring and report
- **Smoothness, the new gate:** `PATH=/usr/local/bin:$PATH node docs/review/2026-12-14-calm-climb/smooth/smooth.mjs out` scrolls past each object at 1432×850, 2×. For Flowtime: no frame over 20 ms after the first two, p95 at most 17 ms, style recalculation under 1 ms a frame. The script finds objects by `.plate__pic`; if your row needs a longer scroll, add a separate script rather than changing this one. The other five are reported only.
- Scorecard: one full run. Assembly reverses must count the timer. If a frozen measure cannot see the new engine's motion, say so plainly; never edit it.
- Static gates as in run 7. Tests for the timer's state module.
- Capture the build at ten even steps down and the same ten up, light and dark at 1432×850 and at 390, as contact sheets; winding, running, ringing, the back; reduced motion. Look at every one and fix what is below the bar. Save them in the scratchpad `r18/` folder named in your prompt.

Commit in small commits starting "Calm climb, the timer: "; every commit must typecheck. Report as in run 7, and end with what still looks below the bar to you.
