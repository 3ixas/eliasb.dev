/*
 * Work's pictures against their Role stories (Take D 4): the pairs of amounts they draw, whose picture each object
 * turns, and the check that every figure and drawing is its Role story's own fact. verify:copy runs it.
 *
 * Its runtime imports carry a .ts extension, so Node can load it directly as well as Next.
 */
import { measureProblems, sidesOf, type Measure } from "./measure.ts";
import { roleStories } from "./role-stories.ts";
import type { RoleStory, RoleStorySlug } from "./role-story.ts";
import { passRecords } from "./staff-pass.ts";
import { storyText } from "./story.ts";
import { workPictures, type Comparison } from "./work-pictures.ts";

/** A pair of amounts a picture's figure draws, checked against its words and its Role story (`workPictureProblems`). */
export type Pair = Measure & { slug: RoleStorySlug; what: string; value: string };

/** Whose picture an object turns: the employer's short name, as on its pass. */
const subjectOf = (slug: RoleStorySlug) => passRecords[slug].short;

const { latency } = workPictures.joveen;
const { vitals, back } = workPictures.optegra;

/** The pairs the pictures draw to scale, read from the pictures' own amounts and words. */
export const workPairs: readonly Pair[] = [
  { slug: "joveen", what: latency.title, value: `${latency.before.value} → ${latency.after.value}`, unit: "ms", before: { amount: latency.ms.before }, after: { amount: latency.ms.after } },
  { slug: "optegra", what: vitals.title, value: `${vitals.before.split(" ").at(-1)} → ${vitals.after.value}`, unit: "rate", before: { amount: vitals.rate.before }, after: { amount: vitals.rate.after } },
  ...back.changes.map(({ what, value, from, to }): Pair => ({ slug: "optegra", what, value, unit: "change", before: { amount: from }, after: { amount: to } })),
];

/** Each picture's object: what it is (`finds.ts`), whose picture it turns, and its two names. */
export const workObjects = {
  "bnp-paribas": { find: "chip", subject: subjectOf("bnp-paribas") },
  joveen: { find: "stopwatch", subject: subjectOf("joveen") },
  optegra: { find: "eye", subject: subjectOf("optegra") },
} as const;

/** The row of BNP Paribas's scale figure a comparison draws: what it compares and its two amounts. */
export function comparisonRow(story: RoleStory, { row }: Pick<Comparison, "row">) {
  const scale = story.figures?.["what-changed"];
  if (scale?.kind !== "scale") return undefined;
  return scale.rows[row];
}

const numbersIn = (text: string) => text.match(/\d+/g) ?? [];

/**
 * Work's pictures as messages naming what is wrong; empty when every figure and drawing is its Role story's own fact.
 * The figure must be one of BNP Paribas's evidence items; a comparison must name its scale row and say that row's
 * values; a pair's numbers must be in its story, and it must draw the amounts its value states in its unit.
 */
export function workPictureProblems(pictures: typeof workPictures = workPictures, pairs: readonly Pair[] = workPairs, stories: Record<RoleStorySlug, RoleStory> = roleStories): string[] {
  const problems: string[] = [];
  const bnp = stories[pictures.bnp.slug];
  const figure = `${pictures.bnp.figure.value} ${pictures.bnp.figure.label}`;
  if (!bnp.evidence.some((item) => `${item.value} ${item.label}` === figure)) problems.push(`Work: BNP Paribas's figure "${figure}" is not one of its Role story's evidence items.`);
  for (const comparison of pictures.bnp.comparisons) {
    const row = comparisonRow(bnp, comparison);
    if (!row) {
      problems.push(`Work: BNP Paribas's comparison names scale row ${comparison.row}, which its Role story does not have.`);
      continue;
    }
    if (row.what !== comparison.title) problems.push(`Work: comparison ${comparison.row} is titled "${comparison.title}", but its Role story's row is "${row.what}".`);
    for (const [side, bar] of [[comparison.before, row.before], [comparison.after, row.after]] as const) {
      if (!bar.label.includes(side.value)) problems.push(`Work: "${row.what}" writes "${side.value}", which its Role story's figure does not say.`);
    }
  }
  for (const pair of pairs) {
    const story = stories[pair.slug];
    const said = `${storyText(story)} ${story.resume.join(" ")}`;
    const unsaid = numbersIn(pair.value).find((number) => !said.includes(number));
    if (unsaid) problems.push(`Work: ${pair.slug}'s "${pair.what}" says "${unsaid}", which its Role story does not.`);
    problems.push(...measureProblems(`Work: ${pair.slug}'s "${pair.what}"`, pair, sidesOf(pair.value)));
  }
  return problems;
}
