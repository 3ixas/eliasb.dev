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

### Round 1 on the Mac

Neon timed main and round 1's production builds in turn on the M1, homepage, 4x slower (laptop: the middle of three runs; phone: one run).

| | Down: held, late | Up: held, late |
|---|---|---|
| Laptop | 105 → 57, 1146 → 711 ms | 154 → 22, 1307 → 120 ms |
| Phone | 73 → 46, 715 → 617 ms | 87 → 14, 245 → 16 ms |

At the Mac's own speed there was little to win going down (5 → 8 held, 193 → 183 ms late), and the way up fell from 45 to 11 ms late.

### Round 2 (Neon, finished by the lead): clicking through

- **What held it.** Every object on the next page was built inside the click, off-screen ones and their unseen backs too, each measuring itself and so laying the page out again. Now what is off the screen stands as an empty box of its own size and is filled in just after, and all of them are measured together in one frame.
- **What is seen.** The old page gives way in 140 ms while the new one arrives, 280 ms in all, with the title carried across. The first try cut to an empty page, because React hides the group named `root` during a transition; filming it showed that, and the page's picture now has a name of its own. Seen frame by frame in Chromium (1440 light, 390 dark) and WebKit (390 light).
- **Back.** On the live site too, Back started at the top and ran down to where the visitor was for about a second, building every object it passed: `scroll-behavior: smooth` was on the whole page. Now only a link into the same page glides. Back lands in one step, with the objects in the window drawn in that same frame. Canvas details (the tags' strings, the film) still come two or three frames later.
- Found on the way, also live: on a phone the shadow of Optegra's lens lay over most of its story link, so a tap there missed.

Cloud, laptop, 2x slower, main and this build measured one after the other, one run each, the longest task (ms):

| Page | Click through | Back |
|---|---|---|
| Home | 231 → 73 | 343 → 108 |
| Things I make | 327 → 111 | 348 → 114 |

Before the last changes to Back, BNP Paribas's click read 115 and Threshold's 118, against 361 and 281 at the baseline.

### Rounds 1 to 3 together, on the Mac

Neon, main against `0448f92`, homepage, run in turn on the M1 (laptop: the middle of three runs; phone: one run). Longest task, and lateness in all, in ms:

| | Laptop, 4x slower | Laptop, its own speed | Phone, 4x slower |
|---|---|---|---|
| Down | 168 → 142, 2063 → 809 | 79 → 82, 201 → 207 | 153 → 120, 1268 → 824 |
| Up | 42 → 33, 1564 → 195 | 24 → 20, 41 → 13 | 35 → 23, 454 → 55 |
| Click through | 310 → 127, 2049 → 739 | 83 → 80, 315 → 236 | 288 → 145, 1339 → 938 |
| Back | 383 → 151, 1236 → 517 | 95 → 76, 264 → 215 | 324 → 182, 1071 → 598 |

Not better: the way down at the Mac's own speed, which still has one freeze of about 80 ms, and the phone's load (held 14 → 20, longest 145 → 168, one run). Round 4 goes after the first.

### Round 4 (Neon): the last freeze on the way down

With the visitor's own 3D pass at the page's foot taken away, no frame was held at all on the way down at the Mac's own speed; with it, one task ran 74 ms. Setting it up compiled every shader in one go and asked the graphics chip for errors after each, which waits for it; it painted both faces and redid the hologram's maps in one go too. Now each is done once, kept for the next pass, and spread over hidden frames before the pass fades in. Longest task on the way down, development build on the Mac: 73 → 15 ms (the middle of three runs). Lost: a shader that fails to compile no longer says so in the console.

### Rounds 1 to 4 on the Mac, production builds

`main` against `d324f99`, `/fixtures/home`, the middle of three alternating runs: late ms, worst ms.

| | Laptop, own speed | Phone, 4x slower |
|---|---|---|
| Load | 226 → 209, 113 → 108 | 830 → 890, 164 → 163 |
| Assembly at the top | 399 → 48, 121 → 26 | 1150 → 825, 185 → 88 |
| Scrolling down | 199 → 34, 78 → 28 | 807 → 386, 131 → 49 |
| Scrolling up | 33 → 12, 24 → 20 | 300 → 100, **32 → 63** |
| Clicking through | 323 → 14, 89 → 23 | 1414 → 288, 262 → 69 |
| Back | 265 → 78, 93 → 50 | 1067 → 213, 328 → 120 |

Not better: the load itself, on either; and the worst single frame scrolling up on the slowed phone (76, 19 and 63 ms in its three runs), though its total lateness fell by two thirds. Splitting long tasks leaves more, much shorter, late frames in the phone's opening (33 → 61).

### First review (GPT-6.3 Astra, at `0448f92`)

Seven findings, all fixed: an object still to be drawn is drawn at once for print, and its back at once for a turn, however early; a scarf resized from a phone to a laptop mid-knit keeps its day; a click that cuts a page change short keeps its Command key; the header is pinned only when all of it shows; a click fetches code only for objects on the page; and the test of a click mid-change holds the change open. Left: a print in the moment before an object's code has come shows its empty place.

### Second review (GPT-6.3 Astra, at `d324f99`)

Five findings, all fixed: a pass turned over while its scene gets ready hangs on that face; nothing moves or draws the scene before it is ready; the hologram really compiles on a frame of its own; an error while it gets ready takes the scene away; and a picture whose back is still coming turns once it is drawn. The getting ready moved to `warm-up.ts`, which takes `scene.ts` back under 1,000 lines. CI's WebKit also showed that it drops the keys of a click made by script, so a Command-click that cuts a page change short now opens its tab directly.

### Third review (GPT-6.3 Astra, at `8b1df51`)

Two small findings, both fixed: the last change of face is inside the clean-up too, and a click made again keeps the marks of a press. CI's WebKit found one more: "Run again" pressed before BNP Paribas's sheet had woken was lost (6 of 12 runs there; 0 of 12 on `main`, which has the same gap but rarely met it). The press is now kept and run. The times above were not taken again after these fixes.

### Closing review (GPT-6.3 Astra, at `8059b92`)

Nothing blocking. One optional finding, fixed: a test now looks at BNP Paribas's own slider.

### Round 5 (Neon): what reaches the screen on the way down

Elias, on his Mac in the Aside browser: a little better, still "quite a bit of stutter" scrolling down. The rounds before timed the page's own thread at 1x; this one counts presented frames at the Mac's real 2x. Method and raw table: `round-5/`.

- **Kept: 3D only while it is used.** The objects stood in 3D, with their own layers, long after they were built (about 330 layers, 540 MB). Now they are flat until they turn and let their layers go once built.
- **Dropped: waiting for the scroll to rest** before drawing an object or setting up the 3D pass. It bunched the work up: on a slowed Mac, frames with a part not yet drawn went 30 → 44.
- **Kept: fewer blurs.** The timer's blurs are gradients, and the lightbox's brushed metal is two small images (8 KB, fetched when near). The timer's highlights have a slightly crisper edge, seen only when enlarged.
- **Dropped: fewer depth slices** on the timer and the trial lens while they build (105 → 42 and 29 → 16). Less graphics work, but no fewer unfinished frames.

The middle of three alternating runs, 1200 px/s down, laptop at its own speed:

| | 3D only while used, 60 Hz | Fewer blurs, 30 Hz |
|---|---|---|
| Frames with a part not yet drawn | 46 → 35 | 22 → 22 |
| Graphics time, ms | 124 → 105 | 72 → 66 |
| Drawing passes per frame | 3.7 → 3.5 | 3.5 → 2.6 |

The two columns can't be compared with each other: the browser fell to 30 Hz between them, as the Mac's battery passed 20%. That fits Chromium's Energy Saver; low power mode was off and nothing was hot. It was seen in the test browser, not in Aside.

What is left: every remaining unfinished frame comes as the trial lens or the timer enters the screen while it builds. They need their 3D for that, so the cure would change the approved movement. None of this was timed in Aside itself, and WebKit still stutters on the way down, on `main` and here alike.

### Fourth review (GPT-6.3 Astra, at `0b0db05`)

Two findings, both fixed: the timer's shadow mixed light and dark as numbers, which `light-dark()` doesn't take; and the front no longer carries gradients only the back uses.
