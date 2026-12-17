import assert from "node:assert/strict";
import { printSize, spineSize } from "../src/components/site/cover-lettering.ts";
import { BEAM_DOWN, buildStill, pinning, THINGS } from "../src/components/site/still-life-build.ts";
import { landed, nextLeaf, padStart, pulled, shownFact, tear } from "../src/components/site/tear-off-state.ts";
import { choose, cord, DAYS, drag, holeAt, LIFT, liftAt, LIFTS, nearest, pinned, plateTop, release, run, stackAt, stackRests, take } from "../src/components/site/weight-stack-state.ts";

// Off the clock's still life: the weight stack's pin and lift, the calendar's leaves, and how the scroll sets it all down.

/* ---- The weight stack ---- */

const rest = (stack) => {
  const seen = [];
  for (let n = 0; n < 1000 && !stackRests(stack); n += 1) seen.push((stack = run(stack, 1000 / 60)));
  assert.ok(stackRests(stack), "the stack comes to rest");
  return { stack, seen };
};

for (let day = 0; day < DAYS; day += 1) {
  assert.equal(nearest(holeAt(day)), day);
  assert.equal(nearest(holeAt(day) + 20), day, "the pin goes into the nearer plate");
}
assert.deepEqual([nearest(-500), nearest(5000)], [0, DAYS - 1], "and never past the first or the last");

// A plate pressed: the pin is drawn, taken along and pushed in before anything is lifted, and it all ends at rest there.
for (const [from, to] of [[3, 0], [0, 6], [2, 3], [4, 4]]) {
  const { stack, seen } = rest(choose(stackAt(from), to));
  assert.deepEqual(stack, stackAt(to), `${from} to ${to} ends at rest`);
  assert.ok(Math.max(...seen.map(({ lift }) => lift)) > LIFT * 0.98, `${from} to ${to} goes up`);
  assert.ok(seen.every(({ lift, pull }) => lift === 0 || pull === 0), `${from} to ${to}: nothing is lifted with the pin out`);
  assert.equal(seen[0].says, from, "the words wait for the pin");
}
// Chosen again in the air: what is up comes down with the pin, and never jumps.
let up = choose(stackAt(1), 1);
while (up.lift < 20) up = run(up, 16);
const changed = run(choose(up, 5), 16);
assert.ok(Math.abs(changed.lift - up.lift) < 2 && Math.abs(changed.pin - up.pin) < 2);
assert.deepEqual(rest(changed).stack, stackAt(5));

// The pin in the hand: a press puts it back, a pull takes it along and says the plate beside it, inside the stack's ends.
const held = take(stackAt(3));
assert.deepEqual(rest(release(drag(held, 2))).stack, stackAt(3));
const pulledDown = drag(held, 80);
assert.deepEqual([pulledDown.pull, pulledDown.says], [1, 5]);
assert.equal(drag(held, 5000).pin, holeAt(DAYS - 1));
assert.deepEqual(rest(release(pulledDown)).stack, stackAt(5));
assert.equal(drag(stackAt(3), 80).pin, holeAt(3), "a pin nobody holds stays");

// The lift has no step in it, and ends on the ground.
for (let t = 0; t < LIFTS; t += 4) assert.ok(Math.abs(liftAt(t + 4) - liftAt(t)) < 1.1, `the lift steps at ${t}`);
assert.deepEqual([liftAt(0), liftAt(LIFTS)], [0, 0]);

// The cord runs from the pin to its lug in the top plate, up with it.
const { up: raised, lug, at } = pinned({ ...stackAt(2), lift: 30 }, 0, 0);
assert.deepEqual([raised, lug[1]], [30, plateTop(0) + 15 - 30]);
const path = cord(at, lug, 0);
assert.ok(!/NaN|Infinity/.test(path) && path.startsWith("M") && path.endsWith(`${lug[0].toFixed(1)} ${lug[1].toFixed(1)}`));

/* ---- The calendar ---- */

let pad = padStart;
const facts = [];
for (let n = 0; n < 5; n += 1) {
  pad = tear(pad, 3);
  assert.equal(tear(pad, 3), pad, "a leaf falls alone");
  assert.equal(shownFact(pad, 3), nextLeaf(pad, 3), "the next fact is said as it is uncovered");
  pad = landed(pad, 3);
  facts.push(pad.at);
}
assert.deepEqual([facts, pad.stubs], [[1, 2, 0, 1, 2], 3]);
assert.equal(tear(padStart, 1), padStart, "one fact is not torn off");
assert.equal(pulled(0, -200).share, 0, "pushed up it stays");
assert.deepEqual([pulled(0, 35).share, pulled(-300, 0).share], [0.5, 1]);

/* ---- How it is set down ---- */

const place = (left, width, from = "right", flips = false) => ({ top: 300, height: 270, left, right: left + width, lean: 5, from, flips });
const things = { book: place(548, 172), ticket: place(724, 96), calendar: place(1068, 256), print: place(904, 160) };
const rooms = {
  desk: { u: 1, wide: 1432, high: 850, row: 2380, held: { top: 0, scroll: 1530 }, together: true, stack: { top: 104, left: 144 }, things },
  still: { u: 0.77, wide: 1024, high: 600, row: 655, held: null, together: true, stack: { top: 80, left: 60 }, things },
  phone: { u: 1.016, wide: 390, high: 844, row: 1730, held: null, together: false, stack: { top: 150, left: 6 }, things: { ...things, ticket: place(22, 98, "left", true), print: place(196, 163, "right", true) } },
  bare: { u: 1, wide: 1432, high: 850, row: 2380, held: { top: 0, scroll: 1530 }, together: true, stack: { top: 104, left: 144 }, things: { calendar: things.calendar } },
};
const moved = (transform) => transform.match(/translate3d\((-?[\d.]+)px, (-?[\d.]+)/).slice(1).map(Number);
for (const [name, room] of Object.entries(rooms)) {
  const { tracks, stack, length } = buildStill(room);
  assert.ok(length > 0);
  const parts = new Map(tracks.map((track) => [track.part, track.keys]));
  assert.equal(parts.size, DAYS + 2 + Object.keys(room.things).length * 3, `${name}: a track for every part that is there, and no other`);
  for (const [part, keys] of parts) {
    assert.ok(keys.every(({ at }, n) => at >= 0 && at <= 1 && (!n || at >= keys[n - 1].at)), `${name}: ${part} is in order, inside the build`);
    if (keys.at(-1).transform) assert.deepEqual(moved(keys.at(-1).transform).map(Math.abs), [0, 0], `${name}: ${part} ends in its place`);
  }
  // Each starts wholly outside the window, and its shadow stays under it.
  for (const thing of THINGS.filter((each) => room.things[each])) {
    const { left, right, flips } = room.things[thing];
    const [x] = moved(parts.get(thing)[0].transform);
    assert.ok(right + x < 0 || left + x > room.wide, `${name}: ${thing} starts outside`);
    const [shade] = moved(parts.get(`${thing}-shade`)[0].transform);
    assert.equal(flips ? -shade : shade, x, `${name}: ${thing}'s shadow is with it`);
  }
  // The plates go down in turn, Sunday's first, and no plate before the one under it.
  const landsAt = Array.from({ length: DAYS }, (_, day) => parts.get(`plate-${day}`).at(-1).at);
  assert.ok(landsAt.every((at, day) => !day || at < landsAt[day - 1]) && stack[0] < stack[1], `${name}: the plates are in order`);
}
assert.deepEqual([pinning(0).hangs, pinning(1).hangs, Math.round(pinning(1).lift)], [1, 0, 0], "the pin hangs, and then is in");
assert.equal(pinning(BEAM_DOWN - 0.02).hangs, 1, "the pin waits for the beam");

/* ---- The lettering ---- */

assert.equal(spineSize("Dune"), 24);
assert.ok(spineSize("A Game of Thrones") >= 13);
assert.equal(spineSize("The Extraordinary and Unabridged Chronicles of an Unusually Long Book Title"), null);
assert.equal(spineSize("How to Draw Everything and More", 0.6), null, "a shorter book loses its lettering sooner");
assert.deepEqual([printSize("Dark Age", 116, 21), printSize("The Extraordinary Chronicles", 116, 21) < 17.8], [21, true], "a long word keeps to one line");

console.log("Still life checks passed");
