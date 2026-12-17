/*
 * Which visitor this is (calm climb): the number a browser keeps, and how it is said. No DOM and no server in it, because
 * both sides read it: the route that counts (app/api/visitor/route.ts) and the pass that says it (guest-pass.tsx).
 */

/** A count of visitors: a whole number from 1. Anything else, whoever sent it, is no number. */
export const counted = (value: unknown): number | null => (typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null);

const SUFFIX = ["th", "st", "nd", "rd"] as const;

/** 1st, 2nd, 3rd, 4th, 11th, 21st, 111th, 1,204th. */
export function ordinal(number: number): string {
  const teen = number % 100 >= 11 && number % 100 <= 13;
  return `${String(number).replace(/\B(?=(\d{3})+$)/g, ",")}${(!teen && SUFFIX[number % 10]) || "th"}`;
}
