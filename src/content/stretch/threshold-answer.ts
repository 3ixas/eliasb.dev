/*
 * Threshold's calculator and its answer in words (Take D 8), apart from the case studies' other pictures so that what
 * only answers, the homepage's jar, carries no more than this. The words are the Take D copy deck's ("Case studies"),
 * which verify:copy holds both ways through case-study-pictures.ts.
 *
 * No runtime imports beyond the calculation, so Node can load it directly as well as Next.
 */
import { pounds, type Affordability, type PropertyType } from "./threshold-calculator.ts";

const monthWords = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

export const calculator = {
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
