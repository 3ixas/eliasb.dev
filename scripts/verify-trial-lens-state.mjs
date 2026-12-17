import assert from "node:assert/strict";
import { BLURS, flip, focusAt, GIVE, lensStart, letGo, letSwing, moveTo, PRINT, put, resting, setStop, shownAt, step, STOPS, swingTo, take } from "../src/components/site/trial-lens-state.ts";
import { workPictures } from "../src/content/stretch/work-pictures.ts";

// Optegra's trial lens (src/components/site/trial-lens-state.ts): its glass, its lever and its two stops.

const reach = { x: [6, PRINT.wide - 6], y: [4, PRINT.high - 4] };

/** Runs the lens on in 60ths of a second until it is still; fails if it never is. */
function settle(lens) {
  const seen = [];
  for (let k = 0; k < 600; k++) {
    if (resting(lens)) return { lens, seen, ms: (k * 1000) / 60 };
    lens = step(lens, 1 / 60);
    seen.push(lens);
  }
  assert.fail("the lens never comes to rest");
}

// It rests on the better of the two rates the copy has, with the page in focus.
assert.ok(resting(lensStart));
assert.equal(lensStart.stop, "after");
assert.equal(focusAt(lensStart.swing), 1);
assert.equal(focusAt(STOPS.before), 0);
// The page sharpens as one picture: each step comes in only over a whole one, all by After and none but the first at Before.
assert.deepEqual(BLURS.map((_, k) => shownAt(0, k)), [1, 0, 0, 0, 0]);
assert.deepEqual(BLURS.map((_, k) => shownAt(1, k)), [1, 1, 1, 1, 1]);
for (let focus = 0; focus <= 1; focus += 0.05) BLURS.forEach((_, k) => k && shownAt(focus, k) > 0 && assert.equal(shownAt(focus, k - 1), 1));
const { before, after, rate } = workPictures.optegra.vitals;
assert.equal(before, `Before ${rate.before}%`);
assert.equal(`${after.name} ${after.value}`, `After ${rate.after}%`);

// The glass never passes where it is sent, and stays within its reach.
{
  const { lens, seen, ms } = settle(moveTo(lensStart, 70, 50, reach));
  assert.deepEqual([lens.x, lens.y], [70, 50]);
  assert.ok(seen.every(({ x, y }) => x <= 70.01 && y <= 50.01));
  assert.ok(ms < 900, `settles in ${ms} ms`);
  const far = settle(moveTo(lensStart, 500, -500, reach)).lens;
  assert.deepEqual([far.x, far.y], [reach.x[1], reach.y[0]]);
}

// Held, it keeps within a hair of the hand; let go while moving, it slides on a little and lies still.
{
  let lens = take(lensStart);
  for (let k = 1; k <= 30; k++) lens = step(moveTo(lens, lensStart.x + k, lensStart.y, reach), 1 / 60);
  assert.ok(lens.to.x - lens.x < 4, `${lens.to.x - lens.x} mm behind the hand`);
  const from = lens.to.x;
  const rested = settle(letGo(lens, reach)).lens;
  assert.ok(rested.x > from && rested.x < from + 8);
  assert.equal(rested.held, false);
}

// The lever rests at a stop from wherever it is let go, and nowhere between.
for (let k = -10; k <= 30; k++) {
  const at = k / 20;
  const { lens } = settle(letSwing(swingTo(lensStart, at)));
  assert.ok(lens.swing === STOPS.before || lens.swing === STOPS.after);
  assert.equal(lens.swing, at < 0.5 ? STOPS.before : STOPS.after);
}
// Under the hand it is where the hand has it, with only a little give past a stop.
assert.equal(swingTo(lensStart, 0.37).swing, 0.37);
for (const at of [-5, -0.1, 1.1, 5]) {
  const { swing } = swingTo(lensStart, at);
  assert.ok(swing > -GIVE && swing < 1 + GIVE);
}
// While a hand has it there is no stop to speak, and a throw carries it over.
assert.equal(swingTo(lensStart, 0.4).stop, null);
assert.equal(letSwing(swingTo(lensStart, 0.4), 2).stop, "after");
// It knocks once at its stop, and only just past it.
{
  const { seen, ms } = settle(setStop(lensStart, "before"));
  const past = Math.min(...seen.map(({ swing }) => swing));
  assert.ok(past < -0.005 && past > -0.12, `passes its stop by ${past}`);
  assert.ok(ms < 900);
}
assert.equal(flip(lensStart).stop, "before");
assert.equal(flip(flip(lensStart)).stop, "after");

// With less motion it is there at once; a slow frame never throws it.
assert.ok(resting(put(moveTo(flip(lensStart), 20, 20, reach))));
assert.ok(Math.abs(step(flip(lensStart), 0.5).swing) < 0.2);

console.log("trial lens: its glass, its lever and its two stops hold.");
