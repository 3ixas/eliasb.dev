import assert from "node:assert/strict";
import { flick, knock, letGo, pull, REACH, resting, run, settle, STEP, STRETCH, tagsStart, take, TUG, turnOver } from "../src/components/site/swing-tags-state.ts";

// Argus Risk's swing tags (src/components/site/swing-tags-state.ts): their swing, their knocks, their prices and their sides.

const LONG = 290;
const rig = { wide: 206, high: 332, thick: 6, hangs: [0, 236, 472].map((at) => ({ at, long: LONG, row: 0 })) };
const FRAME = 1 / 60;

/** Runs the tags on, a frame at a time, until they are still; fails if they never are. */
function watch(tags, on = rig, frame = FRAME) {
  const seen = [];
  let left = 0;
  for (let at = 0; at < 20; at += frame) {
    if (resting(tags)) return { tags, seen, s: at };
    ({ tags, left } = run(tags, on, left + frame));
    seen.push(tags);
  }
  assert.fail("the tags never come to rest");
}
/** Pulls tag `index` to a place from its string's end and lets go. */
function pulled(index, across, down) {
  let tags = take(tagsStart(3), index);
  tags = pull(tags, index, across, down, LONG);
  tags = run(tags, rig, 0.4).tags;
  return { held: tags, free: letGo(tags, index) };
}

// Nothing moves until something moves it.
assert.ok(resting(tagsStart(3)));
assert.deepEqual(run(tagsStart(3), rig, 1).tags, tagsStart(3));

// It follows the hand, and swings back through the middle, each swing less than the last, to stillness.
{
  const { held, free } = pulled(2, 110, 265);
  assert.ok(Math.abs(held[2].swing - Math.atan2(110, 265)) < 0.01, "the hand has it");
  const alone = { ...rig, hangs: rig.hangs.map((hang, row) => ({ ...hang, row })) };
  const { tags, seen, s } = watch(free, alone);
  const path = seen.map((all) => all[2].swing);
  assert.ok(Math.min(...path) < -0.1 && s > 2 && s < 7, `it swings, and is still in ${s.toFixed(1)} s`);
  assert.equal(tags[2].swing, 0);
  assert.ok(tags.every((tag) => tag.side === 0 && tag.prints === 0), "swinging alone brings no price");
}

// A longer string swings slower, as a real one does.
{
  const crossing = (long) => {
    const on = { ...rig, hangs: [{ at: 0, long, row: 0 }] };
    let tags = flick(tagsStart(1), 0, 1);
    let at = 0;
    while (tags[0].swing >= 0) {
      tags = run(tags, on, STEP * 1.001).tags;
      at += STEP;
    }
    return at;
  };
  const ratio = crossing(580) / crossing(145);
  assert.ok(Math.abs(ratio - 2) < 0.15, `four times the string, twice the swing: ${ratio.toFixed(2)}`);
}

// The frame rate changes nothing.
{
  const at = (frame) => {
    let [tags, left] = [flick(tagsStart(3), 0, -1), 0];
    for (let k = 0; k < Math.round(1 / frame); k++) ({ tags, left } = run(tags, rig, left + frame));
    return tags[0].swing;
  };
  assert.ok(Math.abs(at(1 / 120) - at(1 / 30)) < 0.01);
}

// A tag that reaches its neighbour knocks it, and neither goes through the other.
{
  const { free } = pulled(0, -170, 235);
  const { seen } = watch(free);
  assert.ok(Math.max(...seen.map((all) => all[1].swing)) > 0.05, "the neighbour is knocked");
  const overlap = (all) => 236 + LONG * (Math.sin(all[1].swing) - Math.sin(all[0].swing)) - 206 * Math.abs(Math.cos(all[0].turn * Math.PI));
  assert.ok(Math.min(...seen.map(overlap)) > -2);
  assert.ok(seen.every((all) => all[0].swing - all[1].swing < 0.35), "nor do their corners");
}
// One that hangs in another row passes it by.
{
  const rows = { ...rig, hangs: rig.hangs.map((hang, index) => ({ ...hang, row: index % 2 })) };
  const { seen } = watch(pulled(0, -170, 235).free, rows);
  assert.ok(seen.every((all) => all[1].swing === 0));
}

// A tug brings one price, at the top of the swing that follows, and never while the hand still has it.
{
  const { held, free } = pulled(1, 0, LONG + 40);
  assert.ok(held[1].drop > TUG && held[1].drop < STRETCH);
  assert.equal(held[1].prints, 0);
  const { tags, seen } = watch(free);
  assert.deepEqual(tags.map(({ prints }) => prints), [0, 1, 0]);
  const turned = seen.findIndex((all) => all[1].prints === 1);
  const most = Math.max(...seen.slice(0, turned + 10).map((all) => Math.abs(all[1].swing)));
  assert.ok(Math.abs(seen[turned][1].swing) > most * 0.97, "at the top of the swing");
  assert.equal(watch(pulled(1, 0, LONG + 6).free).tags[1].prints, 0, "a light pull is only a pull");
  // Sideways is as good a pull as down, so a phone has a new price without the page's scroll.
  assert.equal(watch(pulled(2, 130, LONG - 8).free).tags[2].prints, 1);
}

// A flick prints once, however often it comes before the print.
assert.equal(watch(flick(flick(tagsStart(3), 2, 1), 2, 1)).tags[2].prints, 1);

// A press turns it to its source, a touch past square and back, and again to its front; its price may come on either side.
{
  const { tags, seen, s } = watch(turnOver(tagsStart(3), 0));
  const most = Math.max(...seen.map((all) => all[0].turn));
  assert.ok(most > 1.01 && most < 1.12, `past square by ${((most - 1) * 180).toFixed(0)} degrees`);
  assert.equal(tags[0].turn, 1);
  assert.ok(s < 6);
  assert.equal(watch(turnOver(tags, 0)).tags[0].turn, 0);
  assert.deepEqual([watch(flick(tags, 0, 1)).tags[0].side, watch(flick(tags, 0, 1)).tags[0].prints], [1, 1]);
}

// The stamp moves the tag, a little.
{
  const { seen } = watch(knock(tagsStart(3), 2));
  const most = Math.max(...seen.map((all) => all[2].drop));
  assert.ok(most > 1.5 && most < 6, `${most.toFixed(1)} px`);
}

// The hand takes it only so far.
assert.ok(pulled(2, 4000, 5).held[2].swing <= REACH + 0.01);

// Reduced motion: at once where it ends, its price printed; and a hand still holds.
{
  const after = settle(turnOver(flick(tagsStart(3), 1, 1), 1));
  assert.ok(resting(after));
  assert.deepEqual([after[1].prints, after[1].turn], [1, 1]);
  assert.ok(settle(take(tagsStart(3), 0))[0].hand);
}

console.log("Swing tags: the swing, the knock, the tug, the two sides and the stamp hold.");
