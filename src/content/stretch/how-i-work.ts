/*
 * The four habits (the Take D deck, "Where I’m headed and the four habits"). Each sits as a note beside the picture that
 * proves it: Ship it on BNP Paribas, Measure on Optegra, Start and Write it down on Threshold. The page shows each
 * habit's `note`; `/index.md` keeps "## How I work" with the four habits and their live proofs (S2). BNP Paribas
 * detail stays at CV level.
 */

export type Habit = {
  habit: string;
  /** What the note on the picture says. */
  note: string;
  /** The live proof, which `/index.md` keeps. */
  proof: string;
};

export const howIWork = {
  /** The heading `/index.md` keeps for the four (S2); the page has none. */
  heading: "How I work",
  start: {
    habit: "Start from a real problem.",
    note: "Threshold started because my friends had no clear idea what renting would cost by area.",
    proof:
      "Threshold started because my friends had no clear idea what renting would cost by area. Flowtime started because Pomodoro kept cutting me off mid-flow.",
  },
  write: {
    habit: "Write it down first.",
    note: "Before I build, I write down the problem, who it’s for, and what’s out of scope.",
    proof: "Before I build, I write down the problem, who it’s for, and what’s out of scope. Threshold had 57 user stories before any code.",
  },
  ship: {
    habit: "Ship it so it’s safe to undo.",
    note: "Taking a stale data dependency out of live pricing, I put the new path behind a feature flag that defaults to off, with caching and an end-to-end test nobody had asked for.",
    proof:
      "At BNP Paribas, taking a stale data dependency out of live pricing, I put the new path behind a feature flag that defaults to off, with caching and an end-to-end test nobody had asked for.",
  },
  measure: {
    habit: "Measure whether it works.",
    note: "I learned this in marketing. Split tests and analytics dashboards showed which changes brought in consultations and guided what the engineers built next.",
    proof:
      "I learned this in marketing. At Optegra, split tests and analytics dashboards showed which changes brought in consultations, and conversion rose by 15%.",
  },
  /** The flag on Ship it's note: named by the new path, described by the note's "defaults to off", read when switched (D2, S10). */
  flag: {
    off: "Off",
    on: "On",
    currentPath: "Today’s path",
    newPath: "New cached path",
    describedBy: "defaults to off",
    said: { on: "New path on. Requests are served from the cache.", off: "New path off. Live pricing on today’s path." },
  },
  /** The PRD link under what the pencil writes, to the PRD on Threshold's case study; its date is the case study's. */
  prd: { title: "Threshold’s PRD", href: "/things-i-make/threshold#written-down-first" },
  /** The pencil on Write it down first: a find that writes out the first line Threshold's PRD put down. */
  pencil: {
    name: "What I wrote down first for Threshold",
    said: (quote: string, date: string) => `${quote} Threshold’s PRD, ${date}`,
  },
} as const;

/** The habits in the order `/index.md` lists them. */
export const habits: readonly Habit[] = [howIWork.start, howIWork.write, howIWork.ship, howIWork.measure];

/** Shortens a full month name ("16 April 2026") to its 3-letter form ("16 Apr 2026") for the PRD link. */
export function shortPrdDate(date: string): string {
  return date.replace(/\b([A-Z][a-z]{2})[a-z]+\b/, "$1");
}
