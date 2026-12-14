# Cold read, before: what a first-time reader makes of passes and pictures

Research for [issue #633](https://github.com/3ixas/eliasb.dev/issues/633), on the map [Calm and clarity for passes and pictures](https://github.com/3ixas/eliasb.dev/issues/631). This is the "before" half of a before-and-after proof: the same readers, prompts and capture method run again on the approved pass make the "after". Findings only; the unclear spots are named, not fixed.

Production at https://eliasb.dev, captured 14 December 2026 between about 00:00 and 00:30 London time. `main` was at `45b6ea9` (#628); that this is the commit production serves is assumed, not checked.

## Short answer

- **What it is about: answered correctly on every surface, at both sizes, by both model families.** All four homepage readers say a software engineer's portfolio covering the BNP Paribas pricing and risk engines and products of his own, by Elias Bennett. No reader called it a CV. Each inner page's purpose was named correctly by both readers at both sizes.
- **Where next: answered on every surface, with three snags.**
  1. **"products of my own." reads as a link.** Both families picked the cobalt phrase in the opening line as a thing to click (Neon desktop "possibly … if it is a link"; Astra desktop "the blue text drew my eye", Astra phone "I'd try tapping … because it looks like a link"). It is a plain `span` (`src/components/site/opening.tsx:35`), in the same cobalt as the Say hello link beside it (`:64`). On the phone, Astra's first move was this dead end.
  2. **The phone menu is not read as a menu.** Neon was unsure what the page miniature in the header does at both stages ("I'm not completely sure, though it looks like it might open a navigation menu"; "presumably opens the mobile navigation menu"). Astra did not mention it.
  3. **The receipt and the finds are not understood.** Both families would skip "7 to find" and said why: Astra "because I'm unsure what I'm supposed to find"; Neon "unless I realised the small icons on the cards were interactive".
- **What both families would skip:** Where I'm headed, because its three parts retell Optegra, BNP Paribas and Threshold from higher up the page; and the history fact in Off the clock.
- **Copy that repeats a picture, named by both families:** Flowtime's "Focus 38 min / Break 8 min" under a screenshot showing "38 minutes" and "8 minutes"; BNP Paribas's name, role and dates in the Work picture's words after the Staff pass has just printed them (Neon at both sizes, Astra on the phone); the book and film titles beside their covers. Astra also named the "Integrating a pricer" calendars against "about two weeks" and "a couple of days".
- **One reader each:** Astra, on the phone, first took the Threshold case study's opening calculator for the product itself ("Initially, I thought I was looking at the calculator itself"). Neon read the archive's part-assembled first picture on the phone as "faintly faded, likely mid-scroll animation". Astra felt the phone's first screen leaned to the bank ("His banking work feels like the main focus").

Confidence: moderate. Every cell is one reader on one run, the readers are models rather than people, and the captures are still (see Limitations). The two-family agreement on the three snags above is the strongest signal here.

## What each page means to say

From `GLOSSARY.md`, `docs/design/DESIGN.md` ("The homepage, in order") and `docs/content/redesign-copy.md`; the readers saw none of this.

| Surface | Meant to say | Meant next step |
| --- | --- | --- |
| Homepage | A **Personal site**: Elias's public corner of the internet, with professional work, interests and ideas; not an online CV. Opening line: "I build pricing and risk engines at BNP Paribas, and *products of my own.*" **Primary audience**: people hiring founding or product engineers; fellow builders. | The opening's actions, Work and Say hello; the Staff pass is a control. Further down, each picture's story link. |
| Role story (`/work/bnp-paribas`) | What Elias did and achieved at BNP Paribas: Summary, The role, The problems, Decisions, What changed, What I took with me. | The next role's panel (Joveen); `← Work`. |
| Case study (`/things-i-make/threshold`) | What Threshold is, why and how it was built, where it stands. | Live site and Code; the next project's panel (Argus Risk); `← Things I make`. |
| Work archive (`/things-i-make`) | Every project on a timeline, newest first. | The three case studies; the others' live sites or code. |
| Résumé (`/resume`) | The career on one printable sheet, for a recruiter who wants the usual form. | Download PDF; each subject's object links to its story. |
| 404 | Nothing here; everything else is where you left it. | The five sections, on the Visitor pass's back and in the list. |

## Results by surface

"Yes" means the answer matches what the page means to say. Readers: N = Gemini 4 Neon, A = GPT-6.3 Astra.

| Surface | About: desktop | About: phone | Where next: desktop | Where next: phone | Got wrong or missed | Copy repeating a picture | Hard-to-spot next step | Both families |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Homepage, first screen | Yes (N, A) | Yes (N, A) | Yes (N: Work, Things I make, the pass, Say hello; A: Things I make) | Partly (N: Work, the menu, Say hello; A: tap "products of my own", a dead end, then scroll) | A (phone): "banking work feels like the main focus". Only N tried the pass, and only "to see if it is interactive". Neither named interests or ideas from the first screen, except N reading the navigation labels | Not asked at this stage | The menu (N unsure); "products of my own" reads as a link | "products of my own" as a link |
| Homepage, whole page | Yes (N, A) | Yes (N, A) | Yes (N: the controls, then the BNP Paribas story or Threshold case study, Résumé, GitHub; A: the BNP Paribas story) | Yes (N: Work, the menu, the controls, the two stories, Copy, Résumé; A: Work, then the Threshold controls) | Both would skip Where I'm headed and the history fact; N also the training week; A (phone) the GitHub chart | Flowtime's focus and break figures (N, A); BNP Paribas name, role and dates after the pass (N both sizes, A phone); book and film titles (N, A); the pricer calendars (A); £1,496 twice in the Threshold picture (N, desktop) | The receipt and finds: "7 to find" (N, A) | Skip Where I'm headed; Flowtime figures; pass then BNP words; book and film titles; receipt unclear |
| Role story | Yes (N, A) | Yes (N, A) | Yes (N: Joveen, `← Work`, navigation, Say hello; A: Joveen) | Yes (N: Joveen, Say hello, `← Work`, the menu; A: Joveen or Work) | N unsure whether the dotted-underlined phrases navigate | None named | None | Joveen panel found as the next step |
| Case study | Yes (N, A) | Yes, after a misread (A first took the calculator for the product) | Yes (N: Live site, Code, Open this scenario, Argus Risk; A: Open this scenario) | Yes (N: Live site, Code, scenario, Argus Risk; A: Live site, then Argus Risk) | A (phone) misread the opening; N noted the calculator comes before the summary on the phone | None named | None | Live site or scenario, then Argus Risk |
| Work archive | Yes (N, A) | Yes (N, A) | Yes (N: the three case studies, GitHub; A: the Argus Risk case study) | Yes (N: same; A: the Flowtime slider, then its case study) | N (phone) read the part-assembled first picture as "faded, likely mid-scroll animation" | None named | None | A case study as the next step |
| Résumé | Yes (N, A) | Yes (N, A) | Yes (N, A: Download PDF; N also the story links) | Yes (N: PDF, story links; A: the Joveen link or PDF) | None | None named | None | Download PDF |
| 404 | Yes (N, A) | Yes (N, A) | Yes (N: the list, navigation; A: Work from the list) | Yes (N: the list "below the badge"; A: "scroll past the badge" to Things I make) | None | None named | On the phone the list sits a screen below the pass (N, A) | The list as the way on; on the phone it is below the fold |

The inner-page prompt asked only "what is this page for" and "where would you go from here", so "None named" under repeated copy means not asked, not checked.

## Method

Repeat this exactly for the "after" round, changing only the URL and the capture folder.

### Captures

- **Instrument:** Playwright 1.63 driving Chrome for Testing 153 (`channel: "chromium"`) with `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`, the flags #582 found draw the 3D Staff pass. One browser at a time, against production only; no local build or dev server.
- **Theme and motion:** light (`colorScheme: "light"`), motion on (`reducedMotion: "no-preference"`), because a first-time visitor sees the motion version.
- **Sizes:** 1440 × 900 at 1× and 390 × 844 at 2× (`isMobile` and touch on), as in #582.
- **First screen:** load with `waitUntil: "networkidle"`, wait 4 s (the arrival is readable by 1.3 s and the pass drops and settles), capture the viewport.
- **Whole page:** then wheel down a quarter-screen at a time with 250 ms between steps to the bottom, so lazy images load and every scroll-driven scene assembles (an assembled picture stays whole); wait 1.5 s; jump to the top; then for each screen-height offset, jump there, wait 4 s and capture the viewport. The last screen is clamped to the bottom, so it overlaps the one before.
- **Surfaces:** `/`, `/work/bnp-paribas`, `/things-i-make/threshold`, `/things-i-make`, `/resume`, and `/this-page-does-not-exist` (404).
- **Script:** reproduced in the appendix. Every capture was looked at; none was blank or cut off. Two states are scroll-driven rather than timed, so a longer wait does not change them: the BNP Paribas engine shows "Paths 9" on desktop screen 2 (the held scene, part-way through its run) and "Paths 155" on phone screen 2; and the archive's first screen shows the Threshold picture part-assembled, which is what a visitor sees on arrival. Both are kept as the honest state at that scroll position.
- **Where they are:** 86 images and `manifest.json` (each file's path, width, kind and scroll offset) in `/Users/elias/_LifeOS/03_ENGINEERING/repos/personal/eliasb.dev/docs/review/2026-12-13-calm-references/cold-read/before/`, untracked. File names: `<surface>-<width>-first.png` and `<surface>-<width>-page-NN.png`.

| Surface | 1440 screens | 390 screens | Page height 1440 / 390 |
| --- | --- | --- | --- |
| Homepage | 10 | 12 | 8,983 / 9,405 px |
| Role story, BNP Paribas | 7 | 8 | 5,827 / 6,151 px |
| Case study, Threshold | 6 | 7 | 5,222 / 5,774 px |
| Work archive | 6 | 6 | 4,978 / 4,427 px |
| Résumé | 3 | 4 | 2,035 / 2,895 px |
| 404 | 2 | 3 | 1,391 / 1,760 px |

### What the readers were given

The images were copied to a folder whose path says nothing about the site, with neutral names: `/Users/elias/.t3/scratch/2026-12-14-reading-test/`. `a/` holds the two first screens (`1-desktop.png`, `2-phone.png`); `b/` the whole homepage (`desktop-01` to `-10`, `phone-01` to `-12`); `c/` the five inner pages (`page1` to `page5`, each `-desktop-NN` and `-phone-NN`, in the order Role story, case study, archive, Résumé, 404). In every whole-page set, screen 01 is the first-screen capture and the rest are `page-02` onward (`page-01` repeats the first screen and was left out).

Three stages, each a fresh reader, so the first-screen answers come from a reader who never saw more:

- **A, first screen:** the two first screens.
- **B, whole homepage:** the 22 homepage screens, desktop then phone.
- **C, inner pages:** the 52 inner-page screens.

### Readers

Started with T3's `delegate_task`, one at a time, each waiting for the last to finish, in this order: A-Neon, A-Astra, B-Neon, B-Astra, C-Neon, C-Astra. Every call used `role: "research"` and the default shared checkout.

| Model | Target | Runtime |
| --- | --- | --- |
| Gemini 4 Neon | `providerInstanceId: "antigravity"`, `model: "gemini-4-neon"`, `options: {"thought_level": "medium"}` | `runtimeMode: "full-access"` |
| GPT-6.3 Astra | `providerInstanceId: "codex"`, `model: "gpt-6.3-astra"`, `options: {"reasoningEffort": "medium"}` | inherited (full-access) |

Neither model was capped or unavailable; nothing was substituted. T3 puts "Act as the research sub-agent for this task." before each task because of `role: "research"`; keep the same role in the "after" round so the prompt stays identical.

### Reader prompts, exactly as sent

The prompts below follow T3's prefix line. For the "after" round, change only the image folder.

#### Stage A

```text
You are taking part in a first-impression reading test. You will look at screenshots of one website and say what you make of it.

Rules:
- Read-only: create, edit and delete nothing.
- Open only the image files listed below, in the order given. Do not open any other file or folder, do not visit any website or search the web, and do not look at any source code.
- Start no subagents.
- Answer in your own words, from what you can see. Say when you are unsure, and do not guess beyond what the images show.
- Your final message is your answer. Write nothing else in it.

The two images are the first screen of a website's homepage, exactly as a visitor sees it on arrival before scrolling: first on a desktop browser window (1440 × 900), then on a phone (390 × 844).

Step 1. Open /Users/elias/.t3/scratch/2026-12-14-reading-test/a/1-desktop.png and answer:
D1. What is this site about?
D2. Who is it by?
D3. What would you do next?

Step 2. Only after writing your Step 1 answers, open /Users/elias/.t3/scratch/2026-12-14-reading-test/a/2-phone.png and answer:
P1. What is this site about?
P2. Who is it by?
P3. What would you do next?

Reply under two headings, "Desktop" and "Phone", with D1 to D3 and P1 to P3.
```

#### Stage B

```text
You are taking part in a first-impression reading test. You will look at screenshots of one website and say what you make of it.

Rules:
- Read-only: create, edit and delete nothing.
- Open only the image files listed below, in the order given. Do not open any other file or folder, do not visit any website or search the web, and do not look at any source code.
- Start no subagents.
- Answer in your own words, from what you can see. Say when you are unsure, and do not guess beyond what the images show.
- Your final message is your answer. Write nothing else in it.

The images are a website's whole homepage, as a sequence of screens in scroll order from the top (each image is one screen-height further down the page). The first set is a desktop browser window (1440 × 900); the second is a phone (390 × 844).

Step 1. Open these ten desktop screens in order:
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-06.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-07.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-08.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-09.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/desktop-10.png

Then answer:
D1. What is this site about?
D2. Who is it by?
D3. What would you do next?
D4. What would you skip?
D5. Did any text repeat something a picture had already shown you? Say which text and which picture.

Step 2. Only after writing your Step 1 answers, open these twelve phone screens in order:
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-06.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-07.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-08.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-09.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-10.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-11.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/b/phone-12.png

Then answer P1 to P5, the same five questions, for the phone.

Reply under two headings, "Desktop" and "Phone", with D1 to D5 and P1 to P5.
```

#### Stage C

```text
You are taking part in a first-impression reading test. You will look at screenshots of five pages from one website and say what you make of each.

Rules:
- Read-only: create, edit and delete nothing.
- Open only the image files listed below, in the order given. Do not open any other file or folder, do not visit any website or search the web, and do not look at any source code.
- Start no subagents.
- Answer in your own words, from what you can see. Say when you are unsure, and do not guess beyond what the images show.
- Your final message is your answer. Write nothing else in it.

Each page is shown as a sequence of screens in scroll order from the top (each image is one screen-height further down the page): first on a desktop browser window (1440 × 900), then on a phone (390 × 844). Take the pages one at a time, in the order given, and answer for each page before opening the next.

For each page, after its desktop screens answer:
D1. What is this page for?
D2. Where would you go from here?
Then, after its phone screens, answer P1 and P2, the same two questions, for the phone.

Page 1
Desktop:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-06.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-desktop-07.png
Phone:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-06.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-07.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page1-phone-08.png

Page 2
Desktop:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-desktop-06.png
Phone:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-06.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page2-phone-07.png

Page 3
Desktop:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-desktop-06.png
Phone:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-04.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-05.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page3-phone-06.png

Page 4
Desktop:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-desktop-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-desktop-03.png
Phone:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-phone-03.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page4-phone-04.png

Page 5
Desktop:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page5-desktop-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page5-desktop-02.png
Phone:
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page5-phone-01.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page5-phone-02.png
/Users/elias/.t3/scratch/2026-12-14-reading-test/c/page5-phone-03.png

Reply with a heading per page ("Page 1" to "Page 5"), each with D1, D2, P1 and P2.
```

## Answers, word for word

Each reader's final message, unedited except that its headings are moved down three levels to fit this document.

### Stage A, first screen

#### Gemini 4 Neon

##### Desktop

**D1. What is this site about?**
It is a personal website and portfolio presenting Elias Bennett's software engineering work—specifically building C# pricing and risk engines that run on CPU and GPU at BNP Paribas—as well as his own products ("Things I make"), future plans ("Where I'm headed"), personal life or interests ("Off the clock"), and a way to reach him ("Say hello").

**D2. Who is it by?**
Elias Bennett, a Software Engineer at BNP Paribas (since July 2025). The page notes that he is his team's only C# engineer and has won the bank's digitisation competition and a Take Ownership award.

**D3. What would you do next?**
I would click the black "Work" button (or scroll down) to see more about what he builds at BNP Paribas, or click "Things I make" in the top navigation—and possibly the blue "products of my own." text if it is a link—to see his personal projects. I might also try interacting with the hanging ID badge to see if it is interactive, or click "Say hello" if I wanted to get in touch.

##### Phone

**P1. What is this site about?**
It is a personal portfolio site about Elias Bennett's work building C# pricing and risk engines on CPU and GPU at BNP Paribas, along with products he builds on his own, plus a way to contact him. On the phone screen, the broader site sections aren't listed out in the header, so the focus immediately comes across as his work, his own products, and getting in touch.

**P2. Who is it by?**
Elias Bennett, a Software Engineer at BNP Paribas (since July 2025), who is his team's only C# engineer and has won the bank's digitisation competition and a Take Ownership award.

**P3. What would you do next?**
I would tap the black "Work" button or scroll down to read more. I would also likely tap the small rectangular icon with colored bars in the top right to see what it does—I'm not completely sure, though it looks like it might open a navigation menu—or tap "Say hello" to contact him.

#### GPT-6.3 Astra

##### Desktop

**D1.** A software engineer’s portfolio covering his work on pricing and risk engines at BNP Paribas and products he builds himself.

**D2.** Elias Bennett, the software engineer pictured on the badge.

**D3.** I’d click “Things I make” to see what his own products are. The blue text drew my eye.

##### Phone

**P1.** A personal portfolio introducing an engineer who works at BNP Paribas and builds his own products. His banking work feels like the main focus.

**P2.** Elias Bennett. His name appears in the header and on the employee badge.

**P3.** I’d try tapping “products of my own” because it looks like a link. If it didn’t work, I’d scroll down to see more.

### Stage B, whole homepage

#### Gemini 4 Neon

##### Desktop

**D1. What is this site about?**
It is a personal portfolio site for a software engineer. It covers his work history (BNP Paribas, Joveen, Optegra) with interactive visuals and before/after metrics, personal projects he has built ("Things I make": Threshold, Argus Risk, Flowtime, plus three smaller projects), his career direction ("Where I'm headed"), a personal/live-activity section ("Off the clock": running, workouts, reading, film, a Wikipedia history item, and GitHub activity), and a contact/links footer ("Say hello").

**D2. Who is it by?**
Elias Bennett—a Software Engineer at BNP Paribas since July 2025 (the team's only C# engineer, building pricing and risk engines on CPU and GPU), previously a Full Stack Software Engineer at Joveen (Aug 2024 – Jun 2025) and a Marketing Executive at Optegra (Sep 2021 – Aug 2024). The running photo caption and Threshold preview suggest he is based in London.

**D3. What would you do next?**
I would try the interactive controls on the page (such as "Run again" on the BNP Paribas path simulator, the feature-flag toggle below it, the Flowtime slider, or "New event" on Argus Risk), then click into one of the deeper write-ups—most likely "The BNP Paribas story →" or "The Threshold case study →"—or open his Résumé or GitHub at the bottom.

**D4. What would you skip?**
I would probably skim or skip "Where I'm headed" because its three columns largely repeat points already made in the Optegra, BNP Paribas, and Threshold sections above. Under "Off the clock", I would also skip the "Odd but true, from this week in history" Wikipedia box and the weekly workout schedule if I were only there to assess his engineering work, and I would likely ignore the "7 to find / 0 flags flipped" visit counter at the bottom unless I realised the small icons on the cards were interactive.

**D5. Did any text repeat something a picture had already shown you? Say which text and which picture.**
- **Flowtime (`desktop-07`):** The text under the slider (`Focus 38 min`, `Break 8 min`) repeats the exact same figures already shown inside the Flowtime screenshot on the right (`You focused for 38 minutes` / `Take a 8 minutes break`).
- **BNP Paribas lanyard badge (`desktop-01`) vs. adjacent headings (`desktop-01`, `desktop-02`):** The hanging ID badge already displays `Elias Bennett`, `BNP Paribas`, `Software Engineer`, and `Jul 2025 – now`; the header and hero copy repeat `Elias Bennett` and `BNP Paribas`, and the `Work` section directly below repeats `BNP Paribas` and `Software Engineer · Jul 2025 – now`.
- **Book cover and film poster (`desktop-09`):** The text `A Game of Thrones` / `George R.R. Martin` repeats the title and author already legible on the book cover next to it, and `Kiss Kiss Bang Bang` repeats the title on the movie poster (though the text adds the "Now reading" / "Last watched" context and rating).
- **Threshold (`desktop-06`):** Inside the card itself, `£1,496` appears both in the app screenshot ("MONTHLY SURPLUS £1,496") and in the adjacent bar/jar visual. (The company/project titles `Joveen`, `Optegra`, `Threshold`, and `Argus Risk` also appear inside their screenshots, though that is standard for titled previews.)

##### Phone

**P1. What is this site about?**
The same software-engineer portfolio and personal site, stacked into a single-column mobile layout: an intro with his current role, his work history with metrics and interactive demos, personal projects ("Things I make"), a career-direction summary ("Where I'm headed"), personal interests and live feeds ("Off the clock"), and contact/profile links ("Say hello").

**P2. Who is it by?**
Elias Bennett, Software Engineer at BNP Paribas (Jul 2025 – now), previously Full Stack Software Engineer at Joveen (Aug 2024 – Jun 2025) and Marketing Executive at Optegra (Sep 2021 – Aug 2024), based in or around central London.

**P3. What would you do next?**
Tap "Work" in the hero (or the menu icon in the top bar) to jump around, tap the interactive pieces like the `City / District / Place` pills on Threshold or the Flowtime slider, and open "The BNP Paribas story →" or "The Threshold case study →", or tap "Copy" on his email / open his Résumé at the bottom.

**P4. What would you skip?**
On a phone, the vertical scroll is long (twelve screens), so I would scroll past "Where I'm headed" even faster—stacked vertically, those three repeated summaries of Optegra, BNP Paribas, and Threshold take up over a full screen without adding much new information. I would also scroll past the "Odd but true, from this week in history" item, the workout day pills, and the "7 to find / 0 flags flipped" tracker.

**P5. Did any text repeat something a picture had already shown you? Say which text and which picture.**
- **Flowtime (`phone-07`):** Just as on desktop, the text readout below the slider (`Focus 38 min`, `Break 8 min`) repeats the exact numbers already visible inside the Flowtime screenshot directly above it (`38 minutes` / `8 minutes`), and on a phone both sit right on top of each other in the same screen.
- **Hero badge (`phone-01`) vs. hero and Work text (`phone-01`, `phone-02`):** Because the lanyard badge sits directly below the hero copy on mobile, `Elias Bennett` and `BNP Paribas` appear in the header/headline and immediately again on the badge, and then `BNP Paribas` and `Software Engineer · Jul 2025 – now` repeat right underneath at the top of the `Work` section.
- **Book cover and film poster (`phone-10`):** `A Game of Thrones` / `George R.R. Martin` and `Kiss Kiss Bang Bang` repeat the titles (and author) already clearly readable on the cover and poster beside them.
- **Product screenshots (`phone-03`, `phone-04`, `phone-06`):** `Joveen`, `Optegra`, and `Argus Risk` appear both inside their screenshots and as overlapping notched titles on the cards, though here they function as section headings. (Unlike desktop, the Threshold card in `phone-05` shows the `District` cost-breakdown view with an empty jar, so `£1,496` is not duplicated there.)

#### GPT-6.3 Astra

##### Desktop

**D1.** A software engineer’s personal portfolio. It shows his work in financial software, products he’s built independently, how he approaches engineering and a little about his life outside work.

**D2.** Elias Bennett, a software engineer at BNP Paribas.

**D3.** I’d open the BNP Paribas story. I’m curious how he managed to reduce two weeks of integration work to a couple of days.

**D4.** I’d skim “Where I’m headed”. Several examples are things I’ve already read further up the page. I’d probably skip the cricket fact too.

**D5.** Yes. The clearest example was Flowtime. “Focus 38 min” and “Break 8 min” repeat the figures in the app screenshot. The two calendars also already show the difference between two working weeks and two days, although the accompanying text explains how he achieved it.

##### Phone

**P1.** A personal introduction to an engineer who builds pricing and risk software for a bank and makes his own apps. It also tells the story of his move from marketing into engineering.

**P2.** Elias Bennett. His name is immediately visible, and the employee badge introduces him properly.

**P3.** I’d tap “Work” first. Further down, I’d try the Threshold controls to see how moving costs change by area. That’s the project I could most readily imagine using myself.

**P4.** I’d scroll past most of “Where I’m headed” and the GitHub contribution chart. I’d also skip the “7 to find” activity because I’m unsure what I’m supposed to find.

**P5.** Yes. The BNP Paribas heading, job title and dates repeat the employee badge I’d just seen. The Flowtime figures repeat the screenshot above them. The book and film titles also repeat their covers, although the larger text makes them easier to read.

### Stage C, inner pages (Page 1 Role story, 2 case study, 3 archive, 4 Résumé, 5 404)

#### Gemini 4 Neon

##### Page 1

**D1. What is this page for?**
This is a work-experience case study for Elias Bennett’s current role as a Software Engineer in BNP Paribas’s risk division in London (Jul 2025 – now). It introduces the role alongside a hanging BNP Paribas ID badge graphic, explains the C# CPU/GPU pricing and risk simulation engines (with an illustrative/interactive path-simulation card), outlines the problems tackled, key engineering decisions (feature-flagging behind an off-by-default toggle, data validation, and a phased agentic AI workflow), measurable outcomes (pricer integration time and a winning digitisation competition dashboard), and recognition (AI Champion nomination and a _nology Take Ownership award).

**D2. Where would you go from here?**
- **Next role:** The large dark banner at the bottom leads to the next role, **Joveen →** (Full Stack Software Engineer · Aug 2024 – Jun 2025).
- **Back to Work:** The **← Work** link at top left or **Work** in the top navigation bar.
- **Other site sections:** **Elias Bennett** (presumably home), **Things I make**, **Where I’m headed**, **Off the clock**, or **Say hello** in the top navigation bar.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` with a **Copy** button), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- *(There are also two blue dotted-underlined phrases—“both CPU and GPU” and “skipping ahead”—that look interactive, likely tooltips or notes, though I’m unsure from static screenshots whether they navigate anywhere.)*

**P1. What is this page for?**
The same BNP Paribas Software Engineer case study as on desktop, stacked into a single column. The ID badge hangs below the opening paragraph, followed by the role description, the interactive pricing-engine simulation card, problems, decisions, feature-flag card, outcomes, metrics card, takeaways, and the award certificate.

**P2. Where would you go from here?**
- **Next role:** The dark **Joveen →** card near the bottom.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- **Top navigation:** **← Work** to go back, **Elias Bennett** (likely home), or the colourful menu icon next to the sun/theme toggle (presumably opens the mobile navigation menu, though its contents aren’t shown).

---

##### Page 2

**D1. What is this page for?**
This is a project case study for **Threshold** (Product · Data visualisation · 2026), a rental affordability calculator for London, Basel, and Zurich built with React 19, TypeScript, and MapLibre. It opens with an embedded interactive calculator showing upfront cost, monthly cost, and months until you can move in, then walks through the backstory (“Where it started”), a PRD excerpt (“On paper”), product decisions with an upfront-vs-monthly cost breakdown graphic (“Decisions”), how it’s built with stateless URL state and an interactive URL builder (“How it’s built”), current usage (“Where it stands”), and planned improvements (“What’s next”).

**D2. Where would you go from here?**
- **Try or inspect the project:** **Live site ↗** or **Code ↗** near the top, or **Open this scenario ↗** (and **Copy link**) inside the URL-builder card further down (`threshold-beta.vercel.app/...`).
- **Next project:** The blue **Argus Risk →** banner at the bottom.
- **Back to projects / other sections:** **← Things I make** at top left, or the top bar links (**Elias Bennett**, **Work**, **Things I make**, **Where I’m headed**, **Off the clock**, **Say hello**).
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- *(Several underlined phrases in the copy—some dotted, some with small blue card icons—look interactive, likely inline previews or notes rather than page navigation, though I can’t be sure from static screenshots.)*

**P1. What is this page for?**
The same **Threshold** project case study, adapted for mobile. One noticeable difference is that the interactive calculator card appears right at the top—above the summary text, tech stack, and **Live site ↗** / **Code ↗** buttons—followed by the same narrative sections and diagrams stacked vertically.

**P2. Where would you go from here?**
- **Try or inspect the project:** **Live site ↗** or **Code ↗** just below the calculator card, or **Open this scenario ↗** / **Copy link** in the URL-builder card.
- **Next project:** The blue **Argus Risk →** card at the bottom.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- **Top navigation:** **← Things I make**, **Elias Bennett**, or the mobile menu icon next to the theme toggle.

---

##### Page 3

**D1. What is this page for?**
This is the **Things I make** projects index page (“Everything I’ve built that I’d happily talk through.”). It showcases six projects along a vertical timeline grouped by year tags:
- **2026:** Threshold (with City/District/Place toggles and preview), Argus Risk (with an illustrative “New event” control), Flowtime (with an interactive focus-duration slider), and Home Secretary.
- **2025:** Risk Event Tracker and Ask Professor Past.

**D2. Where would you go from here?**
- **Project case studies:** **The Threshold case study →**, **The Argus Risk case study →**, or **The Flowtime case study →**.
- **External code repos:** **View on GitHub ↗** on Home Secretary, Risk Event Tracker, and Ask Professor Past.
- **Top navigation:** **Elias Bennett**, **Work**, **Where I’m headed**, **Off the clock**, or **Say hello**.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.

**P1. What is this page for?**
The same **Things I make** projects index page, stacked vertically along the timeline with each project’s visual card, overlapping title, short description, interactive widgets where present, and link. (On the first screen, “Threshold” and its tagline appear faintly faded, likely mid-scroll animation.)

**P2. Where would you go from here?**
- **Project case studies:** **The Threshold case study →**, **The Argus Risk case study →**, or **The Flowtime case study →**.
- **External code repos:** **View on GitHub ↗** on Home Secretary, Risk Event Tracker, and Ask Professor Past.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- **Top navigation:** **Elias Bennett** or the mobile menu icon next to the theme toggle.

---

##### Page 4

**D1. What is this page for?**
This is Elias Bennett’s online **Résumé** page, presented as a white paper-style document with a sticky **Download PDF** button beside it on the right. It summarises his contact details, one-line bio, Experience (BNP Paribas, Joveen, Optegra Eye Healthcare & Kensington Medical, each with a small ID-badge thumbnail), Selected projects (Threshold, Argus Risk, Flowtime), Awards, Skills, and Education.

**D2. Where would you go from here?**
- **Save a copy:** Click **Download PDF** on the right.
- **Deep-dive into roles or projects:** Follow the underlined links inside the résumé to `eliasb.dev/work/bnp-paribas`, `eliasb.dev/work/joveen`, `eliasb.dev/work/optegra`, `eliasb.dev/things-i-make/threshold`, `eliasb.dev/things-i-make/argus-risk`, or `eliasb.dev/things-i-make/flowtime`.
- **Contact / external profiles:** Links at the top of the résumé (`eliasthebennett@gmail.com`, `eliasb.dev`, `github.com/3ixas ↗`, `linkedin.com/in/elias-t-bennett ↗`) or the **Say hello** footer (email / **Copy**, **GitHub ↗**, **LinkedIn ↗**).
- **Top navigation:** **Elias Bennett**, **Work**, **Things I make**, **Where I’m headed**, **Off the clock**, or **Say hello**.

**P1. What is this page for?**
The same online **Résumé** page on mobile, laid out as a bordered white card with the **Download PDF** button placed above it at top right, and Awards, Skills, and Education stacked vertically instead of side by side.

**P2. Where would you go from here?**
- **Save a copy:** Tap **Download PDF** above the résumé card.
- **Deep-dive into roles or projects:** Tap any of the `eliasb.dev/work/...` or `eliasb.dev/things-i-make/...` links inside the résumé.
- **Contact / external profiles:** Links in the résumé header (`eliasthebennett@gmail.com`, `eliasb.dev`, `github.com/3ixas ↗`, `linkedin.com/in/elias-t-bennett ↗`) or the **Say hello** footer (email / **Copy**, **GitHub ↗**, **LinkedIn ↗**).
- **Top navigation:** **Elias Bennett** or the mobile menu icon next to the theme toggle.

---

##### Page 5

**D1. What is this page for?**
This is the site’s **404 / Not Found** page (“This page doesn’t exist. It’s moved, or it never did. Everything else is where you left it.”). It pairs a hanging “Visitor” lanyard badge on the right (showing the crossed-out missing path `/this-page-does-not-exist`, “Not on file”, and “404”) with a “Try one of these” directory card listing the site’s main sections so a visitor can recover from a broken URL.

**D2. Where would you go from here?**
- **From the “Try one of these” card:** Jump into **Work** (BNP Paribas, Joveen and Optegra), **Things I make** (Threshold, Argus Risk, Flowtime and more), **Where I’m headed** (Judgement, depth and range), **Off the clock** (Training, a book, a film, this week in history), or **Say hello** (The email, the résumé, GitHub and LinkedIn).
- **Top navigation:** **Elias Bennett** (to go to the homepage) or any of the same five section links.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.

**P1. What is this page for?**
The same **404 / Not Found** page on mobile. The hanging “Visitor” badge sits between the error heading and the “Try one of these” heading, so the directory card of site sections appears on the second screen.

**P2. Where would you go from here?**
- **From the “Try one of these” card (below the badge):** Tap **Work**, **Things I make**, **Where I’m headed**, **Off the clock**, or **Say hello**.
- **Footer (“Say hello”):** Email (`eliasthebennett@gmail.com` / **Copy**), **Résumé →**, **GitHub ↗**, or **LinkedIn ↗**.
- **Top navigation:** **Elias Bennett** (likely home) or the mobile menu icon next to the theme toggle.

#### GPT-6.3 Astra

##### Page 1

**D1.** A detailed account of Elias’s current job at BNP Paribas, showing the engineering problems he tackled, his decisions and the results.

**D2.** I’d follow the Joveen card to see what he did before joining the bank.

**P1.** A breakdown of his experience at BNP Paribas, particularly how he went from learning C# to taking responsibility for production code.

**P2.** I’d tap Joveen at the bottom, or Work at the top to see his broader employment history.

##### Page 2

**D1.** A project case study about Threshold, a rental affordability calculator. It explains why Elias built it, how it works and what he plans to improve.

**D2.** I’d change the example location and use “Open this scenario” to try the actual calculator.

**P1.** Initially, I thought I was looking at the calculator itself. Scrolling down made it clear this was a demonstration within a project write-up.

**P2.** I’d tap “Live site” to try it properly. Afterwards, I’d explore Argus Risk.

##### Page 3

**D1.** A chronological portfolio of software projects Elias has built, with previews, case studies and links to code.

**D2.** I’d open the Argus Risk case study. I’m curious about how it identifies outdated financial information.

**P1.** A visual catalogue of his projects, organised by year, with little demonstrations of what some of them do.

**P2.** I’d try the Flowtime slider and then open its case study to understand how it calculates breaks.

##### Page 4

**D1.** Elias’s CV, bringing together his employment history, projects, skills, awards and education in one document.

**D2.** I’d click “Download PDF” to keep a copy.

**P1.** A mobile-readable version of his CV, with links to more information about individual roles and projects.

**P2.** I’d follow the Joveen link to read more about his full-stack experience, or download the PDF for later.

##### Page 5

**D1.** A 404 page explaining that the requested address doesn’t exist and offering routes back into the website.

**D2.** I’d choose Work from the suggested sections to get back to his professional experience.

**P1.** A missing-page message with a visitor badge illustrating the error and a directory of alternative destinations further down.

**P2.** I’d scroll past the badge and tap “Things I make” to browse his projects.

## Limitations

- **No access to the repository was instructed, not enforced.** T3 runs a local child in the parent's project (it refused another project), so every reader ran inside this repository's checkout. Their agents may have loaded the root `AGENTS.md` and `CLAUDE.md`, which name `docs/design/DESIGN.md`, the copy deck and "passes and pictures" but not what the site says, and Elias's own global agent instructions. The tool logs show what each reader opened (below), not what its agent loaded unprompted.
- **What the readers opened.** The logs of A-Neon, A-Astra, B-Neon and B-Astra show each opened only its listed images, in order, and nothing else. The C readers' logs were not checked line by line.
- **Staging held in stage A, not visibly in stage B.** A-Astra wrote its desktop answers as a message before opening the phone image; A-Neon reasoned about the desktop screen before opening the phone one, but put all answers in its final message. Both B readers opened all 22 screens before answering, so the "answer desktop before opening the phone" step was instructed but not demonstrated there. The first-screen answers are still clean: they come from separate stage A readers who never saw more.
- **Still images.** The readers could not scroll, tap, hover or handle anything. Motion, the arrival, the pass's handling and every find are absent, and the scroll-driven states (the engine mid-run, the archive's part-assembled first picture) are fixed at one offset.
- **Time and live data.** The greeting ("Still up?") follows the visitor's clock, and Off the clock showed that night's feeds (Monday's upper body session, 7 December 1936 in history, the current book and film). The "after" round will show other values.
- **Sample size.** One reader per stage per model, one run each: twelve answer sets in all, with no repeat to measure how much a reader varies. The readers are models, not people.
- **Coverage.** Light theme only, at 1440 and 390 px only; one Role story and one case study stand for their kinds.

## Not covered or not verified

- **That production serves `45b6ea9`.** The capture date and `main`'s head are recorded; the deployment's commit was not checked (no `vercel` commands, by instruction).
- **The C readers' tool logs**, as above.
- **Dark theme, 820 and 320 px**, the other two Role stories and the other two case studies.
- **Interaction:** whether a reader who can tap would find the pass's back, the objects, the Visitor pass's links or the menu's contents; whether the cobalt phrase misleads a person with a pointer (hover would show no link cursor).
- **Repeated copy on inner pages:** stage C did not ask about it.
- **People.** Whether human first-time visitors read the site as these models did (the map's "People as readers" question).
- **An incidental capture detail, not a reader finding:** in desktop homepage screen 10 the GitHub chart's first month labels overlap and read "Dedan". It was not investigated.

## Appendix: capture script

Run with Node 22 from a folder holding `playwright@1.63` and its Chromium (`npx playwright install chromium`): `node capture.mjs <output-folder> [surface]`. The optional second argument captures one surface and writes `manifest-<surface>.json`; this round ran `home`, then each inner surface in turn, and merged the manifests into one `manifest.json`.

```js
// Cold-read "before" captures of production (light theme, motion on).
// Method follows #582: Chromium with GPU flags so the 3D Staff pass draws,
// 1440 px at 1x and 390 px at 2x, a scroll through before whole-page shots
// so lazy images load and every scroll-driven scene has assembled (an
// assembled picture stays whole), then screen-height captures in scroll order.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2];
const ONLY = process.argv[3]; // optional slug filter
const BASE = "https://eliasb.dev";
const surfaces = [
  ["home", "/"],
  ["role-bnp-paribas", "/work/bnp-paribas"],
  ["case-threshold", "/things-i-make/threshold"],
  ["archive", "/things-i-make"],
  ["resume", "/resume"],
  ["404", "/this-page-does-not-exist"],
];
const sizes = [
  { w: 1440, h: 900, dpr: 1 },
  { w: 390, h: 844, dpr: 2 },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });
const manifest = [];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
for (const [slug, path] of surfaces) {
  if (ONLY && slug !== ONLY) continue;
  for (const s of sizes) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h },
      deviceScaleFactor: s.dpr,
      isMobile: s.w < 600,
      hasTouch: s.w < 600,
      colorScheme: "light",
      reducedMotion: "no-preference",
    });
    const page = await ctx.newPage();
    const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
    await sleep(4000); // arrival is readable by 1.3 s; the pass drops and settles
    const first = `${slug}-${s.w}-first.png`;
    await page.screenshot({ path: join(OUT, first) });
    manifest.push({ slug, path, width: s.w, kind: "first", file: first, status: res?.status() });

    // Scroll through to the bottom in small steps so every scene assembles.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total + s.h; y += Math.round(s.h / 4)) {
      await page.mouse.wheel(0, Math.round(s.h / 4));
      await sleep(250);
    }
    await sleep(1500);
    // Back to the top without animation, then capture screen by screen.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await sleep(1500);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 1;
    let y = 0;
    while (true) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await sleep(4000); // time-driven runs (the engine's paths) finish
      const file = `${slug}-${s.w}-page-${String(i).padStart(2, "0")}.png`;
      await page.screenshot({ path: join(OUT, file) });
      const at = await page.evaluate(() => window.scrollY);
      manifest.push({ slug, path, width: s.w, kind: "page", index: i, scrollY: at, file });
      if (y + s.h >= height) break;
      y += s.h;
      i++;
    }
    console.log(slug, s.w, "screens:", i, "height:", height, "status:", res?.status());
    await ctx.close();
  }
}
await browser.close();
writeFileSync(
  join(OUT, ONLY ? `manifest-${ONLY}.json` : "manifest.json"),
  JSON.stringify({ site: BASE, captured: new Date().toISOString(), entries: manifest }, null, 2),
);
```
