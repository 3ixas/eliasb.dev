/*
 * The four habits (the Take D deck, "Where I’m headed and the four habits"), which `/index.md` keeps under "## How I work"
 * with their live proofs (S2). No page says them as habits: each story and case study shows its own. BNP Paribas detail
 * stays at CV level.
 */

export type Habit = {
  habit: string;
  /** Its live proof. */
  proof: string;
};

export const howIWork = {
  /** The heading `/index.md` keeps for the four (S2); the page has none. */
  heading: "How I work",
  start: {
    habit: "Start from a real problem.",
    proof:
      "Threshold started because my friends had no clear idea what renting would cost by area. Flowtime started because Pomodoro kept cutting me off mid-flow.",
  },
  write: {
    habit: "Write it down first.",
    proof: "Before I build, I write down the problem, who it’s for, and what’s out of scope. Threshold had 57 user stories before any code.",
  },
  ship: {
    habit: "Ship it so it’s safe to undo.",
    proof:
      "At BNP Paribas, taking a stale data dependency out of live pricing, I put the new path behind a feature flag that defaults to off, with caching and an end-to-end test nobody had asked for.",
  },
  measure: {
    habit: "Measure whether it works.",
    proof:
      "I learned this in marketing. At Optegra, split tests and analytics dashboards showed which changes brought in consultations, and conversion rose by 15%.",
  },
  /** What the BNP Paribas story's flag says as it is switched (D2, S10). */
  flag: { said: { on: "New path on. Requests are served from the cache.", off: "New path off. Live pricing on today’s path." } },
} as const;

/** The habits in the order `/index.md` lists them. */
export const habits: readonly Habit[] = [howIWork.start, howIWork.write, howIWork.ship, howIWork.measure];
