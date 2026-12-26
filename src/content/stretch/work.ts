/*
 * Work, the homepage section straight after the hero (see Work in GLOSSARY.md): its employers, newest first, and
 * Where I'm headed, his words of 24 December 2026. Copy is from docs/content/redesign-copy.md, approved by Elias;
 * scripts/verify-copy.mjs checks it. BNP Paribas detail stays at CV level: no colleague names, internal
 * system names or review context.
 */
import type { RoleStorySlug } from "./role-story.ts";

/** An employer listed in Work and the Markdown mirror, newest first. */
export type Employer = {
  slug: RoleStorySlug;
};

export const work = {
  heading: "Work",
  /** Newest first. verify:copy checks it covers every Role story once. */
  employers: [{ slug: "bnp-paribas" }, { slug: "joveen" }, { slug: "optegra" }] satisfies readonly Employer[],
  headed: {
    heading: "Where I’m headed",
    line: "I want to understand software all the way down, and build great things with it.",
    intro: "What I’m working towards:",
    /** Each point: its phrase to remember, which draws its strand out of the rope, and the rest of it. */
    towards: [
      { aim: "Knowing how computers, networks and databases work", rest: " underneath" },
      { aim: "Designing whole systems", rest: ", and finding the real cause when one breaks" },
      { aim: "Building products people would miss", rest: "" },
    ],
  },
} as const;
