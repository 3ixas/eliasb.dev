import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";
import { frameStart, PITCH } from "@/components/site/film-ink";
import { caught, filmsStart } from "@/components/site/lightbox-state";

/*
 * How Joveen's lightbox switches on (calm climb): the box is simply there, dark. Its tube strikes at the ends, catches,
 * drops and holds, and the glass, the film and the ground are lit by it. Two films run in from the right, the second a
 * little behind the first, catching at each frame, and stop in register; the pencil goes round the sixth frame and
 * writes. It opens in place, in less than a screen, and then keeps still.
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

/** How many places a film's run is told in: enough for every catch along it. */
const PLACES = 84;
/** A film's run: in fast, slowing all the way, once just past its place and back. */
function run(gate: Gate, k: number, from: number, until: number): Track[] {
  // It starts with its cut end lying just past the box.
  const start = filmsStart.at - (gate.right + gate.frame * 0.1 - headOf(gate, filmsStart.at)) / (PITCH * gate.frame);
  const places = Array.from({ length: PLACES + 1 }, (_, i) => {
    const t = i / PLACES;
    const past = t > 0.88 ? 0.07 * Math.sin(((t - 0.88) / 0.12) * Math.PI) : 0;
    const along = start + (filmsStart.at - start) * (1 - (1 - t) ** 2.1);
    return { at: from + (until - from) * t, frame: i === PLACES ? filmsStart.at : caught(along, 0.085) + past };
  });
  return [
    part(`film-${k}`, places.map(({ at, frame }) => ({ at, transform: `translateX(${((filmsStart.at - frame) * PITCH * gate.frame).toFixed(2)}px)` }))),
    part(`curl-${k}`, places.map(({ at, frame }) => ({ at, transform: `scaleX(${curlAt(gate, frame).toFixed(4)})` }))),
  ];
}

/** Too little light to see, and enough that the browser has its layers ready when the tube strikes (lightbox.css, --unlit). */
const OUT = 0.003;
const strike = (name: string, steps: readonly (readonly [number, number])[]) => part(name, steps.map(([at, opacity]) => ({ at, opacity })));

const ROUND = { from: 0.78, half: 0.815, until: 0.85 };
/** Half the ring at a time: a window turning about the ring's middle, and the ring in it turned back as much. */
const sweep = (side: "near" | "far", from: number, until: number): Track[] => [
  part(`sweep-${side}`, [{ at: from, transform: "rotate(0deg)" }, { at: until, transform: "rotate(180deg)" }]),
  part(`still-${side}`, [{ at: from, transform: "rotate(0deg)" }, { at: until, transform: "rotate(-180deg)" }]),
];

export function buildLightbox(row: HTMLElement, box: HTMLElement, gate: Gate, settled: (progress: number) => void) {
  return assemble(
    row,
    {
      tracks: [
        strike("ends", [[0.25, OUT], [0.26, 0.7], [0.272, 0.12], [0.296, 0.12], [0.306, 1], [0.39, 1], [0.42, OUT]]),
        strike("light", [[0.3, OUT], [0.31, 0.5], [0.328, 0.14], [0.35, 0.2], [0.361, 0.86], [0.379, 0.62], [0.405, 1]]),
        ...run(gate, 0, 0.34, 0.75),
        ...run(gate, 1, 0.38, 0.79),
        ...sweep("near", ROUND.from, ROUND.half),
        ...sweep("far", ROUND.half, ROUND.until),
        part("write", [{ at: 0.84, transform: "translateX(-100%)" }, { at: 0.91, transform: "translateX(0%)" }]),
        part("written", [{ at: 0.84, transform: "translateX(100%)" }, { at: 0.91, transform: "translateX(0%)" }]),
      ],
      // From its top edge coming up at the foot of the screen to the box standing a little above the middle of it.
      range: () => ({ start: 0, length: Math.max(window.innerHeight * 0.7, (window.innerHeight + box.offsetHeight) / 2 + 50) }),
    },
    settled,
  );
}
