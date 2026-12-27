import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { BLURS, focusAt, shownAt, type Stop } from "@/components/site/trial-lens-state";

/*
 * Optegra's trial lens lies whole on its print, and as it comes up the screen its lever swings round and brings the page
 * into focus.
 */

/** Where the lever lies, and how far it swung to get there, in degrees. */
export type Lever = { stop: Stop; swing: number };

const FROM = 0.15;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Too little to see, and enough that the browser has a layer ready before it is wanted. */
const READY = 0.003;

const PLACES = 64;
const sampled = (part: string, poseAt: (t: number) => Pose): Track => ({ part, keys: Array.from({ length: PLACES + 1 }, (_, k) => ({ at: k / PLACES, ...poseAt(k / PLACES) })) });

export function lensTracks({ stop, swing }: Lever): Track[] {
  const swung = (t: number) => smooth(Math.max(0, (t - FROM) / (1 - FROM)));
  // Lying at Before already, it has nowhere to swing: the page is soft under it, and that is whole.
  const swings = stop === "after" ? swing : 0;
  const turning = (t: number) => -swings * (1 - swung(t));
  return [
    sampled("swing", (t) => ({ transform: `rotate(${turning(t).toFixed(2)}deg)` })),
    sampled("still", (t) => ({ transform: `rotate(${(-turning(t)).toFixed(2)}deg)` })),
    ...BLURS.slice(1).map((_, index) => sampled(`focus-${index + 1}`, (t) => ({ opacity: stop === "after" ? Math.max(READY, shownAt(focusAt(swung(t)), index + 1)) : 1 }))),
  ];
}

export const buildLens = (row: HTMLElement, lever: Lever) => assemble(row, { tracks: lensTracks(lever) });
