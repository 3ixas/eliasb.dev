import assert from "node:assert/strict";
import { BEATS, MONTHS, ROWS, monthAt, monthOf, placeOf, width } from "../src/components/site/path-model.ts";
import { pathCopy, pathLines } from "../src/content/stretch/path-copy.ts";
import { roleStories } from "../src/content/stretch/role-stories.ts";

// The homepage's path: its lines start and end when the Role stories say the jobs did, every line leaves one that was
// already there, and the drawing has reached each thing by the time its caption speaks of it.

const line = (name) => pathLines.find((each) => each.name === name) ?? assert.fail(`No line is called ${name}`);
/** "Aug 2024 – Jun 2025" as the drawing's months: from the first of the one to the end of the other. */
const months = (dates) =>
  dates.split(" – ").map((date, end) => (date === "now" ? undefined : Math.round(monthOf(Date.parse(`1 ${date} UTC`))) + end));

const [, marketingEnd] = months(roleStories.optegra.dates);
const [joveen, joveenEnd] = months(roleStories.joveen.dates);
const [bank] = months(roleStories["bnp-paribas"].dates);
assert.equal(line("Marketing").until, joveen, "Marketing gives way when Joveen started");
assert.ok(joveen < marketingEnd, "which was within Optegra's last month");
assert.equal(line("Coding").until, joveenEnd, "The first engineering line ends when Joveen did");
assert.equal(line("Pricing engines").from, bank, "The bank's line starts when the job did");
const marked = Object.fromEntries(pathCopy.marks.map(({ name, at }) => [name, at]));
assert.deepEqual([marked.Joveen, marked["BNP Paribas"]], [joveen, bank], "The names on the whole line stand at the jobs' starts");

for (const { name, from, left } of pathLines.filter(({ left }) => left !== undefined)) {
  assert.ok(pathLines[left].from < from, `${name} leaves a line that had begun`);
  assert.ok(Math.abs(placeOf(line(name), from) - placeOf(pathLines[left], from)) < 1e-9, `${name} starts on the line it leaves`);
}

for (const { dates } of Object.values(roleStories)) {
  for (const [month] of dates.matchAll(/[A-Z][a-z]+(?= \d)/g)) assert.ok(MONTHS.includes(month), `The ruler prints months as the Role stories do (${month})`);
}
assert.ok(MONTHS.every((month) => month.length === 3), "and all in three letters");

const now = monthOf(Date.now());
assert.equal(width(now), pathLines.length, "Every line has its full place by now");
assert.ok(pathCopy.description.includes("ten lines") && pathLines.length === 10, "The description counts the lines");
for (let p = 0.01; p <= 1; p += 0.01) assert.ok(monthAt(p, now) >= monthAt(p - 0.01, now), "The drawing never goes back");
for (const [beat, name] of [[1, "Coding"], [3, "Pricing engines"], [4, "AI workflow"], [5, "Threshold"]]) {
  assert.ok(monthAt(BEATS[beat][1], now) > line(name).from, `${name} has begun before its caption goes`);
}
assert.equal(BEATS.length, pathCopy.beats.length, "A place in the scroll for every caption");
assert.ok(ROWS > BEATS.at(-1)[0] && ROWS < BEATS.at(-1)[1], "The rows stand while their caption does");

console.log(`Path checks passed: ${pathLines.length} lines over ${now.toFixed(1)} months.`);
