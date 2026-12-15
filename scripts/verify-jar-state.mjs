import assert from "node:assert/strict";
import { choose, districtAt, handfuls, jarStart, pile, read, restore, save, turnTo } from "../src/components/site/jar-state.ts";
import { answerSaid } from "../src/content/stretch/threshold-answer.ts";
import { calculatorDistricts, propertyTypes, thresholdAnswer, thresholdScenario } from "../src/content/stretch/threshold-calculator.ts";
import { thresholdCities } from "../src/content/stretch/threshold-link.ts";

// Threshold's savings jar (src/components/site/jar-state.ts), on the product's own calculation.
const amounts = (jar) => read(jar).notes.map(({ amount }) => amount);

// It stands at a room in Lambeth on the site's own scenario: £2,500, then £1,564 a month, twice.
assert.deepEqual({ ...jarStart, district: "hackney" }, thresholdScenario);
assert.equal(answerSaid(read(jarStart).answer), "Two months until you can move in. £2,553 still needed upfront, £1,564 monthly surplus.");
assert.deepEqual(amounts(jarStart), ["£2,500", "£1,564", "£1,564"]);
// Hackney's two of £1,496 are 25p short of what is still needed, so there the product says three.
assert.deepEqual(amounts(thresholdScenario), ["£2,500", "£1,496", "£1,496", "£1,496"]);
assert.equal(read(jarStart).lid, "on");

// The lid's places are the link's districts, in the product's order, and it goes round.
assert.deepEqual(thresholdCities.find(({ id }) => id === "london").districts.map(([id]) => id), calculatorDistricts);
assert.equal(calculatorDistricts.length, 33);
assert.equal(turnTo(jarStart, districtAt(jarStart)), jarStart);
assert.equal(turnTo(jarStart, -1).district, calculatorDistricts[32]);
assert.equal(turnTo(jarStart, 33).district, calculatorDistricts[0]);
assert.equal(turnTo(jarStart, 70).district, calculatorDistricts[4]);
assert.equal(choose(jarStart, "room"), jarStart);

// Every district and type: one note saved, then exactly the months the calculation says, and never one the income cannot save.
const reached = new Set();
for (const district of calculatorDistricts) {
  for (const type of propertyTypes) {
    const jar = { ...jarStart, district, type };
    const { answer, notes, lid } = read(jar);
    assert.deepEqual(answer, thresholdAnswer(jar).affordability);
    assert.equal(notes.length, 1 + (answer.status === "saving" ? answer.months : 0));
    assert.equal(lid, "on");
    reached.add(answer.status);
  }
}
assert.deepEqual([...reached].sort(), ["saving", "short"], "the site's pay and savings reach both");

// Enough already: no month's note, and the lid is off. Not enough income: no month's note, and the lid stays on.
assert.deepEqual([amounts({ ...jarStart, savings: 6000 }), read({ ...jarStart, savings: 6000 }).lid], [["£6,000"], "off"]);
assert.deepEqual([amounts({ ...jarStart, pay: 800 }), read({ ...jarStart, pay: 800 }).lid], [["£2,500"], "on"]);

// However many there are, they stay inside the jar, in order, and come out in no more than eight handfuls.
for (const notes of [1, 2, 3, 8, 9, 15, 33, 41, 200]) {
  const feet = pile(notes, { apart: 17, most: 84 });
  assert.equal(feet.length, notes);
  assert.ok(feet.every((foot, k) => foot <= 84 + 1e-9 && (k === 0 || foot > feet[k - 1])), `${notes} notes`);
  const held = handfuls(notes, 8);
  assert.equal(held.length, notes);
  assert.ok(Math.max(...held) <= 7 && held.every((hand, k) => k === 0 || hand - held[k - 1] <= 1));
  assert.equal(held.filter((hand) => hand === 0).length, 1);
}

// Kept for the visit and read back; anything else is ignored.
const kept = choose(turnTo(jarStart, 9), "3bed");
assert.deepEqual(restore(save(kept)), kept);
for (const bad of [null, "", "{", "3", "[]", JSON.stringify({ ...kept, district: "atlantis" }), JSON.stringify({ ...kept, type: "castle" }), JSON.stringify({ ...kept, pay: -1 }), JSON.stringify({ ...kept, occupants: 9 })]) {
  assert.equal(restore(bad), null, `${bad} is not a jar`);
}

console.log("Jar state checks passed.");
