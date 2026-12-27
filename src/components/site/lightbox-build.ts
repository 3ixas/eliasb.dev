import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";
import { frameStart, PITCH } from "@/components/site/film-ink";
import { filmsStart } from "@/components/site/lightbox-state";

/*
 * How Joveen's lightbox switches on (calm climb): the box is simply there, dark. Its light comes up slowly, from the ends
 * of the tube, and the glass, the film and the ground are lit by it. Two films glide in from the right, the second a
 * little behind the first, and slow into register; the pencil goes round the sixth frame and writes. It opens in place, in less than a screen, and then keeps still.
 */

/** The films on this box, in px from its left edge: where their register is, where they go round, and their own size. */
export type Gate = { frame: number; leader: number; register: number; line: number; right: number };

/** Where a film's cut end is when frame `at` is in register. */
const headOf = (gate: Gate, at: number) => gate.register - gate.frame / 2 - frameStart(gate, at);
/** How big the curl is with frame `at` in register, against its size at rest: as much film as has gone round into it. */
export function curlAt(gate: Gate, at: number) {
  const gone = (frame: number) => Math.max(0, gate.line - headOf(gate, frame));
  return Math.sqrt(gone(at) / gone(filmsStart.at));
}

const part = (name: string, keys: Key[]): Track => ({ part: name, keys });

/** How many places a film's run is told in: enough that it reads as a curve. */
const PLACES = 48;
/** The frame a film's run starts at with its cut end lying just past the box. */
const outside = (gate: Gate) => filmsStart.at - (gate.right + gate.frame * 0.1 - headOf(gate, filmsStart.at)) / (PITCH * gate.frame);
/** A film's run from frame `start`: slowing all the way into its place. */
function run(gate: Gate, k: number, from: number, until: number, start = outside(gate)): Track[] {
  const places = Array.from({ length: PLACES + 1 }, (_, i) => {
    const t = i / PLACES;
    const along = start + (filmsStart.at - start) * (1 - (1 - t) ** 2.8);
    return { at: from + (until - from) * t, frame: i === PLACES ? filmsStart.at : along };
  });
  return [
    part(`film-${k}`, places.map(({ at, frame }) => ({ at, transform: `translateX(${((filmsStart.at - frame) * PITCH * gate.frame).toFixed(2)}px)` }))),
    part(`curl-${k}`, places.map(({ at, frame }) => ({ at, transform: `scaleX(${curlAt(gate, frame).toFixed(4)})` }))),
  ];
}

/** Too little light to see, and enough that the browser has its layers ready when the tube strikes (lightbox.css, --unlit). */
const OUT = 0.003;
const strike = (name: string, steps: readonly (readonly [number, number])[]) => part(name, steps.map(([at, opacity]) => ({ at, opacity, ease: "cubic-bezier(.4,0,.6,1)" })));

const ROUND = { from: 0.76, half: 0.825, until: 0.89 };
/** Off gently in the first half, home gently in the second, at one speed where they meet. */
const ROUNDS = { near: "cubic-bezier(.45,0,.75,.6)", far: "cubic-bezier(.25,.4,.55,1)" } as const;
/** Half the ring at a time: a window turning about the ring's middle, and the ring in it turned back as much. */
const sweep = (side: "near" | "far", from: number, until: number): Track[] => [
  part(`sweep-${side}`, [{ at: from, transform: "rotate(0deg)", ease: ROUNDS[side] }, { at: until, transform: "rotate(180deg)" }]),
  part(`still-${side}`, [{ at: from, transform: "rotate(0deg)", ease: ROUNDS[side] }, { at: until, transform: "rotate(-180deg)" }]),
];

export function buildLightbox(row: HTMLElement, box: HTMLElement, gate: Gate, settled: (progress: number) => void) {
  return assemble(
    row,
    {
      tracks: [
        strike("ends", [[0.1, OUT], [0.24, 0.8], [0.34, 0.8], [0.5, OUT]]),
        strike("light", [[0.16, OUT], [0.5, 1]]),
        ...run(gate, 0, 0.18, 0.76),
        ...run(gate, 1, 0.24, 0.84),
        ...sweep("near", ROUND.from, ROUND.half),
        ...sweep("far", ROUND.half, ROUND.until),
        part("write", [{ at: 0.86, transform: "translateX(-100%)", ease: "cubic-bezier(.4,0,.3,1)" }, { at: 0.98, transform: "translateX(0%)" }]),
        part("written", [{ at: 0.86, transform: "translateX(100%)", ease: "cubic-bezier(.4,0,.3,1)" }, { at: 0.98, transform: "translateX(0%)" }]),
      ],
      // Gently: the light is on, and both films wind on by their last frame or two.
      gently: () => [...run(gate, 0, 0, 0.92, filmsStart.at - 1.4), ...run(gate, 1, 0.06, 1, filmsStart.at - 1.8)],
      // From its top edge coming up at the foot of the screen to the box standing well above the middle of it.
      range: () => ({ start: 0, length: window.innerHeight * 0.64 + box.offsetHeight / 2 }),
    },
    settled,
  );
}
