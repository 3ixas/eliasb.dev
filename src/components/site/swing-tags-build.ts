import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { STAGES, WINDOW } from "@/components/site/string-ink";

/*
 * Argus Risk's tags hang from their rail, printed and stamped, their strings a little wound: as they come up the screen
 * each turns the last of the way to face you, the next on its way before the last is still, like one breath of air along
 * the rail.
 */

/** Each tag: how far round it is wound, in degrees, and when it sets off and is still. */
const SPINS = [
  { wound: 38, from: 0.06, until: 0.66 },
  { wound: -38, from: 0.16, until: 0.78 },
  { wound: 38, from: 0.26, until: 0.9 },
] as const;
/** A quarter turn winds a string as far as its strip is drawn, and shortens it by this, in px. */
const QUARTER = 90;
const WINDS_UP = 7;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const between = (t: number, from: number, until: number) => clamp((t - from) / (until - from));

/** A wound string running down, 1 to 0: it gathers way, and slows into its place. */
const unwound = (x: number) => 1 - x * x * x * (x * (x * 6 - 15) + 10);

/** The light comes from the upper left, in front: how much darker or lighter a face is, turned `degrees` from square. */
const SQUARE = 0.83;
export function lightOn(degrees: number) {
  const a = (degrees * Math.PI) / 180;
  // Turned away, it is out of sight, and ready to be turned back by hand.
  if (Math.cos(a) <= 0) return { dark: 0, lit: 0 };
  const light = Math.cos(a) * SQUARE - Math.sin(a) * Math.sqrt(1 - SQUARE * SQUARE);
  return { dark: clamp((SQUARE - light) * 0.34), lit: clamp((light - SQUARE) / (1 - SQUARE)) * 0.24 };
}
/** How wide the card's shadow is, turned `degrees` from square, as a share of itself. */
export const castOf = (degrees: number) => Math.max(0.07, Math.abs(Math.cos((degrees * Math.PI) / 180)));

/** The strip moved to show one stage of the twist. */
export const stageAt = (stage: number) => `translateX(${-stage * WINDOW.wide}px)`;

/** Too little to see, and enough that the browser has a layer ready before it is wanted. */
const READY = 0.003;

const sampled = (part: string, places: number, poseAt: (t: number) => Pose): Track => ({ part, keys: Array.from({ length: places + 1 }, (_, k) => ({ at: k / places, ...poseAt(k / places) })) });

function unwinding(): Track[] {
  return SPINS.flatMap(({ wound, from, until }, k): Track[] => {
    const angle = (t: number) => wound * unwound(between(t, from, until));
    const tight = (t: number) => Math.abs(angle(t)) / QUARTER;
    const face = (part: string, turned: number, which: "dark" | "lit") => sampled(`${which}-${part}-${k}`, 90, (t) => ({ opacity: Math.max(READY, lightOn(angle(t) + turned)[which]) }));
    // The strip is stepped, never slid: each place shows one stage of the twist.
    const stages: { at: number; stage: number }[] = [];
    for (let at = 0; at <= 1; at += 1 / 400) {
      const stage = Math.round(tight(at) * STAGES);
      if (stages.at(-1)?.stage !== stage) stages.push({ at, stage });
    }
    return [
      sampled(`spin-${k}`, 120, (t) => ({
        transform: `translateY(${(-WINDS_UP * tight(t)).toFixed(2)}px) rotateY(${angle(t).toFixed(2)}deg)`,
      })),
      { part: `twist-${k}`, keys: stages.map(({ at, stage }) => ({ at, transform: stageAt(stage), ease: "step-end" })) },
      sampled(`cast-${k}`, 120, (t) => ({ transform: `scaleX(${castOf(angle(t)).toFixed(3)})` })),
      face("front", 0, "dark"),
      face("front", 0, "lit"),
      face("back", 180, "dark"),
      face("back", 180, "lit"),
    ];
  });
}

export const buildTags = (row: HTMLElement) => assemble(row, { tracks: unwinding() });
