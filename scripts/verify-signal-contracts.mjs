import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  bookFromGoodreads,
  datesForWindow,
  filmFromLetterboxd,
  contributionDaysFromProfile,
  mapContributionDays,
  latestRepository,
} from "../src/integrations/signal-mappers.ts";
import { ACTIVITY_DAYS } from "../src/integrations/activity-days.ts";
import { londonWeekday } from "../src/integrations/london-time.ts";
import { bookFromGoodreadsWidget } from "../src/integrations/goodreads-widget.ts";
import { integrationConfig } from "../src/content/integration-config.ts";
import { asOfDate, pinStatus, staleAfterDays } from "../src/integrations/pin-rules.ts";
import { filmLine } from "../src/content/stretch/film-line.ts";
import { nowMakingEntry } from "../src/content/stretch/off-the-clock.ts";
import {
  contributionLevel,
  createContributionCalendar,
  formatContributionDate,
  packContributionActivity,
  unpackContributionActivity,
} from "../src/components/site/contribution-calendar-model.ts";

const now = new Date("2026-09-16T12:00:00.000Z");
// The book and film are live only: there are no saved copies to fall back on.

// Goodreads: the series suffix comes off, and the shelf date is the start date.
assert.deepEqual(
  bookFromGoodreads({
    title: "Dark Age (Red Rising Saga, #5)",
    author: "Pierce Brown",
    dateAdded: "Mon, 14 Sep 2026 03:52:45 -0700",
    coverUrl: "https://i.gr-assets.com/cover.jpg",
  }),
  { title: "Dark Age", author: "Pierce Brown", startedAt: "2026-09-14T10:52:45.000Z", coverUrl: "https://i.gr-assets.com/cover.jpg" },
);
assert.equal(bookFromGoodreads({ title: "Dark Age", author: "Pierce Brown", dateAdded: "not a date" }).startedAt, null);
assert.equal(bookFromGoodreads({ title: "Dark Age", author: "Pierce Brown" }).coverUrl, null);
assert.equal(bookFromGoodreads({ title: "Dark Age" }), null);
assert.equal(bookFromGoodreads({ author: "Pierce Brown" }), null);

// Goodreads' widget: a script that assigns the shelf's HTML to widget_code.
const widgetScript = (body) => `  var widget_code = '${body}';\n  document.write(widget_code);`;
const widgetBook = `  <div class=\\"gr_custom_container_\\">\\n    <div class=\\"gr_custom_each_container_\\">\\n <div class=\\"gr_custom_book_container_\\">\\n <a title=\\"Dark Age (Red Rising Saga, #5)\\" href=\\"https:\\/\\/www.goodreads.com\\/review\\/show\\/1\\"><img alt=\\"Dark Age\\" border=\\"0\\" src=\\"https:\\/\\/i.gr-assets.com\\/images\\/S\\/books\\/29226553._SY75_.jpg\\" \\/><\\/a>\\n <\\/div>\\n <div class=\\"gr_custom_title_\\">\\n <a rel=\\"nofollow\\" href=\\"https:\\/\\/x\\">Dark Age<\\/a>\\n <\\/div>\\n <div class=\\"gr_custom_author_\\">\\n by <a rel=\\"nofollow\\" href=\\"https:\\/\\/y\\">Pierce Brown<\\/a>\\n <\\/div>\\n <\\/div>\\n <\\/div>`;
assert.deepEqual(bookFromGoodreadsWidget(widgetScript(widgetBook)), {
  title: "Dark Age",
  author: "Pierce Brown",
  startedAt: null,
  coverUrl: "https://i.gr-assets.com/images/S/books/29226553._SX300_.jpg",
});
assert.equal(bookFromGoodreadsWidget(widgetScript('  <div class=\\"gr_custom_container_\\">\\n <\\/div>')), null, "An empty shelf is no book");
assert.throws(() => bookFromGoodreadsWidget("<html>Page not found</html>"), /other than its widget/);
assert.throws(() => bookFromGoodreadsWidget(widgetScript("not the shelf")), /other than its widget/);

// Letterboxd: half-star ratings and the diary date, or nothing where they're missing or malformed.
const letterboxdProfile = "https://letterboxd.com/3lxas/";
assert.deepEqual(
  filmFromLetterboxd(
    { title: "The Invite", year: "2026", rating: "4.0", watchedDate: "2026-09-14", posterUrl: "https://a.ltrbxd.com/p.jpg", href: "https://letterboxd.com/3lxas/film/the-invite/" },
    letterboxdProfile,
  ),
  { title: "The Invite", year: "2026", rating: 4, watchedOn: "2026-09-14", posterUrl: "https://a.ltrbxd.com/p.jpg", href: "https://letterboxd.com/3lxas/film/the-invite/" },
);
const sparseFilm = filmFromLetterboxd({ title: "Unrated", rating: "", watchedDate: "14 Sept" }, letterboxdProfile);
assert.deepEqual(sparseFilm, { title: "Unrated", year: null, rating: null, watchedOn: null, posterUrl: null, href: letterboxdProfile });
assert.equal(filmFromLetterboxd({ title: "Odd", rating: "7" }, letterboxdProfile).rating, null);
assert.equal(filmFromLetterboxd({ title: "Half", rating: "0.5" }, letterboxdProfile).rating, 0.5);
assert.equal(filmFromLetterboxd({ title: " " }, letterboxdProfile), null);

// The ticket's line, shown and spoken.
const watched = { short: "14 Sept", long: "14 September" };
assert.deepEqual(filmLine(watched, 4), { dated: "Watched 14\u00a0Sept", stars: "★★★★", spoken: "Watched 14 September, rated 4 out of 5" });
assert.deepEqual(filmLine(watched, 4.5), { dated: "Watched 14\u00a0Sept", stars: "★★★★½", spoken: "Watched 14 September, rated 4.5 out of 5" });
assert.deepEqual(filmLine(watched, null), { dated: "Watched 14\u00a0Sept", stars: null, spoken: "Watched 14 September" });
assert.equal(filmLine({ short: "9 Oct", long: "9 October" }, 3.5, "Last watched").dated, "Last watched 9\u00a0Oct", "The date never splits across lines");
assert.deepEqual(filmLine(null, 3), { dated: null, stars: "★★★", spoken: "Rated 3 out of 5" });
assert.equal(filmLine(null, null), null);

// The fantasy, Sleeper and Spotify sources are gone, so no config for them is left.
assert.deepEqual(Object.keys(integrationConfig).sort(), ["github", "goodreads", "letterboxd"], "Only the live integrations keep configuration");

// Simulate a browser with different locale data. Calendar HTML must not depend
// on Intl at either render, otherwise React can replace the page during hydration.
const originalDateTimeFormat = Intl.DateTimeFormat;
try {
  Intl.DateTimeFormat = function () { throw new Error("Runtime locale formatting must not enter the calendar render"); };
  assert.equal(formatContributionDate("2025-09-28", { month: "short" }), "28 Sep 2025");
  assert.equal(formatContributionDate("2025-09-28", { month: "short", weekday: "short" }), "Sun, 28 Sep 2025");
  assert.equal(formatContributionDate("2025-09-28", { weekday: "long" }), "Sunday, 28 September 2025");
  assert.equal(createContributionCalendar([{ date: "2025-09-28", count: 0 }]).monthLabels[0].label, "Sep");
} finally {
  Intl.DateTimeFormat = originalDateTimeFormat;
}

assert.equal(ACTIVITY_DAYS, 365);
assert.deepEqual(
  contributionDaysFromProfile(`<td tabindex="0" data-date="2026-09-14" id="day-0-1" data-level="0" class="ContributionCalendar-day"></td><td tabindex="0" data-date="2026-09-15" id="day-0-2" data-level="4"></td>
  <tool-tip id="t1" for="day-0-1" class="sr-only">No contributions on September 14th.</tool-tip><tool-tip id="t2" for="day-0-2">1,024 contributions on September 15th.</tool-tip>`),
  [{ date: "2026-09-14", contributionCount: 0 }, { date: "2026-09-15", contributionCount: 1024 }],
  "The public profile's calendar reads as days",
);
const contributionDays = datesForWindow(ACTIVITY_DAYS, now).map((day, index) => ({
  ...day,
  count: index === 100 ? 4 : day.count,
}));
const contributionCalendar = createContributionCalendar(contributionDays);
assert.ok(contributionCalendar);
assert.equal(contributionCalendar.days.length, 365);
assert.equal(contributionCalendar.weekCount, 53);
assert.equal(contributionCalendar.rows.flat().filter(Boolean).length, 365);
assert.equal(contributionCalendar.days[0].date, "2025-09-17");
assert.equal(contributionCalendar.days.at(-1)?.date, "2026-09-16");
assert.equal(contributionCalendar.rows.flat().find((day) => day?.count === 4)?.date, contributionDays[100].date);
assert.ok(contributionCalendar.monthLabels.length >= 12);
const labelEndByRow = new Map();
for (const { column, row, span } of contributionCalendar.monthLabels) {
  assert.ok(column >= (labelEndByRow.get(row) ?? 0), "Month labels on each row should not overlap");
  assert.ok(column + span <= contributionCalendar.weekCount, "Month labels should fit within the year grid");
  labelEndByRow.set(row, column + span);
}
// Every label sits on one row in every window, so the axis never drops a month a line below the rest. A leading
// partial month with no room for its label before the next month's is left unlabelled, as GitHub's own graph does.
for (let offset = 0; offset < 366; offset += 1) {
  const end = new Date(Date.UTC(2026, 0, 1 + offset, 12));
  const calendar = createContributionCalendar(datesForWindow(ACTIVITY_DAYS, end));
  assert.ok(calendar);
  let labelEnd = 0;
  for (const { column, row, span, label } of calendar.monthLabels) {
    assert.equal(row, 0, `Month label ${label} must stay on row 0 in the window ending ${end.toISOString().slice(0, 10)}`);
    assert.ok(column >= labelEnd, `Month label ${label} overlaps the one before it`);
    assert.ok(column + span <= calendar.weekCount, `Month label ${label} runs past the grid`);
    labelEnd = column + span;
  }
}
const lateMonthStart = createContributionCalendar(datesForWindow(ACTIVITY_DAYS, new Date("2026-11-25T12:00:00.000Z")));
assert.ok(lateMonthStart);
assert.equal(lateMonthStart.days[0].date, "2025-11-26");
assert.deepEqual(lateMonthStart.monthLabels.slice(0, 2).map(({ label }) => label), ["Dec", "Jan"], "A leading November with no room for its label is left unlabelled");
assert.deepEqual(contributionCalendar.monthLabels.slice(0, 2).map(({ label }) => label), ["Sep", "Oct"], "A leading month with room for its label keeps it");
assert.equal(createContributionCalendar([]), null);

// Compact activity round-trips consecutive UTC days (including leap days and year boundaries) and rejects gaps.
const packedYear = packContributionActivity(contributionDays);
assert.ok(packedYear);
assert.equal(packedYear.start, "2025-09-17");
assert.equal(packedYear.counts.length, ACTIVITY_DAYS);
assert.deepEqual(unpackContributionActivity(packedYear), contributionDays);
const leapDays = [
  { date: "2024-02-28", count: 2 },
  { date: "2024-02-29", count: 5 },
  { date: "2024-03-01", count: 0 },
];
assert.deepEqual(unpackContributionActivity(packContributionActivity(leapDays)), leapDays);
const yearBoundary = [
  { date: "2025-12-31", count: 3 },
  { date: "2026-01-01", count: 1 },
];
assert.deepEqual(unpackContributionActivity(packContributionActivity(yearBoundary)), yearBoundary);
assert.equal(packContributionActivity([]), null);
assert.throws(
  () => packContributionActivity([{ date: "2026-01-01", count: 1 }, { date: "2026-01-03", count: 2 }]),
  /Expected consecutive UTC contribution day/,
);

// The plan's "today" is the day in London, Monday (0) to Sunday (6), through BST and GMT.
assert.equal(londonWeekday(new Date("2026-10-04T22:59:00Z")), 6, "Sunday 23:59 BST");
assert.equal(londonWeekday(new Date("2026-10-04T23:00:00Z")), 0, "Monday 00:00 BST, while it's still Sunday in UTC");
assert.equal(londonWeekday(new Date("2026-10-03T12:00:00Z")), 5, "Saturday");
assert.equal(londonWeekday(new Date("2026-11-01T23:30:00Z")), 6, "Sunday 23:30 GMT, after the clocks went back");
assert.equal(londonWeekday(new Date("2026-11-02T00:00:00Z")), 0, "Monday 00:00 GMT");

assert.deepEqual(
  mapContributionDays(
    [{ date: "2026-09-15", contributionCount: 4 }],
    3,
    now,
  ),
  [
    { date: "2026-09-14", count: 0 },
    { date: "2026-09-15", count: 4 },
    { date: "2026-09-16", count: 0 },
  ],
);

const quietYear = datesForWindow(ACTIVITY_DAYS, new Date("2026-10-02T12:00:00Z")).map(({ date }) => ({ date, count: 0 }));
// Month labels are written by the site, the same in every locale.
assert.deepEqual([0, 1, 2, 3, 4, 40].map(contributionLevel), [0, 1, 2, 3, 4, 4]);
assert.deepEqual(createContributionCalendar(quietYear).monthLabels.map(({ label }) => label).filter((label) => /^(Jun|Jul)$/.test(label)), ["Jun", "Jul"]);

// Making: my latest public repository, or nothing.
const repositories = [
  { name: "3ixas", html_url: "https://github.com/3ixas/3ixas", pushed_at: "2026-10-04T00:00:00Z" },
  { name: "a-fork", html_url: "https://github.com/3ixas/a-fork", pushed_at: "2026-10-03T12:00:00Z", fork: true },
  { name: "old-thing", html_url: "https://github.com/3ixas/old-thing", pushed_at: "2026-10-03T11:00:00Z", archived: true },
  { name: "personal-portfolio-v1", html_url: "https://github.com/3ixas/personal-portfolio-v1", pushed_at: "2026-10-03T08:00:00Z" },
  { name: "eliasb.dev", description: "  The site  ", html_url: "https://github.com/3ixas/eliasb.dev", pushed_at: "2026-10-03T05:36:51Z" },
];
assert.deepEqual(latestRepository(repositories, "3ixas"), {
  name: "eliasb.dev", description: "The site", href: "https://github.com/3ixas/eliasb.dev", pushedAt: "2026-10-03T05:36:51Z",
}, "The profile repository, forks, archives and personal-portfolio-v1 are skipped");
assert.equal(latestRepository([{ name: "x", description: "", html_url: "https://github.com/3ixas/x", pushed_at: "2026-01-01T00:00:00Z" }], "3ixas").description, null);
assert.equal(latestRepository([], "3ixas"), null);
const repo = latestRepository(repositories, "3ixas");
const siteProjects = [
  { name: "Threshold", outcome: "A clearer view of what moving could cost.", links: { caseStudy: "/things-i-make/threshold", code: "https://github.com/3ixas/Threshold" } },
  { name: "Tracker", outcome: "Event risk, tracked.", links: { code: "https://github.com/3ixas/tracker" } },
];
assert.deepEqual(nowMakingEntry(repo, siteProjects), { name: "eliasb.dev", description: "The site", href: "https://github.com/3ixas/eliasb.dev", internal: false }, "A repository that is not a project keeps its name and description");
assert.deepEqual(
  nowMakingEntry({ name: "threshold", description: "x", href: "https://github.com/3ixas/threshold" }, siteProjects),
  { name: "Threshold", description: "A clearer view of what moving could cost.", href: "/things-i-make/threshold", internal: true },
  "A project with a case study links to it, matched on its code link regardless of case, and shows the project's own line",
);
assert.deepEqual(
  nowMakingEntry({ name: "tracker", description: "x", href: "https://github.com/3ixas/tracker" }, siteProjects),
  { name: "Tracker", description: "Event risk, tracked.", href: "https://github.com/3ixas/tracker", internal: false },
  "A project without a case study links to GitHub and shows the project's own line",
);
assert.equal(nowMakingEntry(null, siteProjects), null, "With no repository there is nothing to show");

// The running photo carries no embedded metadata: its WebP has image data only, no EXIF or XMP.
const runningPhoto = readFileSync(new URL("../public/signals/running-central-london.webp", import.meta.url));
const webpChunks = [];
for (let offset = 12; offset + 8 <= runningPhoto.length; offset += 8 + runningPhoto.readUInt32LE(offset + 4) + (runningPhoto.readUInt32LE(offset + 4) % 2)) {
  webpChunks.push(runningPhoto.toString("ascii", offset, offset + 4));
}
assert.equal(runningPhoto.toString("ascii", 8, 12), "WEBP");
assert.deepEqual(webpChunks.filter((chunk) => ["EXIF", "XMP ", "ICCP"].includes(chunk)), [], "The running photo must not carry EXIF, XMP, or a colour profile");

// Pin rules: nothing current is removed; saved data past its pin's limit is stale.
const pinNow = new Date("2026-10-02T12:00:00.000Z");
const daysAgo = (days) => new Date(pinNow.getTime() - days * 86_400_000).toISOString();
assert.deepEqual(pinStatus("reading", { state: "unavailable", updatedAt: null }, pinNow), { kind: "removed" });
assert.deepEqual(pinStatus("github", { state: "live", updatedAt: daysAgo(3) }, pinNow), { kind: "current" });
assert.deepEqual(pinStatus("github", { state: "live", updatedAt: daysAgo(10) }, pinNow), {
  kind: "stale",
  asOf: { iso: daysAgo(10), short: "22 Sep", long: "22 September" },
});
assert.equal(pinStatus("github", { state: "live", updatedAt: daysAgo(4) }, pinNow).kind, "stale");
assert.equal(pinStatus("github", { state: "live", updatedAt: daysAgo(2) }, pinNow).kind, "current");
assert.equal(pinStatus("reading", { state: "live", updatedAt: daysAgo(61) }, pinNow).kind, "stale");
assert.equal(pinStatus("film", { state: "live", updatedAt: daysAgo(59) }, pinNow).kind, "current");
// Authored, curated, and never-stale pins stay current however old they are.
for (const key of ["making"]) {
  assert.equal(staleAfterDays[key], null);
  assert.equal(pinStatus(key, { state: "live", updatedAt: daysAgo(400) }, pinNow).kind, "current");
}
assert.equal(pinStatus("github", { state: "curated", updatedAt: daysAgo(400) }, pinNow).kind, "current");
assert.equal(pinStatus("github", { state: "live", updatedAt: null }, pinNow).kind, "current");
assert.equal(pinStatus("github", { state: "live", updatedAt: "not a date" }, pinNow).kind, "current");
// "As of" dates are London days, the same in every locale.
assert.deepEqual(asOfDate(new Date("2026-03-01T00:30:00.000Z")), { iso: "2026-03-01T00:30:00.000Z", short: "1 Mar", long: "1 March" });
assert.equal(asOfDate(new Date("2026-06-30T23:30:00.000Z")).short, "1 Jul");
assert.equal(asOfDate(new Date("2026-09-12T09:00:00.000Z")).short, "12 Sep");

console.log("Signal contract checks passed.");
