import { assemble, type Pose, type Track } from "@/components/parts/assembly-engine";
import { STAGES, WINDOW } from "@/components/site/string-ink";

/*
 * How Argus Risk's tags open (calm climb): they hang from their rail edge on, their strings wound tight. As the page
 * scrolls each string lets go and spins its tag down its twist, front, source, front, quick at first and then slower, a
 * touch past square and back; and last the stamp lands on the stale one and moves it. In place, in under a screen.
 */

/** The least room over the rail, in px, once the tags are whole. */
const RAIL_CLEAR = 110;
/** The tag that opens already stale, whose stamp is the build's last moment; any other is stamped as its price ages. */
export const OPENS_STALE = 2;
/** Each tag: how far round it is wound, in degrees, and when it lets go and is still. Each starts and ends edge on or square. */
const SPINS = [
  { wound: 450, from: 0.28, until: 0.8 },
  { wound: -630, from: 0.31, until: 0.885 },
  { wound: 810, from: 0.33, until: 0.95 },
] as const;
const STAMPS = 0.958;
/** How much shorter a wound string is, in px. */
const WINDS_UP = 9;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const between = (t: number, from: number, until: number) => clamp((t - from) / (until - from));

/** Where it is let go past square, and how fast it still turns there. */
const PAST = 0.76;
const CARRY = 0.4;
/** A wound string running down, 1 to 0: it gathers way, slows, goes a touch past and settles back. */
function unwound(x: number) {
  if (x < PAST) {
    const y = x / PAST;
    return 1 - ((3 - CARRY) * y * y + (CARRY - 2) * y * y * y);
  }
  const z = (x - PAST) / (1 - PAST);
  return (-CARRY / PAST) * ((1 - PAST) / Math.PI) * Math.sin(z * Math.PI) * (1 - z);
}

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

export function tagTracks(): Track[] {
  return SPINS.flatMap(({ wound, from, until }, k): Track[] => {
    const angle = (t: number) => wound * unwound(between(t, from, until));
    const knock = (t: number) => (k === OPENS_STALE ? Math.sin(between(t, STAMPS, STAMPS + 0.04) * Math.PI) : 0);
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
        transform: `translateY(${(knock(t) * 3 - WINDS_UP * tight(t) ** 1.5).toFixed(2)}px) rotate(${(knock(t) * 0.7).toFixed(2)}deg) rotateY(${angle(t).toFixed(2)}deg)`,
      })),
      { part: `twist-${k}`, keys: stages.map(({ at, stage }) => ({ at, transform: stageAt(stage), ease: "step-end" })) },
      sampled(`cast-${k}`, 120, (t) => ({ transform: `scaleX(${castOf(angle(t)).toFixed(3)})` })),
      face("front", 0, "dark"),
      face("front", 0, "lit"),
      face("back", 180, "dark"),
      face("back", 180, "lit"),
    ];
  }).concat(
    // Pressed, not faded: the ink is there all at once, a little squashed, and eases to its size.
    {
      part: "stamp",
      keys: [
        { at: STAMPS - 0.001, opacity: 0, transform: "scale(1.2)" },
        { at: STAMPS, opacity: 1, transform: "scale(1.2)", ease: "cubic-bezier(.2,.9,.3,1)" },
        { at: STAMPS + 0.022, opacity: 1, transform: "scale(1)" },
      ],
    },
  );
}

export function buildTags(row: HTMLElement, settled: (progress: number) => void) {
  return assemble(
    row,
    {
      tracks: tagTracks(),
      // From the rail showing at the foot of the screen to the whole of it standing a little above the middle, or, where it
      // is nearly as tall as the screen, to its rail nearing the top: the stamp lands while all three tags are in view.
      range: () => {
        const start = row.offsetHeight * 0.1;
        const whole = Math.min(window.innerHeight * 0.52 + row.offsetHeight / 2, window.innerHeight - RAIL_CLEAR);
        return { start, length: whole - start };
      },
    },
    settled,
  );
}
