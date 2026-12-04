# What Mobbin holds for each surface's job

Research for [issue #584](https://github.com/3ixas/eliasb.dev/issues/584), part of map [#581](https://github.com/3ixas/eliasb.dev/issues/581). It asks, surface by surface, whether Mobbin has strong enough references to raise the site a level, or whether another source has to fill the gap.

Method: Mobbin MCP only, accessed **4 December 2026**. 23 searches (website sections, web screens, and one iOS screen search cited for structure only), 4 of them Deep, no refusals or errors. References are judged by the job the surface does, not by whether the site is a portfolio. Each is cited by its Mobbin page; no Mobbin images are stored here. "Better than today" compares against the surfaces described in [DESIGN.md](../design/DESIGN.md), and a reference that breaks one of its rules (series numbers, edge stripes, a forced central column) is marked as such.

## Short answer

Mobbin is strong where the job is common on product marketing sites: an opening with one object, metric cards, product showcases with live controls, before/after framing, case-study structure and a contact ending. It is thin where the site's job is unusual: drawing a figure in its own unit, putting proof on a principle, a personal live-data page, working demos inside prose, a header theme control, a 404, a résumé page and share cards. For those, the Taste library (`interface-design/references/taste-toolkit.md`) and named kinds of live site are the better sources.

| # | Job | Verdict | Where to look beyond Mobbin |
|---|---|---|---|
| 1 | Opening: one object beside one line | **Enough** | Scrolltide and Supahero for 3D-object treatment |
| 2 | Employment cards with a headline figure and evidence | **Enough** for the cards; thin for "past roles" framing | Taste library personal sites for role history |
| 3 | Showcases with a screenshot and a live control | **Enough** | — |
| 4 | Figures as comparisons in their own unit | **Partial**: framing yes, unit-faithful drawing no | Data journalism and explorable explanations |
| 5 | Principles or habits with proof | **Partial**: layouts yes, proof no | Taste library personal sites; essay sites |
| 6 | Personal, live-data section | **Partial** | Personal "now" pages; Taste library |
| 7 | Long-form with a chapter rail, figures and working demos | **Partial**: rail and facts yes, demos in prose no | Explorable explanations |
| 8 | Header (nav, greeting, theme control) and contact ending | **Ending enough; header thin** | Navbar Gallery; Design Spells; Footer.design |
| 9 | 404, résumé page, share cards | **Thin** | 404 galleries on Godly and SiteInspire; real link unfurls; today's sheet already matches the best Mobbin résumé |

## Findings by job

### 1. An opening with one object beside one line

Homepage opening and Staff pass.

Queries: Mobbin web sections "hero section with one 3D object beside the headline" (12 results); Mobbin web sections "personal website hero section" (12).

- [metic.](https://mobbin.com/sites/sections/a5a4a029-bdd6-454b-a4b5-5026f306999e): paper ground, one 3D object at right, a pixel ruler down the left edge and a tiny "0/15 found" hidden-object counter. **Better:** a small, quiet game folded into the opening without a word of instruction; the closest match to the north star's "small delights".
- [Zaro](https://mobbin.com/sites/sections/4e38789e-832b-46be-9c0f-8068da7081c1): headline left, an isometric object right with a vertical time ruler (Now / last month / 2 months ago). **Better:** the object carries information, not just presence. The pass could carry a fact the same way.
- [Spline](https://mobbin.com/sites/sections/8a590fed-9ab7-4293-a6a2-ad3b43cf2733): a quiet "Drag the cube to interact with it" label under the object. **Better:** one plain affordance line tells people the object is live; today the pass's interactivity is discovered by accident.
- [Maze](https://mobbin.com/sites/sections/efd123f4-8694-4da2-ad1e-7382fef9d90d): the object owns the whole right half to the page edge. **Better:** commits the width; supports the "wide, never a forced central column" rule.
- [Vizcom](https://mobbin.com/sites/sections/5a194a1a-1add-434f-b901-b832b3c4ba78): a single object lit on a stage floor. **Better:** grounding (light and a floor shadow) gives a 3D object weight without more chrome.
- [Proton](https://mobbin.com/sites/sections/51b30c8c-21b2-4171-b790-c329dca5373f): light/bold weight contrast within one headline. **Better:** a typographic way to rank two halves of one line.

Not to follow: [Freshman](https://mobbin.com/sites/sections/cc46fe95-d2fb-46a6-927a-96c9bc6d5ecc) sets everything in a centred column, the north star's named anti-pattern.

**Verdict: enough.** Mobbin covers one object beside one line well, including small delights. For the 3D treatment itself (lighting, drag physics, scroll), Scrolltide and Supahero would add depth.

### 2. Employment as cards with a headline figure and evidence

Work.

Queries: Mobbin web sections "customer stories section with a headline metric on each card" (12); Mobbin web sections "work experience section listing past roles" (12, mostly careers pages: Mobbin reads "roles" as job openings).

- [Amplemarket](https://mobbin.com/sites/sections/887f98cc-5dbf-4655-860e-bdd5faaeee19): two large story cards, each a result sentence plus two metric cells, above four small tiles. **Better:** ranks by size; the strongest roles get room and the rest stay visible without equal weight.
- [Spade](https://mobbin.com/sites/sections/a5582ea3-d735-4428-afad-2f824a9e62a3): a card in each customer's colour, quote top-left, a huge figure anchored bottom-right with a tiny label. **Better:** the figure is read first and the evidence second, at card scale, in the subject's colour as the panels already are.
- [Mintlify](https://mobbin.com/sites/sections/0badfcc7-74cc-43d6-aa9e-a4685079313a): one wide card in the customer's colour with headline, two figures and a photo half, the next card peeking. **Better:** a peeking next card shows there is more without a control.
- [Jasper](https://mobbin.com/sites/sections/18abaf87-2d54-441c-b967-f9a33a01197f): a featured wide story (figure on a hairline, summary, photo), then smaller cards with the figure at the foot. **Better:** clear feature/secondary ranking on one hairline system.
- [Contractbook](https://mobbin.com/sites/sections/baea2cfc-b770-44d4-802d-52700c67ead2): each metric names its source ("Based on … results"). **Better:** proof visible without a click, applied to the number itself.
- [Amplemarket bento](https://mobbin.com/sites/sections/0535e223-36b6-4119-9642-0c6c598bb8be): metric and quote tiles with one handwritten annotation. **Better:** a single human mark among the figures; a small delight.

For role history: [Aino Agency](https://mobbin.com/sites/sections/aee9192a-eebd-4223-989c-64543cf5ec44) lists clients with year ranges, current in ink and past in grey; [Dropbox](https://mobbin.com/sites/sections/feb8fff1-fb42-4d02-ba14-ac0a25053b0b) puts a group title and paragraph in a left column with entries at right.

**Verdict: enough for the cards.** "Experience" queries return job listings, so role-history framing is thin; look at personal sites in the Taste library for that.

### 3. Product showcases with a screenshot and a live control

Things I make, Work archive.

Queries: Mobbin web sections "feature section with an interactive product demo" (12); Mobbin web sections "portfolio projects section with screenshots" (12).

- [ramp.design](https://mobbin.com/sites/sections/f61f66c0-5b44-471b-9ef7-f382746d4f76): near-white tiles, each holding one live object (card carousel, a 68% budget gauge, a coin). **Better:** one working object per project, very calm; the strongest match for the north star.
- [Framer bento](https://mobbin.com/sites/sections/16fc8417-50fc-445e-8cca-e87fc08073ce): each tile holds a small live UI fragment lifted out of the product. **Better:** a fragment, not a whole screenshot, so the control is legible at tile size.
- [The Leap](https://mobbin.com/sites/sections/93ef6214-dac2-4f0a-8171-75df5652fef0): a real editable demo in a framed canvas with a one-line notice. **Better:** the product itself, not a picture of it.
- [ElevenLabs](https://mobbin.com/screens/1a733d7d-6f0c-4671-9570-90220cff2c82) (web screen): the real widget (voice list, editable text, Play) in a calm tinted panel under product tabs. **Better:** a live control with real output on a marketing page, kept quiet.
- [Airtable](https://mobbin.com/sites/sections/167edd07-5357-4149-ad18-b42cfd3fddeb): an accordion at left drives a stack of screenshots with pill labels. **Better:** one control switches several views without a carousel.
- [Pentagram](https://mobbin.com/sites/sections/0964cb3b-e8a4-4e57-a6d1-e2ecfe445497): "Showing the latest 40 projects", tiles sized by importance, one-line captions. **Better:** an archive ranked by size with a plain count.
- [Locomotive](https://mobbin.com/sites/sections/280c1a2d-41d4-4495-a4bd-816763c93ad3): the archive as a text index (name / sector / city) with a count superscript. **Better:** a dense second tier for older work.

Also seen: [Framer tabs](https://mobbin.com/sites/sections/556c62ee-b2af-4993-b400-187d98f1fd72), [Maze](https://mobbin.com/sites/sections/2aab052c-921a-421b-a4a0-5aa155ebe09c), [Vucko](https://mobbin.com/sites/sections/ceab4ab4-d046-4356-bde4-32acd9781fa8), [Stripe Climate](https://mobbin.com/sites/sections/3b1b1f7c-a634-4624-b2ea-6ff4dc8c67b0) (year tabs filter cards).

**Verdict: enough.** This is Mobbin's home ground.

### 4. Numbers drawn as comparisons in their own unit

The figures.

Queries: Mobbin web sections "benchmark section comparing speed with bars" (12); Mobbin web sections "before and after comparison section" (10); Mobbin web screens, Deep, "performance report comparing before and after latency" (all observability dashboards; off target).

- [Vercel](https://mobbin.com/sites/sections/02e0232d-5c60-43cd-aa62-8171d84fb062): "Without … 9+ minute builds" against "With … 116ms", each drawn as the product's own terminal state with a progress bar, before in grey and after in colour. **Better:** each side is drawn in the medium the number lives in, close to the unit-faithful rule.
- [Typesafe AI](https://mobbin.com/sites/sections/0c9f4512-f64c-4f8e-b8d2-ed0cff5c19de): two terminals racing, one done and one still waiting, cost and time under each, a "(Proof)" link. **Better:** the comparison plays out in time, and the proof is one click from the claim.
- [Descript](https://mobbin.com/sites/sections/02baf104-3af7-400c-8cb5-19660df2763c): inside a long-form story, Without/With cards (13 hours against 4 hours) with the after card rimmed. **Better:** a comparison set inside prose, the same place the role stories need one.
- [Zaro](https://mobbin.com/sites/sections/c0ae2a9c-2077-43e1-8054-390c0a670de7): Before (muted headline, dull field) against With (ink headline, lit field). **Better:** the before state is softened at panel scale, not only in the number.
- [Aside](https://mobbin.com/sites/sections/4f0a6897-50b7-4b01-a168-b355fb8421e3): ranked bars with one in colour and the rest grey; tabs switch the dataset. **Better:** one highlighted bar makes the point without a legend.
- [Apple](https://mobbin.com/sites/sections/24ec9297-7dac-4696-8cba-f9827495d22f): a "Compare with …" picker sets the baseline. **Better:** the reader chooses the comparison.

Also seen: [Manus](https://mobbin.com/sites/sections/8c5370ca-c779-41fb-9c7d-ecbf95db7147) (source footnotes), [V7](https://mobbin.com/sites/sections/17e4b22d-7c8d-45ff-a87c-47b61b089da6), [Ploy](https://mobbin.com/sites/sections/9138eef2-4217-4b65-bdac-b9f7909c6d40), [Snowflake](https://mobbin.com/screens/88ac8ddf-b150-44c6-a659-bded305d3e0b) (previous period grey under current).

**Verdict: partial.** Before/after framing is well covered. Drawing a figure in its own unit (a tick per minute, a square per day) is not: Mobbin returns bars and dashboards. Data journalism and explorable explanations are the better source for that, alongside the Taste library.

### 5. Principles or habits with proof

Where I'm headed, How I work.

Queries: Mobbin web sections "company principles section" (12, mostly icon-heading-line grids that state claims without proof); Mobbin web sections "our process section with steps" (10).

- [Mews](https://mobbin.com/sites/sections/0e5b994c-eb04-49a5-b9f7-ac55b9e3041c): a printed booklet as the object, Download (PDF), principles as a ruled list. **Better:** the artefact is the proof; it does not ask to be believed.
- [Instrument](https://mobbin.com/sites/sections/f5139a36-9357-493e-b99e-9cd2b6b5cfa3): values as an accordion with a proof object and a source caption. **Better:** proof sits beside the value it supports.
- [Anima](https://mobbin.com/sites/sections/fb48321e-47e3-4800-9680-e9e5c9af9270): ruled rows with an image per row. **Better:** a proof slot for every habit, as a row rather than a 2×2.
- [Craft Agency](https://mobbin.com/sites/sections/698886b8-377c-40e9-97e1-767a59eb9f28): warm paper, hairline rows, serif titles, the paragraph in a right column. **Better:** calm and close to the site's type; its accent step numbers break rule 3, so take the rows, not the numbers.
- [Kalstore](https://mobbin.com/sites/sections/7b55840d-17ad-4087-938e-b2dae6ad48a5): title sticky at left, tinted cards stacking at right. **Better:** a scroll pattern that keeps the claim in view while proof scrolls past.
- [Harvest](https://mobbin.com/sites/sections/dba23f8c-9864-4c2d-9528-6e4845986900): title in a left margin column, rows of illustration, heading and paragraph. **Better:** uses the margin for the title and keeps the width for content.

Also seen: [Intercom](https://mobbin.com/sites/sections/b75e7131-8027-4733-9e06-ae7f76c173f4), [United Carriers](https://mobbin.com/sites/sections/21cf0851-381d-4fb1-a6fa-a22d22bb100b).

**Verdict: partial.** Layouts are covered. Proof drawn on a principle, as the site's SVG proofs do, was not found; the site is already ahead here. Personal and essay sites in the Taste library are the better source.

### 6. A personal, live-data section

Off the clock.

Queries: Mobbin web sections "personal now section with what I'm reading and listening to" (10); Mobbin iOS screens "fitness app weekly training plan" (10; iOS, cited for structure only).

- [metic. Stories](https://mobbin.com/sites/sections/4063eb7f-1d5e-43aa-acbf-2954a078f857): each personal story has its own fine line drawing in one red accent on hairlines. **Better:** a bespoke mark for each interest, quiet and specific, rather than one card template for all.
- [Bento](https://mobbin.com/sites/sections/d7286d46-1782-4d8f-87e0-7fab6482682f): a personal page as a bento of live widgets of different sizes (music, a map, a contribution grid, a calendar). **Better:** size encodes importance and every tile is live.
- [Oku](https://mobbin.com/sites/sections/54ad12c6-0947-4065-91cf-a690c5c19419): book covers with status and relative time ("Finished … · 4 hours ago"). **Better:** relative time makes a shelf feel current.
- [In Common With](https://mobbin.com/sites/sections/65ea1c96-7729-4ceb-84c7-7f2e053d002c): a dated index with months in a margin column. **Better:** history as a ledger, not a feed.
- [Ladder](https://mobbin.com/screens/d9963f91-a4d3-4a31-bd80-d29899d66f71) (iOS): a Mon–Sun strip with checks, today ringed, today's session below. **Better:** a week read at a glance, with today singled out.
- [AllTrails](https://mobbin.com/screens/d6b12ae2-c218-414a-8e1c-25b6fecbcb92) (iOS): run splits as pace bars with place and photos. **Better:** a workout in its own unit.

Also seen: [MacroFactor](https://mobbin.com/screens/f58205d2-7b7e-4e89-a09a-6d9178a403ce) (iOS, week as seven columns); [Clay](https://mobbin.com/sites/sections/be181198-956c-4d85-9aaf-cccaa156ffd9), playful but louder than the north star.

**Verdict: partial.** The patterns are there (bento of live widgets, relative time, per-interest marks), but web personal "now" pages are scarce. Personal sites with now pages, and the Taste library, are the better source.

### 7. Long-form reading with a chapter rail, figures and working demos

Role stories and case studies.

Queries: Mobbin web screens, Deep, "long-form article with a sticky table of contents in the left margin" (mostly docs and blogs); Mobbin web sections "case study article body with a sidebar of key facts" (10); Mobbin web screens, Deep, "engineering blog post with an interactive demo embedded in the text" (IDEs, notebooks and course players; off target).

- [Attio](https://mobbin.com/sites/sections/17d20552-2b39-4321-9e15-8c0625596ec8): three columns, a facts sidebar, a Challenge/Solution/Results 2×2 then the story, a nested contents list. **Better:** a summary block before the story lets a scanner leave early with the point.
- [Harvest facts](https://mobbin.com/sites/sections/3507e53f-1e47-4ede-879f-6d440c6b8125): ruled key/value facts beside a large photo. **Better:** facts as a ledger next to the evidence.
- [Harvest rail](https://mobbin.com/sites/sections/d8b28f9f-a640-4d0e-95a7-db737d105f1e): a left rail with an active bar on warm paper. **Better:** the same rail as today, with a calmer active state.
- [Notion](https://mobbin.com/screens/aedea57f-f35d-4fc7-93f3-0a9b5bed5f42) and [Plane](https://mobbin.com/screens/7f56d55a-93ed-4b37-9980-e81794b3dbd1): a right-edge minimap, one dash per heading. **Better:** a rail that costs almost no width.
- [Brilliant](https://mobbin.com/screens/8ac0c773-4923-41d7-a50b-b505e9f89521): a small manipulable figure beside a two-line claim. **Better:** the only demo-in-prose found; claim and figure read together.
- [Descript](https://mobbin.com/sites/sections/02baf104-3af7-400c-8cb5-19660df2763c) (from job 4): a comparison inside a story.

Also seen: [Obvious](https://mobbin.com/screens/48ebdb36-0d47-4585-8e92-fee7b45133f8), [Mintlify](https://mobbin.com/screens/731c0653-266e-4c03-aae6-df4d07631ebd), [Intercom](https://mobbin.com/sites/sections/1ba59810-9e2e-4e9c-9e4e-32c73871da66) (serif body, big pull quote), [Ease](https://mobbin.com/sites/sections/31bea308-7577-4169-a7e6-402ec0c10fdc) (bento summary). [Twenty](https://mobbin.com/sites/sections/e15c2850-a6fd-4c05-8848-e578c0ed21ad) uses a coloured edge stripe, which DESIGN.md bans.

**Verdict: partial.** Rail, facts and structure are covered. Working demos inside prose are not; explorable-explanation sites are the better source.

### 8. Header with navigation, greeting and theme control, plus a contact ending

The shell.

Queries: Mobbin web sections "minimal header navigation with a theme toggle" (12; returns heroes, the nav too small to judge, no theme toggles seen); Mobbin web sections "contact section with a large email address" (12).

Header:

- [Waka Waka](https://mobbin.com/sites/sections/082e8338-c62d-4080-a4a0-a5a8a8caa6ac): a three-part header, name / nav / city and live local time with a dot. **Better:** place and time as the personal note, a close cousin of the greeting scene and quieter.
- [Koto](https://mobbin.com/sites/sections/39e37f57-918a-4504-907d-903229af27dc): local time with UTC offset in the corner. **Better:** the same note at smaller size.

Ending:

- [Vucko](https://mobbin.com/sites/sections/36788c35-ccf2-4dbc-9d78-c50f957db84a): a label in the left margin; name, role and underlined email set large at right; hairlines. **Better:** the ending uses the margin and the width, not a centred block.
- [Aino Agency](https://mobbin.com/sites/sections/1083cf3c-a197-4ee7-9632-e9bfe0d4e416): "Open Gmail" and "Copy email" side by side. **Better:** two ways to act, both one click.
- [Cloudstudio](https://mobbin.com/sites/sections/ab45d207-6127-4880-8793-d3da9da07c77): label/value columns (New projects / Based in / How it starts) and small "game" and "sound: off" toggles in the footer. **Better:** a quiet place for the site's small switches.
- [Büro](https://mobbin.com/sites/sections/ce206186-f0b6-45e1-862f-a1bcbcfc5c0c): a two-line sign-off with office coordinates. **Better:** wit in the last line.

Also seen: [Waka Waka contact](https://mobbin.com/sites/sections/b56359af-6400-4c8c-9788-8438596cf4a2), [Kalstore](https://mobbin.com/sites/sections/237ef7b5-9b93-4a84-be17-6cbc039c873e) (copy icon per email).

**Verdict: ending enough; header thin.** Section search returns whole heroes, so nav and theme-toggle detail can't be judged. Navbar Gallery and Design Spells are the better source for the header and its theme control; Footer.design for more endings.

### 9. A 404, a résumé page and share cards

Queries: Mobbin web screens "404 page not found" (12; mostly empty states and error dialogs); Mobbin web sections "404 error page section" (10); Mobbin web screens, Deep, "resume preview page with a download PDF button"; Mobbin web screens "social share image preview for a page" (10).

404:

- [Little Amps Coffee](https://mobbin.com/sites/sections/a04a13b7-ed87-42e6-b3a1-ed653c00ea4d): serif title at left, "404" set small at far right, warm paper. **Better:** the number as a quiet corner mark, not the hero.
- [Klarna](https://mobbin.com/sites/sections/573d3727-5257-4575-9dbb-26cd9623424f): "4 oh 4." in a heavy display face, a second action besides home. **Better:** a line with a voice.
- [Contra](https://mobbin.com/screens/0837bee7-d904-4788-8ae0-d9d2cb669b6e): small "404" above one line, two actions, an ambient shape. **Better:** two exits.

Also seen: [Becane](https://mobbin.com/sites/sections/8177c87f-f68e-498f-8fa0-670a2d5ca8c1), [SwimClub](https://mobbin.com/sites/sections/da18946e-ffe1-4548-8dbe-9515ec5cce70), [Butter](https://mobbin.com/sites/sections/25d99f96-18a4-434e-9b40-a55c8c04789a). None is stronger than today's visitor pass.

Résumé:

- [Behance](https://mobbin.com/screens/896f4d11-45af-409e-a1f5-ca3fff6e8f2d): the sheet on a grey ground, section titles in a left margin column, Print on the ground at top right. **Better:** the action sits off the sheet, so the sheet stays a document.
- [Remote](https://mobbin.com/screens/2ccc3c5a-d349-45bb-b1a6-6bed801aebf5): a document on a grey desk with "Download as PDF" in a top bar. Same idea.

Also seen: [Workable](https://mobbin.com/screens/68770dff-5420-40ed-b1cf-4401cdded713), [Peerlist](https://mobbin.com/screens/5aa073ea-7e16-40cb-ae2a-4e9da58da297). Today's A4 sheet already matches these.

Share cards:

- [Base44](https://mobbin.com/screens/2e8706cc-05c8-494d-bac8-cdaacdd00fa0): a share dialog with the preview card above the buttons. **Better:** shows the card people will see before they share.
- [Canva](https://mobbin.com/screens/66343e74-6ddd-407b-bb15-75a51e069bca): a link-preview setting showing domain and title on the card.

Also seen: [Meetup](https://mobbin.com/screens/00e193d8-30d6-4e03-9e8d-5a33d3c331d5). Mobbin indexes the interfaces around share images, not the images.

**Verdict: thin.** Look at 404 collections on Godly and SiteInspire; for share cards, real link unfurls in chat and social apps. The résumé page needs no new source.

## Not covered or not verified

- Only Mobbin was searched. The other sources named above (Taste library, Scrolltide, Supahero, Navbar Gallery, Design Spells, Footer.design, Godly, SiteInspire, data journalism, explorable explanations, now pages) were not searched; they are named by kind as the likely better source.
- Each reference was judged from its Mobbin preview image. Live behaviour (motion, hover, drag, what a control does) was not checked on the source sites, and some may have changed since Mobbin captured them.
- 23 searches is a sample. Mobbin ranks by meaning, so a thin result is a finding about these queries; another phrasing could surface more, especially for jobs 5, 6 and 9.
- Second pages were not pulled for any query.
- iOS references in job 6 are cited for structure only.
- No accessibility, contrast or performance claim is made about any reference.
