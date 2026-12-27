import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { BLURS, focusAt, shownAt, type Stop } from "@/components/site/trial-lens-state";

/*
 * How Optegra's trial lens comes together (calm climb): it stands apart over its print along one axis, in three-quarter
 * view; its elements close up from the print outwards, all on their way together, while the whole of it turns to lie
 * face down; the page comes up in its glass as it lands, and its lever swings round and brings the page into focus. One
 * movement, with no knock in it. In place and in about a screen, and then it keeps still. Lengths are the lens's units (trial-lens-parts.tsx).
 */

/** The lens on this screen, in px: a unit of it, how it opens, and how far from its place the middle of the open lens is. */
export type Bench = { unit: number; along: number; scale: number; spread: number; off: { x: number; y: number }; stop: Stop; swing: number };

/** Each element, from the print up: how far it stands from the first when they are apart, and how solid its shadow is. */
const ELEMENTS = [
  { part: "front", out: 0, dark: 0.5 },
  { part: "first", out: 122, dark: 0.2 },
  { part: "spacer", out: 216, dark: 0.34 },
  { part: "second", out: 306, dark: 0.2 },
  { part: "rim", out: 424, dark: 0.46 },
  { part: "holds", out: 532, dark: 0.36 },
] as const;
/** The middle of that line, which is what stands over the middle of the print. */
const MIDDLE = 272;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const between = (t: number, from: number, until: number) => clamp((t - from) / (until - from));

/** When each element goes home, the first staying where it is, and for how long. */
const HOME = { from: 0.2, apart: 0.05, takes: 0.4 };
const TURNS = { from: 0.24, until: 0.86 };
const LANDS = 0.86;
const SWINGS = { from: 0.8, until: 1 };

/** An element's way home, 1 to 0. */
const away = (t: number) => 1 - smooth(t);

/** Everything about the lens at one moment of the build. */
function pose(t: number, { along, unit, scale: small, spread, off }: Bench) {
  const turned = smooth(between(t, TURNS.from, TURNS.until));
  const drift = 1 - (1 - between(t, 0, 0.5)) ** 2;
  const tilt = (63 - 6 * drift) * (1 - turned);
  const scale = small + (1 - small) * turned;
  const lean = (tilt * Math.PI) / 180;
  const a = (along * Math.PI) / 180;
  const apart = spread * (0.86 + 0.14 * drift);
  // The lens stands by the middle of its line, and by its first element, where the rest come, once it lies.
  const push = -MIDDLE * apart * (1 - turned) * scale * unit;
  const x = off.x * (1 - turned) + Math.cos(a) * push * Math.sin(lean);
  const y = off.y * (1 - turned) + Math.sin(a) * push * Math.sin(lean);
  return { tilt, lean, scale, x, y, a, turned, apart, lift: 130 * (1 - smooth(between(t, 0.3, LANDS))) };
}

/** Too little to see, and enough that the browser has a layer ready before it is wanted. */
const READY = 0.003;
const seen = (opacity: number) => Math.max(READY, opacity);

const PLACES = 64;
const sampled = (part: string, poseAt: (t: number) => Pose): Track => ({ part, keys: Array.from({ length: PLACES + 1 }, (_, k) => ({ at: k / PLACES, ...poseAt(k / PLACES) })) });
const px = (value: number) => `${value.toFixed(2)}px`;

type Swing = { from: number; until: number };
/** The lever swings round between two moments of the build, and the page comes into focus with it. */
function leverTracks({ stop, swing }: Bench, { from, until }: Swing): Track[] {
  const swung = (t: number) => smooth(between(t, from, until));
  // Lying at Before already, it has nowhere to swing: it lands with the page soft under it, and that is whole.
  const swings = stop === "after" ? swing : 0;
  const turning = (t: number) => -swings * (1 - swung(t));
  return [
    sampled("swing", (t) => ({ transform: `rotate(${turning(t).toFixed(2)}deg)` })),
    sampled("still", (t) => ({ transform: `rotate(${(-turning(t)).toFixed(2)}deg)` })),
    ...BLURS.slice(1).map((_, index) => sampled(`focus-${index + 1}`, (t) => ({ opacity: stop === "after" ? seen(shownAt(focusAt(swung(t)), index + 1)) : 1 }))),
  ];
}

/** Gently: the lens lies where it is and only its lever swings, over most of the scroll. */
export const gentleLens = (bench: Bench) => () => leverTracks(bench, { from: 0.15, until: 1 });

export function lensTracks(bench: Bench): Track[] {
  const a = (bench.along * Math.PI) / 180;
  const axis = `${(-Math.sin(a)).toFixed(4)}, ${Math.cos(a).toFixed(4)}, 0`;
  const home = (t: number, index: number) => away(between(t, HOME.from + HOME.apart * index, HOME.from + HOME.apart * index + HOME.takes));
  return [
    sampled("turn", (t) => {
      const { x, y, scale, tilt } = pose(t, bench);
      return { transform: `translate(${px(x)}, ${px(y)}) scale(${scale.toFixed(4)}) rotate3d(${axis}, ${tilt.toFixed(3)}deg)` };
    }),
    ...ELEMENTS.flatMap(({ part, out, dark }, index) => [
      sampled(part, (t) => ({ transform: `translateZ(${px(out * pose(t, bench).apart * home(t, index) * bench.unit)})` })),
      sampled(`shade-${part}`, (t) => {
        const { x, y, scale, lean, apart, lift } = pose(t, bench);
        const z = out * apart * home(t, index) * bench.unit * scale;
        const high = Math.max(0, z * Math.cos(lean) + lift * bench.unit * scale + 6);
        const grown = scale * (1 + high / 2600);
        const fall = `translate(${px(x + z * Math.sin(lean) * Math.cos(a) + high * 0.06)}, ${px(y + z * Math.sin(lean) * Math.sin(a) + high * 0.34)})`;
        return { transform: `${fall} rotate(${bench.along}deg) scale(${(grown * Math.cos(lean)).toFixed(4)}, ${grown.toFixed(4)}) rotate(${-bench.along}deg)`, opacity: seen(dark * (1 - between(t, LANDS - 0.12, LANDS))) };
      }),
    ]),
    { part: "lies", keys: [{ at: LANDS - 0.14, opacity: READY }, { at: LANDS, opacity: 1 }] },
    { part: "takes", keys: [{ at: LANDS - 0.1, opacity: READY }, { at: LANDS - 0.01, opacity: 1 }] },
    ...leverTracks(bench, SWINGS),
  ];
}

export function buildLens(row: HTMLElement, bench: Bench, settled: (progress: number) => void) {
  return assemble(
    row,
    {
      tracks: lensTracks(bench),
      gently: gentleLens(bench),
      // From a little of it showing at the foot of the screen to its standing well above the middle.
      range: () => {
        const start = row.offsetHeight * 0.1;
        return { start, length: window.innerHeight * 0.62 + row.offsetHeight / 2 - start };
      },
    },
    settled,
  );
}
