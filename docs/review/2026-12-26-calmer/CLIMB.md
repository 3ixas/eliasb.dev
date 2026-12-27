# A calmer homepage: the hill climb

Started 26 December 2026 from `main` at `eaee2bd`. An exploration, on its own branch. Nothing here is approved for the live site.

## The outcome

Elias, passing on what his father (a creative director) and his wife said, and agreeing with it: the design and the approach are good, but it has gone too far. "A bit too much going on", "too in your face, a bit too big and a bit too chaotic", on both sizes and "especially the phone version".

- **Keep**: real objects on a calm ground, the staff pass, the type, the colours, the words and every fact. It must still be recognisably this site.
- **Change**: pull it back until it is calm without being boring.
- **Three first, then one** (Elias, 10:00 UTC): option 1 with barely any changes, option 2 with a few more, option 3 as a stretch. He picks one and the climb goes on from there.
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
**From round 3**, on Elias's words of 26 Dec ("still being the best portfolio site ever... That's the bar that we're trying to surpass"), each version also gets a `best` score against the most acclaimed portfolios (rauno.me, bruno-simon.com, lynnandtonic.com, wodniack.dev, brittanychiang.com), which the judges score too. A round that is calmer and more ordinary is not progress. Calm may slip by 0.2, the judges' own noise, if `best` rises.
**Done** when both judges give calm, focus and size at least 8.5 and memorable at least 8, with all five measures met. Then, from round 3, `best` at 9.3 or more, level with the highest of those sites. Then Elias decides: this is taste, and scores only help.

**Must not break**: WCAG AA, the 13 px floor, reduced motion, no script, every link and fact reachable, no sideways scroll.

**Allowance**: 14 judge sessions (2 baseline, 10 for up to five rounds, 2 to confirm) and three hours.

**Limits of the proof**: judges see still frames, so neither can judge how it feels to scroll. Smoothness and touch need Elias's iPhone.

## Rounds

### Baseline: the live homepage

| | calm | focus | size | memorable | tells | family |
|---|---|---|---|---|---|---|
| Codex, phone | 5.8 | 6.3 | 6.1 | 9.0 | 7.5 | 7.7 |
| Codex, laptop | 6.7 | 7.2 | 7.4 | 9.3 | 8.1 | 8.2 |
| Gemini, phone | 4.6 | 6.2 | 5.5 | 8.6 | 8.0 | 6.1 |
| Gemini, laptop | 5.4 | 6.6 | 6.8 | 9.0 | 8.4 | 6.4 |

Both named the same culprits: the career path is too long, the objects that build themselves should stand still, and the weight stack, the history calendar and the ropes should go. Both would keep the two passes, the BNP Paribas sheet, the jar and a small scarf.

### Round 1: three options, at `/calm/1`, `/calm/2` and `/calm/3` (`/calm/0` is the live homepage)

1. **Turned down.** The same page and the same assemblies. Objects at about three quarters, half the hold, the path in 6 screens of scroll instead of 8 and without its floating pictures.
2. **Everything still.** Each object arrives whole, words at the left and object at the right every time. The path is one drawing. The ropes, the weight stack and the history calendar are out, and the scarf is small and finished.
3. **A shelf.** As option 2, with the six projects as small objects, three to a row (one small row each on a phone).

| | Live | 1 | 2 | 3 |
|---|---|---|---|---|
| Length on a phone, in screens | 24.7 | 20.9 | 10.9 | 7.5 |
| Length on a laptop, in screens | 24.6 | 20.9 | 8.8 | 6.7 |

Judged together by both, unlabelled and in opposite orders. Both ranked them 2, 3, 1, live.

| calm / focus / size / memorable / tells / family | Live | 1 | 2 | 3 |
|---|---|---|---|---|
| Codex, phone | 4.6 5.8 5.3 9.1 6.4 7.1 | 6.1 6.9 7.3 8.9 7.1 7.8 | **8.7 8.6 8.5 8.8 8.7 8.8** | 7.6 6.5 6.3 7.5 9.0 8.3 |
| Codex, laptop | 5.3 6.2 5.9 9.3 6.7 7.3 | 6.7 7.3 7.5 9.0 7.4 8.0 | **9.0 8.9 8.2 8.9 8.6 9.0** | 8.3 7.2 7.0 8.0 9.1 8.6 |
| Gemini, phone | 4.2 5.0 6.1 7.8 7.2 5.9 | 5.4 6.3 6.6 8.1 7.7 6.8 | **8.3 8.5 8.2 8.6 8.8 8.2** | 7.9 6.4 6.2 7.2 7.6 8.1 |
| Gemini, laptop | 4.9 5.8 6.9 8.2 7.6 6.2 | 5.9 6.7 7.3 8.4 8.1 6.9 | **8.8 8.9 8.6 8.7 9.0 8.3** | 8.5 6.8 7.2 7.5 8.0 8.2 |

Changed after judging, so not judged: the phone's scarf shortened to about a screen, one brown darkened to meet AA, and the tablet layouts.

**For the next rounds, if option 2 is picked**: Off the clock leaves the right half empty on a laptop (Gemini); the words stand far from their objects on a laptop (Codex); the opening, the captions and "What I do now" say the same thing three times (Codex); Joveen's words are about the API and its object about page load (Codex); one object could keep its assembly, the BNP Paribas sheet (Codex); the skyline is from another family (Gemini, but Elias really likes it, so it stays).

**What options 2 and 3 leave out**: the ten rows of "What I've worked on so far", three of the path's captions, the day's workout, the history calendar and, in 3, the interactive parts. No new words were written.

**Elias picked option 2, "Everything still"**, 26 Dec 14:07 UTC. He quite liked 3, but its small objects lose their detail, so no object gets smaller than it is in 2.

### Round 2: words nearer their objects

Three steps of the path instead of the line he had already read; Joveen's words are its page load, which its film shows (a line already on the live homepage); the words stand closer to the objects; Off the clock fills its row; the path runs margin to margin. Kept: both judges preferred it on both screens.

| calm / focus / size / memorable / tells / family | As picked | Round 2 |
|---|---|---|
| Codex, phone | 8.6 8.4 8.0 9.0 8.3 8.5 | 8.4 8.3 8.5 9.2 8.7 8.8 |
| Codex, laptop | 8.5 8.1 7.7 9.0 8.2 8.3 | 8.7 8.6 8.3 9.3 8.6 8.9 |
| Gemini, phone | 7.4 7.2 7.1 8.5 7.6 7.5 | 7.5 7.3 7.2 8.5 8.2 7.5 |
| Gemini, laptop | 7.9 7.9 7.7 8.7 7.8 7.6 | 8.1 8.2 8.0 8.8 8.4 7.7 |

### Round 3: one first screen, one thing that moves

The whole path is on a laptop's first screen; what he does now is the end of its row; BNP Paribas's sheet plots its run once, in place, as it is reached; the smaller projects are a plain list. Kept: both preferred it on both screens.

| calm / focus / size / memorable / tells / family / **best** | Round 2 | Round 3 |
|---|---|---|
| Codex, phone | 9.1 8.2 8.4 8.7 8.0 8.5 **8.1** | 9.0 8.6 8.6 9.1 8.5 8.7 **8.6** |
| Codex, laptop | 9.3 8.0 7.8 8.9 7.9 8.6 **8.2** | 9.1 8.7 8.4 9.3 8.8 8.9 **8.9** |
| Gemini, phone | 8.2 7.4 7.6 8.1 8.2 7.6 **7.8** | 8.3 8.0 8.1 8.5 8.7 7.3 **8.2** |
| Gemini, laptop | 8.5 7.9 7.7 8.2 8.3 7.7 **8.0** | 8.4 7.6 8.0 8.6 8.8 7.4 **8.3** |

`best` for the others, Codex then Gemini: bruno-simon.com 9.4, 9.0; rauno.me 9.3, 9.3; lynnandtonic.com 9.1, 9.1; brittanychiang.com 8.6, 8.2; wodniack.dev not scored, 8.6. The judges scored these from memory, not from pictures.

### Round 4: a wider showpiece and a paper skyline

BNP Paribas's sheet a fifth wider, Argus Risk's rail across the whole page, the skyline softened, the sheet's figures there from the start, and its run inked over a faint copy, only while the page is still. **The judges split**: Codex preferred it (best 8.7 and 9.0, against 8.5 and 8.6), Gemini preferred round 3 (8.5 and 8.7, against 8.4 and 8.4). So the wide sheet and the rail are withdrawn, and the figures wait for the run again, as both asked. The softer skyline stays (Codex; Gemini asks for just that) and so does the faint run, for smoothness: at a quarter of the cloud browser's speed, scrolling past while it plots dropped 45 to 60 of 300 frames before and at most 2 after.

The result, round 3 with those two changes, has not been judged as a whole.

**What still separates it from the best, both judges**: six rows laid out alike; "Where I'm headed" and Optegra are the weakest stretches (Codex); the section icons and the film are from other families (Gemini; Elias asked for the icons). The scarf and the pair of passes are what a visitor would tell a friend about.

Elias on this version (26 Dec, 14:44), on his own devices: "Feel is good, joveen wording is good, cuts are fine, overall it's nice continue with the hill climb & the github contributions on mobile looks quite empty".

### Round 5: the scarf's words beside it on a phone, and projects in pairs on a laptop

On a phone the year's total, the day touched and what he's building now stand down the right of the scarf, which is a seventh larger, and touching a day says what it was (before, it was hidden). On a laptop Joveen and Optegra, and Argus Risk and Flowtime, stood side by side with their words under them. "In the past year" is said once, by the heading.

| best | round 4's result | round 5 |
| --- | --- | --- |
| Codex, phone / laptop | 8.7 / 9.1 | 8.9 / 8.7 |
| Gemini, phone / laptop | 8.2 / 8.7 | 8.5 / 8.2 |

**Kept on the phone, withdrawn on the laptop**, by both judges: two detailed objects side by side compete.

### Confirmation, with "Where I'm headed" in one band on a laptop

| best | round 4's result | this |
| --- | --- | --- |
| Codex, phone / laptop | 8.6 / 8.9 | 8.8 / 8.8 |
| Gemini, phone / laptop | 8.4 / 8.7 | 8.7 / 8.8 |

The phone is confirmed. The band split the judges and is withdrawn. Both found the day's bare number unclear, so it now says "contribution"; that has not been judged.

**Where it stands**: calm is met on Codex's scores (9.1 and up) and just short on Gemini's (8.3 to 8.7); memorable is met; `best` is 8.7 to 9.1 against a target of 9.3. The last three laptop layouts tried were withdrawn, so layout has stopped paying. What both now ask for is evidence: the opening's five short columns made three beats, and (Codex, both times) one specific thing he personally changed for each job, with its consequence.

Allowance spent: 14 of 14 judge sessions.

### Round 6: what he does at BNP Paribas, in his words

Elias, 27 December: "what is more impressive is the work I'm doing with pricers, generating pricers into the new framework and integrating them". He chose "I generate pricers, the code that works out what a trade is worth, and integrate them into a new framework. One took a couple of days instead of about two weeks." The same morning, on the phone's scarf: "much better". He added four judge sessions.

| best | the old line | the pricer line |
| --- | --- | --- |
| Codex, phone / laptop | 8.8 / 9.0 | 8.7 / 8.9 |
| Gemini, phone / laptop | 8.5 / 8.7 | 8.6 / 8.8 |

**The judges split, within a tenth.** Both say it tells more about him (up 0.3 to 0.4) and both want it at half the length, without "pricers" being explained mid-sentence. It stays on the preview, as his choice, while a shorter one is put to him. Both ask again for the five short columns under the path to be cut to three.

Allowance spent: 16 of 18 judge sessions.

### Round 7: three short columns, and the shorter pricer line

Elias, 27 December, chose the shorter line: "I generate and integrate the code that prices trades. One piece took me days instead of about two weeks." The five short columns under the path became three: marketing, coding in his spare time, and "In my own time". The BNP Paribas column repeated the opening. Tablets now get the three in one row too.

| best | five columns, longer line | three columns, shorter line |
| --- | --- | --- |
| Codex, phone / laptop | 8.7 / 8.9 | 8.8 / 9.0 |
| Gemini, phone / laptop | 8.5 / 8.7 | 8.6 / 8.8 |

**Kept**: both prefer it, and calm rises 0.4 to 0.5 with both. `tells` slips 0.1 to 0.4, inside the rule. Both name the same real loss, the first engineering job that August, so the second column now says it, in his approved words, in place of the line about a friend. That fold has not been judged. On the sentence they split: Gemini prefers the shorter, Codex the longer, and both find "One piece" vague ("One pricer" is Gemini's fix).

Still asked for by both: a change of rhythm in the middle, where six objects share one layout. Codex also wants something specific under "Where I'm headed"; Gemini wants Threshold's raw address made a label, and a lighter Flowtime.

Allowance spent: 18 of 18 judge sessions.

### Round 8: Elias's notes from his iPhone

Elias, 27 December: "I feel like information is being repeated here" (the opening and the three texts under the path); "As I scroll I should still get some motion/animation of the objects - not a complete assembly but something so it is not completely static"; "On mobile, is there a reason everything is lined up on the left?"; "Each of the everything I've built projects should still get an image that you can tap and expand".

- **Motion.** Each object stands whole and makes one small movement of its own as it is scrolled in, and back: the calliper closes on the run, the film winds its last frame, the lens's ring turns from 62% to 88% and the page comes into focus, the jar's lid screws down, the tags unwind, the timer turns to face you and winds, and the three things off the clock right themselves. `data-rest="gently"` picks a build's `gently` tracks. So "everything still" is no longer the rule for 2: nothing assembles, but nothing is a photograph.
- **Words.** The texts under the path say only what the opening doesn't: marketing, the first job at Joveen, the degree.
- **Phone.** One left edge for words and objects stays. The objects were drawn at three quarters without the room being used, so they now reach about nine tenths across, and Flowtime's answer stands beside its dial.
- **Projects.** Each has its screenshot in its row, which opens large.

Not judged by Codex or Gemini: the allowance is spent.

### Round 9: the scarf is knitted again

Elias, 27 December, on round 8: "Looks good, the github contributions should knit down as you scroll, assembly for that makes the most sense imo". So the scarf is the one object that is made as you scroll: down the page on a phone and a tablet, across it on a laptop, where the window doesn't stand still for it. On a phone each group of words beside it comes in once the needles have gone by. Not judged by Codex or Gemini.

Elias, on trying it: "once the scroll assembly happens for the github contributions it should stay laid out and not be undone on a scroll up again". What is knitted stays knitted, part way or whole, until the page is loaded again.

## Outcome: option 2, on every page

Elias, 27 December: "This one feels good, and I got good feedback on it, so I think we can move forward with this." Asked whether to publish the homepage first, he chose to calm every page first. `/calm/2` became the homepage, the trial pages were removed, and the same approach went to the other pages: whole objects with one small movement each, words at the left and the object at the right, and fewer objects a page. Every word on those pages stays.

Taken off, each because the words beside it already say it:

- **BNP Paribas**: the strung record cards, the two rulers under "What changed".
- **Joveen**: the page proofs, the card catalogue, the three rulers, the tally pad.
- **Optegra**: the rulers, and with them the "What changed" heading (the results at the top say it).
- **Threshold**: the ruler with its three stamps, the strip of city deposits.
- **Argus Risk**: the single tag, the maths receipt, the reconciliation slip.
- **Flowtime**: the ratio rulers, the second time card.
- **Homepage**: the rope, the weight stack, the history calendar, and the path's hold on the screen.
- **Everywhere**: the scroll assemblies that held the screen, "Run again" on the drawings that only replayed one, and the line that marked the section being read.

The last version with all of them is `a69edef` on main. Screens, laptop then phone, before and after: BNP Paribas 8.2 and 10.7 to 7.1 and 8.4; Joveen 7.8 and 9.5 to 5.9 and 6.3; Optegra 5.9 and 6.4 to 4.7 and 5.0; Threshold 7.0 and 8.3 to 5.6 and 6.7; Argus Risk 6.9 and 8.3 to 5.3 and 6.6; Flowtime 6.5 and 7.4 to 5.3 and 6.1; the archive 5.2 and 6.2 to 4.6 and 5.8. Not judged by Codex or Gemini: the allowance is spent.

### Round 10: every object is built as you scroll

Elias, 27 December, on the calmer version of every page: "I think everything needs motion and assembly when I scroll but not as excessive as it was before. A great example is what we now have with the github contributions". So the one small movement each is gone, and every object on every page is built the way the scarf is: as it is scrolled to, once, in its own place and size, and never undone. Nothing holds the screen, and no object, word or layout changed.

- **The six crafted objects** have their builds back, in a small form: the plotter draws the run and the calliper closes on it, the films wind into the lightbox, the lens's parts close and turn into focus, the notes go into the jar and its lid screws down, the tags slide along the rail and unwind, the timer's layers close and it winds.
- **Every other drawing** is in one table (`object-builds.ts`), including the photo, book and ticket and the small screenshots.

Not judged by Codex or Gemini: the allowance is spent.
