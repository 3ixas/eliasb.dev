# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=1&fields=full`, 2026-12-14T16:20:31.805Z.

| Measure | home-390-light | home-1440-dark |
|---|---|---|
| Steps | **met** 5 sizes (both pages); max 4 per screen | **met** 5 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 |
| Inks | **met** 3 inks; 0 AA fails; 0 job violations | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 17 vs section 95 (limit 23.8) | **met** max 17 vs section 118.6 (limit 29.7) |
| Inside gaps | **met** section 95 / largest inside 44 = 2.16× | **met** section 118.6 / largest inside 56 = 2.12×; section gaps 120, 120, 120, 118.6 vs 120±2 |
| Edges | **met** 1 borders, 1 shadows, 2 radii, 0/13 fields edged | **met** 1 borders, 1 shadows, 2 radii, 0/13 fields edged |
| Rules | **met** 0 (with boxed runs 8) | **met** 0 (with boxed runs 8) |
| Stillness | **met** 0 | **met** 0 |
| Met | 8/8 | 8/8 |

## Report only

| | home-390-light | home-1440-dark |
|---|---|---|
| Length, motion (screens) | 9.93 | 8.19 |
| Length, reduced (screens) | 9.93 | 7.33 |
| Left edges per screen, median / max | 4 / 14 | 7.5 / 19 |
| Assembly reverses (moving / reversing) | met 13 / 13 | met 13 / 13 |

## Gates

| | home-390-light | home-1440-dark |
|---|---|---|
| theme | ok | ok |
| overflow | ok | ok |
| consoleErrors | ok | ok |
| stuckHidden | ok | ok |
| under13 | ok | ok |
| contrastAA | ok | ok |

## Detail

### home-390-light

- **Steps**: sizes 30, 26, 19, 16, 13; families newsreader, Instrument Sans; per screen 30/19/16/13 · 26/19/16/13 · 26/19/16/13 · 26/19/16/13 · 26/19/16/13 · 26/19/16 · 26/19/16 · 19/16 · 19/16/13 · 26/16/13
  - 30 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 26 px: home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader) · home: #things-i-make div.plate__text > h3.plate__name "Threshold" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 16 px: home: header.site-header button.menu-button > span.sr-only "Menu" (Instrument Sans) · home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Nearly five?" (Instrument Sans) · home: #work div.plate__text > p.plate__meta "·" (Instrument Sans) · home: #work p.plate__meta > span "Software Engineer" (Instrument Sans) · home: #work p.plate__meta > span "Jul 2025 – now" (Instrument Sans)
- **Cobalt**: 0 off-control (18 allowed)
- **Inks**: #141416 35.8% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 51.5% (min 9.71:1; e.g. div.opening__text > p.opening__support) · #5f5e5a 12.6% (min 5.54:1; e.g. #work div.plate__text > p.plate__meta); 0 job violations
- **Heading gap**: Work 12, Things I make 12, Where I’m headed 17, Off the clock 12, Say hello 12; section gaps 96 (before Things I make), 96 (before Where I’m headed), 96 (before Off the clock), 95 (before Say hello)
- **Inside gaps**: Work: 44 (#work div.flag-route__chips > span.route-chip → #work div.plate__text > h3.plate__name); Things I make: 44 (#things-i-make div.writ > p.writ__said → #things-i-make div.plate__text > h3.plate__name); Say hello: 28 (#say-hello div.say-hello__mail > button.button.copy-button → #say-hello a.say-hello__thing > span.say-hello__word); Where I’m headed: 23 (#how-i-work li#strand-0 > span.headed__strand → #how-i-work li#strand-0 > h3); Off the clock: 20 (figure.otc__run figure.otc__run > figcaption → #off-the-clock div.otc__train > h3.otc__k)
- **Edges**: borders 1px solid #141416@14% ×88 [#work div.plate__links > button.plate__again, #work div.flag-route > button.flag-switch]; shadows #141416@14% 0px 0px 0px 1px, #141416@45% 0px 10px 22px -14px ×3 [#things-i-make a.row > span.row__thumb]; radii 12px ×36, 999px ×32 (painted: 12px, 999px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none; #how-i-work li#strand-0 > span.headed__strand: border none, shadow none; #how-i-work li#strand-1 > span.headed__strand: border none, shadow none; #how-i-work li#strand-2 > span.headed__strand: border none, shadow none; figure.otc__run figure.otc__run > div.otc__run-pic: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; figure.otc__hist figure.otc__hist > div.otc__hist-pic: border none, shadow none
- **Rules**: 0 hr; runs #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys top ×3 (button.key, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys bottom ×3 (button.key, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 13 moving, 13 reversing; data-picture: LI:0/SPAN:0 (0 chars), LI:1/SPAN:0 (0 chars), LI:2/SPAN:0 (0 chars), FIGURE:0/DIV:0 (0 chars), A:0/SPAN:0 (0 chars), A:0/SPAN:0 (0 chars), FIGURE:4/DIV:0 (0 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 390/390; console clean (2 warnings); stuck none; under 13 px none; AA all pass

### home-1440-dark

- **Steps**: sizes 38, 30, 19, 16, 13; families newsreader, Instrument Sans; per screen 38/19/16/13 · 30/19/16/13 · 30/19/16/13 · 30/19/16/13 · 30/19/16 · 30/19/16/13 · 16/13 · 30/16
  - 38 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 30 px: home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader) · home: #things-i-make div.plate__text > h3.plate__name "Threshold" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 16 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (Instrument Sans) · home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Nearly five?" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Where I’m headed" (Instrument Sans)
- **Cobalt**: 0 off-control (18 allowed)
- **Inks**: #f0efeb 36.8% (min 16.87:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #cfcec8 50.8% (min 12.31:1; e.g. div.opening__text > p.opening__support) · #a3a29c 12.4% (min 7.59:1; e.g. #work div.plate__text > p.plate__meta); 0 job violations
- **Heading gap**: Work 12, Things I make 12, Where I’m headed 17, Off the clock 12, Say hello 12; section gaps 120 (before Things I make), 120 (before Where I’m headed), 120 (before Off the clock), 118.6 (before Say hello)
- **Inside gaps**: Work: 56 (#work div.flag-route > button.flag-switch → #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen); Things I make: 56 (#things-i-make div.writ > p.writ__said → #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus); Where I’m headed: 51 (#how-i-work span.hw > span.w → #how-i-work li#strand-0 > span.headed__strand); Say hello: 30 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello a.say-hello__thing > span.say-hello__word); Off the clock: 28 (figure.otc__run figure.otc__run > figcaption → figure.otc__hist figure.otc__hist > div.otc__hist-pic)
- **Edges**: borders 1px solid #f0efeb@16% ×88 [#work div.plate__links > button.plate__again, #work div.flag-route > button.flag-switch]; shadows #f0efeb@16% 0px 0px 0px 1px, #000000@80% 0px 10px 22px -14px ×3 [#things-i-make a.row > span.row__thumb]; radii 12px ×41, 999px ×36 (painted: 12px, 999px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none; #how-i-work li#strand-0 > span.headed__strand: border none, shadow none; #how-i-work li#strand-1 > span.headed__strand: border none, shadow none; #how-i-work li#strand-2 > span.headed__strand: border none, shadow none; figure.otc__run figure.otc__run > div.otc__run-pic: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; figure.otc__hist figure.otc__hist > div.otc__hist-pic: border none, shadow none
- **Rules**: 0 hr; runs #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #f0efeb@16%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #f0efeb@16%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #f0efeb@16%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #f0efeb@16%); #things-i-make div.link__bar > div.link__keys top ×3 (button.key, 1px solid #f0efeb@16%); #things-i-make div.link__bar > div.link__keys bottom ×3 (button.key, 1px solid #f0efeb@16%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #f0efeb@16%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #f0efeb@16%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 13 moving, 13 reversing; data-picture: LI:0/SPAN:0 (0 chars), LI:1/SPAN:0 (0 chars), LI:2/SPAN:0 (0 chars), FIGURE:0/DIV:0 (0 chars), A:0/SPAN:0 (0 chars), A:0/SPAN:0 (0 chars), FIGURE:4/DIV:0 (0 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #0d0d0f; overflow 1425/1440; console clean (2 warnings); stuck none; under 13 px none; AA all pass
