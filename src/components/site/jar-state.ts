import { calculatorDistricts, pounds, propertyTypes, thresholdAnswer, thresholdScenario, type Affordability, type PropertyType, type Scenario } from "../../content/stretch/threshold-calculator.ts";

/**
 * Threshold's savings jar as a thing that answers, with no DOM: one scenario, its district turned to by the lid and its
 * property type chosen, and the notes that answer is worth, all from the product's own calculation
 * (threshold-calculator.ts). The drawn jar reads it (glass-jar.tsx). scripts/verify-jar-state.mjs holds its rules.
 */

export type Jar = Scenario;

/** Where the jar stands until it is touched: the site's own scenario, a borough along from the case study's and the Résumé's. */
export const jarStart: Jar = { ...thresholdScenario, district: "lambeth" };

const count = calculatorDistricts.length;

/** Where the lid is: its district's place round it, from nought. */
export const districtAt = ({ district }: Jar) => calculatorDistricts.indexOf(district);

/** The lid turned to a district's place. It goes round and round, so one past the last is the first. */
export function turnTo(jar: Jar, place: number): Jar {
  const at = ((Math.round(place) % count) + count) % count;
  return at === districtAt(jar) ? jar : { ...jar, district: calculatorDistricts[at] };
}

export const choose = (jar: Jar, type: PropertyType): Jar => (type === jar.type ? jar : { ...jar, type });

/** One note: what is saved, or one month's surplus. */
export type Note = { of: "saved" | "month"; amount: string };

export type Reading = {
  answer: Affordability;
  /** What is saved, then a note for each month still needed: none when it is enough already, or when nothing is left over. */
  notes: readonly Note[];
  /** The lid is on, unless there is nothing more to save for. */
  lid: "on" | "off";
};

export function read(jar: Jar): Reading {
  const { affordability: answer } = thresholdAnswer(jar);
  const months = answer.status === "saving" ? answer.months : 0;
  return {
    answer,
    notes: [{ of: "saved", amount: pounds(jar.savings) }, ...Array.from({ length: months }, (): Note => ({ of: "month", amount: pounds(answer.surplus) }))],
    lid: answer.status === "now" ? "off" : "on",
  };
}

/** How far up the jar each note's foot stands, in the jar's millimetres: one above another, closer together the more there are, and never past `most`. */
export function pile(notes: number, { apart, most }: { apart: number; most: number }): number[] {
  const rest = notes > 2 ? Math.min(apart, (most - apart) / (notes - 2)) : apart;
  return Array.from({ length: notes }, (_, k) => (k === 0 ? 0 : apart + (k - 1) * rest));
}

/** The notes taken out in at most `most` handfuls: which one each note is in. What is saved is always one of its own. */
export function handfuls(notes: number, most: number): number[] {
  const each = Math.ceil((notes - 1) / (most - 1));
  return Array.from({ length: notes }, (_, k) => (k === 0 ? 0 : 1 + Math.floor((k - 1) / each)));
}

export const save = (jar: Jar): string => JSON.stringify(jar);

/** Reads a kept jar back; null for anything that is not one. */
export function restore(kept: string | null): Jar | null {
  let found: Partial<Record<string, unknown>> | null;
  try {
    found = JSON.parse(kept ?? "null");
  } catch {
    return null;
  }
  if (!found || typeof found !== "object") return null;
  const { district, type, occupants, pay, savings } = found;
  const amount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 99_999;
  if (typeof district !== "string" || !calculatorDistricts.includes(district)) return null;
  if (!propertyTypes.includes(type as PropertyType) || !amount(pay) || !amount(savings)) return null;
  if (occupants !== 1 && occupants !== 2 && occupants !== 3 && occupants !== 4) return null;
  return { district, type: type as PropertyType, occupants, pay, savings };
}
