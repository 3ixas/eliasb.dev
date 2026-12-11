/*
 * Things I make's pictures against what they draw (Take D 5): every amount a picture or its back draws is the fact its
 * words say, and that fact is the project's own. verify:copy runs it.
 *
 * Its runtime imports carry a .ts extension, so Node can load it directly as well as Next.
 */
import { projects, type Project } from "../projects.ts";
import { caseStudies } from "./case-studies.ts";
import { breakMinutes, pomodoro } from "./flowtime-break.ts";
import { thingsPictures } from "./things-pictures.ts";

const pounds = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

/**
 * Things I make's pictures as messages naming what is wrong; empty when every drawn amount is its words' and its
 * project's. Threshold's screens and back are its case study's figures and evidence; its jar tops the answer's savings up
 * a month's surplus at a time until what is still needed upfront is covered, as the answer's screenshot says; Flowtime's
 * session takes Flowtime's own break, and its Pomodoro is the case study figure's.
 */
export function thingsPictureProblems(pictures: typeof thingsPictures = thingsPictures, catalogue: readonly Project[] = projects): string[] {
  const problems: string[] = [];
  const { threshold, flowtime } = pictures;

  const evidence = caseStudies.threshold.evidence.map(({ value, label }) => `${value} ${label}`);
  for (const { label, count } of threshold.back.rows) {
    if (!label.startsWith(`${count} `)) problems.push(`Things I make: Threshold's back draws ${count} for "${label}".`);
    if (!evidence.includes(label)) problems.push(`Things I make: Threshold's back says "${label}", which its case study's evidence does not.`);
  }

  const figures: readonly { src: string; alt: string; width: number; height: number }[] = Object.values(caseStudies.threshold.sections).flatMap((section) =>
    "figure" in section && section.figure ? [section.figure] : [],
  );
  for (const { src, alt, width, height } of threshold.screens) {
    if (!figures.some((figure) => figure.src === src && figure.alt === alt && figure.width === width && figure.height === height))
      problems.push(`Things I make: Threshold's screen ${src} is not its case study's figure, word for word.`);
  }

  const { saved, surplus, months, upfront } = threshold.jar;
  if (saved.label !== pounds.format(saved.amount) || surplus.label !== pounds.format(surplus.amount)) problems.push("Things I make: Threshold's jar writes amounts it does not draw.");
  // What is still needed upfront is beyond the savings: the jar fills the surplus until it is covered, and no longer.
  if (months * surplus.amount < upfront || (months - 1) * surplus.amount >= upfront)
    problems.push(`Things I make: Threshold's jar fills ${months} months of surplus, which is not when ${pounds.format(upfront)} upfront is covered.`);
  const answer = catalogue.find(({ slug }) => slug === "threshold")?.screenshot?.alt ?? "";
  for (const amount of [saved.amount, surplus.amount, upfront]) {
    if (!answer.includes(pounds.format(amount))) problems.push(`Things I make: Threshold's jar draws ${pounds.format(amount)}, which its answer does not say.`);
  }

  const { session, back } = flowtime;
  if (breakMinutes(session) !== back.flowtime.rest) problems.push(`Things I make: Flowtime's back gives ${session} minutes a ${back.flowtime.rest}-minute break, not Flowtime's ${breakMinutes(session)}.`);
  if (back.pomodoro.cut !== pomodoro.focus || back.pomodoro.rest !== pomodoro.rest) problems.push("Things I make: Flowtime's back draws a Pomodoro that is not 25 and 5.");
  const said = [back.flowtime.line, back.pomodoro.line, back.mark, back.description].join(" ");
  for (const number of [session, back.flowtime.rest, back.pomodoro.cut, back.pomodoro.rest]) {
    if (!said.includes(String(number))) problems.push(`Things I make: Flowtime's back draws ${number}, which its words do not say.`);
  }
  const shot = catalogue.find(({ slug }) => slug === "flowtime")?.screenshot?.alt ?? "";
  if (!shot.includes(`${session}-minute`) || !shot.includes(`${back.flowtime.rest}-minute`)) problems.push("Things I make: Flowtime's session is not the one its screenshot shows.");
  return problems;
}
