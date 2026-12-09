/*
 * Work's pictures (docs/design/DESIGN.md "The homepage, in order" 3, "Pictures"; Take D 4): BNP Paribas, Joveen and
 * Optegra, each a picture that runs the thing it is about, a drawn back behind its object, and the figures beside it in
 * their own units. The words are the Take D deck's ("Work", docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md), listed in
 * docs/content/redesign-copy.md and held both ways by the copy gate; every number is a fact its Role story already
 * tells, and `workPictureProblems` (work-picture-facts.ts) fails when one drifts.
 *
 * Words only, with no runtime imports: the drawn backs' own chunk carries it without the Role stories. The amounts the
 * figures draw sit beside their words (numbers, which the copy gate passes over), and work-picture-facts.ts checks
 * each pair of them against its words and its Role story.
 */

/** One side of a comparison: who or when, and the value written out. */
export type Side = { name: string; value: string };

/** A comparison beside BNP Paribas's picture: one row of its Role story's scale figure, drawn in that row's unit. */
export type Comparison = { row: number; title: string; description: string; before: Side; after: Side };

/** A picture's drawn back: its heading, its labels (a term and what it says), and its description. */
export type Back = { heading: string; labels: readonly (readonly [string, string])[]; description: string };

export const workPictures = {
  heading: "Work",
  bnp: {
    slug: "bnp-paribas",
    /** "6 months" over "from never writing C# to shipping production code": BNP Paribas's evidence item. */
    figure: { value: "6 months", label: "from never writing C# to shipping production code" },
    simulation: {
      description:
        "Illustrative simulated paths from today to the horizon. As the page scrolls the engine runs ten, a hundred, then a thousand paths, and the dashed line at their average, labelled one price, settles.",
      mark: "Illustrative",
    },
    comparisons: [
      {
        row: 0,
        title: "Integrating a pricer",
        description: "Integrating a pricer: usually about two weeks, ten working days crossed off a calendar; with my phased agentic workflow, a couple of days, two crossed off.",
        before: { name: "Usually", value: "about two weeks" },
        after: { name: "With my phased agentic workflow", value: "a couple of days" },
      },
      {
        row: 1,
        title: "The competition dashboard’s data load",
        description: "The competition dashboard’s data load, on a clock a tick a minute: before, 30 to 40 minutes; after, under 5.",
        before: { name: "Before", value: "30–40 min" },
        after: { name: "After", value: "under 5 min" },
      },
    ] satisfies readonly Comparison[],
    back: {
      heading: "A pricer, a phase at a time, into the engine.",
      phases: ["Grill the problem", "Plan", "Build test-first", "Self-review", "Health review"],
      labels: [
        ["Each phase", "its own scoped agent"],
        ["The engine", "around 70 projects"],
        ["Integrating a pricer", "a couple of days, not two weeks"],
      ],
      description:
        "A drawing of the phased agentic workflow: a pricer passes through five phases, each with its own scoped agent, grill the problem, plan, build test-first, self-review and a health review, then drops into an engine of around 70 projects.",
    },
  },
  joveen: {
    slug: "joveen",
    filmstrip: {
      value: "−40%",
      description:
        "Page load fell by 40%: a filmstrip of the page loading, a frame for each tenth of the old load time. The page is now whole by the sixth frame, where it used to take all ten.",
    },
    latency: {
      title: "Key API p95",
      description: "Key API p95, on a stopwatch ticked every 10 milliseconds: 520 ms before, 230 ms after.",
      before: { name: "Before", value: "520 ms" },
      after: { name: "After", value: "230 ms" },
      ms: { before: 520, after: 230 },
    },
    back: {
      heading: "Under the shop window.",
      bands: ["React", "PHP to Spring Boot", "MySQL"],
      latency: { title: "Key API p95", note: "Played three times slower" },
      description:
        "A cross-section of Joveen’s site: the React front end loads what a page needs first; the Java API moves off PHP to Spring Boot a module at a time; in MySQL a request finds its row through a new index. The key API’s p95 fell from 520 to 230 milliseconds.",
    },
  },
  optegra: {
    slug: "optegra",
    vitals: {
      title: "Core Web Vitals pass rate",
      before: "Before 62%",
      after: { name: "After", value: "88%" },
      rate: { before: 62, after: 88 },
      description: "Core Web Vitals pass rate, as an iris of a hundred ticks: 62 passing before the fixes, 88 after.",
    },
    back: {
      heading: "Measured first, then built.",
      passing: { value: "88%", label: "Core Web Vitals passing" },
      changes: [
        { what: "p95 page load", value: "−30%", from: 100, to: 70 },
        { what: "Consultation conversion", value: "+15%", from: 100, to: 115 },
      ],
      labels: [
        ["Each fix", "scoped with the engineers, then ticketed"],
        ["What to build next", "shown by split tests"],
      ],
      description:
        "A drawing of Optegra’s results. Core Web Vitals passing, drawn as a hundred squares: 62 passing before the performance fixes, 88 after. Beside it, p95 page load falls by 30% and consultation conversion rises by 15%.",
    },
  },
} as const;

/** A picture's link to its Role story: "The BNP Paribas story →". */
export const storyLink = (employer: string) => `The ${employer} story →`;
