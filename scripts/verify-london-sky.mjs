import assert from "node:assert/strict";
import { skyAt, sunAt } from "../src/components/site/london-sky.ts";

// London's sky at the end of every page (src/components/site/london-sky.ts), against the almanac's times for London.

const near = (got, wanted, what) => assert.ok(Math.abs(got - Date.parse(wanted)) < 3 * 60_000, `${what}: ${new Date(got).toISOString()}, not ${wanted}`);
near(sunAt(Date.parse("2026-12-25T10:00Z")).rises, "2026-12-25T08:06Z", "Christmas sunrise");
near(sunAt(Date.parse("2026-12-25T10:00Z")).sets, "2026-12-25T15:56Z", "Christmas sunset");
near(sunAt(Date.parse("2026-06-21T10:00Z")).rises, "2026-06-21T03:43Z", "midsummer sunrise");
near(sunAt(Date.parse("2026-06-21T10:00Z")).sets, "2026-06-21T20:21Z", "midsummer sunset");

// At ten on Christmas morning the sun is a quarter of the way over; at midnight the moon is, by day the windows are dark.
const morning = skyAt(Date.parse("2026-12-25T10:00Z"));
assert.ok(!morning.night && Math.abs(morning.across - 0.25) < 0.03, `ten in the morning: ${morning.across}`);
assert.ok(skyAt(Date.parse("2026-12-25T00:10Z")).night);
assert.equal(skyAt(Date.parse("2026-06-21T12:00Z")).lit, 0);
assert.ok(skyAt(Date.parse("2026-12-25T18:00Z")).lit > 0.7);

const light = (colour) => {
  const [r, g, b] = colour.match(/\d+/g).map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
for (const day of ["2026-12-21", "2026-03-20", "2026-06-21"]) {
  let was = null;
  for (let minute = 0; minute < 1440; minute += 5) {
    const sky = skyAt(Date.parse(`${day}T00:00Z`) + minute * 60_000);
    assert.ok(sky.across >= 0 && sky.across <= 1 && sky.lit >= 0 && sky.lit <= 1);
    // It only ever moves on, and starts again as the sun and the moon change places.
    if (was && was.night === sky.night) assert.ok(sky.across >= was.across - 0.01, `${day} at ${minute}: ${was.across} to ${sky.across}`);
    // The time is printed on the nearer buildings in white, and they stand out against the sky.
    assert.ok(1.05 / (light(sky.near) + 0.05) >= 4.5, `${day} at ${minute}: white on ${sky.near}`);
    assert.ok(light(sky.low) > light(sky.far) && light(sky.far) > light(sky.near), `${day} at ${minute}: the city shows`);
    was = sky;
  }
}
console.log("London sky checks passed: sunrise and sunset to three minutes, and the city clear against every hour's sky.");
