import assert from "node:assert/strict";
import { caught, filmsStart, frameAt, FRAMES, GIVE, grab, letGo, pull, put, resting, sendTo, step, switchLight, WHOLE } from "../src/components/site/lightbox-state.ts";
import { passRecords } from "../src/content/stretch/staff-pass.ts";
import { workPictures } from "../src/content/stretch/work-pictures.ts";

// Joveen's lightbox (src/components/site/lightbox-state.ts): its films, its ends and its light.

/** Runs the films on in 60ths of a second until they are still; fails if they never are. */
function settle(films) {
  let furthest = films.at;
  let least = films.at;
  for (let k = 0; k < 600; k++) {
    if (resting(films)) return { films, furthest, least, ms: (k * 1000) / 60 };
    films = step(films, 1 / 60);
    furthest = Math.max(furthest, films.at);
    least = Math.min(least, films.at);
  }
  assert.fail("the films never come to rest");
}

// It rests on the point it makes: the new load whole at its sixth of ten frames, which is the 40% its words say.
assert.equal(frameAt(filmsStart), WHOLE.after);
assert.ok(resting(filmsStart) && filmsStart.lit);
assert.equal(`−${100 - (100 * WHOLE.after) / WHOLE.before}%`, passRecords.joveen.headline.value);
assert.equal(WHOLE.before, FRAMES);
assert.match(workPictures.joveen.filmstrip.description, /whole by the sixth frame, where it used to take all ten/);

// Under the hand between the ends, exactly.
for (const at of [1, 2.37, 6, 9.99, 10]) assert.equal(pull(grab(filmsStart), at).at, at);
// Past either end it gives, always a little more, and never more than its give.
for (const [end, way] of [[1, -1], [FRAMES, 1]]) {
  let last = 0;
  for (const over of [0.1, 0.5, 2, 40]) {
    const gave = (pull(grab(filmsStart), end + way * over).at - end) * way;
    assert.ok(gave > last && gave < GIVE, `${over} past ${end} gives ${gave}`);
    last = gave;
  }
  assert.equal(settle(letGo(pull(grab(filmsStart), end + way * 3))).films.at, end);
}
// A hand holds them: time passes and nothing moves.
assert.equal(step(pull(grab(filmsStart), 3.3), 1).at, 3.3);

// Let go between two frames they come to rest on the nearer, and let go with speed they run on, never past an end for good.
assert.equal(settle(letGo(pull(grab(filmsStart), 4.4))).films.at, 4);
assert.equal(settle(letGo(pull(grab(filmsStart), 4.6))).films.at, 5);
const thrown = settle(letGo(pull(grab(filmsStart), 4.4), 9));
assert.ok(thrown.films.at > 5 && thrown.ms < 1500, `thrown to ${thrown.films.at} in ${thrown.ms} ms`);
assert.equal(settle(letGo(pull(grab(filmsStart), 8), 60)).films.at, FRAMES);
assert.equal(settle(letGo(pull(grab(filmsStart), 3), -60)).films.at, 1);
assert.ok(settle(letGo(pull(grab(filmsStart), 3))).films.speed === 0);

// The keys send them a frame at a time, and no further than the film goes.
assert.equal(settle(sendTo(filmsStart, 7)).films.at, 7);
assert.equal(sendTo(filmsStart, 0).to, 1);
assert.equal(sendTo(filmsStart, 99).to, FRAMES);
assert.equal(put(sendTo(filmsStart, 2)).at, 2);

// The catch holds each frame in register and never turns the film back.
for (let frame = 1; frame <= FRAMES; frame++) assert.ok(Math.abs(caught(frame) - frame) < 1e-9);
for (let at = 1; at < FRAMES; at += 0.01) assert.ok(caught(at + 0.01) > caught(at));

// The light is the switch's, and nothing else's.
const dark = switchLight(filmsStart);
assert.equal(dark.lit, false);
assert.equal(settle(letGo(pull(grab(dark), 2.2), 4)).films.lit, false);
assert.deepEqual(switchLight(dark), filmsStart);

console.log("Lightbox state: films, ends, catch and light hold.");
