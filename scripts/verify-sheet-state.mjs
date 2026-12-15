import assert from "node:assert/strict";
import { openTo, opened, placeOf, read, REACH, runAgain, runOf, scaleAt, sheetStart, spreadAt, WALKS } from "../src/components/site/sheet-state.ts";
import { SIM, simulate, statsOf } from "../src/components/site/simulation-model.ts";

// BNP Paribas's plotter sheet (src/components/site/sheet-state.ts), on the model's own walks and sums.
const close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, `${why}: ${a} and ${b}`);

// As it comes it is the run the site has always opened with, and says what the model says of it.
const run = simulate(SIM.seed, WALKS);
const start = read(sheetStart);
assert.deepEqual(runOf(sheetStart).ends, run.ends);
for (const key of ["paths", "meanHeight", "change", "spread"]) close(start[key], statsOf(run, WALKS)[key], key);
assert.deepEqual(start.featured, statsOf(run, WALKS).featured);

const seeds = [sheetStart];
while (seeds.length < 12) seeds.push(runAgain(seeds[seeds.length - 1]));
for (const { seed } of seeds) {
  const whole = read({ seed, scale: 1 });
  for (const scale of [REACH.least, 0.73, 1, 1.17, REACH.most]) {
    const said = read({ seed, scale });
    // Every move scaled scales one price's change and the spread by exactly as much, and the same walks stand out.
    close(said.change, whole.change * scale, "one price");
    close(said.spread, whole.spread * scale, "the spread");
    assert.deepEqual(said.featured, whole.featured);
    assert.equal(said.bands.reduce((sum, band) => sum + band, 0), WALKS);
    // The jaws stand at the 90th and the 10th, and setting a jaw there asks for that scale.
    assert.ok(said.high < said.price && said.price < said.low);
    close(scaleAt(said.high, whole.high), scale, "the 90th's jaw");
    close(scaleAt(said.low, whole.low), scale, "the 10th's jaw");
    assert.equal(spreadAt({ seed }, scale), Math.round(said.spread * 1000) / 10);
    // Nothing flattens against the plot's edges: at most one walk in fifty ends past them, opened as far as it goes.
    const past = runOf({ seed }).ends.filter((end) => Math.abs(placeOf(opened(end, scale)) - 0.5) > 0.5).length;
    assert.ok(past <= WALKS / 50, `${past} walks end past the plot at ${scale} from ${seed}`);
  }
}

// It opens as far as it goes and no further, and Run again keeps it open as it is.
assert.equal(openTo(sheetStart, 9).scale, REACH.most);
assert.equal(openTo(sheetStart, 0).scale, REACH.least);
assert.equal(openTo(sheetStart, 1), sheetStart);
const again = runAgain(openTo(sheetStart, 0.8));
assert.equal(again.scale, 0.8);
assert.notEqual(again.seed, sheetStart.seed);
assert.notDeepEqual(runOf(again).ends, run.ends);

console.log("Sheet state checks passed.");
