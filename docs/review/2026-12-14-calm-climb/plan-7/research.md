# Portfolio and scroll-assembly evidence, 15 December 2026

**Short answer.** The memorable portfolios have one idea you can retell as something you *do* or *watch happen*. Apple's object sequences follow the scroll with no measurable damping. They feel good because they get 0.9 to 1.5 viewport heights (vh) of real travel, move few things at once, and come to rest before they leave. The iPhone Air page does this without a pin, so it is your closest reference.

## A. Twelve portfolios

Opened at 1432x850, plus one 390px load with reduced motion. MB is what had transferred about 6 s after opening. Behaviour is observed unless attributed.

| Site and standing | What a friend would hear | Signature, and what it says | How work is shown | Second visit | Weak points |
|---|---|---|---|---|---|
| [Bruno Simon](https://bruno-simon.com): Awwwards [SOTD 21 Jan 2026](https://www.awwwards.com/sites/brunos-portfolio), listed in [SOTM](https://www.awwwards.com/websites/sites_of_the_month/) | "You drive a car round his portfolio" | Driving knocks over his name: he makes 3D playful | The site is the work; the page links its source | Map, physics | 7.5 MB; work buried in a world; start label clipped on phone |
| [Samsy](https://samsy.ninja): Awwwards [SOTD 16 Oct 2025](https://www.awwwards.com/sites/gen-02-smsy-portfolio), [FWA of the Day, Sept 2025](https://legacy.thefwa.com/cases/gen-02-smsy-portfolio) | "You walk a ghost through a neon city" | WASD walking: real-time graphics skill | Explore, or a Works menu | Roaming; presence counter | 11 MB; 9.7 s largest paint; tiny red text; keys cropped on phone |
| [Léo Parpeix](https://leoparpeix.com): Awwwards [SOTD 14 Sept 2026](https://www.awwwards.com/sites/leo-parpeix-portfolio-2026) | "A smiling stone flower, and you feed a bee" | One character in a warm studio: tenderness, art direction | Large images and outbound links | Bee, yellow Playground | 13.8 MB rising to 18.4; 183 ms worst frame; phone still loading at 5 s |
| [Robin Noguier](https://robin-noguier.com): Awwwards [SOTD 27 Oct 2020](https://www.awwwards.com/sites/robin-noguier-portfolio) | "Each project repaints the whole screen" | Curved image reel: pace and colour | Case studies to read | Little found | Black opening; one project at a time |
| [Dennis Snellenberg](https://dennissnellenberg.com): Awwwards [SOTD 4 Apr 2022](https://www.awwwards.com/sites/dennis-snellenberg) | "Hello in nine greetings, then his name slides by" | Sliding name, smooth transitions: polish | Project list with hover previews | Little found | A greeting delays entry; widely familiar style |
| [Henry Heffernan](https://henryheffernan.com): [Three.js Journey selection, 27 Mar 2023](https://threejs-journey.com/selection/henry-heffernan-portfolio); no major award found | "His portfolio runs on an old PC on a desk" | Camera moves into a working desktop: patience, humour | A site inside the monitor | Desktop programs | 8.2 MB; two start clicks; advises against phones |
| [Rauno Freiberg](https://rauno.me): first in [Maggie Appleton's list](https://maggieappleton.com/design-engineers) | "Huge type on a strip you scrub sideways" | Vertical wheel drives a horizontal strip with a minimap: precision | [Craft](https://rauno.me/craft) wall with 68 clips, some prototypes | Old versions, new clips | Many tiles still blurred at 2.5 s; little context |
| [Paco Coursey](https://paco.me): same list | "One quiet page, perfectly set" | Restraint is the signature | Open-source links and [component demos](https://paco.me/craft) | Edge fades, type | Third column hidden on phone; easy to forget |
| [Emil Kowalski](https://emilkowal.ski): same list | "The person who made that toast" | Motion kept for the products | [Sonner](https://sonner.emilkowal.ski): I pressed the button and got a toast | Essays | Course banner leads; home itself is plain |
| [Lynn Fisher](https://lynnandtonic.com): Chris Coyier, ["one of my favorite Web designers"](https://blog.codepen.io/2021/10/20/338-with-lynn-fisher/) | "She remakes it every year; this one squashes when you resize" | Squash measured mid-resize, then springs back: wit in CSS | Archive of 19 versions, many with case studies | Next year's version | Phone visitors miss the joke |
| [Amelia Wattenberger](https://wattenberger.com): same Appleton list | "A name full of colour and a wall of strange interfaces" | Ideas before finish | Videos and essays | Essays | Says "this site is WIP"; 6.4 MB rising to 21.5 |
| [Benji Taylor](https://benji.org): [Flo Guo's list](https://www.floguo.com/notes/people-i-admire); weaker evidence | "A tiny man walks along the header line and sits on the end" | One 35px drawing on a plain CV: confidence | Live demos in essays: 21 canvases in [Liveline](https://benji.org/liveline), 100 buttons in [Honkish](https://benji.org/honkish) | Watching what he does next | Very small grey text |

### What the best four have

My four are Bruno, Rauno, Lynn and Benji.

1. **One retellable event**, usually a verb: drive, scrub, squash, walk.
2. **The idea is the medium.** Lynn's joke is browser resizing. Benji's uses the page's own rule. Neither is decoration placed beside content.
3. **Everything else goes quiet.** Benji moves one thing.
4. **Depth behind it:** runnable pieces, archives or source. Only Bruno makes you play before reaching it.

### What I did not see anyone do

Judged only on the pages I opened.

- **Put real product work, running, on the first page.** The best demos are one click away, and most are the author's own libraries.
- **Let you break it:** long names, empty data, a slow network, keyboard only.
- **Show the decision beside the working result:** the rejected version, the trade-off, what shipped.
- **Prove quality live:** frame rate, page weight, a reduced-motion switch.
- **Offer a two-minute route for someone hiring.**

**My inference for your site:** six objects that assemble is a noun. Choose a verb. If each finished object does its job on real work (the lens sharpens a detail, the timer runs), the assembly becomes the start of the idea. The brass icons break rule 2.

## B. Apple, measured

Headless Chromium, 60 Hz, this laptop. The wheel burst was 5 x 100px.

| Sequence | Pin hold | How progress is spent | Method | Frames in 3 s wheel |
|---|---|---|---|---|
| [Mac Studio](https://www.apple.com/mac-studio/), internals | 1.33vh | Interior layers change, dimension lines draw, then the shell closes | Layered elements, 3 to 8 moving | None over 20 ms |
| Mac Studio, ports | 2.2vh | Still for about 0.4vh, turns over about 1.4vh, still for about 0.3vh | Canvas, 90 JPEGs, 7.9 MB, about 14px per frame | None over 20 ms |
| [AirPods Pro](https://www.apple.com/airpods-pro/), audio | 1.5vh | Over half plays before the pin; still for at least the last 0.35vh while text arrives | Scrubbed 4.9 s video | None over 20 ms |
| [Vision Pro](https://www.apple.com/apple-vision-pro/), displays | 1.43vh | **Never fully stops:** rises at about 18% of scroll speed while layers separate | Scrubbed 5 s video, 7 to 9 moving | None over 20 ms |
| [iPhone 18 Pro](https://www.apple.com/iphone-18-pro/), camera | 1.2vh | 46% plays before the pin; ends exactly at release | Scrubbed 5 s video | 13 of 166 over 20 ms, worst 50 |
| [iPhone Air](https://www.apple.com/iphone-air/), cameras | **None** | 87% plays in 0.9vh as the phone rises into frame; the last 13% takes another 0.9vh | Scrubbed 4 s video in normal flow | None over 20 ms |

**Lag.** Canvas draws ended 4 to 5 ms after scrolling stopped, and video seeks within about 17 ms. Transforms and opacity had settled by my first sample, roughly 50 ms after. The exception was iPhone Air's captions, which eased in with a time constant of about 50 to 130 ms. As a check, the same sampler read 166 ms on a page I built with 10%-per-frame damping.

**Reduced motion.** Mac Studio's canvases disappear and front and back become two stills. The internals show the finished case with its dimensions. iPhone Air shows a still phone with every caption visible. AirPods loses its pin.

## Long builds without a chaotic pin

1. **iPhone Air: front-load in flow.** Start as the object enters, finish most of it by full framing, then let it barely move while it leaves.
2. **Vision Pro: slow it, don't stop it.** The headline clears first and the caption follows below, so no text passes the object. This is technically sticky, but reads as weight.
3. **[Zynteiro's gearbox](https://zynteiro.com/insights/scroll-scrubbed-exploded-assembly/): in flow, parts in working order.** "Nothing is pinned, nothing is trapped." It ran over only about 0.55vh, so copy its ordering, not its length.
4. **[Ciechanowski's watch](https://ciechanow.ski/mechanical-watch/): the reader drives.** 93 canvases, no sticky elements.

NN/g partly supports the owner's instinct: ["The majority of our study participants were at least mildly disoriented by scrolljacking."](https://www.nngroup.com/articles/scrolljacking-101/)

## Recommendation

**Choreography**
- Give each object its own row, with text above and below, never beside it.
- Begin when about a quarter is visible. Spend 1.2 to 1.5vh, with the last 25 to 30% still.
- Get the length from drift. If an object is *h* viewports tall and moves at (1 - *k*) of scroll speed, it stays fully visible for (1 - *h*)/(1 - *k*) vh. At h = 0.6, that is 0.4vh normally and 1.0vh at k = 0.6.
- Overlap part windows, with no more than about 8 moving at once.
- These numbers are my synthesis, so prototype one object before converting six.

**Technique**
- Use `transform` and `opacity` keyframes per part on one shared `view-timeline`, in CSS or through `ViewTimeline`. Chromium says ["transform, opacity, filter, and backdrop-filter"](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/animation/README.md) can change on the compositor. Custom properties are not on that list.
- Support is now broad: Chrome 115, Safari 26, [Firefox 159](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159) ("enabled by default", 27 October 2026). Safari added ["threaded scroll-driven animations"](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes.md) in 26.4. Show the assembled object as the fallback.
- Don't damp the object. Native timelines can't: ["The moment the scroll stops, the movement stops too."](https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/) Let captions ease instead, as iPhone Air does. If a notched mouse wheel still looks steppy, test 80 to 120 ms in script, accepting main-thread work.
- **Don't assume an inherited custom property causes your stutter.** web.dev says changing one affects ["the styles of potentially all elements in the subtree"](https://web.dev/blog/at-property-performance), and measured 252 runs per second against over 214,000 with `inherits: false`. But in my test (40 SVG parts, 4x CPU slowdown) style cost per frame was 0.53 ms for the inherited property, 0.55 for `inherits: false` on each part, 0.17 for scripted transforms and 0.12 for native keyframes. All held 60 fps. Record a trace of your page first; SVG repainting, filters and masks are my suspects, untested.
- [`content-visibility`](https://web.dev/articles/content-visibility) skips off-screen rendering, so it won't help an object already in view. Limit promoted layers: each ["requires memory and management"](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count).
- Keep image sequences as a last resort. Apple's ports sequence alone weighs about as much as Bruno's whole opening.

## Screenshots worth opening

- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-ia.jpg (iPhone Air, no pin)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-avp-displays.jpg (Vision Pro drift)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-ms.jpg (Mac Studio, both sequences)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-app-audio.jpg (AirPods Pro)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-rm.jpg (reduced motion)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-benjiwalk.png (the walking man)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-play.jpg (Bruno, Samsy, Léo, Benji in use)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-play2.jpg (Lynn, Rauno, Paco, Emil)
- /private/tmp/claude-501/-Users-elias--t3-worktrees-eliasb-dev-prototype-calm-climb-4fc8867d368a8476/e9a40170-34d6-453e-839a-e282101ab46b/scratchpad/plan/research/shots/sheet-h2.jpg (Henry's desktop, Zynteiro's gearbox)

## Not covered or not verified

- **Feel on real hardware.** Headless wheel input has no trackpad inertia or browser smoothing. I used no Safari, no real phone and no 120 Hz display.
- **Apple's masks and custom properties.** The lag sampler read transform, opacity, clip-path and video time only. I did not isolate what produces Vision Pro's drift.
- **Your own page.** I did not profile it, so the cause of the stutter is still open.
- **Accessibility.** No keyboard or screen-reader audit of the portfolios, and sound was not heard.
- **Depth.** I did not open Robin's or Dennis's case studies or Henry's programs.
- **Awards.** CSS Design Awards was checked only far enough to see Bruno [nominated for 2025](https://www.cssdesignawards.com/woty2025), not the result. The month of his Awwwards SOTM is unconfirmed.
