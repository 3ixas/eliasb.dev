import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { STAGES, WINDOW } from "@/components/site/string-ink";

/*
 * Argus Risk's tags, hung as they come up the screen: each is slid along the rail to its place edge on, its string wound,
 * and turns to face you as the string runs down, the next on its way before the last is still, like one breath of air
 * along the rail; and as they come to rest the stale one takes its stamp.
 */

/** The tag that opens already stale, whose stamp is the build's last moment; any other is stamped as its price ages. */
export const OPENS_STALE = 2;

/** Each tag: how far round it is wound, in degrees, and when it sets off and is still. */
const SPINS = [
  { wound: 90, from: 0.04, until: 0.64 },
  { wound: -90, from: 0.14, until: 0.76 },
  { wound: 90, from: 0.24, until: 0.88 },
] as const;
/** A quarter turn winds a string as far as its strip is drawn, and shortens it by this, in px. */
const QUARTER = 90;
const WINDS_UP = 7;
const STAMPS = 0.84;
/** How far along the rail the first comes, in px, and each after it that much further. */
const SLIDES = 34;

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

const sampled = (part: string, from: number, until: number, places: number, poseAt: (t: number) => Pose): Track => ({
  part,
  keys: Array.from({ length: places + 1 }, (_, k) => {
    const at = from + ((until - from) * k) / places;
    return { at, ...poseAt(at) };
  }),
});

function unwinding(): Track[] {
  return SPINS.flatMap(({ wound, from, until }, k): Track[] => {
    const angle = (t: number) => wound * unwound(between(t, from, until));
    const tight = (t: number) => Math.abs(angle(t)) / QUARTER;
    const face = (part: string, turned: number, which: "dark" | "lit") => sampled(`${which}-${part}-${k}`, from, until, 48, (t) => ({ opacity: Math.max(READY, lightOn(angle(t) + turned)[which]) }));
    // The strip is stepped, never slid: each place shows one stage of the twist.
    const stages: { at: number; stage: number }[] = [];
    for (let i = 0; i <= 240; i++) {
      const at = from + ((until - from) * i) / 240;
      const stage = Math.round(tight(at) * STAGES);
      if (stages.at(-1)?.stage !== stage) stages.push({ at, stage });
    }
    return [
      sampled(`spin-${k}`, from, until, 60, (t) => ({
        transform: `translateY(${(-WINDS_UP * tight(t)).toFixed(2)}px) rotateY(${angle(t).toFixed(2)}deg)`,
      })),
      { part: `twist-${k}`, keys: stages.map(({ at, stage }) => ({ at, transform: stageAt(stage), ease: "step-end" })) },
      sampled(`cast-${k}`, from, until, 60, (t) => ({ transform: `scaleX(${castOf(angle(t)).toFixed(3)})` })),
      // Tags stay within ±90° during the build, so only the front face's shading tracks change; back shading stays at rest.
      face("front", 0, "dark"),
      face("front", 0, "lit"),
      { part: `rail-${k}`, keys: [{ at: from - 0.04, translate: `${SLIDES * (k + 1)}px 0`, ease: "cubic-bezier(.3,0,.2,1)" }, { at: until - 0.12, translate: "0px 0" }] },
    ];
  }).concat(
    // The ink comes up as the stamp is eased down on to the paper.
    { part: "stamp", keys: [{ at: STAMPS, opacity: 0, transform: "scale(1.08)", ease: "cubic-bezier(.4,0,.2,1)" }, { at: 1, opacity: 1, transform: "scale(1)" }] },
  );
}

export const buildTags = (row: HTMLElement) => assemble(row, { tracks: unwinding() });
