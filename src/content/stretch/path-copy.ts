/*
 * The homepage's path (docs/design/DESIGN.md "The path"): Elias's working life as one line, drawn to scale, that branches
 * with each new thing he took on. Its words and its dates, in their own module so its client code carries nothing else.
 * Copy is from docs/content/redesign-copy.md ("The path"); verify:copy checks it, and verify:path checks the dates
 * against the Role stories.
 */

/** Whose colour a line takes: the job before engineering, the first engineering job, the bank, or his own work. */
export type PathKind = "before" | "joveen" | "bank" | "own";

export type PathLine = {
  name: string;
  kind: PathKind;
  /** When it began, in months from September 2021; the first line began before the drawing does, and is seen from 0. */
  from: number;
  /** The line it left, by its place in this list. */
  left?: number;
  /** When the job ended, if it has. */
  until?: number;
};

/** Top to bottom, as they are drawn. */
export const pathLines: readonly PathLine[] = [
  { name: "Marketing", kind: "before", from: 0, until: 35 },
  { name: "Coding", kind: "joveen", from: 29, until: 46, left: 0 },
  { name: "Pricing engines", kind: "bank", from: 46, left: 1 },
  { name: "AI workflow", kind: "bank", from: 52.5, left: 2 },
  { name: "Digitisation competition", kind: "bank", from: 49.5, left: 2 },
  { name: "Risk Event Tracker", kind: "own", from: 43, left: 1 },
  { name: "Threshold", kind: "own", from: 55.5, left: 5 },
  { name: "Argus Risk", kind: "own", from: 52.9, left: 5 },
  { name: "Flowtime", kind: "own", from: 52, left: 5 },
  { name: "Ask Professor Past", kind: "own", from: 44, left: 5 },
];

export const pathCopy = {
  /** The names over the line. */
  marks: [
    { name: "Marketing", at: 0 },
    { name: "Coding", at: 29 },
    { name: "Joveen", at: 35 },
    { name: "BNP Paribas", at: 46 },
  ],
  description: "A line drawn to scale from September 2021 to now. It is a single line until early 2024, then it branches with each new thing I took on: ten lines by the end.",
} as const;
