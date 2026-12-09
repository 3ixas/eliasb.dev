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
// Close-out requires every surface on, with nothing left `without`.
import { featuredSlugs, HOMEPAGE_INDEX_ROWS, projectIndex, projects } from "../src/content/projects.ts";
import { ageText, argusProvenanceCopy } from "../src/content/stretch/argus-provenance.ts";
import { foundLine, objectName, receiptCopy } from "../src/content/stretch/finds.ts";
import { breakMinutes, flowtimeBreakCopy } from "../src/content/stretch/flowtime-break.ts";
import { caseStudies } from "../src/content/stretch/case-studies.ts";
import { filmLine } from "../src/content/stretch/film-line.ts";
import { habits, howIWork, shortPrdDate } from "../src/content/stretch/how-i-work.ts";
import { offTheClock } from "../src/content/stretch/off-the-clock.ts";
import { shownSource, work } from "../src/content/stretch/work.ts";
import { KNOWN_HOSTS } from "../src/components/site/host-label.ts";
import { homepageMarkdown, llmsTxt } from "../src/content/markdown.ts";
import { opening } from "../src/content/stretch/opening.ts";
import { passName } from "../src/content/stretch/pass-name.ts";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories.ts";
import { roleStoryBack, roleStoryCopy, roleStoryName, roleStorySectionLabels } from "../src/content/stretch/role-story.ts";
import { roleStoryScenes } from "../src/content/stretch/role-story-scenes.ts";
import { simulationCopy } from "../src/content/stretch/simulation-copy.ts";
import { sayHello, siteCopy, thingsIMake } from "../src/content/stretch/site-copy.ts";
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
const sixMonths = roleStories["bnp-paribas"].evidence.find(({ value }) => value === "6 months");
const indexOffTheClock = lines(index.slice(index.indexOf(`## ${offTheClock.heading}`), index.indexOf("## Say hello"))).filter((line) => !line.startsWith("- "));

export const copySurfaces = {
  // The shell (Take D 2): the header, the titles and the new-tab name; the Staff pass (Take D 3), its name and its back;
  // the finds (Take D 4), each object's name and the line read on finding it. The 404's rows are Take D 10's; "Still to
  // switch on" holds the share cards' and the larger view's, for the slices that build them.
  "Site-wide": {
    on: true,
    modules: { titleHome, description, menu, header, greeting },
    built: [siteCopy.title("{Page}"), header.londonTime("{14:28}"), siteCopy.newTab("{host label}"), passName("bnp-paribas"), passBackNote("{Jul 2025}", "{now}", "{0}"),
      objectName("{subject}", false),
      objectName("{subject}", true),
      foundLine("{chip}", 1),
      foundLine("{data file}", 7),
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
    ],
    without: ["404", "Still to switch on"],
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
    built: [receiptCopy.paths("{0}"), ...[0, 3, 7].map(receiptCopy.found), receiptCopy.flags("{0}")],
    files: ["src/components/site/receipt.tsx"],
  },
  "Say hello": {
    on: true,
    modules: { sayHello },
    built: [menu.find(({ id }) => id === "say-hello").label],
    files: ["src/components/site/say-hello.tsx", "src/components/site/copy-button.tsx"],
  },
  "Work archive (`/things-i-make`)": { on: false },
  "Case studies": { on: false },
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
  Résumé: { on: false },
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
