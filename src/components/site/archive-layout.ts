/*
 * How the Work archive lays out its timeline (DESIGN.md "The Work archive"): the projects by year, newest first, each
 * year showing its first four in full and hanging the rest in rows of two or three. No runtime imports, so Node loads it
 * for verify:catalogue as well as Next.
 */
import type { ProjectSlug } from "../../content/projects.ts";

/** Each project's short name, which picks its colours in archive.css (`--c-thr`, `--s-thr`) for its knot and its tile. */
export const archiveKeys = {
  threshold: "thr",
  "argus-risk": "arg",
  flowtime: "flo",
  "home-secretary": "hs",
  "risk-event-tracker": "ret",
  "ask-professor-past": "apl",
} as const satisfies Record<ProjectSlug, string>;

export type ArchiveKey = (typeof archiveKeys)[ProjectSlug];

/** How many of a year's projects show in full before the rest hang in rows. */
export const FULL_PER_YEAR = 4;

export type ArchiveYear<T> = { year: number; entries: T[]; full: T[]; rows: T[][] };

/**
 * The sizes of the rows that hang a year's projects past its first four: threes, with twos where a three would leave one
 * over (2, 3, 2 + 2, 3 + 2, 3 + 3, …). A single one left over is shown in full instead, as a year of one is, since a row
 * of one is no row.
 */
export function rowSizes(rest: number): number[] {
  if (rest < 2) return [];
  const sizes: number[] = [];
  for (let left = rest; left > 0; ) {
    const size = left === 2 || left === 4 ? 2 : 3;
    sizes.push(size);
    left -= size;
  }
  return sizes;
}

/** The projects by year, newest year first, keeping their order within a year; each year's full entries, then its rows. */
export function archiveYears<T extends { year: number }>(entries: readonly T[]): ArchiveYear<T>[] {
  const byYear = new Map<number, T[]>();
  for (const entry of entries) byYear.set(entry.year, [...(byYear.get(entry.year) ?? []), entry]);
  return [...byYear]
    .sort(([a], [b]) => b - a)
    .map(([year, all]) => {
      const sizes = rowSizes(all.length - FULL_PER_YEAR);
      const shown = sizes.length ? FULL_PER_YEAR : all.length;
      let start = shown;
      const rows = sizes.map((size) => all.slice(start, (start += size)));
      return { year, entries: all, full: all.slice(0, shown), rows };
    });
}
