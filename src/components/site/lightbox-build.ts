import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";
import { frameStart, PITCH } from "@/components/site/film-ink";
import { filmsStart } from "@/components/site/lightbox-state";

/* Joveen's lightbox is on, and as it comes up the screen its two films wind on to the frames he is looking at, and slow into register. */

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
/** A film's run from frame `start`: slowing all the way into its place. */
function run(gate: Gate, k: number, from: number, until: number, start: number): Track[] {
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

/** Both films wind on by their last frame or two, the second a little behind the first. */
export const buildLightbox = (row: HTMLElement, gate: Gate) => assemble(row, { tracks: [...run(gate, 0, 0, 0.92, filmsStart.at - 1.4), ...run(gate, 1, 0.06, 1, filmsStart.at - 1.8)] });
