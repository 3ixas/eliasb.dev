/*
 * The sky over London at a moment (docs/design/DESIGN.md "The end of the page"), with no DOM in it (checked by
 * scripts/verify-london-sky.mjs): how high the sun stands there, and from that the sky's colours, the city's, how many
 * windows are lit, and how far across the sky the sun is, or after sunset the moon.
 */

const RAD = Math.PI / 180;
const LONDON = { north: 51.507 * RAD, east: -0.1276 };
/** The sun's middle at sunrise and sunset, in degrees, with the air's bending of it. */
const RISES = -0.833;
const DAY_MS = 86_400_000;

/** How far the sun is north of the equator, in radians, and how many minutes a sundial is ahead of the clock. */
function sunOn(at: number) {
  const days = at / DAY_MS - 10957.5;
  const mean = (357.529 + 0.98560028 * days) * RAD;
  const long = (280.459 + 0.98564736 * days) * RAD;
  const truly = long + (1.915 * Math.sin(mean) + 0.02 * Math.sin(2 * mean)) * RAD;
  const tilt = 23.439 * RAD;
  const around = Math.atan2(Math.cos(tilt) * Math.sin(truly), Math.cos(truly));
  const ahead = Math.atan2(Math.sin(long - around), Math.cos(long - around));
  return { north: Math.asin(Math.sin(tilt) * Math.sin(truly)), ahead: (ahead / RAD) * 4 };
}

/** The sun's height at a moment, in degrees, and that day's noon, sunrise and sunset by the sun, in ms. */
export function sunAt(at: number) {
  const midday = Math.floor(at / DAY_MS) * DAY_MS + DAY_MS / 2;
  const { north, ahead } = sunOn(at);
  const noon = midday - (LONDON.east * 4 + ahead) * 60_000;
  const turned = ((at - noon) / DAY_MS) * 2 * Math.PI;
  const height = Math.asin(Math.sin(LONDON.north) * Math.sin(north) + Math.cos(LONDON.north) * Math.cos(north) * Math.cos(turned)) / RAD;
  const half = (Math.acos((Math.sin(RISES * RAD) - Math.sin(LONDON.north) * Math.sin(north)) / (Math.cos(LONDON.north) * Math.cos(north))) / (2 * Math.PI)) * DAY_MS;
  return { height, noon, rises: noon - half, sets: noon + half };
}

type Colour = readonly [number, number, number];
/** The sky with the sun at a height: high up, by the roofs, the buildings behind and in front, and how lit the windows are. */
type Look = { at: number; high: Colour; low: Colour; far: Colour; near: Colour; lit: number };
const hex = (value: string): Colour => [1, 3, 5].map((from) => Number.parseInt(value.slice(from, from + 2), 16)) as unknown as Colour;
const look = (at: number, high: string, low: string, far: string, near: string, lit: number): Look => ({ at, high: hex(high), low: hex(low), far: hex(far), near: hex(near), lit });

const LOOKS: readonly Look[] = [
  look(-14, "#0d1226", "#1d2647", "#161c36", "#090c18", 0.75),
  look(-6, "#27305a", "#6b5a80", "#343a60", "#151a30", 0.75),
  look(-1, "#5b6c9a", "#e79a6e", "#756a8a", "#2b3049", 0.6),
  look(4, "#86a6cc", "#f3cda2", "#93a0b8", "#434e67", 0.12),
  look(12, "#8dbbdf", "#d8e8ee", "#a3b8ca", "#4d6078", 0),
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const css = (a: Colour, b: Colour, t: number) => `rgb(${a.map((value, n) => Math.round(lerp(value, b[n], t))).join(" ")})`;

export type Sky = { /** 0 as the sun or the moon rises, 1 as it sets. */ across: number; night: boolean; high: string; low: string; far: string; near: string; lit: number };

/** London's sky at a moment. */
export function skyAt(at: number): Sky {
  const { height, rises, sets } = sunAt(at);
  const night = at < rises || at > sets;
  // The night runs from one day's sunset to the next one's sunrise, which are near enough the same from day to day.
  const since = at < rises ? at - (sets - DAY_MS) : at - sets;
  const across = night ? since / (rises + DAY_MS - sets) : (at - rises) / (sets - rises);
  const next = LOOKS.findIndex((one) => height < one.at);
  const [from, to] = next === 0 ? [LOOKS[0], LOOKS[0]] : next < 0 ? [LOOKS[LOOKS.length - 1], LOOKS[LOOKS.length - 1]] : [LOOKS[next - 1], LOOKS[next]];
  const t = from === to ? 0 : (height - from.at) / (to.at - from.at);
  return {
    across: Math.min(1, Math.max(0, across)),
    night,
    high: css(from.high, to.high, t),
    low: css(from.low, to.low, t),
    far: css(from.far, to.far, t),
    near: css(from.near, to.near, t),
    lit: lerp(from.lit, to.lit, t),
  };
}
