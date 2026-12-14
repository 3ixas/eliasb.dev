# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=1`, 2026-12-14T07:42:15.735Z.

| Measure | home-1440-light | bnp-1440-light |
|---|---|---|
| Steps | unmet 8 sizes (both pages); max 6 per screen | unmet 8 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 |
| Inks | unmet 3 inks; 3 AA fails; 30 job violations | unmet 3 inks; 0 AA fails; 3 job violations |
| Heading gap | unmet max 48 vs section 120 (limit 30) | **met** max 12.9 vs section 100.8 (limit 25.2) |
| Inside gaps | unmet section 120 / largest inside 100 = 1.2×; section gaps 232, 120, 120, 277.9 vs 120±2 | unmet section 100.8 / largest inside 136.8 = 0.74×; section gaps 100.8, 100.8, 100.8, 100.8, 249.9 vs 120±2 |
| Edges | **met** 1 borders, 0 shadows, 3 radii, 0/6 fields edged | unmet 1 borders, 2 shadows, 5 radii, 0/4 fields edged |
| Rules | **met** 0 (with boxed runs 16) | **met** 0 (with boxed runs 2) |
| Stillness | **met** 0 | **met** 0 |
| Met | 4/8 | 4/8 |

## Report only

| | home-1440-light | bnp-1440-light |
|---|---|---|
| Length, motion (screens) | 9.31 | 6.25 |
| Length, reduced (screens) | 8.51 | 6.25 |
| Left edges per screen, median / max | 7 / 22 | 3 / 12 |

## Gates

| | home-1440-light | bnp-1440-light |
|---|---|---|
| theme | ok | ok |
| overflow | ok | ok |
| consoleErrors | ok | ok |
| stuckHidden | FAIL (1) | ok |
| under13 | ok | ok |
| contrastAA | FAIL (3) | ok |

## Detail

### home-1440-light

- **Steps**: sizes 57.5, 44, 43, 30, 19, 16, 15, 13; families newsreader, Instrument Sans, ui-monospace; per screen 44/19/15/13 · 57.5/19/16/15/13 · 57.5/30/16/15/13 · 57.5/19/15 · 57.5/19/15/13 · 57.5/19/16/15/13 · 57.5/44/43/19/15/13 · 19/15/13 · 57.5/44/16/15; problems: 4 sizes above prose (57.5, 44, 43, 30); interface step has 2 sizes (16, 15); 8 sizes > 5; 6 sizes on one screen of home-1440-light
  - 57.5 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader)
  - 44 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 43 px: home: #off-the-clock p.otc__session > span "Upper body gym" (newsreader)
  - 30 px: home: #work span > b "88%" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 16 px: home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > span "Usually" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > b "about two weeks" (Instrument Sans) · home: #work div.pics__one > span "With my phased agentic w" (Instrument Sans)
  - 15 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work div.plate__text > p.plate__meta "·" (Instrument Sans) · home: #work p.plate__meta > span "Software Engineer" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Kettle’s on." (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Where I’m headed" (Instrument Sans)
- **Cobalt**: 0 off-control (11 allowed)
- **Inks**: #141416 36.2% (min 1:1, 2 fail; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 55.9% (min 9.71:1; e.g. div.opening__text > p.opening__support) · #5f5e5a 7.9% (min 2.83:1, 1 fail; e.g. #work div.plate__text > p.plate__meta); 30 job violations: prose: #work div.plate__text > p.plate__meta "·" in #5f5e5a; prose: #work p.plate__meta > span "Software Engineer" in #5f5e5a; prose: #work p.plate__meta > span "Jul 2025 – now" in #5f5e5a; prose: #work div.plate__text > p.plate__meta "·" in #5f5e5a; prose: #work p.plate__meta > span "Full Stack Software En" in #5f5e5a
- **Heading gap**: Work 12, Things I make 12, Where I’m headed 15, Off the clock 48, Say hello 12.9; section gaps 232 (before Things I make), 120 (before Where I’m headed), 120 (before Off the clock), 277.9 (before Say hello)
- **Inside gaps**: Work: 100 (#work div.flag-route > button.flag-switch → #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen); Where I’m headed: 75.2 (#how-i-work span.hw > span.w → #how-i-work li#strand-0 > h3); Off the clock: 64 (figure.otc__run figure.otc__run > figcaption → figure.otc__hist figcaption > span.otc__k); Things I make: 56 (#things-i-make div.writ > p.writ__said → #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus)
- **Edges**: borders 1px solid #141416@14% ×205 [#work div.pics__one.pics__one--soft > span.cal, #work span.cal__rings > i]; shadows none; radii 12px ×61, 999px ×31, 28px ×6 (painted: 12px, 999px, 28px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none
- **Rules**: 0 hr; runs #work div.pics__one.pics__one--soft > span.cal top ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one.pics__one--soft > span.cal bottom ×10 (i.is-x, 1px solid #141416@14%); #work div.pics__one > span.cal top ×8 (i, 1px solid #141416@14%); #work div.pics__one > span.cal bottom ×8 (i, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #141416@14%); #things-i-make div.frame > ul.rows.things__rows top ×3 (li a.row, 1px solid #141416@14%); #things-i-make div.frame > ul.rows.things__rows bottom ×3 (li a.row, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%); #work span.cal > span.cal__rings top ×2 (i, 1px solid #141416@14%); #work span.cal > span.cal__rings bottom ×2 (i, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **On load (unscored)**: header (hide-and-return on scroll) 4 [div > header.site-header::after, header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett", header.site-header div.frame.site-header__inner > button.greeting]; opening 18 [h1#opening-line.opening__line > span.opening__word "I", h1#opening-line.opening__line > span.opening__word "build", h1#opening-line.opening__line > span.opening__word "pricing"]
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (2 warnings); stuck #things-i-make i.jar__fill > s "£1,496"; under 13 px none; AA #things-i-make div.link__keys > button.key "Place" 1:1 on #141416 (needs 4.5); #off-the-clock li.otc__day > span.otc__week-day "Mon" 1:1 on #141416 (needs 4.5); #off-the-clock li.otc__day > span.otc__week-cue "Upper" 2.83:1 on #141416 (needs 4.5)

### bnp-1440-light

- **Steps**: sizes 57.5, 44, 43, 30, 19, 16, 15, 13; families newsreader, Instrument Sans, ui-monospace; per screen 57.5/19/15/13 · 57.5/19/13 · 57.5/19 · 57.5/19/13 · 57.5/19/13 · 57.5/13 · 57.5/44/16/15; problems: 4 sizes above prose (57.5, 44, 43, 30); interface step has 2 sizes (16, 15); 8 sizes > 5
  - 57.5 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > h3.plate__name "Joveen" (newsreader) · home: #work div.plate__text > h3.plate__name "Optegra" (newsreader)
  - 44 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 43 px: home: #off-the-clock p.otc__session > span "Upper body gym" (newsreader)
  - 30 px: home: #work span > b "88%" (newsreader)
  - 19 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 16 px: home: #work div.pics__block > p.unit-block__title "Integrating a pricer" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > span "Usually" (Instrument Sans) · home: #work div.pics__one.pics__one--soft > b "about two weeks" (Instrument Sans) · home: #work div.pics__one > span "With my phased agentic w" (Instrument Sans)
  - 15 px: home: div.opening__actions > a.pill "Work" (Instrument Sans) · home: div.opening__actions > a.opening__hello "Say hello" (Instrument Sans) · home: #work div.plate__text > p.plate__meta "·" (Instrument Sans) · home: #work p.plate__meta > span "Software Engineer" (Instrument Sans)
  - 13 px: home: header.site-header span.greeting__words > span "Kettle’s on." (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Where I’m headed" (Instrument Sans)
- **Cobalt**: 0 off-control (5 allowed)
- **Inks**: #141416 8.2% (min 14.09:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 90.1% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part) · #5f5e5a 1.8% (min 5.54:1; e.g. #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > figcaption); 3 job violations: label: figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption "Illustrative. Thousand" in #3b3a37; label: figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > figcaption "Protect the blast radi" in #3b3a37; label: figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > figcaption "Bars to scale. Two wee" in #3b3a37
- **Heading gap**: The role 12, The problems 12, Decisions 12, What changed 12, What I took with me 12, Say hello 12.9; section gaps 100.8 (before The problems), 100.8 (before Decisions), 100.8 (before What changed), 100.8 (before What I took with me), 249.9 (before Say hello)
- **Inside gaps**: What I took with me: 136.8 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > div.story-fig__mat.surface); Decisions: 106.3 (#decisions li > span.phased → figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp); The role: 100.8 (#the-role section#the-role.essay__prose.essay__prose--l > p → figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp); What changed: 100.8 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×13 [main#main-content > section#say-hello.say-hello, #say-hello li > a.say-hello__thing]; shadows #ffffff@36% 0px 1px 0px 0px inset, #000000@14% 0px -1px 0px 0px inset, #141416@14% 0px 0px 0px 1px inset ×1 [#take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > div.story-fig__mat.surface::after]; #ffffff@36% 0px 1px 0px 0px inset, #000000@14% 0px -1px 0px 0px inset, #f4f4f2@14% 0px 0px 0px 1px inset ×1 [nav.frame.story-next nav.frame.story-next > a.panel.surface::after]; radii 999px ×10, 12px ×10, 2px ×5, 28px ×3, 4px ×2 (painted: 12px, 2px, 28px, 999px); fields figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (1 warnings); stuck none; under 13 px none; AA all pass
