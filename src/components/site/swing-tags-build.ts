import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { STAGES, WINDOW } from "@/components/site/string-ink";

/*
 * How Argus Risk's tags open (calm climb): they hang from their rail edge on, their strings a little wound. As the page
 * scrolls each turns to face you, slowly, the next on its way before the last is still, like one breath of air along the
 * rail; and as they come to rest the stale one takes its stamp. In place, in under a screen.
 */

/** The least room over the rail, in px, once the tags are whole. */
const RAIL_CLEAR = 110;
/** The tag that opens already stale, whose stamp is the build's last moment; any other is stamped as its price ages. */
export const OPENS_STALE = 2;
/** Each tag: how far round it is wound, in degrees, and when it sets off and is still. Each starts edge on. */
const SPINS = [
  { wound: 90, from: 0.06, until: 0.66 },
  { wound: -90, from: 0.16, until: 0.78 },
  { wound: 90, from: 0.26, until: 0.9 },
] as const;
const STAMPS = 0.86;
/** How much shorter a wound string is, in px. */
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

/** The strings run down from a `share` of a quarter turn. */
function unwinding(share = 1): Track[] {
  return SPINS.flatMap(({ wound, from, until }, k): Track[] => {
    const angle = (t: number) => wound * share * unwound(between(t, from, until));
    const tight = (t: number) => Math.abs(angle(t) / wound);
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

export const tagTracks = (): Track[] => [
  ...unwinding(),
  // The ink comes up as the stamp is eased down on to the paper.
  {
    part: "stamp",
    keys: [
      { at: STAMPS, opacity: 0, transform: "scale(1.08)", ease: "cubic-bezier(.4,0,.2,1)" },
      { at: STAMPS + 0.12, opacity: 1, transform: "scale(1)" },
    ],
  },
];

/** Gently: printed and stamped, they only turn the last of the way to face you. */
const settles = () => unwinding(0.42);

export function buildTags(row: HTMLElement, settled: (progress: number) => void) {
  return assemble(
    row,
    {
      tracks: tagTracks(),
      gently: settles,
      // From the rail showing at the foot of the screen to the whole of it standing well above the middle, or, where it
      // is nearly as tall as the screen, to its rail nearing the top: the stamp lands while all three tags are in view.
      range: () => {
        const start = row.offsetHeight * 0.1;
        const whole = Math.min(window.innerHeight * 0.62 + row.offsetHeight / 2, window.innerHeight - RAIL_CLEAR);
        return { start, length: whole - start };
      },
    },
    settled,
  );
}
