import assert from "node:assert/strict";
import { cord, CORDS, find, laid, leaves, lie, ropeAcross, ropeDown, taken, tightest, TIGHTEST, vertices, write } from "../src/components/site/rope-build.ts";
import { resting, ropeStart, settled, step } from "../src/components/site/rope-state.ts";

// Where I'm headed's rope (src/components/site/rope-build.ts, rope-state.ts): where its cords lie and how they move.

const rows = (tops, height) => tops.map((top) => ({ top, bottom: top + height, mid: top + 26 }));
const ropes = {
  desk: ropeAcross({ wide: 1432, high: 850, tall: 590, left: 108, right: 468, rows: rows([60, 236, 434], 140) }),
  tablet: ropeAcross({ wide: 1024, high: 768, tall: 560, left: 39, right: 330, rows: rows([50, 220, 400], 130) }),
  wide: ropeAcross({ wide: 3440, high: 1300, tall: 700, left: 1112, right: 1470, rows: rows([60, 236, 434], 140) }),
  phone: ropeDown({ wide: 390, high: 844, tall: 1180, left: 20, right: 370, rows: rows([420, 675, 950], 150) }),
  upright: ropeDown({ wide: 768, high: 1024, tall: 1300, left: 29, right: 590, rows: rows([420, 715, 1020], 150) }),
};
const IN = CORDS.map(() => ({ out: 0, at: 0, side: 0, hand: [0, 0] }));
const cords = CORDS.map(cord);
const lieAll = (rope, at, pulled = IN) => CORDS.forEach((k) => lie(rope, k, at, pulled, cords[k]));
const last = ({ points, count }) => [points[(count - 1) * 9], points[(count - 1) * 9 + 1]];

for (const [name, rope] of Object.entries(ropes)) {
  // Laid, every cord runs off the window's right edge, however wide it is, and starts by its own words.
  const whole = laid(rope, 1);
  lieAll(rope, whole);
  for (const k of CORDS) {
    assert.ok(cords[k].count > 4 && last(cords[k])[0] > rope.width + rope.r * 2, `${name}: cord ${k} runs off the edge, to ${last(cords[k])[0]} of ${rope.width}`);
    assert.ok(tightest(rope, cords[k]) > TIGHTEST * 0.9, `${name}: cord ${k} laid bends to ${tightest(rope, cords[k]).toFixed(2)}`);
  }
  // Over and under: each cord is in front somewhere in the lay, and never two in one place at one height.
  const front = new Set();
  for (let s = whole.front; s < whole.front + rope.lay && rope.shape.kind === "wide"; s += 8) {
    const heights = CORDS.map((k) => {
      const j = cords[k].s.subarray(0, cords[k].count).findIndex((at) => at >= s);
      return cords[k].points[j * 9 + 2];
    });
    front.add(heights.indexOf(Math.max(...heights)));
    assert.ok(Math.max(...heights) - Math.min(...heights) > rope.r, `${name}: the cords are round one another at ${s}`);
  }
  if (rope.shape.kind === "wide") assert.equal(front.size, 3, `${name}: each cord comes to the front`);

  // The lay only ever closes as the page is scrolled on, and the vertices are numbers all the way.
  let was = laid(rope, 0).front;
  const into = vertices();
  for (let p = 0; p <= 1.0001; p += 0.05) {
    const at = laid(rope, p);
    assert.ok(rope.shape.kind === "wide" ? at.front <= was + 1e-9 : at.front >= was - 1e-9, `${name}: the lay goes back at ${p}`);
    was = at.front;
    lieAll(rope, at);
    CORDS.forEach((k) => {
      write(rope, k, at, cords[k], into);
      assert.ok(cords[k].points.subarray(0, cords[k].count * 9).every(Number.isFinite), `${name}: cord ${k} at ${p}`);
      if (cords[k].count) assert.ok(tightest(rope, cords[k]) > TIGHTEST * 0.9, `${name}: cord ${k} bends to ${tightest(rope, cords[k]).toFixed(2)} at ${p.toFixed(2)}`);
    });
    assert.ok(into.every(Number.isFinite));
  }

  // Pulled anywhere along it, any way, a cord never kinks: the green one by the join above all.
  for (const k of CORDS) {
    for (let s = whole.front - rope.r * 14; s < rope.line.length - rope.r * 6; s += rope.r * 3) {
      if (rope.shape.kind === "down" && s < rope.shape.gives[k].s) continue;
      for (let way = 0; way < 8; way++) {
        const hand = [Math.cos((way * Math.PI) / 4) * rope.r * 7, Math.sin((way * Math.PI) / 4) * rope.r * 7];
        const pulled = IN.map((one, m) => (m === k ? { out: 1, hand, ...taken(rope, s, hand) } : one));
        lie(rope, k, whole, pulled, cords[k]);
        assert.ok(tightest(rope, cords[k]) > TIGHTEST * 0.85, `${name}: cord ${k} pulled at ${s.toFixed(0)}, way ${way}, bends to ${tightest(rope, cords[k]).toFixed(2)}`);
      }
    }
    // Drawn out by its words, it leaves from the rope that is laid and can be seen.
    lieAll(rope, whole);
    const at = leaves(rope, k, whole);
    assert.ok(Math.abs(at - rope.spots[k]) <= rope.lay / 2 + 1e-6, `${name}: cord ${k} leaves at ${at}`);
  }
}

// The cord under a point is the one in front there, and there is none on the ground.
{
  const rope = ropes.desk;
  lieAll(rope, laid(rope, 1));
  for (const k of CORDS) {
    const o = 20 * 9;
    const on = find(rope, cords, [cords[k].points[o], cords[k].points[o + 1]], 4);
    assert.equal(on?.cord, k);
    assert.equal(on.s, cords[k].s[20]);
  }
  assert.equal(find(rope, cords, [600, 560], 4), null);
}

// Down the page, a cord comes in behind those already there, however far the lay has come: it never cuts up through them.
for (const name of ["phone", "upright"]) {
  const rope = ropes[name];
  for (let p = 0; p <= 1; p += 0.01) {
    lieAll(rope, laid(rope, p));
    for (const k of [1, 2])
      for (let j = 0; j < cords[k].count; j++) {
        const into = cords[k].s[j] - rope.shape.gives[k].s;
        if (into < 0 || into > rope.r * 3) continue;
        for (let other = 0; other < k; other++) {
          const o = cords[other].s.subarray(0, cords[other].count).findIndex((s) => s >= cords[k].s[j]);
          const [a, b] = [cords[k].points.subarray(j * 9), cords[other].points.subarray(o * 9)];
          if (Math.hypot(a[0] - b[0], a[1] - b[1]) < rope.r * 0.5) assert.ok(a[2] < b[2], `${name}: cord ${k} cuts through cord ${other} as it joins, ${p.toFixed(2)} of the way`);
        }
      }
  }
}

// It follows the scroll at no more than a watchable pace and comes to rest there, never passing it.
const asked = { laid: 1, out: null, held: null, leaves: () => 700 };
const run = (state, ask, most = 240) => {
  for (let n = 1; n <= most; n++) {
    state = step(state, ask, 1 / 60);
    assert.ok(state.laid <= 1);
    if (resting(state, ask)) return { state, ms: (n * 1000) / 60 };
  }
  assert.fail("the rope never comes to rest");
};
{
  const { state, ms } = run(ropeStart(0), asked);
  assert.equal(state.laid, 1);
  assert.ok(ms > 2000 && ms < 3200, `laid in ${ms} ms`);
  // A cord asked out comes out from where it should leave and stays; let go, it lays back in and forgets where.
  const out = run(state, { ...asked, out: 1 });
  assert.deepEqual([out.state.cords[0].out, out.state.cords[1].out, out.state.cords[1].at], [0, 1, 700]);
  const back = run(out.state, asked);
  assert.deepEqual(back.state.cords[1], { out: 0, speed: 0, at: null, side: 0, hand: [0, 0] });
  // One at a time: another asked for, the first goes in.
  const other = run(out.state, { ...asked, out: 2 });
  assert.deepEqual(other.state.cords.map(({ out: far }) => far), [0, 0, 1]);
  // In the hand it goes where it is taken, and stays there while it is held.
  const held = { cord: 0, at: 420, side: 10, by: [30, -40] };
  const hand = run(state, { ...asked, out: 0, held });
  assert.deepEqual([hand.state.cords[0].at, ...hand.state.cords[0].hand], [420, 30, -40]);
  // With reduced motion it is there at once.
  const still = settled(ropeStart(0), { ...asked, out: 2 });
  assert.ok(resting(still, { ...asked, out: 2 }));
  assert.equal(still.cords[2].at, 700);
}

console.log("Rope checks passed: the cords lie over and under one another, run off every window, never kink, and come to rest.");
