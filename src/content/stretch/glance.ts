/*
 * The site for a glance (docs/design/DESIGN.md "Read at a glance"), under the calm variant: each story's results first,
 * and the short form of any words longer than a visitor skimming will read. A story keeps its full words in its own
 * module, which `main`'s page still shows. Copy is from docs/content/redesign-copy.md ("At a glance"); verify:copy
 * checks it, and that every short form still has long words to stand for. The **starred** words are the one thing on the
 * screen to remember, and they read as his story on their own.
 */
import type { CaseStudySlug } from "../projects";
import type { CaseStudySectionKey } from "./case-study";
import type { RoleStoryChapter, RoleStorySlug } from "./role-story";

/** A section's short words, by the place of the long ones they stand for: `null` says nothing, and a gap keeps the long. */
export type Brief = { paragraphs?: readonly (string | null | undefined)[]; points?: readonly (string | null | undefined)[] };
type Glance<Section extends string> = { lede: string; sections: Partial<Record<Section, Brief>> };
/** A result: its figure, and what it is of. */
export type Result = { value: string; label: string };

/** The homepage's words: the line under the opening's, and the one habit whose note is long. */
export const homeGlance = {
  support: "I started coding in early 2024. **Now I’m the team’s only C# engineer.**",
  ship: { before: "The new path into live pricing sits behind a flag that ", after: "." },
} as const;

export const roleGlance: Record<RoleStorySlug, Glance<RoleStoryChapter> & { results: readonly Result[] }> = {
  "bnp-paribas": {
    lede: "I work in C# on the engines that price and risk-manage trades, and I’m the team’s only C# engineer.",
    results: [
      { value: "6 months", label: "from never writing production C# to shipping it" },
      { value: "2 weeks", label: "of work done in a couple of days, with my AI workflow" },
      { value: "1st", label: "in the bank’s digitisation competition, leading a team of four" },
    ],
    sections: {
      "the-role": {
        paragraphs: [
          "The engines run large simulations across several asset classes, in a codebase of around 70 projects.",
          "**I own implementation and delivery on the C# side**, from planning through review.",
        ],
      },
      "the-problems": {
        points: ["Loaders written in Java had to be ported to C#.", "Live pricing relied on a file that was no longer reliably there.", "Quantitative developers’ pricing code had to go into the engine."],
      },
      decisions: {
        points: [
          "It touched live pricing, so the new path sits behind a feature flag that defaults to off, with an end-to-end test nobody had asked for.",
          "The commodity loader reads ten file types. I check the links between records, so an orphaned one is caught on load and not in a simulation.",
          "Each stage has its own agent, which only sees what that stage needs. That keeps it from skipping ahead.",
        ],
      },
      "what-changed": {
        paragraphs: [
          "Integrating a pricer usually takes about two weeks. **With the workflow it took me a couple of days.**",
          "The dashboard we built for the competition cut a 30–40 minute data load to under 5.",
        ],
      },
      "what-i-took-with-me": {
        paragraphs: ["**Several teams across the department now use the workflow.** I was nominated as an AI Champion and won a Take Ownership award.", "Write it down before you build it, and ship it so it’s safe to undo."],
      },
    },
  },
  joveen: {
    lede: "I worked across Joveen’s online shop, in React, Java with Spring Boot and MySQL.",
    results: [
      { value: "−40%", label: "page load" },
      { value: "+30%", label: "mobile retention" },
      { value: "230 ms", label: "key API p95, down from 520 ms" },
    ],
    sections: {
      "the-role": { paragraphs: ["It was **my first job as a software engineer**, and I did a coding bootcamp alongside it."] },
      "the-problems": { paragraphs: ["Pages were slow, layouts broke on some phones and browsers, and some modules were still in PHP."] },
      "what-changed": { paragraphs: ["**Deploys also went from 10 minutes to under 2**, and cloud costs fell by 18%."] },
      "what-i-took-with-me": { paragraphs: ["Alongside the job **I reviewed 1,000 code items for AI training**, at 97% QA precision. It was my first sustained work with AI on code."] },
    },
  },
  optegra: {
    lede: "I was in marketing, and the best part was working with the engineers who built our website.",
    results: [
      { value: "88%", label: "Core Web Vitals pass rate, up from 62%" },
      { value: "−30%", label: "p95 page load" },
      { value: "+15%", label: "consultation conversion" },
    ],
    sections: {
      "the-role": { paragraphs: ["I did campaign analysis, split tests and dashboards, and **scoped website fixes with the engineers**."] },
      "the-problems": { points: ["Only 62% passed Core Web Vitals.", undefined] },
      "what-changed": { paragraphs: [null] },
      "what-i-took-with-me": {
        paragraphs: ["A friend loved his work so much that even a hectic week sounded exciting. **I started coding in my spare time, and by August 2024 I was doing it for a living.**"],
      },
    },
  },
};

export const caseGlance: Record<CaseStudySlug, Glance<CaseStudySectionKey>> = {
  threshold: {
    lede: "What a move to London, Basel or Zurich costs, and how long until you can afford it.",
    sections: {
      "where-it-started": { paragraphs: ["**My friends had no clear idea what renting would cost.** Most calculators stop at the rent, but you also need a deposit, moving costs and furniture before you get the keys."] },
      "how-its-built": { paragraphs: ["Everything you choose lives in the URL, so **there’s no account and no backend**."] },
      "whats-next": { points: ["Refresh the April 2026 figures on a schedule.", "Link every default to its source.", "Use its 19 Wohnviertel rather than seven areas."] },
    },
  },
  "argus-risk": {
    lede: "A risk simulator where every number shows where it came from and how old it is.",
    sections: {
      "where-it-started": { paragraphs: ["I work on pricing and risk systems at the bank, and I wanted to **build one of my own, end to end**. Its prices and trades are generated."] },
      "how-its-built": { paragraphs: ["Two simulators feed Kafka, **the risk engine publishes a snapshot every second**, and SignalR pushes it to the dashboard. History replays at up to 60 times speed."] },
      "whats-next": { points: ["Add a benchmark and publish the result.", "Add a recorded replay or a hosted demo.", "Shock a currency and watch the portfolio react."] },
    },
  },
  flowtime: {
    lede: "A focus timer that counts up, then sets a break in proportion.",
    sections: {
      "where-it-started": { paragraphs: ["**Twenty-five minutes in, the timer would cut me off mid-flow.** Flowtime counts up while you focus, then sets a break in proportion."] },
      "how-its-built": { paragraphs: ["Your sessions live on your device, and **it works offline**."] },
      "whats-next": { points: ["Keep local storage as the default.", "Show the time of day you focus longest."] },
    },
  },
};
