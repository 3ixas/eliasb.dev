# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=3`, 2026-12-14T12:56:59.775Z.

| Measure | home-1440-light |
|---|---|
| Steps | **met** 5 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 |
| Inks | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 15 vs section 119.9 (limit 30) |
| Inside gaps | **met** section 119.9 / largest inside 43.2 = 2.78×; section gaps 120, 120, 120, 119.9 vs 120±2 |
| Edges | **met** 1 borders, 0 shadows, 3 radii, 0/14 fields edged |
| Rules | **met** 0 (with boxed runs 16) |
| Stillness | **met** 0 |
| Met | 8/8 |

## Report only

| | home-1440-light |
|---|---|
| Length, motion (screens) | 9.38 |
| Length, reduced (screens) | 7.82 |
| Left edges per screen, median / max | 7 / 19 |
| Assembly reverses (moving / reversing) | met 19 / 19 |

## Gates

| | home-1440-light |
|---|---|
| theme | ok |
| overflow | ok |
| consoleErrors | ok |
| stuckHidden | ok |
| under13 | ok |
| contrastAA | ok |

## Detail

### home-1440-light

- **Steps**: sizes 57.5, 44, 19, 15, 13; families newsreader, Instrument Sans, ui-monospace; per screen 44/19/15/13 · 57.5/19/15/13 · 57.5/19/15/13 · 57.5/19/15/13 · 57.5/19/15 · 57.5/44/19/15 · 57.5/19/15/13 · 57.5/44/15/13
  - 57.5 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader)
  - 44 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 15 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > span "Usually" (Instrument Sans)
  - 13 px: home: #_R_1maatmlb_ a > span "Work" (Instrument Sans) · home: #_R_1maatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_1maatmlb_ a > span "Where I’m headed" (Instrument Sans) · home: #_R_1maatmlb_ a > span "Off the clock" (Instrument Sans)
- **Cobalt**: 0 off-control (11 allowed)
- **Inks**: #141416 36.8% (min 14.09:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 49.4% (min 10.98:1; e.g. div.opening__text > p.opening__support) · #5f5e5a 13.8% (min 5.08:1; e.g. #work div.plate__text > p.plate__meta); 0 job violations
- **Heading gap**: Work 12, Things I make 12, Where I’m headed 15, Off the clock 12, Say hello 12.4; section gaps 120 (before Things I make), 120 (before Where I’m headed), 120 (before Off the clock), 119.9 (before Say hello)
- **Inside gaps**: Where I’m headed: 43.2 (#how-i-work span.hw > span.w → #how-i-work li#strand-0 > span.headed__strand); Work: 40 (#work div.plate__links > a.plate__link → #work div.note.note--a > h4); Things I make: 40 (#things-i-make div.writ > p.writ__said → #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus); Off the clock: 40 (figure.otc__run figure.otc__run > figcaption → figure.otc__hist figcaption > span.otc__k)
- **Edges**: borders 1px solid #141416@14% ×210 [header.site-header header.site-header > div.site-header__bar, div.opening__actions > a.pill]; shadows none; radii 12px ×60, 999px ×30, 28px ×6 (painted: 12px, 999px, 28px); fields header.site-header a.site-header__name > svg.pass-mark: border none, shadow none; #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none; #how-i-work li#strand-0 > span.headed__strand: border none, shadow none; #how-i-work li#strand-1 > span.headed__strand: border none, shadow none; #how-i-work li#strand-2 > span.headed__strand: border none, shadow none; figure.otc__run figure.otc__run > div.otc__run-pic: border none, shadow none; #off-the-clock a.otc__media > img.otc__cover-img: border none, shadow none; #off-the-clock a.otc__media > img.otc__cover-img: border none, shadow none; figure.otc__hist figure.otc__hist > div.otc__hist-pic: border none, shadow none
- **Rules**: 0 hr; runs #work div.pics__one.pics__one--soft > span.cal top ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one.pics__one--soft > span.cal bottom ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one > span.cal top ×8 (i, 1px solid #141416@14%); #work div.pics__one > span.cal bottom ×8 (i, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys top ×3 (button.key, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys bottom ×3 (button.key, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%); #work span.cal > span.cal__rings top ×2 (i, 1px solid #141416@14%); #work span.cal > span.cal__rings bottom ×2 (i, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 19 moving, 19 reversing; data-picture: A:0/svg:0 (0 chars), LI:0/SPAN:0 (0 chars), LI:1/SPAN:0 (0 chars), LI:2/SPAN:0 (0 chars), FIGURE:0/DIV:0 (0 chars), A:0/IMG:0 (0 chars), A:0/IMG:0 (0 chars), FIGURE:4/DIV:0 (0 chars), DIV:1/DIV:3 (0 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (2 warnings); stuck none; under 13 px none; AA all pass
