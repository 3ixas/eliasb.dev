import { createContributionCalendar, unpackContributionActivity, type CompactActivity } from "./contribution-calendar-model.ts";

/*
 * GitHub's year as a scarf still on the needles (calm climb; approved on board 5): where each day is in the cloth, how far
 * the knitting has got, and which day is under a point. No DOM. The cloth is seven blocks across, Sunday to Saturday, and a
 * week to a block's length, so a day's cell is its week's row of seven and its weekday in it. Everything is in the scarf's
 * own directions: s along it, older to newer, and t across it from its middle. Across the window s runs right and t down;
 * down the page s runs down and t right.
 */

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/** A year in the cloth. Its first week may start before the year does, and its last is as far as today. */
export type Year = {
  days: readonly { date: string; count: number; level: number }[];
  /** Cells of the first week that come before the first day. */
  before: number;
  weeks: number;
  /** Days in the last week, up to and with today: the rest of the week before is still on the other needle. */
  last: number;
  total: number;
};

/** GitHub's own level for a day: which quarter of the busiest day's count it falls in, and none for a day with nothing. */
export const githubLevel = (count: number, busiest: number) => (count > 0 ? Math.ceil((4 * count) / busiest) : 0);

export function knit(activity: CompactActivity, total: number): Year | null {
  const calendar = createContributionCalendar(unpackContributionActivity(activity));
  if (!calendar) return null;
  const { days, startWeekday: before, weekCount: weeks } = calendar;
  const busiest = Math.max(...days.map(({ count }) => count));
  return { days: days.map((day) => ({ ...day, level: githubLevel(day.count, busiest) })), before, weeks, last: before + days.length - (weeks - 1) * 7, total };
}

/** The wool in a cell: its day's level, and nothing's where the year has not begun. */
export const levelAt = ({ days, before }: Year, cell: number) => days[cell - before]?.level ?? 0;

/** The total as it stood at the end of a day, ending on GitHub's own whatever the days add up to. */
export function counted({ days, total }: Year, day: number) {
  let later = 0;
  for (let at = day + 1; at < days.length; at += 1) later += days[at].count;
  return Math.max(0, total - later);
}

/** Where the cloth lies: a block's side in px, and which way it runs. */
export type Lie = { b: number; across: boolean; weeks: number };

/** The two low rises it lies over, by how far along it is. */
export function rise({ b, weeks }: Lie, s: number) {
  const x = s / (b * weeks);
  const hump = (at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
  return b * (0.6 * hump(0.265, 0.062) + 0.5 * hump(0.7, 0.075));
}
/** How far its middle drifts from a straight line. */
export function middle(lie: Lie, s: number) {
  const x = s / (lie.b * lie.weeks);
  return lie.b * (lie.across ? 1 : 0.55) * (0.34 * Math.sin(x * 7.4 + 0.5) + 0.13 * Math.sin(x * 15 + 2)) - rise(lie, s) * (lie.across ? 0.5 : 0.25);
}
export const lean = (lie: Lie, s: number) => (middle(lie, s + 2) - middle(lie, s - 2)) / 4;
/** A place in the cloth, s along and t across, where it lies on the ground. */
export const lay = (lie: Lie, s: number, t: number): [number, number] => [s - t * lean(lie, s), middle(lie, s) + t];

/** How much is knitted, in px along the cloth, by how far the scroll has it: never less than the first stitches. */
export const reach = ({ b, weeks, across }: Lie, progress: number) => {
  const full = b * weeks;
  return across ? b * 1.2 + (full - b * 1.2) * progress : Math.max(b * 0.6, full * progress);
};
/** The last day knitted. */
export function newest({ days, before }: Year, { b, weeks }: Lie, along: number) {
  if (along >= weeks * b - 0.5) return days.length - 1;
  return clamp(Math.floor((along / b) * 7) - 1 - before, 0, days.length - 1);
}

/** The day nearest a point on the ground, of those knitted up to `now`. */
export function dayAt({ before }: Year, lie: Lie, now: number, x: number, y: number) {
  const t = y - middle(lie, x);
  const week = clamp(Math.floor((x + t * lean(lie, x)) / lie.b), 0, lie.weeks - 1);
  const day = week * 7 + clamp(Math.floor(t / lie.b + 3.5), 0, 6) - before;
  // Past today, or before the year began, the same weekday a week away is the nearest there is.
  const near = day > now && day - 7 <= now ? day - 7 : day < 0 ? day + 7 : day;
  return clamp(near, 0, now);
}

/** The day a key goes to, by day along the week and by week along the cloth; null for a key that is not the scarf's. */
export function stepped(key: string, from: number, now: number, across: boolean) {
  const week = across ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
  const day = across ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  if (key === "Home") return 0;
  if (key === "End") return now;
  const by = ({ [week[0]]: -7, [week[1]]: 7, [day[0]]: -1, [day[1]]: 1, PageUp: -28, PageDown: 28 } as Record<string, number>)[key];
  if (by === undefined) return null;
  const to = from + by;
  // A week that is not there is no move; four go as far as they can.
  if (Math.abs(by) === 7 && (to < 0 || to > now)) return from;
  return clamp(to, 0, now);
}

/** A needle lying through the stitches: where its point is, s and t from the working row's middle, and how it leans. */
export type Needle = { s: number; t: number; a: number };
/**
 * The two needles by how much of the last week is done: the right one holds today's row up to today, the left one what is
 * left of the week before, its point just short of the stitch that comes next.
 */
export function needles({ last }: Year, b: number, tick = 0): { working: Needle; resting: Needle; step: number } {
  const step = (last - 3.5) * b;
  const tip = step - 0.95 * b;
  return {
    step,
    working: { s: 0.17 * b, t: Math.max(2.75 * b, step + 1.25 * b), a: -0.035 + tick },
    resting: { s: -0.14 * b, t: tip, a: Math.min(0.235, Math.atan((0.71 * b) / Math.max(0.01, 3.5 * b - tip))) - tick * 0.7 },
  };
}
/** Where a needle's middle is along the cloth, as far across as t. */
export const onNeedle = ({ s, t, a }: Needle, at: number) => s + (t - at) * Math.tan(a);
