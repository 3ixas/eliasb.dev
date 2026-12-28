/*
 * Off the clock: labels and fallbacks for the live signals, from docs/content/redesign-copy.md. Live values ({title},
 * counts) are passed in.
 */

export const offTheClock = {
  heading: "Off the clock",
  /** Shown on an item whose saved data has gone stale (from the Board's approved states copy). */
  asOf: (date: string) => `as of ${date}`,
  /** A live row's source mark, and a stale one's (docs/content/redesign-copy.md, "Source marks"). */
  live: (source: string) => `Live from ${source}`,
  fromAsOf: (source: string, date: string) => `From ${source}, as of ${date}`,
  training: {
    photoCaption: "Out on a run, central London.",
    photo: {
      src: "/signals/running-central-london.webp",
      alt: "Elias mid-run on a rainy street in central London",
      width: 960,
      height: 1280,
    },
  },
  reading: {
    label: "Now reading",
    sourceName: "Goodreads",
    fallback: "Between books.",
    coverAlt: (title: string, author: string) => `Cover of ${title} by ${author}`,
  },
  watched: {
    label: "Last watched",
    sourceName: "Letterboxd",
    fallback: "Nothing logged yet.",
    posterAlt: (title: string, year: string | null) => (year ? `Poster for ${title} (${year})` : `Poster for ${title}`),
  },
  nowMaking: {
    /** The section's heading (Elias, 2026-11-15). */
    label: "What I’m building now",
    sourceName: "GitHub",
  },
  github: {
    /** The GitHub row's margin heading (R-50). */
    heading: "GitHub, the past year",
    sourceName: "GitHub",
    contributions: (count: string) => `${count} contributions in the past year`,
    /** The same line's parts: what is counted, and over what, which the heading over it may have said. */
    unit: { one: "contribution", many: "contributions" },
    over: "in the past year",
    /** The grid is one named picture (S6). */
    name: (count: string) => `GitHub contributions over the past year: ${count}.`,
  },
} as const;

/** What Now making shows: a name, GitHub's description of it, and where it links. */
export type NowMakingEntry = { name: string; description: string | null; href: string; internal: boolean };

/**
 * The latest public repository as the card shows it. A repository that is one
 * of my projects takes the project's name and, when it has one, links to its
 * case study; any other keeps its own name and description and links to GitHub.
 */
export function nowMakingEntry(
  latest: { name: string; description: string | null; href: string } | null,
  projects: readonly { name: string; outcome: string; links: { caseStudy?: string; code?: string } }[],
): NowMakingEntry | null {
  if (!latest) return null;
  const project = projects.find(({ links }) => links.code?.toLowerCase() === latest.href.toLowerCase());
  if (!project) return { name: latest.name, description: latest.description, href: latest.href, internal: false };
  const caseStudy = project.links.caseStudy;
  return { name: project.name, description: project.outcome, href: caseStudy ?? latest.href, internal: Boolean(caseStudy) };
}
