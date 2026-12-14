# Calm scorecard

Base `http://127.0.0.1:3645`, query `?v=3`, 2026-12-14T12:30:21.881Z.

| Measure | bnp-1440-light |
|---|---|
| Steps | **met** 5 sizes (both pages); max 4 per screen |
| Cobalt | **met** 0 |
| Inks | **met** 3 inks; 0 AA fails; 0 job violations |
| Heading gap | **met** max 12.4 vs section 120 (limit 30) |
| Inside gaps | **met** section 120 / largest inside 40 = 3×; section gaps 120, 120, 120, 120, 120 vs 120±2 |
| Edges | **met** 1 borders, 0 shadows, 3 radii, 0/5 fields edged |
| Rules | **met** 0 (with boxed runs 2) |
| Stillness | **met** 0 |
| Met | 8/8 |

## Report only

| | bnp-1440-light |
|---|---|
| Length, motion (screens) | 4.6 |
| Length, reduced (screens) | 4.6 |
| Left edges per screen, median / max | 3 / 11 |
| Assembly reverses (moving / reversing) | met 7 / 7 |

## Gates

| | bnp-1440-light |
|---|---|
| theme | ok |
| overflow | ok |
| consoleErrors | ok |
| stuckHidden | ok |
| under13 | ok |
| contrastAA | ok |

## Detail

### bnp-1440-light

- **Steps**: sizes 57.5, 44, 19, 15, 13; families newsreader, Instrument Sans; per screen 57.5/19/15/13 · 57.5/19/13 · 57.5/19/13 · 57.5/19/13 · 57.5/44/15
  - 57.5 px: bnp: header.story-open div.story-open__text > h1#role-story-title.story-open__title "BNP Paribas" (newsreader) · bnp: #the-role h2#the-role-heading.section-heading > span.section-heading__words "The role" (newsreader) · bnp: #the-problems h2#the-problems-heading.section-heading > span.section-heading__words "The problems" (newsreader) · bnp: #decisions h2#decisions-heading.section-heading > span.section-heading__words "Decisions" (newsreader)
  - 44 px: bnp: #say-hello div.say-hello__mail > a#say-hello-email.say-hello__address "eliasthebennett@gmail.co" (newsreader)
  - 19 px: bnp: header.site-header div.frame.site-header__inner > a.site-header__name "Elias Bennett" (newsreader) · bnp: header.story-open div.story-open__text > p.story-open__lede "I’m a software engineer " (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "The engines run large si" (newsreader) · bnp: #the-role section#the-role.essay__prose.essay__prose--l > p "I joined in July 2025 ha" (newsreader)
  - 15 px: bnp: header.story-open p.story-open__meta > span.story-open__part "Software Engineer" (Instrument Sans) · bnp: header.story-open p.story-open__meta > span.story-open__part "Jul 2025 – now" (Instrument Sans) · bnp: header.story-open p.story-open__meta > span.story-open__part "Risk division" (Instrument Sans) · bnp: header.story-open p.story-open__meta > span.story-open__part "London" (Instrument Sans)
  - 13 px: bnp: #_R_6opbn5ritmlb_ a > span "Work" (Instrument Sans) · bnp: #_R_6opbn5ritmlb_ a > span "Things I make" (Instrument Sans) · bnp: #_R_6opbn5ritmlb_ a > span "Where I’m headed" (Instrument Sans) · bnp: #_R_6opbn5ritmlb_ a > span "Off the clock" (Instrument Sans)
- **Cobalt**: 0 off-control (5 allowed)
- **Inks**: #141416 7.8% (min 14.09:1; e.g. header.site-header div.frame.site-header__inner > a.site-header__name) · #3b3a37 85% (min 10.98:1; e.g. header.story-open p.story-open__meta > span.story-open__part) · #5f5e5a 7.2% (min 6.26:1; e.g. figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption); 0 job violations
- **Heading gap**: The role 12, The problems 12, Decisions 12, What changed 12, What I took with me 12, Say hello 12.4; section gaps 120 (before The problems), 120 (before Decisions), 120 (before What changed), 120 (before What I took with me), 120 (before Say hello)
- **Inside gaps**: What I took with me: 40 (#take-ownership-certificate figure#take-ownership-certificate.story-fig.story-fig--mat > figcaption → nav.frame.story-next nav.frame.story-next > a.panel.surface); The role: 20 (figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp → figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > figcaption); What changed: 20 (figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp → figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > figcaption); The problems: 18 (#the-problems ul > li → #the-problems ul > li); Decisions: 18 (#decisions ul > li → #decisions ul > li)
- **Edges**: borders 1px solid #141416@14% ×18 [header.site-header header.site-header > div.site-header__bar, main#main-content > section#say-hello.say-hello]; shadows none; radii 12px ×17, 999px ×9, 28px ×3 (painted: 12px, 28px, 999px); fields header.site-header a.site-header__name > svg.pass-mark: border none, shadow none; figure.essay__scene.essay__scene--full figure.essay__scene.essay__scene--full > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--right figure.essay__scene.essay__scene--right > div.field.field--bnp: border none, shadow none; figure.essay__scene.essay__scene--left figure.essay__scene.essay__scene--left > div.field.field--bnp: border none, shadow none; nav.frame.story-next nav.frame.story-next > a.panel.surface: border none, shadow none
- **Rules**: 0 hr; runs #say-hello div.say-hello__scene > ul.say-hello__things top ×3 (li a.say-hello__thing, 1px solid #141416@14%); #say-hello div.say-hello__scene > ul.say-hello__things bottom ×3 (li a.say-hello__thing, 1px solid #141416@14%)
- **Stillness**: none; header states while scrolling 1, after scrolling up bar opacity 1, transform none
- **Assembly**: 7 moving, 7 reversing; data-picture: A:0/svg:0 (0 chars), DIV:1/DIV:2 (0 chars)
- **On load (unscored)**: nothing
- **Gates**: theme #eeede9; overflow 1425/1440; console clean (1 warnings); stuck none; under 13 px none; AA all pass
