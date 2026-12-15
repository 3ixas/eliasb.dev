# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=1`, 2026-12-15T13:58:32.028Z.

| Measure | home-1440-light | bnp-390-light |
|---|---|---|
| Steps | **met** 5 sizes (both pages); max 4 per screen | **met** 5 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 |
| Inks | **met** 3 inks; 0 AA fails; 0 job violations | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 26 vs section 118.6 (limit 29.7) | **met** max 18 vs section 96 (limit 24) |
| Inside gaps | **met** section 118.6 / largest inside 56 = 2.12×; section gaps 120, 120, 120, 118.6 vs 120±2 | **met** section 96 / largest inside 26 = 3.69× |
| Edges | **met** 1 borders, 1 shadows, 2 radii, 0/13 fields edged | **met** 1 borders, 0 shadows, 2 radii, 0/4 fields edged |
| Rules | **met** 0 (with boxed runs 8) | **met** 0 (with boxed runs 0) |
| Stillness | **met** 0 | **met** 0 |
| Met | 8/8 | 8/8 |

## Report only

| | home-1440-light | bnp-390-light |
|---|---|---|
| Length, motion (screens) | 8.13 | 6.56 |
| Length, reduced (screens) | 7.27 | 6.56 |
| Left edges per screen, median / max | 7 / 20 | 2 / 8 |
| Assembly reverses (moving / reversing) | met 12 / 12 | met 3 / 3 |

## Gates

| | home-1440-light | bnp-390-light |
|---|---|---|
| theme | ok | ok |
| overflow | ok | ok |
| consoleErrors | ok | ok |
| stuckHidden | ok | ok |
| under13 | ok | ok |
| contrastAA | ok | ok |

## Detail

### home-1440-light

- **Steps**: sizes 38, 30, 19, 16, 13; families Instrument Sans, newsreader; per screen 38/30/19/16 · 19/16 · 30/19/16 · 19/16/13 · 19/16 · 30/19/16/13 · 30/16/13 · 19/16
  - 38 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 30 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #things-i-make h2#things-i-make-heading.section-heading > span.section-heading__words "Things I make" (newsreader) · home: #how-i-work h2#headed-heading.section-heading > span.section-heading__words "Where I’m headed" (newsreader) · home: #off-the-clock h2#off-the-clock-heading.section-heading > span.section-heading__words "Off the clock" (newsreader)
  - 19 px: home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 16 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Instrument Sans) · home: header.site-header span.greeting__words > span "Nearly five?" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Work" (Instrument Sans) · home: #_R_uaatmlb_ a > span "Things I make" (Instrument Sans)
  - 13 px: home: #things-i-make code.link__url > span "threshold-beta.vercel.ap" (Instrument Sans) · home: #things-i-make code.link__url > span.link__part "london" (Instrument Sans) · home: #things-i-make code.link__url > span.link__part "?district=hackney" (Instrument Sans) · home: #things-i-make code.link__url > span.link__part "&type=room" (Instrument Sans)
- **Cobalt**: 0 off-control (0 allowed)
- **Inks**: #141416 36.6% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 54.5% (min 9.71:1; e.g. div.opening__text > p.opening__support) · #5f5e5a 8.9% (min 5.54:1; e.g. #things-i-make code.link__url > span); 0 job violations
- **Heading gap**: Work 22, Things I make 22, Where I’m headed 26, Off the clock 22, Say hello 22; section gaps 120 (before Things I make), 120 (before Where I’m headed), 120 (before Off the clock), 118.6 (before Say hello)
- **Inside gaps**: Work: 56 (#work div.flag-route > button.flag-switch → #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen); Things I make: 56 (#things-i-make div.note.note--d > p → #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus); Where I’m headed: 49.5 (#how-i-work span.hw > span.w → #how-i-work li#strand-0 > span.headed__strand); Off the clock: 28 (figure.otc__run figure.otc__run > figcaption → figure.otc__hist figure.otc__hist > div.otc__hist-pic); Say hello: 28 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello a.say-hello__thing > span.say-hello__word)
- **Edges**: borders 1px solid #141416@14% ×88 [#work div.plate__links > button.plate__again, #work div.flag-route > button.flag-switch]; shadows #141416@14% 0px 0px 0px 1px, #141416@45% 0px 10px 22px -14px ×3 [#things-i-make a.row > span.row__thumb]; radii 999px ×34, 12px ×33 (painted: 12px, 999px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none; #how-i-work li#strand-0 > span.headed__strand: border none, shadow none; #how-i-work li#strand-1 > span.headed__strand: border none, shadow none; #how-i-work li#strand-2 > span.headed__strand: border none, shadow none; figure.otc__run figure.otc__run > div.otc__run-pic: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; #off-the-clock a.otc__media > span.otc__cover-frame: border none, shadow none; figure.otc__hist figure.otc__hist > div.otc__hist-pic: border none, shadow none
- **Rules**: 0 hr; runs #off-the-clock div.otc__train > ol.otc__week top ×7 (li.otc__day, 1px solid #141416@14%); #off-the-clock div.otc__train > ol.otc__week bottom ×7 (li.otc__day, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets top ×7 (i, 1px solid #141416@14%); p.frame.receipt span.receipt__part.receipt__found > span.sockets bottom ×7 (i, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys top ×3 (button.key, 1px solid #141416@14%); #things-i-make div.link__bar > div.link__keys bottom ×3 (button.key, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #141416@14%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 12 moving, 12 reversing; data-picture: LI:0/SPAN:0 (0 chars), LI:1/SPAN:0 (0 chars), LI:2/SPAN:0 (0 chars), FIGURE:0/DIV:0 (0 chars), A:0/SPAN:0 (0 chars), A:0/SPAN:0 (0 chars), FIGURE:4/DIV:0 (0 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (2 warnings); stuck none; under 13 px none; AA all pass

### bnp-390-light

- **Steps**: sizes 30, 26, 19, 16, 13; families Instrument Sans, newsreader; per screen 30/26/19/16 · 19 · 26/19/13 · 19 · 26/19/13 · 26/19/13 · 26/19/16
  - 30 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (newsreader)
  - 26 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (newsreader) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (newsreader) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (newsreader) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (newsreader)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (newsreader) · bnp: #the-problems ul > li "Loaders written in Java " (newsreader)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Instrument Sans) · bnp: header.site-header span.greeting__words > span "Nearly five?" (Instrument Sans) · bnp: header.site-header button.menu-button > span.sr-only "Menu" (Instrument Sans) · bnp: header.story-open div.story-open__text > a.story-back "Work" (Instrument Sans)
  - 13 px: bnp: figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption "Illustrative. Thousands " (Instrument Sans) · bnp: figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > figcaption "Protect the blast radius" (Instrument Sans) · bnp: figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > figcaption "Bars to scale. Two weeks" (Instrument Sans) · bnp: #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > figcaption "Take Ownership · _nology" (Instrument Sans)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #141416 6.6% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 86.1% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part) · #5f5e5a 7.3% (min 5.54:1; e.g. figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption); 0 job violations
- **Heading gap**: The role 18, The problems 18, Decisions 18, What changed 18, What I took with me 18, Say hello 18; section gaps 96 (before The problems), 96 (before Decisions), 96 (before What changed), 96 (before What I took with me), 106 (before Say hello)
- **Inside gaps**: Say hello: 26 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello a.say-hello__thing > span.say-hello__word); Decisions: 25.5 (#decisions li > span.phased → figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp); The role: 20 (#the-role section#the-role.essay__prose.essay__prose--l > p → figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp); What changed: 20 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp); What I took with me: 20 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > div.story-fig__mat.surface); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 12px ×20, 999px ×6 (painted: 12px, 999px); fields figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 3 moving, 3 reversing; data-picture: none
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 390/390; console clean (1 warnings); stuck none; under 13 px none; AA all pass
