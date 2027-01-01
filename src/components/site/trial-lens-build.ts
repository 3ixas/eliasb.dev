import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { BLURS, focusAt, shownAt, type Stop } from "@/components/site/trial-lens-state";

/*
 * Optegra's trial lens, put together over its print as it comes up the screen: tipped back, its elements stand a little
 * apart along one axis and close up from the print outwards, all on their way together, while the whole of it turns to lie
 * face down; then its lever swings round and brings the page into focus. One movement, with no knock in it. Lengths are the
 * lens's units (trial-lens-parts.tsx).
 */

/** The lens on this screen: a unit of it in px, the way it opens, where its lever lies and how far it swung to get there, in degrees. */
export type Bench = { unit: number; along: number; stop: Stop; swing: number };

/** How it starts: tipped back by this much, in degrees, this share of its size, its elements this share of their way apart. */
const OPENS = { tilt: 44, scale: 0.9, spread: 0.4 };
/** Each element, from the print up: how far it stands from the first when they are apart, and how solid its shadow is. */
const ELEMENTS = [
  { part: "front", out: 0, dark: 0.5 },
  { part: "first", out: 122, dark: 0.2 },
  { part: "spacer", out: 216, dark: 0.34 },
  { part: "second", out: 306, dark: 0.2 },
  { part: "rim", out: 424, dark: 0.46 },
  { part: "holds", out: 532, dark: 0.36 },
] as const;
/** The middle of that line, which is what stands over the lens's place. */
const MIDDLE = 272;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const between = (t: number, from: number, until: number) => clamp((t - from) / (until - from));

/** When each element goes home, the first staying where it is, and for how long. */
const CLOSES = { from: 0.06, apart: 0.05, takes: 0.44 };
const TURNS = { from: 0.1, until: 0.76 };
const LANDS = 0.76;
const SWINGS = { from: 0.64, until: 1 };

/** Too little to see, and enough that the browser has a layer ready before it is wanted. */
const READY = 0.003;
const seen = (opacity: number) => Math.max(READY, opacity);

const sampled = (part: string, from: number, until: number, places: number, poseAt: (t: number) => Pose): Track => ({
  part,
  keys: Array.from({ length: places + 1 }, (_, k) => {
    const at = from + ((until - from) * k) / places;
    return { at, ...poseAt(at) };
  }),
});
const px = (value: number) => `${value.toFixed(2)}px`;

function lensTracks({ unit, along, stop, swing }: Bench): Track[] {
  const a = (along * Math.PI) / 180;
  const axis = `${(-Math.sin(a)).toFixed(4)}, ${Math.cos(a).toFixed(4)}, 0`;
  /** The whole lens at one moment: it stands by the middle of its line, and by its first element once it lies. */
  const pose = (t: number) => {
    const open = 1 - smooth(between(t, TURNS.from, TURNS.until));
    const tilt = OPENS.tilt * open;
    const lean = (tilt * Math.PI) / 180;
    const scale = 1 - (1 - OPENS.scale) * open;
    const push = -MIDDLE * OPENS.spread * open * scale * unit * Math.sin(lean);
    return { tilt, lean, scale, x: Math.cos(a) * push, y: Math.sin(a) * push, lift: 90 * (1 - smooth(between(t, 0.1, LANDS))) };
  };
  const out = (t: number, index: number) => ELEMENTS[index].out * OPENS.spread * unit * (1 - smooth(between(t, CLOSES.from + CLOSES.apart * index, CLOSES.from + CLOSES.apart * index + CLOSES.takes)));
  const swung = (t: number) => smooth(between(t, SWINGS.from, SWINGS.until));
  // Lying at Before already, it has nowhere to swing: it lands with the page soft under it, and that is whole.
  const swings = stop === "after" ? swing : 0;
  const turning = (t: number) => -swings * (1 - swung(t));
  const focusTracks: Track[] =
    stop === "after"
      ? [
          sampled("swing", SWINGS.from, SWINGS.until, 32, (t) => ({ transform: `rotate(${turning(t).toFixed(2)}deg)` })),
          sampled("still", SWINGS.from, SWINGS.until, 32, (t) => ({ transform: `rotate(${(-turning(t)).toFixed(2)}deg)` })),
          ...BLURS.slice(1).map((_, index) => sampled(`focus-${index + 1}`, SWINGS.from, SWINGS.until, 32, (t) => ({ opacity: seen(shownAt(focusAt(swung(t)), index + 1)) }))),
        ]
      : [];
  return [
    sampled("turn", TURNS.from, TURNS.until, 48, (t) => {
      const { x, y, scale, tilt } = pose(t);
      return { transform: `translate(${px(x)}, ${px(y)}) scale(${scale.toFixed(4)}) rotate3d(${axis}, ${tilt.toFixed(3)}deg)` };
    }),
    ...ELEMENTS.flatMap(({ part, dark }, index) => {
      const closeFrom = CLOSES.from + CLOSES.apart * index;
      const closeUntil = closeFrom + CLOSES.takes;
      return [
        sampled(part, closeFrom, closeUntil, 32, (t) => ({ transform: `translateZ(${px(out(t, index))})` })),
        sampled(`shade-${part}`, Math.min(TURNS.from, closeFrom), LANDS, 48, (t) => {
          const { x, y, scale, lean, lift } = pose(t);
          const z = out(t, index) * scale;
          const high = z * Math.cos(lean) + lift * unit * scale + 6;
          const grown = scale * (1 + high / 2600);
          const fall = `translate(${px(x + z * Math.sin(lean) * Math.cos(a) + high * 0.06)}, ${px(y + z * Math.sin(lean) * Math.sin(a) + high * 0.34)})`;
          return { transform: `${fall} rotate(${along}deg) scale(${(grown * Math.cos(lean)).toFixed(4)}, ${grown.toFixed(4)}) rotate(${-along}deg)`, opacity: seen(dark * (1 - between(t, LANDS - 0.14, LANDS))) };
        }),
      ];
    }),
    { part: "lies", keys: [{ at: LANDS - 0.16, opacity: READY }, { at: LANDS, opacity: 1 }] },
    { part: "takes", keys: [{ at: LANDS - 0.2, opacity: READY }, { at: LANDS - 0.02, opacity: 1 }] },
    ...focusTracks,
  ];
}

export const buildLens = (row: HTMLElement, bench: Bench) => assemble(row, { tracks: lensTracks(bench) });
