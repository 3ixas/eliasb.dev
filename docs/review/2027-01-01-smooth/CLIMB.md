# Smooth as butter: the climb (1 January 2027)

Elias, 17:15 UTC: "what's missing now is smoothness. The animations and the motions and everything, when everything comes in on the load, even when you're scrolling down, scrolling up, clicking through: that kind of smoothness, everything just feels smooth as butter." He asked for a couple of iterations with the hill climb, built by Gemini Neon.

## What counts

1. **No held frames.** The page never stops the eye: the main thread is not held past a frame while the page opens, scrolls, or changes.
2. **Movement with no corners in it.** Anything that moves starts and stops without a jump in its speed, whatever the scroll does (a wheel's steps, a flick, a turn back up).
3. **Clicking through is one movement.** The next page arrives; it is not cut to.

Measured by `walk.mjs` here, against a production build, the same way each round. Elias judges the feel on his own Mac and iPhone; the numbers only say whether a round is worth showing him.

## What must not change

- The amount of movement, approved 28 December: each object builds once as it is scrolled to, and stays built. No object loses its build, its detail, its size or its place, and no words change.
- "It flows, it never falls": no bounce, overshoot or drop (DESIGN.md "Motion").
- The phone's sizes (PR 671) and the opening speed (PR 670): the largest text still paints in the first frame and nothing at the top waits for an entrance.
- Reduced motion shows every end state at once. No script, print, forced colours and keyboard focus work as now. Layout shift at most 0.01.
- `pnpm check`, the JavaScript budgets and the end-to-end suite pass, with no test weakened.

## Allowance

Four rounds or five hours, whichever is first, with the last hour kept for the full checks and the review. Neon builds on Elias's Mac through T3 Code; the lead measures here. No paid calls.

## Baseline: main at `913849e`, laptop, 2x slower, one run

`held` is tasks longer than 16.7 ms, `late` is how far past it they ran in all (ms), `worst` the longest (ms).

| Page | Opening (load + open) | Down | Up | Click through | Back |
|---|---|---|---|---|---|
| Home (fixtures, every feed answering) | 59 held, 2336 late, worst 145 | **178 held, 2322 late, worst 122** | 12 held, 326 late | 46 held, **worst 222** | 24 held, worst 418 |
| BNP Paribas | 16 held, 578 late, worst 116 | 0 | 0 | 30 held, **worst 361** | 7 held, worst 135 |
| Things I make | 28 held, 1370 late, worst 139 | 42 held, 105 late | 0 | 37 held, **worst 347** | 9 held, worst 207 |
| Threshold | 12 held, 375 late, worst 86 | 0 | 0 | 31 held, **worst 281** | 6 held, worst 126 |

What the trace blames: on the homepage's way down, `Commit` (1638 ms) and `Layerize` (1241 ms), which is the number and size of the layers and canvases, not script (870 ms). On every click through, React putting the whole next page in at once (`update`, 560 to 720 ms) and its first layout (350 to 630 ms).

## Rounds

### Round 1 (Neon): the homepage's scroll

On the M1 Mac's graphics chip (live site, 4x slower) scrolling down held 99 frames and up 146. Neon took suspects away one at a time: the 3D staff passes were 68% of the lateness going down and 91% going up, nearly all of it from resizing their unseen hit targets every frame; then the scarf (blurred shadows redrawn on every scroll step); then hidden 3D slices of finished objects. SVG noise and drop-shadows cost nothing. Fixed in `5f81678`, `e11316b`, `24d4d06`, `2fed7c4`, with the same look.

The cloud can't judge this: it has no graphics chip, so it never draws the 3D passes, and painting in software hides the rest (178 held before, 195 after, one run each). So both builds are timed in turn on the Mac.

### Round 3 (lead, while the Mac was out of reach): the curve a build follows the scroll on

A build took a share of what was left each frame, so it set off at full speed on every step of a wheel. It now gathers speed and gives it up, as on a spring that never swings past (`assembly-engine.ts`). In a simulation of a wheel, a flick and a sudden jump, the sharpest change of speed falls by 20 to 70%, at 60 and at 120 frames a second, and a build is home within 0.1 s of when it was before. Unchanged on a slow, steady drag at 120, which was already smooth.
