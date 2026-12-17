# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=1`, 2026-12-17T19:40:58.804Z.

| Measure | home-390-dark | bnp-1440-light |
|---|---|---|
| Steps | unmet 16 sizes (both pages); max 7 per screen | unmet 6 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 |
| Inks | unmet 9 inks; 0 AA fails; 29 job violations | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 21 vs section 96 (limit 24) | **met** max 28.4 vs section 118.6 (limit 29.7) |
| Inside gaps | unmet section 96 / largest inside 96 = 1× | **met** section 118.6 / largest inside 33.5 = 3.54×; section gaps 120, 120, 120, 120, 118.6 vs 120±2 |
| Edges | unmet 2 borders, 13 shadows, 11 radii, 0/6 fields edged | **met** 1 borders, 0 shadows, 2 radii, 0/4 fields edged |
| Rules | **met** 0 (with boxed runs 2) | **met** 0 (with boxed runs 0) |
| Stillness | unmet 29 | **met** 0 |
| Met | 3/8 | 7/8 |

## Report only

| | home-390-dark | bnp-1440-light |
|---|---|---|
| Length, motion (screens) | 15.41 | 5.77 |
| Length, reduced (screens) | 13.32 | 5.77 |
| Left edges per screen, median / max | 3 / 8 | 3 / 12 |
| Assembly reverses (moving / reversing) | met 6 / 6 | met 2 / 2 |

## Gates

| | home-390-dark | bnp-1440-light |
|---|---|---|
| theme | ok | ok |
| overflow | ok | ok |
| consoleErrors | ok | ok |
| stuckHidden | ok | ok |
| under13 | ok | ok |
| contrastAA | ok | ok |

## Detail

### home-390-dark

- **Steps**: sizes 53, 52, 36.5, 31, 30, 26, 24.5, 23, 21.5, 19, 17, 16.5, 16, 15, 14, 13; families Instrument Sans, newsreader; per screen 30/26/19/16 · 19/16 · 19/16 · 19/16 · 26/19/16 · 19/16 · 19/16 · 19/16 · 31/26/23/19/15 · 36.5/26/23/16/15 · 24.5/21.5/16.5/16/13 · 53/30/17/16/15/14/13 · 52/30/26/17/16/15 · 17/16; problems: 9 sizes above prose (53, 52, 36.5, 31, 30, 26, 24.5, 23, 21.5); interface step has 2 sizes (16, 15); small step has 2 sizes (14, 13); off-step sizes 17, 16.5; 16 sizes > 5; 7 sizes on one screen of home-390-dark
  - 53 px: home: #off-the-clock span.leaf-face__date > span.leaf-face__big "14" (newsreader) · home: #off-the-clock span.leaf-face__date > span.leaf-face__big "14" (newsreader)
  - 52 px: home: #say-hello div.guest__paper > p.guest__title "Visitor" (newsreader)
  - 36.5 px: home: #off-the-clock div.still__workout > p.still__session "Upper body gym" (newsreader)
  - 31 px: home: #how-i-work p.headed__lead > span.w "I’m" (newsreader) · home: #how-i-work p.headed__lead > span.w "working" (newsreader) · home: #how-i-work p.headed__lead > span.w "towards" (newsreader) · home: #how-i-work p.headed__lead > span.w "the" (newsreader)
  - 30 px: home: h1#opening-line.opening__line > span.opening__word "I" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "build" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "pricing" (newsreader) · home: h1#opening-line.opening__line > span.opening__word "and" (newsreader)
  - 26 px: home: #work h2#work-heading.section-heading > span.section-heading__words "Work" (newsreader) · home: #things-i-make h2#things-i-make-heading.section-heading > span.section-heading__words "Things I make" (newsreader) · home: #how-i-work h2#headed-heading.section-heading > span.section-heading__words "Where I’m headed" (newsreader) · home: #off-the-clock h2#off-the-clock-heading.section-heading > span.section-heading__words "Off the clock" (newsreader)
  - 24.5 px: home: #off-the-clock div.book__spine > span "A Game of Thrones" (newsreader)
  - 23 px: home: #how-i-work li#strand-0 > h3 "Close enough to users to" (newsreader) · home: #how-i-work li#strand-1 > h3 "Knowing it well enough t" (newsreader) · home: #how-i-work li#strand-2 > h3 "All the way, from first " (newsreader)
  - 21.5 px: home: #off-the-clock g.stack__stamp > text "Mon" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Mon" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Tue" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Tue" (Instrument Sans)
  - 19 px: home: div.opening__text > p.opening__support "I’m the team’s only C# e" (newsreader) · home: #work div.plate__text > h3.plate__name "BNP Paribas" (newsreader) · home: #work div.plate__text > p.plate__line "from never writing C# to" (newsreader) · home: #work p.plate__line > b "6 months" (newsreader)
  - 17 px: home: #off-the-clock span > span "December" (newsreader) · home: #off-the-clock span > span "1782" (newsreader) · home: #off-the-clock span > span "December" (newsreader) · home: #off-the-clock span > span "1907" (newsreader)
  - 16.5 px: home: #off-the-clock g.stack__stamp > text "Upper" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Upper" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Lower" (Instrument Sans) · home: #off-the-clock g.stack__stamp > text "Lower" (Instrument Sans)
  - 16 px: home: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Instrument Sans) · home: header.site-header span.greeting__words > span "Home yet?" (Instrument Sans) · home: header.site-header button.menu-button > span.sr-only "Menu" (Instrument Sans) · home: #work div.plate__text > p.plate__meta "·" (Instrument Sans)
  - 15 px: home: #how-i-work li#strand-0 > p "At Optegra, split tests " (Instrument Sans) · home: #how-i-work li#strand-0 > a.headed__link "The Optegra story →" (Instrument Sans) · home: #how-i-work li#strand-1 > p "Six months from never wr" (Instrument Sans) · home: #how-i-work li#strand-1 > a.headed__link "The BNP Paribas story →" (Instrument Sans)
  - 14 px: home: #off-the-clock div.leaf-face > span.leaf-face__fact "The Thomas W. Lawson, th" (newsreader)
  - 13 px: home: #off-the-clock div.still__words > p.still__quiet "Now reading" (Instrument Sans) · home: #off-the-clock p.still__quiet > span "Last watched 16 Dec · ★★" (Instrument Sans) · home: #off-the-clock p.still__credits > span "Live from Wikipedia Imag" (Instrument Sans) · home: #off-the-clock p.scarf__now > span "What I’m building now" (Instrument Sans)
- **Cobalt**: 0 off-control (0 allowed)
- **Inks**: #f0efeb 33.1% (min 16.87:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #f6ecd4 1.1% (min 6.88:1; e.g. #off-the-clock div.pad > h3.pad__label) · #cfcec8 49.8% (min 12.31:1; e.g. div.opening__text > p.opening__support) · #a3a29c 4% (min 7.59:1; e.g. #off-the-clock div.still__words > p.still__quiet) · #b3321c 0.1% (min 5.59:1; e.g. #off-the-clock span.leaf-face__date > span.leaf-face__big) · #2c261d 8.7% (min 13.52:1; e.g. #off-the-clock div.leaf-face > span.leaf-face__fact) · #33190a 0.5% (min 10:1; e.g. #off-the-clock div.book__spine > span) · #201b14 0.7% (min 15.43:1; e.g. #off-the-clock span > span) · #1c1b19 2% (min 15.23:1; e.g. #say-hello div.guest__paper > p.guest__title); 29 job violations: prose: #how-i-work p.headed__lead > span.w "I’m" in #f0efeb; prose: #how-i-work p.headed__lead > span.w "working" in #f0efeb; prose: #how-i-work p.headed__lead > span.w "towards" in #f0efeb; prose: #how-i-work p.headed__lead > span.w "the" in #f0efeb; prose: #how-i-work span.hw-n > span.w "judgement" in #f0efeb
- **Heading gap**: Work 18, Things I make 18, Where I’m headed 21, Off the clock 16, Say hello 18; section gaps 96 (before Things I make), 96 (before Where I’m headed), 96 (before Off the clock), 106 (before Say hello)
- **Inside gaps**: Things I make: 96 (#things-i-make div.writ > p.writ__said → #things-i-make div.plate__text > h3.plate__name); Off the clock: 96 (#off-the-clock p.still__credits > span → #off-the-clock p.scarf__now > span); Work: 92 (#work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen → #work div.plate__text > h3.plate__name); Say hello: 44 (#say-hello a.say-hello__thing > span.say-hello__word → #say-hello div.guest__hang > svg.guest__strap)
- **Edges**: borders 1px solid #f0efeb@16% ×16 [#work div.flag-route > button.flag-switch, #work div.flag-route__chips > span.route-chip]; 1px solid #3c4860@26% ×3 [#say-hello div.guest__side.guest__front > i.guest__pouch::after]; shadows #f0efeb@16% 0px 0px 0px 1px, #000000@80% 0px 10px 22px -14px ×3 [#things-i-make a.row > span.row__thumb]; #000000@60% 0.5px 1px 1.5px 0px ×2 [#off-the-clock div.pad__strip > i]; #281400@28% 0px 0px 0px 1px inset, #fff0d7@35% -1.5px -1.5px 0px 0px inset ×1 [#off-the-clock div.book__box > div.book__front::after]; #3c240e@60% 0px 0px 0px 1.5px inset ×1 [#off-the-clock div.book__box > div.book__pages]; #ffffff@45% 1px 1px 0px 0px inset, #000000@35% -1.5px -1.5px 0px 0px inset, #14282d 2px 1px 0px 0px, #14282d 3px 1.5px 0px 0px ×1 [#off-the-clock div.still__thing > div.pad]; #140c00@40% 0px 2px 3px 0px, #4a4c4f 0px 0px 0px 0.5px inset ×1 [#off-the-clock div.pad__block > div.pad__strip]; #c9c2b3 1.5px 1.5px 0px 0px, #140e06@22% 3px 4px 5px 0px ×1 [#off-the-clock button.print > span.print__paper]; #1e1810@40% 0px 0px 0px 0.5px ×1 [#off-the-clock span.print__paper > img]; #d6e0f0@50% 0px 0px 0px 0.75px, #000000@70% 0px 18px 30px -10px ×1 [#say-hello div.guest__side.guest__front > i.guest__film]; #000000@70% 0px 1.5px 2px 0px inset, #ffffff@28% 0px 0px 0px 1px ×1 [#say-hello div.guest__side.guest__front > i.guest__film::after]; #282214@30% 0px 0px 0px 0.5px, #1e1e32@28% 1px 2px 3px 0px ×1 [#say-hello div.guest__side.guest__front > div.guest__paper]; #ffffff@30% 0px 0px 0px 1px inset, #ffffff@5% 0px 0px 0px 5.6px inset, #ffffff@24% 0px 0px 0px 6.6px inset ×1 [#say-hello div.guest__side.guest__front > i.guest__pouch]; #ffffff@85% 0px 1px 0px 0px ×1 [#say-hello div.guest__side.guest__front > i.guest__pouch::after]; radii 999px ×12, 12px ×11, 50% ×3, 15px ×3, 14px ×2, 1px 3.04839px 3.04839px 1px ×1, 4.06452px ×1, 2px ×1, 1.5px ×1, 6px ×1, 0px 0px 23px 23px ×1 (painted: 12px, 999px, 50%, 15px, 1px 3.04839px 3.04839px 1px, 4.06452px, 2px, 1.5px, 6px, 0px 0px 23px 23px, 14px); fields #work article#bnp-paribas.plate.plate--a > div.plate__pic.plate__pic--bnp: border none, shadow none; #work article#joveen.plate.plate--b > div.plate__pic.plate__pic--joveen: border none, shadow none; #work article#optegra.plate.plate--c > div.plate__pic.plate__pic--optegra: border none, shadow none; #things-i-make article#threshold.plate.plate--d > div.plate__pic.plate__pic--threshold: border none, shadow none; #things-i-make article#argus-risk.plate.plate--e > div.plate__pic.plate__pic--argus: border none, shadow none; #things-i-make article#flowtime.plate.plate--f > div.plate__pic.plate__pic--flowtime: border none, shadow none
- **Rules**: 0 hr; runs #work div.flag-route > div.flag-route__chips top ×2 (span.route-chip, 1px solid #f0efeb@16%); #work div.flag-route > div.flag-route__chips bottom ×2 (span.route-chip, 1px solid #f0efeb@16%)
- **Stillness**: Off the clock 26 [#off-the-clock div.still__item > div.still__workout, #off-the-clock div.stack > div.stack__cable, #off-the-clock div.stack > div.stack__top]; Say hello 3 [#say-hello span.guest__glare > i, #say-hello div.guest__stage > div.guest__hang, #say-hello span.guest__glare > i]; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 6 moving, 6 reversing; data-picture: none
- **On load (unscored)**: nothing
- **Gates**: theme #0d0d0f; overflow 390/390; console clean (3 warnings); stuck none; under 13 px none; AA all pass

### bnp-1440-light

- **Steps**: sizes 104, 38, 30, 19, 16, 13; families Instrument Sans, newsreader; per screen 38/30/19/16 · 30/19/13 · 30/19 · 30/19/13 · 30/19/13 · 104/30/16/13; problems: 3 sizes above prose (104, 38, 30); 6 sizes > 5
  - 104 px: bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (newsreader)
  - 38 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (newsreader)
  - 30 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (newsreader) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (newsreader) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (newsreader) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (newsreader)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (newsreader) · bnp: #the-problems ul > li "Loaders written in Java " (newsreader)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Instrument Sans) · bnp: header.site-header span.greeting__words > span "Home yet?" (Instrument Sans) · bnp: #_R_3opbn5ritmlb_ a > span "Work" (Instrument Sans) · bnp: #_R_3opbn5ritmlb_ a > span "Things I make" (Instrument Sans)
  - 13 px: bnp: figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption "Illustrative. Thousands " (Instrument Sans) · bnp: figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > figcaption "Protect the blast radius" (Instrument Sans) · bnp: figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > figcaption "Bars to scale. Two weeks" (Instrument Sans) · bnp: #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > figcaption "Take Ownership · _nology" (Instrument Sans)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #141416 8.1% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 84.7% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part) · #5f5e5a 7.2% (min 5.54:1; e.g. figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption); 0 job violations
- **Heading gap**: The role 22, The problems 22, Decisions 22, What changed 22, What I took with me 22, Say hello 28.4; section gaps 120 (before The problems), 120 (before Decisions), 120 (before What changed), 120 (before What I took with me), 118.6 (before Say hello)
- **Inside gaps**: Decisions: 33.5 (#decisions li > span.phased → figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp); The role: 28 (#the-role section#the-role.essay__prose.essay__prose--l > p → figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp); What changed: 28 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp); What I took with me: 28 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → #take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > div.story-fig__mat.surface); Say hello: 28 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello div.say-hello__mail > button.button.copy-button); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 12px ×17, 999px ×10 (painted: 12px, 999px); fields figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 2 moving, 2 reversing; data-picture: none
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (1 warnings); stuck none; under 13 px none; AA all pass
