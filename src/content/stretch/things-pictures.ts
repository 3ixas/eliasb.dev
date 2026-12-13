/*
 * Things I make's pictures (docs/design/DESIGN.md "The homepage, in order" 4, "Pictures"; Take D 5): Threshold, Argus
 * Risk and Flowtime, each a picture that does what the product does, a drawn back behind its object, and its working
 * control beside it. The words are the Take D deck's ("Things I make", docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md),
 * listed in docs/content/redesign-copy.md and held both ways by the copy gate. The names, lines and screenshots are the
 * projects' own (projects.ts), and the working controls keep their case studies' words (threshold-link.ts,
 * argus-provenance.ts, flowtime-break.ts).
 *
 * Words only, with no imports: the drawn backs' own chunk carries it without the catalogue. The amounts the
 * pictures draw sit beside their words (numbers, which the copy gate passes over), and `thingsPictureProblems`
 * (things-picture-facts.ts) checks each against the fact it draws.
 */

/** A case study's link under its picture: "The Threshold case study →". */
export const caseStudyLink = (project: string) => `The ${project} case study →`;

export const thingsPictures = {
  threshold: {
    /** The two screenshots the link's first steps show; the third, the answer, is the project's own (projects.ts). */
    screens: [
      { src: "/work/threshold/calculator.webp", alt: "Threshold calculator with a district map and scenario controls", width: 2296, height: 1748 },
      { src: "/work/threshold/costs.webp", alt: "Threshold results showing upfront and monthly cost breakdowns", width: 2298, height: 1750 },
    ],
    /** How long until you can move: what is saved, then a month's surplus at a time, up to what the move needs upfront. */
    jar: {
      description: "A savings jar for that answer: £2,500 already saved, then the £1,496 monthly surplus twice, which covers the £2,992 still needed upfront.",
      saved: { label: "£2,500", amount: 2500 },
      surplus: { label: "£1,496", amount: 1496 },
      months: 2,
      upfront: 2992,
    },
    /** The group of keys that build the link a part at a time; the keys are the case study's (threshold-link.ts). */
    keys: "Build the link",
    back: {
      heading: "On paper first, then a day of slices.",
      rows: [
        { label: "57 user stories", count: 57 },
        { label: "13 slices, built in a day", count: 13 },
        { label: "182 tests", count: 182 },
      ],
      labels: [["The link is the save file", "no account, no backend"]],
      description: "A drawing of how Threshold was made: 57 user stories written down before any code, then 13 slices built in a day, then 182 tests.",
    },
  },
  argus: {
    /** The mark on the price tags (D7): their numbers are not data. */
    mark: "Illustrative",
    back: {
      heading: "Four services and a stream.",
      services: { sims: ["Prices and FX", "Trades"], pipe: "Kafka", engine: "Risk engine", push: "SignalR", dash: "Dashboard", store: "PostgreSQL" },
      labels: [
        ["A snapshot", "every second"],
        ["History", "replays at up to 60 times speed"],
      ],
      description:
        "A drawing of how Argus Risk runs: two simulators publish prices, FX rates and trades to Kafka; the risk engine publishes a snapshot every second; SignalR pushes it to the dashboard; position events are kept in PostgreSQL.",
    },
  },
  flowtime: {
    /** The one session the picture's slider starts on and its back draws (D7): illustrative minutes. */
    session: 38,
    back: {
      heading: "Pomodoro kept cutting me off mid-flow.",
      pomodoro: { name: "Pomodoro", line: "cut off at 25 min, then 5 off", cut: 25, rest: 5 },
      flowtime: { name: "Flowtime", line: "all 38 min, then 8 off", rest: 8 },
      mark: "Illustrative: one 38-minute session",
      labels: [
        ["The break", "a fifth of the focus, by default"],
        ["The clock", "counts from a timestamp, so a sleeping tab keeps its minutes"],
      ],
      description:
        "Illustrative: the same 38 minutes of focus under two timers. A Pomodoro timer cuts it off at 25 minutes for a fixed 5-minute break. Flowtime counts up through all 38 and sets a break of a fifth, rounded up to the minute: 8 minutes.",
    },
  },
} as const;
