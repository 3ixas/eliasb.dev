# A calmer homepage: the hill climb

Started 26 December 2026 from `main` at `eaee2bd`. An exploration, on its own branch. Nothing here is approved for the live site.

## The outcome

Elias, passing on what his father (a creative director) and his wife said, and agreeing with it: the design and the approach are good, but it has gone too far. "A bit too much going on", "too in your face, a bit too big and a bit too chaotic", on both sizes and "especially the phone version".

- **Keep**: real objects on a calm ground, the staff pass, the type, the colours, the words and every fact. It must still be recognisably this site.
- **Change**: pull it back until it is calm without being boring.
- **Scope**: the homepage. The inner pages keep their design until a direction is chosen.

## What makes it chaotic

Each object is good alone. The trouble is that they are all equally loud: 14 objects, each in its own material, each building itself as it is scrolled, most as wide as the phone, over 25 screens.

## References

| Reference | What it does | What to take |
|---|---|---|
| [ramp.design](https://mobbin.com/sites/sections/f61f66c0-5b44-471b-9ef7-f382746d4f76) | One small lively object in a large empty cell | An object can be small. The room round it makes it precious |
| [Pentagram, Work](https://mobbin.com/sites/sections/0964cb3b-e8a4-4e57-a6d1-e2ecfe445497) | Pictures with one small caption each, all set the same way | One repeated arrangement, so only the work changes |
| [rauno.me, on Vercel's homepage](https://rauno.me/craft/vercel) | "An exercise in constraint and tranquil beauty" | What feels out of rhythm with the page is not built |
| [emilkowal.ski](https://emilkowal.ski) and [paco.me](https://paco.me) | A few lines of text and a short list | The whole person in a screen or two |
| [Weiser and Brown, Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology) | Calm moves between the edge of attention and its centre | Most objects rest at the edge; a visitor brings one to the centre |
| [Tuch et al. 2012](https://www.sciencedirect.com/science/article/abs/pii/S1071581912001127) | Low visual complexity is judged more appealing within 17 ms | Fewer things a screen is worth more than better things |
| [NN/g, scroll animations](https://www.nngroup.com/articles/scroll-animations) | Pleasant once or a few times, wearing when repeated | One scroll-driven moment, not fourteen |

Mobbin's screens were looked at. The other sites were read as text, not seen running.

## Targets, fixed before the first edit

Measured on a scripted walk (a frame every 0.7 of a screen) at 390 × 844 and 1440 × 900, in light.

| # | Target | Baseline phone | Baseline desktop | Aim |
|---|---|---|---|---|
| 1 | Length, in screens | 24.7 | 24.6 | 12 or fewer |
| 2 | Scenes the scroll drives | 14 | 14 | 1, plus soft arrivals |
| 3 | Stretches that hold the page | 6 | 6 | 1 at most |
| 4 | Stops where drawing covers over 40% of the screen (the last, London, aside) | 10 | 3 | 0 |
| 5 | Widest object in Work and Things I make, as a share of the column | 100% | 66% | 72% on a phone, 45% on desktop |

**Judges**: Codex (GPT-6.3 Astra, medium) and Gemini (Gemini 4 Neon, medium), each in a fresh thread that sees only the pictures. Each scores calm, one focus a screen, size and space, memorable, tells you who he is, and one family, out of 10. After the baseline each compares two versions, unlabelled and in an order swapped between the two judges.

**A round is kept** when neither judge prefers the version before it, calm rises, and "memorable" and "tells you who he is" each stay within half a point of the version before it.
**Done** when both judges give calm, focus and size at least 8.5 and memorable at least 8, with all five measures met. Then Elias decides: this is taste, and scores only help.

**Must not break**: WCAG AA, the 13 px floor, reduced motion, no script, every link and fact reachable, no sideways scroll.

**Allowance**: 14 judge sessions (2 baseline, 10 for up to five rounds, 2 to confirm) and three hours.

**Limits of the proof**: judges see still frames, so neither can judge how it feels to scroll. Smoothness and touch need Elias's iPhone.

## Rounds
