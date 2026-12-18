# Calm scorecard

Base `http://127.0.0.1:3037`, query `?v=1`, 2026-12-18T03:44:12.654Z.

| Measure | bnp-390-light | bnp-390-dark | bnp-1440-light | bnp-1440-dark |
|---|---|---|---|---|
| Steps | unmet 5 sizes (both pages); max 3 per screen | unmet 5 sizes (both pages); max 3 per screen | unmet 6 sizes (both pages); max 4 per screen | unmet 6 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 | **met** 0 | **met** 0 | **met** 0 |
| Inks | unmet 2 inks; 0 AA fails; 0 job violations | unmet 2 inks; 0 AA fails; 0 job violations | unmet 2 inks; 0 AA fails; 0 job violations | unmet 2 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 18 vs section 96 (limit 24) | **met** max 18 vs section 96 (limit 24) | **met** max 28.4 vs section 118.6 (limit 29.7) | **met** max 28.4 vs section 118.6 (limit 29.7) |
| Inside gaps | unmet section 96 / largest inside 72 = 1.33× | unmet section 96 / largest inside 72 = 1.33× | unmet section 118.6 / largest inside 128 = 0.93×; section gaps 120, 120, 120, 120, 118.6 vs 120±2 | unmet section 118.6 / largest inside 128 = 0.93×; section gaps 120, 120, 120, 120, 118.6 vs 120±2 |
| Edges | **met** 1 borders, 0 shadows, 2 radii, 0/8 fields edged | **met** 1 borders, 0 shadows, 2 radii, 0/8 fields edged | **met** 1 borders, 0 shadows, 2 radii, 0/8 fields edged | **met** 1 borders, 0 shadows, 2 radii, 0/8 fields edged |
| Rules | **met** 0 (with boxed runs 0) | **met** 0 (with boxed runs 0) | **met** 0 (with boxed runs 0) | **met** 0 (with boxed runs 0) |
| Stillness | **met** 0 | **met** 0 | **met** 0 | **met** 0 |
| Met | 5/8 | 5/8 | 5/8 | 5/8 |

## Report only

| | bnp-390-light | bnp-390-dark | bnp-1440-light | bnp-1440-dark |
|---|---|---|---|---|
| Length, motion (screens) | 8.68 | 8.68 | 5.6 | 5.6 |
| Length, reduced (screens) | 8.68 | 8.68 | 5.6 | 5.6 |
| Left edges per screen, median / max | 2 / 5 | 2 / 5 | 4 / 12 | 4 / 12 |
| Assembly reverses (moving / reversing) | met 6 / 6 | met 6 / 6 | met 5 / 5 | met 5 / 5 |

## Gates

| | bnp-390-light | bnp-390-dark | bnp-1440-light | bnp-1440-dark |
|---|---|---|---|---|
| theme | ok | ok | ok | ok |
| overflow | ok | ok | ok | ok |
| consoleErrors | FAIL (2) | FAIL (2) | FAIL (2) | FAIL (2) |
| stuckHidden | ok | ok | ok | ok |
| under13 | ok | ok | ok | ok |
| contrastAA | ok | ok | ok | ok |

## Detail

### bnp-390-light

- **Steps**: sizes 30, 26, 21, 19, 16; families Arrows, Instrument Sans; per screen 30/19/16 · 26/19 · 26/21/19 · 21/19 · 21/19 · 19 · 26/19 · 26/19 · 30/26/16; problems: 3 sizes above prose (30, 26, 21); no Newsreader
  - 30 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (Arrows) · bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (Arrows)
  - 26 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (Arrows) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (Arrows) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (Arrows) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (Arrows)
  - 21 px: bnp: #decisions span.essay__words > strong "Ship the risky change be" (Arrows) · bnp: #decisions span.essay__words > strong "Validate the data before" (Arrows) · bnp: #decisions span.essay__words > strong "Give AI work phases." (Arrows)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (Arrows) · bnp: #the-problems ul > li "Loaders written in Java " (Arrows)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Arrows) · bnp: header.site-header span.greeting__words > span "Still up?" (Arrows) · bnp: header.site-header button.menu-button > span.sr-only "Menu" (Arrows) · bnp: header.story-open div.story-open__text > a.story-back "Work" (Instrument Sans)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #141416 11.2% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 88.8% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part); 0 job violations
- **Heading gap**: The role 18, The problems 18, Decisions 18, What changed 18, What I took with me 18, Say hello 18; section gaps 96 (before The problems), 96 (before Decisions), 96 (before What changed), 96 (before What I took with me), 106 (before Say hello)
- **Inside gaps**: Decisions: 72 (li.essay__decision > figure.fs → #decisions li.essay__decision > span.essay__words); What changed: 40 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → section#what-changed.essay__prose.essay__prose--r > figure.mr); What I took with me: 36 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp); The role: 20 (#the-role section#the-role.essay__prose.essay__prose--l > p → div.essay > figure.rs); Say hello: 20 (#say-hello div.say-hello__mail > button.button.copy-button → #say-hello a.say-hello__thing > span.say-hello__word); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 12px ×10, 999px ×6 (painted: 12px, 999px); fields header.story-open header.story-open > div.story-sheet: border none, shadow none; div.essay > figure.rs: border none, shadow none; li.essay__decision > figure.fs: border none, shadow none; li.essay__decision > figure.rc: border none, shadow none; li.essay__decision > figure.pt: border none, shadow none; section#what-changed.essay__prose.essay__prose--r > figure.mr: border none, shadow none; section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 6 moving, 6 reversing; data-picture: HEADER:0/DIV:2 (97 chars), DIV:1/FIGURE:1 (26 chars), LI:0/FIGURE:1 (102 chars), LI:1/FIGURE:1 (99 chars), LI:2/FIGURE:1 (85 chars), SECTION:6/FIGURE:3 (269 chars), SECTION:8/FIGURE:3 (53 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 390/390; console log-error: Failed to load resource: the server responded with a status of 404 (Not Found) http://127.0.0.1:3037/_vercel/speed-insig | log-error: Refused to execute script from 'http://127.0.0.1:3037/_vercel/speed-insights/script.js' because its MIME type ('text/pla (3 warnings); stuck none; under 13 px none; AA all pass

### bnp-390-dark

- **Steps**: sizes 30, 26, 21, 19, 16; families Arrows, Instrument Sans; per screen 30/19/16 · 26/19 · 26/21/19 · 21/19 · 21/19 · 19 · 26/19 · 26/19 · 30/26/16; problems: 3 sizes above prose (30, 26, 21); no Newsreader
  - 30 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (Arrows) · bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (Arrows)
  - 26 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (Arrows) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (Arrows) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (Arrows) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (Arrows)
  - 21 px: bnp: #decisions span.essay__words > strong "Ship the risky change be" (Arrows) · bnp: #decisions span.essay__words > strong "Validate the data before" (Arrows) · bnp: #decisions span.essay__words > strong "Give AI work phases." (Arrows)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (Arrows) · bnp: #the-problems ul > li "Loaders written in Java " (Arrows)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Arrows) · bnp: header.site-header span.greeting__words > span "Still up?" (Arrows) · bnp: header.site-header button.menu-button > span.sr-only "Menu" (Arrows) · bnp: header.story-open div.story-open__text > a.story-back "Work" (Instrument Sans)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #f0efeb 11.2% (min 16.87:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #cfcec8 88.8% (min 12.31:1; e.g. header.story-open p.story-open__meta > span.story-open__part); 0 job violations
- **Heading gap**: The role 18, The problems 18, Decisions 18, What changed 18, What I took with me 18, Say hello 18; section gaps 96 (before The problems), 96 (before Decisions), 96 (before What changed), 96 (before What I took with me), 106 (before Say hello)
- **Inside gaps**: Decisions: 72 (li.essay__decision > figure.fs → #decisions li.essay__decision > span.essay__words); What changed: 40 (#what-changed section#what-changed.essay__prose.essay__prose--r > p → section#what-changed.essay__prose.essay__prose--r > figure.mr); What I took with me: 36 (#what-i-took-with-me section#what-i-took-with-me.essay__prose.essay__prose--l > p → section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp); The role: 20 (#the-role section#the-role.essay__prose.essay__prose--l > p → div.essay > figure.rs); Say hello: 20 (#say-hello div.say-hello__mail > button.button.copy-button → #say-hello a.say-hello__thing > span.say-hello__word); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #f0efeb@16% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 12px ×10, 999px ×6 (painted: 12px, 999px); fields header.story-open header.story-open > div.story-sheet: border none, shadow none; div.essay > figure.rs: border none, shadow none; li.essay__decision > figure.fs: border none, shadow none; li.essay__decision > figure.rc: border none, shadow none; li.essay__decision > figure.pt: border none, shadow none; section#what-changed.essay__prose.essay__prose--r > figure.mr: border none, shadow none; section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 6 moving, 6 reversing; data-picture: HEADER:0/DIV:2 (97 chars), DIV:1/FIGURE:1 (26 chars), LI:0/FIGURE:1 (102 chars), LI:1/FIGURE:1 (99 chars), LI:2/FIGURE:1 (85 chars), SECTION:6/FIGURE:3 (269 chars), SECTION:8/FIGURE:3 (53 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #0d0d0f; overflow 390/390; console log-error: Failed to load resource: the server responded with a status of 404 (Not Found) http://127.0.0.1:3037/_vercel/speed-insig | log-error: Refused to execute script from 'http://127.0.0.1:3037/_vercel/speed-insights/script.js' because its MIME type ('text/pla (3 warnings); stuck none; under 13 px none; AA all pass

### bnp-1440-light

- **Steps**: sizes 104, 38, 30, 21, 19, 16; families Arrows, Instrument Sans; per screen 38/30/19/16 · 30/21/19 · 21/19 · 30/21/19 · 30/19 · 104/30/16; problems: 4 sizes above prose (104, 38, 30, 21); 6 sizes > 5; no Newsreader
  - 104 px: bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (Arrows)
  - 38 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (Arrows)
  - 30 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (Arrows) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (Arrows) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (Arrows) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (Arrows)
  - 21 px: bnp: #decisions span.essay__words > strong "Ship the risky change be" (Arrows) · bnp: #decisions span.essay__words > strong "Validate the data before" (Arrows) · bnp: #decisions span.essay__words > strong "Give AI work phases." (Arrows)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (Arrows) · bnp: #the-problems ul > li "Loaders written in Java " (Arrows)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Arrows) · bnp: header.site-header span.greeting__words > span "Still up?" (Arrows) · bnp: #_R_u5bsnpfdb_ a > span "Work" (Arrows) · bnp: #_R_u5bsnpfdb_ a > span "Things I make" (Arrows)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #141416 12.8% (min 15.71:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 87.2% (min 9.71:1; e.g. header.story-open p.story-open__meta > span.story-open__part); 0 job violations
- **Heading gap**: The role 22, The problems 22, Decisions 22, What changed 22, What I took with me 22, Say hello 28.4; section gaps 120 (before The problems), 120 (before Decisions), 120 (before What changed), 120 (before What I took with me), 118.6 (before Say hello)
- **Inside gaps**: Decisions: 128 (li.essay__decision > figure.fs → li.essay__decision > figure.rc); What I took with me: 28 (section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp → nav.frame.story-next nav.frame.story-next > a.panel.surface); Say hello: 28 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello div.say-hello__mail > button.button.copy-button); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #141416@14% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 999px ×10, 12px ×10 (painted: 12px, 999px); fields header.story-open header.story-open > div.story-sheet: border none, shadow none; div.essay > figure.rs: border none, shadow none; li.essay__decision > figure.fs: border none, shadow none; li.essay__decision > figure.rc: border none, shadow none; li.essay__decision > figure.pt: border none, shadow none; section#what-changed.essay__prose.essay__prose--r > figure.mr: border none, shadow none; section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 5 moving, 5 reversing; data-picture: HEADER:0/DIV:2 (97 chars), DIV:1/FIGURE:1 (26 chars), LI:0/FIGURE:1 (102 chars), LI:1/FIGURE:1 (99 chars), LI:2/FIGURE:1 (85 chars), SECTION:6/FIGURE:3 (269 chars), SECTION:8/FIGURE:3 (53 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console log-error: Failed to load resource: the server responded with a status of 404 (Not Found) http://127.0.0.1:3037/_vercel/speed-insig | log-error: Refused to execute script from 'http://127.0.0.1:3037/_vercel/speed-insights/script.js' because its MIME type ('text/pla (3 warnings); stuck none; under 13 px none; AA all pass

### bnp-1440-dark

- **Steps**: sizes 104, 38, 30, 21, 19, 16; families Arrows, Instrument Sans; per screen 38/30/19/16 · 30/21/19 · 21/19 · 30/21/19 · 30/19 · 104/30/16; problems: 4 sizes above prose (104, 38, 30, 21); 6 sizes > 5; no Newsreader
  - 104 px: bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (Arrows)
  - 38 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (Arrows)
  - 30 px: bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (Arrows) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (Arrows) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (Arrows) · bnp: #what-changed h2#what-changed-heading.section-heading > span.section-heading__words "What changed" (Arrows)
  - 21 px: bnp: #decisions span.essay__words > strong "Ship the risky change be" (Arrows) · bnp: #decisions span.essay__words > strong "Validate the data before" (Arrows) · bnp: #decisions span.essay__words > strong "Give AI work phases." (Arrows)
  - 19 px: bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (Arrows) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (Arrows) · bnp: #the-problems ul > li "Loaders written in Java " (Arrows)
  - 16 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (Arrows) · bnp: header.site-header span.greeting__words > span "Still up?" (Arrows) · bnp: #_R_u5bsnpfdb_ a > span "Work" (Arrows) · bnp: #_R_u5bsnpfdb_ a > span "Things I make" (Arrows)
- **Cobalt**: 0 off-control (2 allowed)
- **Inks**: #f0efeb 12.8% (min 16.87:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #cfcec8 87.2% (min 12.31:1; e.g. header.story-open p.story-open__meta > span.story-open__part); 0 job violations
- **Heading gap**: The role 22, The problems 22, Decisions 22, What changed 22, What I took with me 22, Say hello 28.4; section gaps 120 (before The problems), 120 (before Decisions), 120 (before What changed), 120 (before What I took with me), 118.6 (before Say hello)
- **Inside gaps**: Decisions: 128 (li.essay__decision > figure.fs → li.essay__decision > figure.rc); What I took with me: 28 (section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp → nav.frame.story-next nav.frame.story-next > a.panel.surface); Say hello: 28 (#say-hello div.say-hello__mail > a#say-hello-email.say-hello__address → #say-hello div.say-hello__mail > button.button.copy-button); The problems: 18 (#the-problems ul > li → #the-problems ul > li)
- **Edges**: borders 1px solid #f0efeb@16% ×4 [#say-hello div.say-hello__mail > button.button.copy-button]; shadows none; radii 999px ×10, 12px ×10 (painted: 12px, 999px); fields header.story-open header.story-open > div.story-sheet: border none, shadow none; div.essay > figure.rs: border none, shadow none; li.essay__decision > figure.fs: border none, shadow none; li.essay__decision > figure.rc: border none, shadow none; li.essay__decision > figure.pt: border none, shadow none; section#what-changed.essay__prose.essay__prose--r > figure.mr: border none, shadow none; section#what-i-took-with-me.essay__prose.essay__prose--l > figure.tp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs none
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 5 moving, 5 reversing; data-picture: HEADER:0/DIV:2 (97 chars), DIV:1/FIGURE:1 (26 chars), LI:0/FIGURE:1 (102 chars), LI:1/FIGURE:1 (99 chars), LI:2/FIGURE:1 (85 chars), SECTION:6/FIGURE:3 (269 chars), SECTION:8/FIGURE:3 (53 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #0d0d0f; overflow 1425/1440; console log-error: Failed to load resource: the server responded with a status of 404 (Not Found) http://127.0.0.1:3037/_vercel/speed-insig | log-error: Refused to execute script from 'http://127.0.0.1:3037/_vercel/speed-insights/script.js' because its MIME type ('text/pla (3 warnings); stuck none; under 13 px none; AA all pass
