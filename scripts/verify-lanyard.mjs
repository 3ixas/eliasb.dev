import assert from 'node:assert/strict';
import { Lanyard, STEP, UNCLIP, distance } from '../src/components/parts/lanyard/physics.ts';

// The staff pass's physics with no browser (calm climb, run 17): within the strap's stretch the card stays on its clip;
// past it the clip lets go and the card follows the hand anywhere; let go, it always comes home to the clip; and only a
// card still clipped may switch the theme. Run: node --experimental-strip-types scripts/verify-lanyard.mjs
const TOP = 1.9;
const hang = (roams = true, facing = 0) => {
  const centre = { x: 0, y: 0, z: 0 };
  const hangY = 0.44;
  const crimp = { x: 0, y: hangY + 0.2, z: 0 };
  const anchors = [-0.06, 0.06].map((x) => ({ x, y: TOP, z: 0 }));
  const lanyard = new Lanyard({ anchors, crimp, centre }, { width: 1, height: 1, hangY }, facing);
  lanyard.roams = roams;
  return lanyard;
};
const run = (lanyard, seconds, each) => {
  for (let t = 0; t < seconds; t += STEP) {
    lanyard.step();
    each?.(t);
    assert.ok([...lanyard.pos].every(Number.isFinite), 'every particle keeps a finite place');
  }
};
/** Moves the hand from where it is to `to` in `seconds`, at an even speed. */
const carry = (lanyard, from, to, seconds) => {
  const steps = Math.round(seconds / STEP);
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    lanyard.move({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, z: 0 });
    lanyard.step();
  }
};
const origin = { x: 0, y: 0, z: 0 };
const offHome = (lanyard) => distance(lanyard.cardCentre(), lanyard.home);

// Within the stretch it stays clipped, and the hand past the cord's click (0.3) is still within it.
{
  const pass = hang();
  pass.hold(origin, origin);
  carry(pass, origin, { x: 0, y: -0.4, z: 0 }, 0.3);
  run(pass, 0.5);
  assert.equal(pass.free, false, 'a pull of 0.4 of the card stays on the clip');
  assert.ok(pass.cardCentre().y < -0.15 && pass.cardCentre().y > -0.4, 'and stretches the strap a little');
  pass.release(0);
  run(pass, 2.5);
  assert.ok(offHome(pass) < 0.01, 'let go, it hangs where it did');
}
// Past it the clip lets go, and the card is under the hand wherever it goes.
const corners = [[-4, 1.6], [1.2, 1.6], [-4, -3], [1.2, -3]];
for (const facing of [0, 1]) {
  for (const [x, y] of corners) {
    const pass = hang(true, facing);
    const side = pass.settlesOn;
    const name = `to (${x}, ${y}) on face ${facing}`;
    pass.hold(origin, origin);
    carry(pass, origin, { x: 0, y: -(UNCLIP + 0.3), z: 0 }, 0.25);
    assert.equal(pass.free, true, `${name}: past the stretch the clip lets go`);
    carry(pass, { x: 0, y: -(UNCLIP + 0.3) }, { x, y }, 0.6);
    run(pass, 0.5);
    const held = pass.cardCentre();
    assert.ok(Math.hypot(held.x - x, held.y - y) < 0.02, `${name}: the card is under the hand`);
    const hook = pass.hook;
    assert.ok(Math.abs(hook.x) < 0.5 && hook.y > 0.3, `${name}: the strap has sprung back up`);
    assert.equal(pass.asleep, false, `${name}: it does not sleep in the hand`);
    pass.release(side);
    let caught = null;
    run(pass, 1.7, (t) => (caught ??= pass.free ? null : t));
    assert.ok(caught !== null && caught < 1.2, `${name}: the clip catches it within 1.2 s (${caught})`);
    run(pass, 4);
    assert.ok(offHome(pass) < 0.01, `${name}: it comes to rest at home (${offHome(pass)})`);
    assert.equal(pass.facing, facing, `${name}: on the face it had`);
    assert.ok(pass.asleep, `${name}: and sleeps`);
  }
}
// Thrown hard, it still comes home.
{
  const pass = hang();
  pass.hold(origin, origin);
  carry(pass, origin, { x: -3, y: -2, z: 0 }, 0.08);
  pass.release(0);
  run(pass, 6);
  assert.ok(!pass.free && offHome(pass) < 0.01 && pass.asleep, 'thrown, it comes home and sleeps');
}
// Turned mid-flight, or caught again mid-flight, it still comes home, on the face asked for.
{
  const pass = hang();
  pass.hold(origin, origin);
  carry(pass, origin, { x: -3, y: -2, z: 0 }, 0.4);
  pass.release(0);
  run(pass, 0.15);
  assert.equal(pass.free, true);
  pass.turn(1);
  run(pass, 6);
  assert.ok(!pass.free && offHome(pass) < 0.01, 'turned mid-flight, it comes home');
  assert.equal(pass.facing, 1, 'on its back');
  assert.ok(Math.abs(pass.turned - pass.settlesOn) < 0.02, 'squarely');
  pass.hold(origin, origin);
  carry(pass, origin, { x: 2, y: -2, z: 0 }, 0.3);
  pass.release(pass.settlesOn);
  run(pass, 0.1);
  pass.hold(origin, pass.cardCentre());
  run(pass, 0.5);
  assert.equal(pass.free, true, 'caught mid-flight, the hand has it');
  pass.release(pass.settlesOn);
  run(pass, 6);
  assert.ok(!pass.free && offHome(pass) < 0.01 && pass.asleep, 'and it comes home again');
}
// The theme: only a card let go on its clip after the cord's click.
{
  const pull = (far) => {
    const pass = hang();
    pass.hold(origin, origin);
    carry(pass, origin, { x: 0, y: -far, z: 0 }, 0.3);
    pass.click(0.07);
    run(pass, 0.2);
    return pass.release(0);
  };
  assert.equal(pull(0.4), true, 'clicked and let go on the clip: the theme may switch');
  assert.equal(pull(0.9), false, 'off the clip: it never does');
  const back = hang();
  back.hold(origin, origin);
  back.click(0.07);
  carry(back, origin, { x: 0, y: -1.5, z: 0 }, 0.3);
  carry(back, { x: 0, y: -1.5 }, origin, 0.3);
  assert.equal(back.release(0), false, 'nor when a card that came off is brought back to its place');
  const unclicked = hang();
  unclicked.hold(origin, origin);
  carry(unclicked, origin, { x: 0, y: -0.2, z: 0 }, 0.2);
  assert.equal(unclicked.release(0), false, 'nor with no click');
}
// The baseline's pass (?v=0) never leaves its strap.
{
  const pass = hang(false);
  pass.hold(origin, origin);
  carry(pass, origin, { x: -4, y: -3, z: 0 }, 0.5);
  run(pass, 0.5);
  assert.equal(pass.free, false, 'without `roams` the clip holds');
}
console.log('The lanyard: clipped within the stretch, free past it, always home, the theme only on the clip.');
