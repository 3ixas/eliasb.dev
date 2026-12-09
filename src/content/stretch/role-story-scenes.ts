/*
 * The Role stories' drawn scenes, objects and small finds (docs/design/DESIGN.md "Long-form pages", "Finds, objects and
 * the receipt"; Take D 7). The words are the Take D copy deck's ("Role stories", docs/review/2026-12-07-copy-deck/
 * TAKE-D-COPY.md), listed in docs/content/redesign-copy.md and held both ways by the copy gate. The facts each scene
 * draws are its story's own (role-stories.ts): the scenes read their amounts from the story's scale figures, and the
 * prose finds name phrases the story already says, which `roleStorySceneProblems` checks.
 *
 * No runtime imports, so Node can load it directly as well as Next.
 */

/** A turn-to-back object's two names: before it turns, and once its back shows. */
export type ObjectNames = { look: string; back: string };

export const roleStoryScenes = {
  "bnp-paribas": {
    /** The seventh find, the data file, on the simulation: the market data under the paths. */
    object: { look: "Look behind the simulation", back: "Turn back the simulation" },
    back: {
      heading: "Under the paths, the market data, checked on load.",
      labels: [
        ["The commodity loader", "ten file types, records linked to each other"],
        ["An orphaned record", "caught on load"],
      ],
      description:
        "A drawing of the commodity loader: ten file types, records linked to each other, and one orphaned record caught on load rather than showing up as a strange number in a simulation.",
    },
    /** Under The problems: press the two execution paths and the same tests land on each. */
    runs: { phrase: "both CPU and GPU", paths: ["CPU", "GPU"], said: "The same tests, on CPU and on GPU." },
    /** Under Decisions: try skipping ahead, and the workflow takes its phases in order. */
    skip: {
      phrase: "skipping ahead",
      phases: ["grill the problem", "plan", "build test-first", "self-review", "a health review"],
      said: "In order: grill the problem, plan, build test-first, self-review, then a health review.",
    },
    /** The flag's state once switched on, in place of "off by default". */
    flagOn: "on",
    /** Hold the six months: they run from July 2025; at six, production code; held on, to now. */
    six: { name: ", from July 2025", said: { six: "Six months: production code.", now: "July 2025 to now." } },
    /** When the competition was won, a small label on its data load. */
    won: "Nov 2025",
  },
  joveen: {
    object: { look: "Look behind the Joveen shop", back: "Turn back the Joveen shop" },
    /** The shop, built from the floor up, in the role's own phrases. */
    strata: ["the React front end", "the Java API behind it", "the MySQL database underneath"],
    /** The bag's back: the four decisions, by their leads, and its mark. */
    back: {
      mark: "Illustrative",
      description: "Make the front end do less up front. Move PHP to Spring Boot in pieces. Test across browsers, then fix. Measure the database. Illustrative.",
    },
    /** Under Decisions: drag the eight modules to Spring Boot, one at a time. Eight is drawn, not a count. */
    modules: { phrase: "module by module", of: (moved: number) => `${moved} of 8 modules, illustrative` },
    /** Under What changed: hold, and the cloud shrinks by 18%. */
    cloud: { phrase: "fell by 18%" },
    /** Under What I took with me: press, and the thousand items are reviewed a row at a time. */
    items: { phrase: "1,000 code items" },
  },
  optegra: {
    object: { look: "Look behind the Optegra homepage", back: "Turn back the Optegra homepage" },
    /** The chart's back: thirty-six months, a mark a month, keyed with the story's own phrases at their months. */
    back: {
      keys: [
        { month: 0, text: "From September 2021 at Kensington Medical" },
        { month: 13, text: "from October 2022 at Optegra" },
        { month: 28, text: "The click came in early 2024." },
        { month: 35, text: "by August 2024 I was doing it for a living" },
      ],
      description:
        "From September 2021 at Kensington Medical, from October 2022 at Optegra. The click came in early 2024. By August 2024 I was doing it for a living.",
    },
    /** Under The role: press, and the split test's two pages swap. */
    split: { phrase: "split tests" },
    /** Under Decisions: tear the ticket's stub along its perforation. */
    ticket: { phrase: "ticketed them" },
    /** Under What I took with me: hold, and the code types itself in. */
    code: { phrase: "I started coding in my spare time" },
  },
} as const;

/** The months the Optegra chart's back draws: September 2021 to August 2024. */
export const OPTEGRA_MONTHS = 36;

/**
 * The phrases a story's finds name and the phrases its scenes quote, as messages for any its story's words no longer
 * say; empty when each is there. `said` is a story's own text, by slug.
 */
export function roleStorySceneProblems(said: Record<keyof typeof roleStoryScenes, string>): string[] {
  const { "bnp-paribas": bnp, joveen, optegra } = roleStoryScenes;
  const quoted: [keyof typeof roleStoryScenes, string][] = [
    ["bnp-paribas", bnp.runs.phrase],
    ["bnp-paribas", bnp.skip.phrase],
    ...bnp.skip.phases.map((phase): [keyof typeof roleStoryScenes, string] => ["bnp-paribas", phase]),
    ...joveen.strata.map((stratum): [keyof typeof roleStoryScenes, string] => ["joveen", stratum]),
    ["joveen", joveen.modules.phrase],
    ["joveen", joveen.cloud.phrase],
    ["joveen", joveen.items.phrase],
    ["optegra", optegra.split.phrase],
    ["optegra", optegra.ticket.phrase],
    ["optegra", optegra.code.phrase],
    ...optegra.back.keys.map(({ text }): [keyof typeof roleStoryScenes, string] => ["optegra", text.replace(/\.$/, "")]),
  ];
  return quoted.filter(([slug, phrase]) => !said[slug].toLowerCase().includes(phrase.toLowerCase())).map(([slug, phrase]) => `Role story "${slug}" no longer says "${phrase}", which its scene or find names.`);
}
