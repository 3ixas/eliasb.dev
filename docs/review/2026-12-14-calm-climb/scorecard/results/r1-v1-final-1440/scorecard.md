# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=1`, 2026-12-14T08:18:36.750Z.

| Measure | home-1440-light | bnp-1440-light |
|---|---|---|
| Steps | **met** 5 sizes (both pages); max 4 per screen | **met** 5 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 |
| Inks | **met** 3 inks; 0 AA fails; 0 job violations | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 16 vs section 119.6 (limit 29.9) | **met** max 12 vs section 119.6 (limit 29.9) |
| Inside gaps | **met** section 119.6 / largest inside 52.8 = 2.27×; section gaps 120, 120, 120, 119.6 vs 120±2 | **met** section 119.6 / largest inside 45.5 = 2.63×; section gaps 120, 120, 120, 120, 119.6 vs 120±2 |
| Edges | **met** 1 borders, 0 shadows, 3 radii, 0/6 fields edged | **met** 1 borders, 0 shadows, 3 radii, 0/4 fields edged |
| Rules | **met** 0 (with boxed runs 16) | **met** 0 (with boxed runs 2) |
| Stillness | **met** 0 | **met** 0 |
| Met | 8/8 | 8/8 |

## Report only

| | home-1440-light | bnp-1440-light |
|---|---|---|
| Length, motion (screens) | 8.92 | 5.91 |
| Length, reduced (screens) | 8.12 | 5.91 |
| Left edges per screen, median / max | 8 / 18 | 3 / 12 |

## Gates

| | home-1440-light | bnp-1440-light |
|---|---|---|
| theme | ok | ok |
| overflow | ok | ok |
| consoleErrors | ok | ok |
| stuckHidden | FAIL (1) | ok |
| under13 | ok | ok |
| contrastAA | ok | ok |

## Detail

### home-1440-light

- **Steps**: sizes 57.5, 44, 19, 15, 13; families newsreader, Instrument Sans, ui-monospace; per screen 44/19/15/13 · 57.5/19/15/13 · 57.5/19/15/13 · 57.5/19/15/13 · 57.5/19/15 · 57.5/19/15 · 57.5/19/15/13 · 57.5/19/15/13 · 
  - 57.5 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader)
  - 44 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 15 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > span "Usually" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Kettle’s on." (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Where I’m headed" (Instrument Sans)
- **Cobalt**: 0 off-control (11 allowed)
- **Inks**: #141416 37% (min 14.09:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 49.2% (min 9.71:1; e.g. div.opening__text > p.opening__support) · #5f5e5a 13.8% (min 5.01:1; e.g. #work div.plate__text > p.plate__meta); 0 job violations
- **Heading gap**: Work 12, Things I make 12, Where I’m headed 16, Off the clock 12, Say hello 9.7; section gaps 120 (before Things I make), 120 (before Where I’m headed), 120 (before Off the clock), 119.6 (before Say hello)
- **Inside gaps**: Where I’m headed: 52.8 (#how-i-work span.hw > span.w → #how-i-work li#strand-0 > h3); Work: 40 (#work div.flag-route > button.flag-switch → #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen); Things I make: 40 (#things-i-make div.writ > p.writ__said → #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus); Off the clock: 40 (figure.otc__run figure.otc__run > figcaption → figure.otc__hist figcaption > span.otc__k)
- **Edges**: borders 1px solid #141416@14% ×205 [#work div.pics__one.pics__one--soft > span.cal, #work span.cal__rings > i]; shadows none; radii 12px ×67, 999px ×31, 28px ×6 (painted: 12px, 999px, 28px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none
- **Rules**: 0 hr; runs #work div.pics__one.pics__one--soft > span.cal top ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one.pics__one--soft > span.cal bottom ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one > span.cal top ×8 (i, 1px solid #141416@14%); #work div.pics__one > span.cal bottom ×8 (i, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #141416@14%); #things-i-make div.frame > ul.rows.things__rows top ×3 (li a.row, 1px solid #141416@14%); #things-i-make div.frame > ul.rows.things__rows bottom ×3 (li a.row, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%); #work span.cal > span.cal__rings top ×2 (i, 1px solid #141416@14%); #work span.cal > span.cal__rings bottom ×2 (i, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **On load (unscored)**: header (hide-and-return on scroll) 4 [div > header.site-header::after, header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett", header.site-header div.frame.site-header__inner > button.greeting]; opening 18 [h1#opening-line.opening__line > span.opening__word "I", h1#opening-line.opening__line > span.opening__word "build", h1#opening-line.opening__line > span.opening__word "pricing"]
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (2 warnings); stuck #things-i-make i.jar__fill > s "£1,496"; under 13 px none; AA all pass

### bnp-1440-light

- **Steps**: sizes 57.5, 44, 19, 15, 13; families newsreader, Instrument Sans, ui-monospace; per screen 57.5/19/15/13 · 57.5/19/13 · 57.5/19 · 57.5/19/13 · 57.5/19/13 · 57.5/15/13
  - 57.5 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader)
  - 44 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 15 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > span "Usually" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Kettle’s on." (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Where I’m headed" (Instrument Sans)
- **Cobalt**: 0 off-control (5 allowed)
- **Inks**: #141416 8.2% (min 14.09:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 84.6% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part) · #5f5e5a 7.2% (min 5.54:1; e.g. figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption); 0 job violations
- **Heading gap**: The role 12, The problems 12, Decisions 12, What changed 12, What I took with me 12, Say hello 9.7; section gaps 120 (before The problems), 120 (before Decisions), 120 (before What changed), 120 (before What I took with me), 119.6 (before Say hello)
- **Inside gaps**: Decisions: 45.5 (#decisions li > span.phased → figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp); The role: 40 (#the-role section#the-role.essay__prose.essay__prose--l > p → figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp); What changed: 40 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp); What I took with me: 40 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > div.story-fig__mat.surface); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×13 [main#main-content > section#say-hello.say-hello, #say-hello li > a.say-hello__thing]; shadows none; radii 12px ×17, 999px ×10, 28px ×3 (painted: 12px, 28px, 999px); fields figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (1 warnings); stuck none; under 13 px none; AA all pass
