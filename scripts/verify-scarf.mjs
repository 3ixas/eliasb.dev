import assert from "node:assert/strict";
import { createContributionCalendar, unpackContributionActivity } from "../src/components/site/contribution-calendar-model.ts";
import { counted, dayAt, githubLevel, knit, lay, levelAt, middle, needles, newest, onNeedle, reach, stepped } from "../src/components/site/scarf-state.ts";

// GitHub's year as a scarf: which day is where, how far the knitting has got, and which day is under a point.

const DAY = 86_400_000;
/** A year whose last day is this one. */
const ending = (date, length = 365, count = (index) => (index * 7 + 3) % 6) => ({
  start: new Date(Date.parse(`${date}T00:00:00Z`) - (length - 1) * DAY).toISOString().slice(0, 10),
  counts: Array.from({ length }, (_, index) => count(index)),
});

// His year on 17 December 2026, busiest day 119: GitHub's levels, checked against all 369 of its days.
assert.deepEqual([0, 1, 29, 30, 59, 60, 89, 90, 119].map((count) => githubLevel(count, 119)), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
assert.equal(githubLevel(0, 0), 0, "an empty year has no greens");

// 13 December 2026 is a Sunday: today is each weekday in turn, and the year starts on each in turn with it.
for (let weekday = 0; weekday < 7; weekday += 1) {
  const activity = ending(new Date(Date.parse("2026-12-13T00:00:00Z") + weekday * DAY).toISOString().slice(0, 10));
  const year = knit(activity, 900);
  const calendar = createContributionCalendar(unpackContributionActivity(activity));
  assert.equal(year.last, weekday + 1, "the last week is as far as today");
  assert.equal(year.weeks, calendar.weekCount);
  assert.equal(year.before, calendar.startWeekday);
  assert.equal(year.before + year.days.length, (year.weeks - 1) * 7 + year.last, "and the weeks between are whole");
  year.days.forEach((day, index) => {
    assert.equal(day.level, githubLevel(activity.counts[index], Math.max(...activity.counts)), "a day's wool is GitHub's level for it");
    assert.equal(levelAt(year, index + year.before), day.level);
  });
  if (year.before) assert.equal(levelAt(year, 0), 0, "before the year there is nothing");

  // The needles: today's row on the right one, what is left of the week before on the left, whichever day it is.
  const b = 27;
  const { working, resting, step } = needles(year, b);
  assert.ok(working.t > step, "the right needle's point is past today's stitches");
  assert.ok(resting.t < step, "the left needle's is under the first of the rest");
  assert.ok(onNeedle(resting, 3.5 * b) > -b * 1.05, "and it never lies further back than the week it holds");

  for (const across of [true, false]) {
    const lie = { b, across, weeks: year.weeks };
    const today = year.days.length - 1;
    // Every day is found under its own middle, and near its corners.
    for (let day = 0; day <= today; day += 1) {
      const cell = day + year.before;
      for (const [s, t] of [[0.5, 0], [0.2, -0.3], [0.8, 0.3]]) {
        const [x, y] = lay(lie, (Math.floor(cell / 7) + s) * b, ((cell % 7) - 3 + t) * b);
        assert.equal(dayAt(year, lie, today, x, y), day, `day ${day} at ${s}, ${t}`);
      }
    }
    // A point off the cloth, or where nothing is knitted, is still a day: the nearest of those there are.
    assert.equal(dayAt(year, lie, today, -500, middle(lie, 0) - 500), year.before ? 7 - year.before : 0);
    assert.ok(dayAt(year, lie, today, 9999, 9999) <= today);
    assert.equal(dayAt(year, lie, 3, 9999, 0), 3);

    // The knitting only ever grows with the scroll, from the first stitches to today.
    let was = -1;
    for (let at = 0; at <= 1.0001; at += 0.01) {
      const now = newest(year, lie, reach(lie, Math.min(1, at)));
      assert.ok(now >= was);
      was = now;
    }
    assert.equal(was, today, "and ends on today");
  }
}

// The total counts up to GitHub's own, even where the days do not add up to it.
const year = knit(ending("2026-12-17", 365, () => 2), 741);
assert.equal(counted(year, 364), 741);
assert.equal(counted(year, 363), 739);
assert.equal(counted(knit(ending("2026-12-17", 365, () => 2), 700), 0), 0, "and never below nothing");
assert.equal(counted(knit(ending("2026-12-17", 365, () => 0), 0), 100), 0);
assert.equal(knit({ start: "2026-12-17", counts: [] }, 0), null, "no days, no scarf");

// The keys: a day, a week, four weeks, and the ends, along the way the cloth runs.
assert.equal(stepped("ArrowLeft", 100, 364, true), 93);
assert.equal(stepped("ArrowDown", 100, 364, true), 101);
assert.equal(stepped("ArrowUp", 100, 364, false), 93);
assert.equal(stepped("ArrowRight", 100, 364, false), 101);
assert.equal(stepped("ArrowLeft", 3, 364, true), 3, "a week that is not there is no move");
assert.equal(stepped("ArrowUp", 0, 364, true), 0);
assert.deepEqual([stepped("Home", 100, 364, true), stepped("End", 100, 364, true), stepped("PageUp", 10, 364, true), stepped("PageDown", 360, 364, true)], [0, 364, 0, 364]);
assert.equal(stepped("Tab", 100, 364, true), null);

console.log("The scarf: every weekday, its days under the hand, its needles, its count and its keys hold.");
