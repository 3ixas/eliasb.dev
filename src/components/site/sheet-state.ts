import { SIM, SIM_SCALE, binOf, simulate, statsOf, type Simulation } from "./simulation-model.ts";

/**
 * BNP Paribas's plotter sheet as a thing that answers, with no DOM: a run of a thousand walks from a seed, and how wide
 * the hand on the calliper has opened it. Opening a run scales every move of every walk by the same amount, so a walk's
 * height is always its own distance from today's level times `scale`, and one price and the spread are the model's own
 * (`statsOf`) over the ends that gives. The sheet draws it (plotter-sheet.tsx). scripts/verify-sheet-state.mjs holds its rules.
 */

export type Sheet = { seed: number; scale: number };

/** How many walks a run has. */
export const WALKS = 1000;
/** A new seed for each run Run again asks for, a prime step away from the last. */
const NEXT_SEED = 7919;
/** How far the calliper opens a run either way: as narrow as half its spread, and as wide as the plot still holds. */
export const REACH = { least: 0.5, most: 1.3 } as const;
/** What an arrow key moves it by, and a page key. */
export const STEPS = { small: 0.02, large: 0.1 } as const;

export const sheetStart: Sheet = { seed: SIM.seed, scale: 1 };

const within = (scale: number) => Math.min(REACH.most, Math.max(REACH.least, scale));

/** Opened to a scale, as far as it goes. */
export const openTo = (sheet: Sheet, scale: number): Sheet => (within(scale) === sheet.scale ? sheet : { ...sheet, scale: within(scale) });

/** The next run, at the spread it is open to. */
export const runAgain = (sheet: Sheet): Sheet => ({ ...sheet, seed: (sheet.seed + NEXT_SEED) >>> 0 });

const runs = new Map<number, Simulation>();
/** A seed's thousand walks, worked out once; only the last two are kept. */
export function runOf({ seed }: Pick<Sheet, "seed">): Simulation {
  const kept = runs.get(seed);
  if (kept) return kept;
  const run = simulate(seed, WALKS);
  runs.set(seed, run);
  if (runs.size > 2) runs.delete(runs.keys().next().value!);
  return run;
}

const TODAY = SIM.height / 2;
/** A height in the run's own drawing, opened to `scale`. */
export const opened = (height: number, scale: number) => TODAY + (height - TODAY) * scale;
/**
 * Where a height stands in the plot, 0 at its top to 1 at its foot, today's level in the middle. The plot holds the widest
 * opening as the model's own plot holds a run as it comes, so no opening flattens against an edge.
 */
export const placeOf = (height: number) => 0.5 + (height - TODAY) / (SIM.height * REACH.most);

export type Reading = ReturnType<typeof statsOf> & {
  scale: number;
  /** How many walks end in each band of the plot, top band first; they sum to the walks. */
  bands: readonly number[];
  /** Where in the plot one price, and the 90th and the 10th ends, stand. */
  price: number;
  high: number;
  low: number;
};

/** What the sheet says, opened as far as it is. */
export function read({ seed, scale }: Sheet): Reading {
  const run = runOf({ seed });
  const ends = run.ends.map((end) => opened(end, scale));
  const stats = statsOf({ ends }, WALKS);
  const bands: number[] = Array(SIM.bins).fill(0);
  for (const end of ends) bands[binOf(placeOf(end) * SIM.height)]++;
  // `featured` is the 90th, the 50th and the 10th: the highest price is the smallest height.
  return { ...stats, scale, bands, price: placeOf(stats.meanHeight), high: placeOf(ends[stats.featured[0]]), low: placeOf(ends[stats.featured[2]]) };
}

/** The scale that stands a jaw at `place`, for a jaw that stands at `at` in the run as it comes. */
export const scaleAt = (place: number, at: number) => within((place - 0.5) / (at - 0.5 || 1e-6));

/** A run's spread at a scale, as the slider counts it: in tenths of a per cent. */
export const spreadAt = ({ seed }: Pick<Sheet, "seed">, scale: number) => {
  const { featured } = statsOf(runOf({ seed }), WALKS);
  const { ends } = runOf({ seed });
  return Math.round((1000 * scale * (ends[featured[2]] - ends[featured[0]])) / SIM_SCALE) / 10;
};
