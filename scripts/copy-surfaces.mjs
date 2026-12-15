// Each surface of the Take D copy deck (docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md), in its order, and whether the
// two-way copy gate (copy-gate.mjs) is on for it. A surface's slice switches its own surface on in its pull request, once
// its rows are in docs/content/redesign-copy.md under the same heading:
//
//   "Work": {
//     on: true,
//     modules: { work },                       // the typed content modules its words come from
//     built: [work.count("{n}")],              // strings built from live values, filled with the deck's placeholders
//     files: ["src/components/site/work.tsx"], // the components that show them, which must write no words themselves
//     without: ["Later rows"],                 // `### ` subsections of its section that a later slice switches on
//   },
//
// Since Close-out (Take D 13) every surface is on, with nothing left `without`, and verify-copy.mjs holds it there.
import { featuredSlugs, HOMEPAGE_INDEX_ROWS, projectIndex, projects } from "../src/content/projects.ts";
import { ageText, argusPositions, argusProvenanceCopy, convertedAt, pricedAt } from "../src/content/stretch/argus-provenance.ts";
import { foundLine, objectName, receiptCopy } from "../src/content/stretch/finds.ts";
import { breakMinutes, flowtimeBreakCopy } from "../src/content/stretch/flowtime-break.ts";
import { caseStudies } from "../src/content/stretch/case-studies.ts";
import { caseStudyCopy, caseStudySectionLabels } from "../src/content/stretch/case-study.ts";
import { answerSaid, caseStudyPictures, caseStudyStory } from "../src/content/stretch/case-study-pictures.ts";
import { calculateUpfront } from "../src/content/stretch/threshold-calculator.ts";
import { filmLine } from "../src/content/stretch/film-line.ts";
import { habits, howIWork, shortPrdDate } from "../src/content/stretch/how-i-work.ts";
import { offTheClock } from "../src/content/stretch/off-the-clock.ts";
import { shownSource, work } from "../src/content/stretch/work.ts";
import { KNOWN_HOSTS } from "../src/components/site/host-label.ts";
import { homepageMarkdown, llmsTxt } from "../src/content/markdown.ts";
import { resumeCopy, resumeSheet, resumeText } from "../src/content/resume.ts";
import { opening } from "../src/content/stretch/opening.ts";
import { siteName } from "../src/content/site.ts";
import { passName } from "../src/content/stretch/pass-name.ts";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories.ts";
import { roleStoryBack, roleStoryCopy, roleStoryName, roleStorySectionLabels } from "../src/content/stretch/role-story.ts";
import { roleStoryScenes } from "../src/content/stretch/role-story-scenes.ts";
import { simulationCopy } from "../src/content/stretch/simulation-copy.ts";
import { notFound, sayHello, siteCopy, thingsIMake, workArchive } from "../src/content/stretch/site-copy.ts";
import { passBackNote, passRecords } from "../src/content/stretch/staff-pass.ts";
import { workObjects } from "../src/content/stretch/work-picture-facts.ts";
import { caseStudyLink, thingsPictures } from "../src/content/stretch/things-pictures.ts";
import { thresholdLinkCopy, thresholdLinkParts, thresholdStart } from "../src/content/stretch/threshold-link.ts";
import { storyLink, workPictures } from "../src/content/stretch/work-pictures.ts";

const { titleHome, description, menu, header, greeting } = siteCopy;
const menuLabel = (id) => menu.find((item) => item.id === id).label;
const workSlugs = Object.keys(workObjects);
// The words of the simulation that Work's BNP Paribas picture shows; its heading, caption and controls are the Role story's.
const { start, end, price, again, paths, spread } = simulationCopy;
// Things I make's pictures, then its rows, each with the line the homepage gives it.
const pictured = ["threshold", "argus-risk", "flowtime"].map((slug) => projects.find((project) => project.slug === slug));
const rowed = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
const link = thresholdLinkParts(thresholdStart);
const session = thingsPictures.flowtime.session;
const { headed } = work;
const { training, reading, watched, curiosity, nowMaking, github } = offTheClock;
const watchedOn = filmLine({ short: "{9 Oct}", long: "{9 October}" }, 3, watched.label);
// /index.md and llms.txt as a machine reads them: llms.txt's own lines, and the lines /index.md has that the page does not.
const lines = (text) => text.split("\n").filter(Boolean);
const llms = llmsTxt();
const index = homepageMarkdown();
// The Role stories as their pages show them: each story's opening and chapters, and its figures' words (its images'
// addresses and sizes, and its measures' amounts, are data); the scenes' words, less the phrases the finds sit on, which
// are the story's own words (roleStorySceneProblems holds them); the simulation and the flag the story shares with Work.
const stories = roleStorySlugs.map((slug) => roleStories[slug]);
const figureWords = (figure) => {
  if (figure.kind === "flag") return [figure.live, figure.toggled, figure.state, figure.caption];
  if (figure.kind === "certificate") return [figure.alt, figure.caption];
  if (figure.kind === "screens") return [...figure.images.map(({ alt }) => alt), figure.source.label];
  if (figure.kind === "scale") return [...figure.rows.flatMap(({ what, before, after, description }) => [what, before.label, after.label, description ?? ""]), figure.caption];
  return [];
};
const storyWords = stories.map(({ employer, role, dates, setting, sections, figures }) => ({ employer, role, dates, setting, sections, figures: Object.values(figures ?? {}).flatMap(figureWords) }));
const { "bnp-paribas": bnpScenes, joveen: joveenScenes, optegra: optegraScenes } = roleStoryScenes;
const sceneWords = {
  bnp: { object: bnpScenes.object, back: bnpScenes.back, runs: bnpScenes.runs.said, skip: bnpScenes.skip.said, flagOn: bnpScenes.flagOn, six: bnpScenes.six.said, won: bnpScenes.won },
  joveen: { object: joveenScenes.object, strata: joveenScenes.strata, back: joveenScenes.back },
  optegra: { object: optegraScenes.object, back: optegraScenes.back.keys.map(({ text }) => text), description: optegraScenes.back.description },
};
// The case studies as their pages show them: each study's lede, stack, note, chapters and its PRD line; the type and
// year are the catalogue's, shown here as its meta line. Their pictures' words, less the phrases the finds and the
// sentences that set the picture sit on, which are the study's own words (caseStudyPictureProblems holds them).
const studyWords = Object.values(caseStudies).map(({ description, stack, note, sections, prd }) => ({
  description,
  stack: stack.join(" · "),
  note,
  sections: Object.values(sections).map(({ heading, paragraphs, points }) => ({ heading, paragraphs, points })),
  prd,
}));
const studyMeta = Object.keys(caseStudies).map((slug) => projects.find((project) => project.slug === slug)).map(({ type, year }) => `${type} · ${year}`);
const { threshold: thresholdPicture, "argus-risk": argusPicture, flowtime: flowtimePicture } = caseStudyPictures;
// The calculator's words; its months are said through `months`, built below.
const calculatorWords = Object.fromEntries(Object.entries(thresholdPicture.calculator).filter(([, value]) => typeof value !== "function"));
const pictureWords = {
  threshold: {
    calculator: calculatorWords,
    box: { look: thresholdPicture.box.look, back: thresholdPicture.box.back, heading: thresholdPicture.box.heading, keys: thresholdPicture.box.keys },
    totals: { caption: thresholdPicture.totals.caption, piles: thresholdPicture.totals.piles.map(({ label, rows }) => [label, rows.map((row) => row.label)]), description: thresholdPicture.totals.description },
    deposit: thresholdPicture.finds.deposit.said,
    link: thresholdLinkCopy,
  },
  argus: {
    object: argusPicture.object,
    heading: argusPicture.back.heading,
    figure: [argusProvenanceCopy.label, argusProvenanceCopy.from, argusProvenanceCopy.topic, argusProvenanceCopy.age, argusProvenanceCopy.stale, argusProvenanceCopy.newEvent, argusProvenanceCopy.caption, argusProvenanceCopy.description],
    shot: { alt: caseStudies["argus-risk"].sections.decisions.figure.alt, caption: caseStudies["argus-risk"].sections.decisions.figure.caption },
  },
  flowtime: {
    object: flowtimePicture.object,
    heading: flowtimePicture.back.heading,
    ratios: flowtimePicture.back.ratios.map(([, name]) => name),
    figure: [flowtimeBreakCopy.slider, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.pomodoro, flowtimeBreakCopy.focus, flowtimeBreakCopy.break, flowtimeBreakCopy.caption],
  },
};
const sixMonths = roleStories["bnp-paribas"].evidence.find(({ value }) => value === "6 months");
const indexOffTheClock = lines(index.slice(index.indexOf(`## ${offTheClock.heading}`), index.indexOf("## Say hello"))).filter((line) => !line.startsWith("- "));

export const copySurfaces = {
  // The shell (Take D 2): the header, the titles and the new-tab name; the Staff pass (Take D 3), its name and its back;
  // the finds (Take D 4), each object's name and the line read on finding it; the 404 and its Visitor pass (Take D 10).
  // Close-out: a picture that opens large, its name and its open view's.
  "Site-wide": {
    on: true,
    modules: { titleHome, description, menu, header, greeting, notFound, larger: siteCopy.larger },
    built: [siteCopy.title("{Page}"), header.londonTime("{14:28}"), siteCopy.newTab("{host label}"), siteCopy.larger.name("{its description}"), passName("bnp-paribas"), passBackNote("{Jul 2025}", "{now}", "{0}"),
      objectName("{subject}", false),
      objectName("{subject}", true),
      foundLine("{chip}", 1),
      foundLine("{data file}", 7),
      notFound.passName("{address}"),
      notFound.passName(null),
      // Take D 12: the share cards' words and their names (src/app/share-card.tsx and each route's opengraph-image.tsx).
      `${siteCopy.socialImage.name} · ${siteCopy.socialImage.lead} ${siteCopy.socialImage.emphasis}`,
      `${siteName}: ${siteCopy.socialImage.lead} ${siteCopy.socialImage.emphasis}`,
      siteCopy.socialImage.roleStoryAlt,
      siteCopy.socialImage.caseStudyAlt,
      siteCopy.socialImage.archiveAlt,
      [workArchive.heading, workArchive.note, siteCopy.socialImage.name].join(" · "),
      thingsPictures.argus.mark,
    ],
    files: [
      "src/components/site/site-header.tsx",
      "src/components/site/header-bar.tsx",
      "src/components/site/section-links.tsx",
      "src/components/site/site-greeting.tsx",
      "src/components/site/greeting-scene.tsx",
      "src/components/site/eclipse-toggle.tsx",
      "src/components/parts/staff-pass.tsx",
      "src/components/parts/pass-back.tsx",
      "src/components/parts/turnable.tsx",
      "src/components/site/not-found-view.tsx",
      "src/components/site/visitor-pass.tsx",
      "src/app/share-card.tsx",
      "src/app/opengraph-image.tsx",
      "src/app/work/[slug]/opengraph-image.tsx",
      "src/app/things-i-make/opengraph-image.tsx",
      "src/app/things-i-make/[slug]/opengraph-image.tsx",
      "src/components/site/zoomable-image.tsx",
    ],
  },
  // Take D 4: the opening, Work's three pictures and their drawn backs, and the receipt.
  Opening: {
    on: true,
    modules: { opening: { headline: opening.headline, support: opening.support } },
    built: [menuLabel("work"), menuLabel("say-hello")],
    files: ["src/components/site/opening.tsx"],
  },
  Work: {
    on: true,
    modules: { workPictures, simulation: { start, end, price, again, paths, spread } },
    built: [
      ...workSlugs.flatMap((slug) => [passRecords[slug].short, roleStories[slug].role, roleStories[slug].dates, storyLink(passRecords[slug].short)]),
      ...workSlugs.flatMap((slug) => [objectName(workObjects[slug].subject, false), objectName(workObjects[slug].subject, true)]),
      ...[0.012, -0.012, 0].map(simulationCopy.formatPrice),
      simulationCopy.settled("{1,000}", 0.012, 0.871),
      simulationCopy.settled("{10}", 0, 0.871),
    ],
    files: ["src/components/site/work.tsx", "src/components/site/work-figures.tsx", "src/components/site/work-backs.tsx", "src/components/site/bnp-engine.tsx"],
  },
  // Take D 5: Threshold, Argus Risk and Flowtime as pictures with their working controls and drawn backs; the rows.
  "Things I make": {
    on: true,
    modules: { heading: thingsIMake.heading, rowOutcomes: thingsIMake.rowOutcomes, thingsPictures },
    built: [
      ...[...pictured, ...rowed].flatMap((project) => [project.name, thingsIMake.rowOutcomes[project.slug] ?? project.outcome]),
      ...pictured.flatMap(({ name, screenshot }) => [screenshot.alt, caseStudyLink(name), objectName(name, false), objectName(name, true)]),
      thingsIMake.allThings("{6}"),
      thresholdLinkCopy.city,
      thresholdLinkCopy.district,
      thresholdLinkCopy.place,
      link.host + link.parts.join(""),
      ageText(1),
      argusProvenanceCopy.stale,
      argusProvenanceCopy.description,
      argusProvenanceCopy.newEvent,
      argusProvenanceCopy.announce("{symbol}", "{price}", "{value}"),
      flowtimeBreakCopy.slider,
      flowtimeBreakCopy.focus,
      flowtimeBreakCopy.break,
      flowtimeBreakCopy.minutes(session),
      flowtimeBreakCopy.valueText(session, breakMinutes(session)),
    ],
    files: ["src/components/site/things-i-make.tsx", "src/components/site/things-plates.tsx", "src/components/site/work-backs.tsx"],
  },
  // Take D 6: Where I'm headed, whose ends light its strands, and the four habits as notes on the pictures that prove them.
  "Where I’m headed and the four habits": {
    on: true,
    modules: {
      headed: { heading: headed.heading, line: headed.line, nouns: headed.nouns, ends: headed.ends },
      strands: headed.bars.map(({ title, soFar }) => [title, soFar.text]),
      habits: habits.map(({ habit, note }) => [habit, note]),
      flag: howIWork.flag,
      pencil: howIWork.pencil.name,
    },
    built: [
      ...headed.bars.map(({ source }) => shownSource(source).link.label),
      `${howIWork.prd.title}, ${shortPrdDate(caseStudies.threshold.prd.date)}`,
      howIWork.pencil.said("{quote}", "{16 April 2026}"),
    ],
    files: [
      "src/components/site/where-im-headed.tsx",
      "src/components/site/headed-lead.tsx",
      "src/components/site/habit-notes.tsx",
      "src/components/site/habit-pencil.tsx",
      "src/components/site/how-flag-switch.tsx",
    ],
  },
  // Take D 6: the running photo and the week, the book and the film, this week in history and the GitHub year. The
  // days are held word for word by the Training week table (verify-copy.mjs).
  "Off the clock": {
    on: true,
    modules: {
      heading: offTheClock.heading,
      training: { title: training.title, week: training.week, photoCaption: training.photoCaption, alt: training.photo.alt },
      labels: [reading.label, reading.fallback, watched.label, watched.fallback, curiosity.label, curiosity.fallback, nowMaking.label, github.heading, github.sourceName],
    },
    built: [
      training.dayTitle("{Wednesday}"),
      reading.coverAlt("{title}", "{author}"),
      watched.posterAlt("{title}", "{year}"),
      watched.posterAlt("{title}", null),
      watchedOn.shown.replaceAll("\u00a0", " "),
      watchedOn.spoken,
      ...[reading.sourceName, watched.sourceName, github.sourceName].map((source) => offTheClock.fromAsOf(source, "{2 Nov}")),
      curiosity.born("{28 September 1852}"),
      curiosity.nextFact("{28 September 1924}"),
      `${offTheClock.live(curiosity.sourceName)} · ${curiosity.imageCredit} {creator} · {licence}`,
      offTheClock.live(nowMaking.sourceName),
      github.contributions("{1,221}"),
      github.name("{1,221}"),
    ],
    files: [
      "src/components/site/off-the-clock.tsx",
      "src/components/site/off-the-clock-cells.tsx",
      "src/components/site/training-today.tsx",
      "src/components/site/history-band.tsx",
      "src/components/site/github-year.tsx",
    ],
  },
  Receipt: {
    on: true,
    modules: { seed: receiptCopy.seed },
    built: [receiptCopy.paths("{0}"), ...[0, 3, 7].map((count) => receiptCopy.found(count)), receiptCopy.flags("{0}")],
    files: ["src/components/site/receipt.tsx"],
  },
  "Say hello": {
    on: true,
    modules: { sayHello },
    built: [menu.find(({ id }) => id === "say-hello").label],
    files: ["src/components/site/say-hello.tsx", "src/components/site/copy-button.tsx"],
  },
  // Take D 9: the archive's timeline, its three new scenes and their objects; the three homepage pictures' words are
  // Things I make's.
  "Work archive (`/things-i-make`)": {
    on: true,
    modules: { workArchive },
    built: [
      ...projects.flatMap(({ name, outcome, type }) => [name, outcome, type]),
      ...projects.filter(({ slug }) => slug in workArchive.replay).map(({ screenshot }) => screenshot.alt),
      workArchive.count("{n}"),
      siteCopy.newTab("{host label}"),
    ],
    files: ["src/components/site/work-archive-page.tsx", "src/components/site/work-archive.tsx", "src/components/site/archive-scenes.tsx", "src/components/site/scene-replay.tsx"],
  },
  // Take D 8: the three studies' openings and chapters, their pictures, objects and backs, the drawn scenes, the
  // sentences that set the picture and the finds.
  "Case studies": {
    on: true,
    modules: {
      shared: { ...caseStudyCopy, setsPicture: caseStudyStory.setsPicture, illustrative: caseStudyStory.illustrative },
      chapters: caseStudySectionLabels,
      studies: studyWords,
      pictures: pictureWords,
    },
    built: [
      ...studyMeta,
      caseStudyStory.backTo("{chapter title}"),
      ...[3, 1].map(thresholdPicture.calculator.months),
      answerSaid({ status: "saving", months: 3, shortfall: 2992, surplus: 1496 }),
      answerSaid({ status: "now", surplus: 1496 }),
      answerSaid({ status: "short", surplus: -104 }),
      thresholdPicture.box.description("Room", "Hackney", calculateUpfront("hackney", "room")),
      argusPicture.back.description(argusPositions[0]),
      argusPicture.number("{symbol}", "{value}"),
      argusProvenanceCopy.announce("{symbol}", "{price} {currency}", "{value}"),
      pricedAt(argusPositions[0]),
      convertedAt("GBP"),
      ageText(3),
      flowtimeBreakCopy.minutes(45),
      flowtimeBreakCopy.valueText(45, breakMinutes(45)),
      flowtimeBreakCopy.valueText(40, breakMinutes(40)),
      flowtimePicture.back.description(45),
      siteCopy.newTab("{host label}"),
    ],
    files: [
      "src/components/site/case-study.tsx",
      "src/components/site/case-study-picture.tsx",
      "src/components/site/case-study-threshold.tsx",
      "src/components/site/case-study-argus.tsx",
      "src/components/site/case-study-flowtime.tsx",
      "src/components/site/case-study-scenes.tsx",
      "src/components/site/case-study-finds.tsx",
      "src/components/site/case-study-marks.tsx",
      "src/components/site/threshold-link.tsx",
    ],
  },
  // Take D 7: the three stories' openings, chapters and drawn scenes, their objects and backs, and their finds.
  "Role stories": {
    on: true,
    modules: {
      stories: storyWords,
      chapters: roleStorySectionLabels,
      shared: { back: roleStoryBack.label, ...roleStoryCopy },
      scenes: sceneWords,
      simulation: { title: simulationCopy.title, start, end, price, again, paths, spread, caption: simulationCopy.caption, description: simulationCopy.description },
      flag: howIWork.flag.said,
      comparisons: workPictures.bnp.comparisons.map(({ before, after }) => [before.name, after.name]),
    },
    built: [
      ...stories.flatMap((story) => [siteCopy.title(roleStoryName(story)), [story.employer, story.role, siteCopy.socialImage.name].join(" · "), passRecords[story.slug].short]),
      `${sixMonths.value} · ${sixMonths.label}`,
      `${sixMonths.value}${bnpScenes.six.name}`,
      joveenScenes.modules.of("{0}"),
      ...[0.012, -0.012, 0].map(simulationCopy.formatPrice),
      simulationCopy.settled("{1,000}", 0.012, 0.871),
      simulationCopy.settled("{10}", 0, 0.871),
      siteCopy.newTab("{host label}"),
    ],
    files: [
      "src/components/site/role-story.tsx",
      "src/components/site/role-story-scenes.tsx",
      "src/components/site/role-story-marks.tsx",
      "src/components/site/story-finds.tsx",
      "src/components/site/flag-lanes.tsx",
      "src/components/site/simulation-plot.tsx",
    ],
  },
  // Take D 11: the sheet, word for word as its PDF holds it (resumeText), the desk's one button, and each subject's
  // object's name and Argus Risk's Illustrative, on screen only.
  Résumé: {
    on: true,
    modules: { resumeCopy },
    built: [
      ...resumeText(resumeSheet()),
      ...resumeSheet().experience.map(({ object }) => object),
      ...resumeSheet().projects.map(({ object }) => object),
    ],
    files: ["src/components/site/resume.tsx", "src/components/site/price-tick.tsx", "src/components/site/savings-jar.tsx"],
  },
  // Take D 6: llms.txt, unchanged, and what /index.md says that the page does not (S2); the host labels.
  "Machine surfaces": {
    on: true,
    built: [
      ...lines(llms.slice(0, llms.indexOf("## Work")) + llms.slice(llms.indexOf("## Contact"))),
      ...indexOffTheClock,
      headed.bars.map(({ label }) => label).join(" · "),
      howIWork.heading,
      ...habits.map(({ proof }) => proof),
      ...Object.entries(KNOWN_HOSTS).map((pair) => pair.join(" → ")),
    ],
  },
};
