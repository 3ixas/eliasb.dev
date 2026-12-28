import assert from "node:assert/strict";
import { monthOf, placeOf, width } from "../src/components/site/path-model.ts";
import { pathCopy, pathLines } from "../src/content/stretch/path-copy.ts";
import { roleStories } from "../src/content/stretch/role-stories.ts";

// The homepage's path: its lines start and end when the Role stories say the jobs did, and every line leaves one that was
// already there.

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

const now = monthOf(Date.now());
assert.equal(width(now), pathLines.length, "Every line has its full place by now");
assert.ok(pathCopy.description.includes("ten lines") && pathLines.length === 10, "The description counts the lines");

console.log(`Path checks passed: ${pathLines.length} lines over ${now.toFixed(1)} months.`);
