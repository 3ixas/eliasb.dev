/*
 * The case studies' pictures, objects, drawn scenes, refer-backs and finds (Take D 8; DESIGN.md "Long-form pages"), in
 * the Take D copy deck's words ("Case studies"), which verify:copy holds both ways. The prose they sit in is each study's
 * own (case-studies.ts): a find's or a refer-back's phrase is the study's words, checked by `caseStudyPictureProblems`.
 * The numbers are the products' own (threshold-calculator.ts, argus-provenance.ts, flowtime-break.ts).
 *
 * No runtime imports beyond the stretch modules, so Node can load it directly as well as Next.
 */
import type { CaseStudySlug } from "../projects.ts";
import { caseStudies } from "./case-studies.ts";
import { formatUsd, usdPer, unrealisedUsd, type ArgusPosition } from "./argus-provenance.ts";
import { breakSeconds } from "./flowtime-break.ts";
import { calculateMonthly, calculateUpfront, pounds, totalsScenario, type Affordability, type PropertyType } from "./threshold-calculator.ts";

/** What every case study shares: the way back from a picture a sentence set, and the mark on what is illustrative. */
export const caseStudyStory = {
  /** The pill under the opening picture once a sentence has set it: "Back to Decisions". */
  backTo: (chapter: string) => `Back to ${chapter}`,
  /** Read with each sentence that sets the picture. */
  setsPicture: "Shows it in the picture at the top",
  illustrative: "Illustrative",
} as const;

/* ---- Threshold ---- */

const monthWords = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

const calculator = {
  name: "Threshold’s calculator",
  pay: "Monthly take-home pay",
  savings: "Current savings",
  district: "District",
  type: "Property type",
  arrangement: "Living arrangement",
  types: { room: "Room", studio: "Studio", "1bed": "1-bed", "2bed": "2-bed", "3bed": "3-bed" } satisfies Record<PropertyType, string>,
  occupants: ["Just me", "With 1 other", "With 2 others", "With 3 others"],
  upfront: "Total upfront",
  monthly: "Total monthly",
  now: "Move now",
  short: "Your income doesn’t cover the monthly costs",
  until: "until you can move in",
  still: "still needed upfront",
  surplus: "monthly surplus",
  shortfall: "monthly shortfall",
  /** "three months", "one month", "14 months": twelve and under in words, as the homepage's answer says it. */
  months: (count: number) => `${count <= 12 ? monthWords[count] : count} month${count === 1 ? "" : "s"}`,
} as const;

/** The answer's big line, then its line under it: the months until you can move in, Move now, or not enough income. */
export function answerWords(answer: Affordability): { big: string; small?: string } {
  if (answer.status === "short") return { big: calculator.short };
  if (answer.status === "now") return { big: calculator.now };
  return { big: calculator.months(answer.months), small: calculator.until };
}

/** The answer's figures, as the product's AffordabilityPanel shows them: the upfront gap only while saving, a negative surplus as a shortfall. */
export function answerLines(answer: Affordability) {
  const still = answer.status === "saving" ? { amount: pounds(answer.shortfall), words: calculator.still } : null;
  const month = answer.status === "short" ? { amount: pounds(-answer.surplus), words: calculator.shortfall } : { amount: pounds(answer.surplus), words: calculator.surplus };
  return { still, month };
}

/** Said once the answer settles: "Three months until you can move in. £2,992 still needed upfront, £1,496 monthly surplus." */
export function answerSaid(answer: Affordability) {
  const { big, small } = answerWords(answer);
  const { still, month } = answerLines(answer);
  const first = small ? `${big} ${small}` : big;
  const figures = [still && `${still.amount} ${still.words}`, `${month.amount} ${month.words}`].filter(Boolean).join(", ");
  return `${first[0].toUpperCase()}${first.slice(1)}. ${figures}.`;
}

const upfrontKeys = { securityDeposit: "Security deposit", firstMonthRent: "First month’s rent", movingCosts: "Moving costs", furniture: "Furniture & setup" } as const;
const monthlyKeys = {
  rent: "Rent",
  councilTax: "Council tax",
  utilities: "Utilities",
  broadband: "Broadband",
  tvLicence: "TV licence",
  contentsInsurance: "Contents insurance",
  transport: "Transport",
  food: "Food",
} as const;

/** A label as a description reads it, in lower case after the first word ("furniture and setup"). */
const spoken = (label: string) => label.replace(" & ", " and ").toLowerCase().replace("tv", "TV");

/** The moving box: inside, what this move needs before you get the keys, the deposit as its five weeks. */
const box = {
  look: "Look inside the moving box",
  back: "Close the moving box",
  heading: "The rent is the easy part.",
  keys: upfrontKeys,
  /** "Before you get the keys, for a room in Hackney: security deposit £1,067, five weeks’ deposit; …". */
  description: (type: string, district: string, upfront: ReturnType<typeof calculateUpfront>) =>
    `Before you get the keys, for a ${type.toLowerCase()} in ${district}: ${spoken(upfrontKeys.securityDeposit)} ${pounds(upfront.securityDeposit)}, five weeks’ deposit; ${spoken(upfrontKeys.firstMonthRent)} ${pounds(upfront.firstMonthRent)}; ${spoken(upfrontKeys.movingCosts)} ${pounds(upfront.movingCosts)}; ${spoken(upfrontKeys.furniture)} ${pounds(upfront.furniture)}. ${calculator.upfront} ${pounds(upfront.total)}.`,
} as const;

/** The totals scene: a 1-bed in the City of London, just you, its two totals piled to one scale. */
function totals() {
  const { district, type, occupants } = totalsScenario;
  const upfront = calculateUpfront(district, type);
  const monthly = calculateMonthly(district, type, occupants);
  const upfrontRows = (Object.keys(upfrontKeys) as (keyof typeof upfrontKeys)[]).map((key) => ({ label: upfrontKeys[key], amount: upfront[key] }));
  const monthlyRows = (Object.keys(monthlyKeys) as (keyof typeof monthlyKeys)[]).map((key) => ({ label: monthlyKeys[key], amount: monthly[key] }));
  const listed = (rows: readonly { label: string; amount: number }[]) => rows.map(({ label, amount }) => `${spoken(label)} ${pounds(amount)}`).join(", ");
  return {
    caption: "Upfront and monthly totals, kept apart.",
    piles: [
      { label: calculator.upfront, total: upfront.total, rows: upfrontRows },
      { label: calculator.monthly, total: monthly.total, rows: monthlyRows },
    ],
    description: `Upfront and monthly totals, kept apart: ${calculator.types[type]}, City of London, ${calculator.occupants[occupants - 1]}. ${calculator.upfront} ${pounds(upfront.total)}: ${listed(upfrontRows)}. ${calculator.monthly} ${pounds(monthly.total)}: ${listed(monthlyRows)}.`,
  };
}

/** The study's sentences that set the picture: the answer's three kinds, and the two totals kept apart. */
const thresholdSets = {
  apart: "Upfront and monthly stay separate.",
  answers: [
    { phrase: "Move now", pay: 2400, savings: 6000 },
    { phrase: "not yet, and how many months of saving", pay: 2400, savings: 2500 },
    { phrase: "or your income doesn’t cover the monthly costs", pay: 800, savings: 2500 },
  ],
} as const;

const thresholdFinds = {
  /** Press: the deposit in weeks, five in London, then thirteen for three months in Switzerland (S8: the sentence's own words). */
  deposit: { phrase: "five weeks’ deposit in London, or three months’ in Switzerland", said: "Five weeks’ deposit in London, three months’ in Switzerland." },
  /** Hold: Basel's seven areas split into its 19. */
  wohnviertel: "19 Wohnviertel",
  /** Press: the working link below takes the city. */
  cities: { london: "33 London boroughs", zurich: "Zurich’s 12 Kreise", basel: "Basel in seven areas" },
} as const;

/* ---- Argus Risk ---- */

/** "120 × (182.40 − 171.20) × 1.00 = +$1,344": the sum an open number comes from, in Argus's own shapes. */
const sum = (position: Pick<ArgusPosition, "quantity" | "price" | "cost" | "currency">) =>
  `${position.quantity.toLocaleString("en-GB")} × (${position.price.toFixed(2)} − ${position.cost.toFixed(2)}) × ${usdPer[position.currency].toFixed(2)} = ${formatUsd(unrealisedUsd(position))}`;

const argus = {
  object: { look: "Look behind the Argus Risk picture", back: "Turn back the Argus Risk picture" },
  /** Each number's name: "AAPL, +$1,344". */
  number: (symbol: string, value: string) => `${symbol}, ${value}`,
  back: {
    heading: "The maths is plain functions.",
    sum,
    description: (position: ArgusPosition) => `${position.symbol}: ${sum(position)}. ${caseStudyStory.illustrative}.`,
  },
  sets: { event: "Every change is an event.", fresh: "Freshness sits next to the value." },
  finds: { speed: "up to 60 times speed", latency: "under 500 ms" },
} as const;

/* ---- Flowtime ---- */

/** Flowtime's settings, a third to an eighth (its BREAK_RATIO_OPTIONS); a fifth is the default. */
const ratios = [
  [3, "a third"],
  [4, "a quarter"],
  [5, "a fifth"],
  [6, "a sixth"],
  [7, "a seventh"],
  [8, "an eighth"],
] as const;

const breakAt = (focus: number, ratio: number) => breakSeconds(focus * 60, ratio) / 60;

const flowtime = {
  object: { look: "Look behind the Flowtime picture", back: "Turn back the Flowtime picture" },
  back: {
    heading: "The break follows the focus.",
    ratios,
    /** "15 min". */
    minutes: (minutes: number) => `${minutes} min`,
    breakAt,
    description: (focus: number) =>
      `${focus} minutes of focus. The break at each setting, rounded up to the minute: ${ratios.map(([ratio, name]) => `${name}, ${breakAt(focus, ratio)} min`).join("; ")}. A fifth is the default.`,
  },
  /** The sentence that sets the picture to the site's 38-minute session. */
  sets: { follows: "The break follows the focus.", session: 38 },
  finds: { cut: "Twenty-five minutes in", sleep: "A sleeping tab never loses minutes." },
} as const;

export const caseStudyPictures = {
  threshold: { calculator, box, totals: totals(), sets: thresholdSets, finds: thresholdFinds },
  "argus-risk": argus,
  flowtime,
} as const satisfies Record<CaseStudySlug, object>;

/** The study's words a find or a sentence sits on, each of which must be in its prose once. */
function phrases(slug: CaseStudySlug): string[] {
  if (slug === "threshold") {
    const { sets, finds } = caseStudyPictures.threshold;
    return [sets.apart, ...sets.answers.map(({ phrase }) => phrase), finds.deposit.phrase, finds.wohnviertel, ...Object.values(finds.cities)];
  }
  if (slug === "argus-risk") return [...Object.values(argus.sets), ...Object.values(argus.finds)];
  return [flowtime.sets.follows, ...Object.values(flowtime.finds)];
}

/** Problems with the phrases the finds and sentences sit on, as messages: each must be the study's own words, once. */
export function caseStudyPictureProblems(): string[] {
  return (Object.keys(caseStudyPictures) as CaseStudySlug[]).flatMap((slug) => {
    const prose = Object.values(caseStudies[slug].sections)
      .flatMap(({ paragraphs = [], points = [] }) => [...paragraphs, ...points.flatMap(({ lead, text }) => [lead, text])])
      .join("\n");
    return phrases(slug).flatMap((phrase) => (prose.split(phrase).length === 2 ? [] : [`Case study "${slug}": "${phrase}" should be in its prose exactly once`]));
  });
}
