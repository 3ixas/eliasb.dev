import assert from "node:assert/strict";
import { idle, left, limits, release, restore, RING_MS, save, tick, untilNext, wind } from "../src/components/site/timer-state.ts";

// Flowtime's wind-up timer (src/components/site/timer-state.ts), by a clock this file holds.
const MINUTE = 60_000;
const t0 = 1_000_000;

// Nothing starts until it is wound.
const still = idle(38);
assert.equal(tick(still, t0 + 99 * MINUTE), still);
assert.equal(release(still, t0), still);
assert.equal(untilNext(still, t0), null);

// Wound, it holds whole minutes inside its stops, and does not run until it is let go.
assert.equal(wind(still, 24.6).minutes, 25);
assert.equal(wind(still, 0).minutes, limits.focus.min);
assert.equal(wind(still, 400).minutes, limits.focus.max);
assert.equal(left(wind(still, 25), t0 + MINUTE), 25);

// Let go, it runs by the clock, however rarely it is asked.
const running = release(wind(still, 25), t0);
assert.equal(running.phase, "running");
assert.equal(left(running, t0 + 10 * MINUTE), 15);
assert.equal(tick(running, t0 + 25 * MINUTE - 1), running);
assert.equal(untilNext(running, t0 + 400), 600, "beats fall on its own seconds");
assert.equal(untilNext(running, t0), 1000);

// At nought it rings, once, then offers the break the focus earned, and waits.
const ringing = tick(running, t0 + 25 * MINUTE);
assert.equal(ringing.phase, "ringing");
assert.equal(left(ringing, t0 + 25 * MINUTE), 0);
assert.equal(untilNext(ringing, t0 + 25 * MINUTE), RING_MS);
const offered = tick(ringing, t0 + 25 * MINUTE + RING_MS);
assert.deepEqual(offered, { phase: "idle", kind: "break", minutes: 5, focus: 25 });
assert.equal(tick(offered, t0 + 999 * MINUTE), offered);
assert.deepEqual(tick(running, t0 + 999 * MINUTE), offered, "long past its end, it has rung already");

// The break winds and runs the same way, keeps its focus, then goes back to it.
const rest = release(wind(offered, 4), t0);
assert.deepEqual([rest.kind, rest.minutes, rest.focus], ["break", 4, 25]);
assert.equal(wind(offered, 60).minutes, limits.break.max);
assert.deepEqual(tick(rest, t0 + 4 * MINUTE + RING_MS), idle(25));

// Touched again while it runs, it is wound anew; a focus can be wound over a break.
assert.equal(wind(running, 30).phase, "winding");
assert.deepEqual(wind(rest, 45, "focus"), { phase: "winding", kind: "focus", minutes: 45, focus: 45 });

// Kept for the visit and read back; anything else is ignored.
assert.deepEqual(restore(save(running), t0 + MINUTE), running);
assert.deepEqual(restore(save(running), t0 + 99 * MINUTE), offered);
assert.deepEqual(restore(save(wind(still, 25)), t0), idle(25));
assert.equal(left(restore(save(running), t0 - 60 * MINUTE), t0 - 60 * MINUTE), 25, "a clock set back leaves no more than was wound");
for (const bad of [null, "", "{", "3", "[]", '{"phase":"running","kind":"focus","minutes":25,"focus":25}', '{"phase":"idle","kind":"nap","minutes":5,"focus":25}', '{"phase":"idle","kind":"focus","minutes":900,"focus":900}']) {
  assert.equal(restore(bad, t0), null, `${bad} is not a timer`);
}

console.log("Timer state checks passed.");
