/*
 * Work, the homepage section straight after the hero (see Work in GLOSSARY.md): its employers, newest first, and
 * Where I'm headed with its lead and three strands. Copy is from docs/content/redesign-copy.md, approved by Elias;
 * scripts/verify-copy.mjs checks it. BNP Paribas detail stays at CV level: no colleague names, internal
 * system names or review context.
 *
 * Its runtime imports carry a .ts extension, so Node can load it directly as well as Next.
 */
import { projects, type CaseStudySlug } from "../projects.ts";
import { caseStudies } from "./case-studies.ts";
import { roleStories } from "./role-stories.ts";
import type { RoleStorySlug } from "./role-story.ts";
import { passLinkLabel, passRecords } from "./staff-pass.ts";
import { storyText } from "./story.ts";

/** Where a strand's fact comes from: a Role story (an employer) or a Case study (a project). Its link follows from it. */
export type HeadedSource = { story: RoleStorySlug } | { project: CaseStudySlug };

/**
 * A strand of Where I'm headed: a label (the Markdown mirror's), what it takes as a title, and one fact already in a
 * Role story or Case study as its line. `restates` lists the phrases of that fact which the source must contain word
 * for word; the content check fails when one is missing, so a line cannot drift from its source.
 */
export type HeadedBar = {
  label: string;
  title: string;
  soFar: { text: string; restates: readonly string[] };
  source: HeadedSource;
};

/** A strand's source as it is shown: its story link, and the text its line must restate. */
export type ShownSource = { link: { label: string; href: string }; text: string };

export function shownSource(source: HeadedSource): ShownSource {
  if ("story" in source) {
    return {
      link: { label: passLinkLabel(passRecords[source.story]), href: `/work/${source.story}` },
      text: storyText(roleStories[source.story]),
    };
  }
  const project = projects.find((entry) => entry.slug === source.project);
  if (!project) throw new Error(`Where I'm headed names "${source.project}", which is not a project.`);
  return {
    link: { label: `The ${project.name} case study →`, href: `/things-i-make/${source.project}` },
    text: storyText(caseStudies[source.project]),
  };
}

/** The words that carry a phrase: figures and words of four letters or more. */
const keyWords = (text: string) => text.toLowerCase().match(/\d+|[a-z]{4,}/g) ?? [];

/**
 * Strands whose line does not restate a fact in its source, as messages naming the strand; empty when valid. Each
 * phrase must be in the source, and the shown line must keep a key word of it.
 */
export function headedProblems(bars: readonly HeadedBar[]): string[] {
  return bars.flatMap((bar) => {
    const source = shownSource(bar.source).text.toLowerCase();
    const shown = new Set(keyWords(bar.soFar.text));
    return bar.soFar.restates.flatMap((phrase) => {
      if (!source.includes(phrase.toLowerCase())) return [`Where I’m headed: the ${bar.label} strand restates "${phrase}", which its source does not say.`];
      if (!keyWords(phrase).some((word) => shown.has(word))) return [`Where I’m headed: the ${bar.label} strand no longer shows "${phrase}", which is what checks it.`];
      return [];
    });
  });
}

/** An employer listed in Work and the Markdown mirror, newest first. */
export type Employer = {
  slug: RoleStorySlug;
};

export const work = {
  heading: "Work",
  /** Newest first. verify:copy checks it covers every Role story once. */
  employers: [
    { slug: "bnp-paribas" },
    { slug: "joveen" },
    { slug: "optegra" },
  ] satisfies readonly Employer[],
  headed: {
    heading: "Where I’m headed",
    /** The lead (the passes and panels spec, Decisions 2): it names a level and a character, not a job title. */
    line: "I’m working towards the judgement, depth and range to be trusted to decide what to build, build it well and get it used.",
    /**
     * The lead's three nouns and its three ends, in its order and word for word; each end is a button that lights its
     * strand, and its noun takes the strand's colour with it.
     */
    nouns: ["judgement", "depth", "range"],
    ends: ["decide what to build", "build it well", "get it used"],
    bars: [
      {
        label: "Judgement",
        title: "Close enough to users to know what’s worth building.",
        soFar: {
          text: "At Optegra, split tests and dashboards guided what the engineers built next.",
          restates: ["split tests and analytics dashboards", "guided what the engineers worked on next"],
        },
        source: { story: "optegra" },
      },
      {
        label: "Depth",
        title: "Knowing it well enough that people can rely on it.",
        soFar: {
          text: "Six months from never writing C# to shipping production code, in a pricing engine of around 70 projects.",
          restates: ["from never writing C# to shipping production code", "around 70 projects"],
        },
        source: { story: "bnp-paribas" },
      },
      {
        label: "Range",
        title: "All the way, from first idea to how it gets used.",
        soFar: { text: "Threshold, from 57 user stories to a live site.", restates: ["57 user stories"] },
        source: { project: "threshold" },
      },
    ] satisfies readonly HeadedBar[],
  },
} as const;
