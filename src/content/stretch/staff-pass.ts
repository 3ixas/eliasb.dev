/*
 * What a Staff pass shows beyond its Role story's own role, dates and colours
 * (see Staff pass in GLOSSARY.md): the short name, its lanyard, and the quiet
 * index's headline number and pins, which Work's rows and the Résumé's Awards
 * still read. A pass prints who and when, not results: Work's panels draw those
 * once (#493). The headline must already be a fact its Role story tells.
 */
import type { RoleStory, RoleStorySlug } from "./role-story.ts";
import { TEXT_LIMITS, type EvidenceItem } from "./story.ts";

/** An award worn as a pin on the current pass's lanyard: text only, as the pass's pins are not links. */
export type PassPin = { label: string; detail: string };

/**
 * The number a pass leads with. It is one of its story's evidence items (the
 * label may stop at the first comma, "Core Web Vitals pass rate"), or else a
 * fact the story states in words, in which case `quote` is the sentence
 * fragment that states it.
 */
export type PassHeadline = EvidenceItem & { quote?: string };

export type PassRecord = {
  /** "Optegra", for the pass and the link "The Optegra story →"; the story's employer can be longer. */
  short: string;
  /** The lanyard's ribbon. The band is the Role story's panel field and ink. */
  lanyard: string;
  headline: PassHeadline;
  pins?: readonly PassPin[];
};

/** An employer's pass is current, or returned once the job is over. */
export type PassState = "current" | "returned";

export const passRecords: Record<RoleStorySlug, PassRecord> = {
  "bnp-paribas": {
    short: "BNP Paribas",
    lanyard: "#0b6b47",
    headline: { value: "Only", label: "C# engineer on the team", quote: "only C# engineer" },
    pins: [
      { label: "Winner", detail: "Digitisation · 2025" },
      { label: "Take Ownership", detail: "Q1 2026" },
      { label: "AI Champion", detail: "2026" },
    ],
  },
  joveen: {
    short: "Joveen",
    lanyard: "#2b2b2d",
    headline: { value: "−40%", label: "page load" },
  },
  optegra: {
    short: "Optegra",
    lanyard: "#00aa90",
    headline: { value: "88%", label: "Core Web Vitals pass rate" },
  },
};

/**
 * How an employer's pass hangs where it is the opening object of its Role story: whether the job is current
 * or over, and its resting tilt in degrees (held under reduced motion).
 */
export const passHang: Record<RoleStorySlug, { state: PassState; tilt: number }> = {
  "bnp-paribas": { state: "current", tilt: -1 },
  joveen: { state: "returned", tilt: 1.5 },
  optegra: { state: "returned", tilt: -1.2 },
};

/** The white-tux portrait, cropped as the staff pass prints it (DESIGN.md "The staff pass"). */
export const passPortrait = { src: "/profile/elias-evening-pass.webp", width: 352, height: 426 } as const;

/** A date range may wrap only after its dash, so a month never parts from its year ("Aug 2024 –" over "Jun 2025"). */
export const unbrokenEnds = (dates: string) => dates.replace(/ (?=\d)/g, "\u00a0").replace(" –", "\u00a0–");

/** What a pass says its status is: "Valid · present" while the job is current, otherwise "Returned". */
export const passStatus = (state: PassState) => (state === "current" ? currentPassStatus : "Returned");

/** How many things there are to find on the site: a pass's back has a socket for each. */
export const findCount = 7;

/** A pass's dates as its two ends, as its back prints them under the holes: "Jul 2025 – now" is "Jul 2025" and "now". */
export const dateEnds = (dates: string): readonly [string, string] => {
  const [from = "", to = ""] = dates.split(/\s+–\s+/);
  return [from, to];
};

/**
 * What a pass's back holds, for assistive technology (its description): from its dates, and how many things are found.
 * The calm climb's back is the punch card alone, so its description says nothing of finds.
 */
export const passBackNote = (from: string, to: string, found?: number | string) =>
  `On its back: a hole punched for each month, ${from} to ${to}${found === undefined ? "." : `, and sockets for the ${findCount} things to find on this site, ${found} found.`}`;

/** The years a role spans, each with which of its twelve months were worked: a pass's punch card, a row a year. */
export function punchedYears(first: number, last: number): { year: number; worked: boolean[] }[] {
  const start = Math.floor(first / 12);
  return Array.from({ length: Math.max(1, Math.floor(last / 12) - start + 1) }, (_, row) => ({
    year: start + row,
    worked: Array.from({ length: 12 }, (_, month) => {
      const at = (start + row) * 12 + month;
      return at >= first && at <= last;
    }),
  }));
}

/** Only a current pass shows a status; a returned one has the "Returned" stamp, and its dates line already says when it ended. */
export const currentPassStatus = "Valid · present";

/** "The Optegra story →": the foot of a pass that links to its Role story. */
export const passLinkLabel = ({ short }: PassRecord) => `The ${short} story →`;

const storyText = ({ sections }: RoleStory) =>
  Object.values(sections)
    .flatMap((section) => [section.heading, ...(section.paragraphs ?? []), ...(section.points ?? []).flatMap((point) => [point.lead, point.text])])
    .filter(Boolean)
    .join(" ");

/** True when the headline is one of the story's evidence items or a fact it states. */
function headlineIsFromStory({ headline }: PassRecord, story: RoleStory): boolean {
  const evidence = story.evidence.some(
    (item) => item.value === headline.value && (item.label === headline.label || item.label.startsWith(`${headline.label},`)),
  );
  return evidence || Boolean(headline.quote && storyText(story).includes(headline.quote));
}

/** Problems with the pass records, as messages naming the pass; empty when valid. */
export function passProblems(records: Record<RoleStorySlug, PassRecord>, stories: readonly RoleStory[]): string[] {
  return stories.flatMap((story) => {
    const record = records[story.slug];
    const problems: string[] = [];
    if (record.short.length > TEXT_LIMITS.passName) {
      problems.push(`Staff pass "${story.slug}": the name "${record.short}" is longer than ${TEXT_LIMITS.passName} characters, which the band's two lines hold.`);
    }
    if (!headlineIsFromStory(record, story)) {
      problems.push(`Staff pass "${story.slug}": the headline "${record.headline.value} · ${record.headline.label}" is not one of its Role story's evidence items or stated facts.`);
    }
    return problems;
  });
}
