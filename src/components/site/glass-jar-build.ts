import { assemble, spareRoom, startToRestInTheMiddle, type Key, type Pose, type Track } from "@/components/parts/assembly-engine";
import { handfuls } from "@/components/site/jar-state";
import { FILM, LABEL, LEANS, lies, NOTE, PITCH, ringPose, RINGS, STANDS, stripPose, u, wallPose, type Ring } from "@/components/site/jar-geometry";

/*
 * How Threshold's jar comes apart and goes back together (calm climb): its lid unscrews, lifts and lets go its sealing
 * disc; the twine slackens and drops down the glass, the label comes off its curve and lies flat; the notes rise out of the mouth one after another,
 * unfold and stand in the air in their order; and the glass leans over to show its mouth, its thread and its base. Then,
 * in working order, it stands up again, the notes fold and drop back, the label wraps, the twine ties, and the disc and
 * the lid go home, the last of it the lid's turn on its thread. Every length is in the jar's millimetres.
 *
 * The notes are the answer's, so the build is laid again whenever there are more or fewer of them.
 */

/** Leaves slowly, arrives slowly: a part with some weight to it. */
const OPEN = "cubic-bezier(.4,0,.3,1)";
/** The same way home. */
const HOME = "cubic-bezier(.45,0,.25,1)";
/** On through the mouth at the speed it came over it, and slowing on to the pile. */
const LETS_DOWN = "cubic-bezier(.25,.4,.35,1)";
/** The build is done here; the rest of the range is the jar, whole, riding up more slowly than the page. */
const DONE = 0.83;
/** At most this many handfuls of notes come out, whatever the answer. */
const HANDFULS = 7;

/** A part that goes out to one pose and comes home again. */
const trip = (part: string, rest: Pose, out: Pose, [leaves, gone, back, home]: readonly [number, number, number, number], ease = HOME): Track => ({
  part,
  keys: [{ at: leaves, ...rest, ease: OPEN }, { at: gone, ...out, ease: "linear" }, { at: back, ...out, ease }, { at: home, ...rest }],
});
const move = (x: number, y: number, turn = 0, scale = 1) => ({ transform: `translate(${u(x)}, ${u(y)}) rotate(${turn}deg) scale(${scale})` });

type Span = readonly [from: number, to: number];
const PASSES = 24;
/** The lid's turn on its thread, told by the knurls that pass as it goes: each frame of the film in its turn. Without `away` it starts part undone. */
function screw(passes: number, home: Span, away?: Span): Track[] {
  const turn = passes * PITCH;
  const film = Array.from({ length: FILM }, (_, frame): Track => {
    const keys: Key[] = [{ at: 0, opacity: frame === 0 ? 1 : 0, ease: "step-end" }];
    const steps = passes * FILM;
    const pass = ([from, to]: Span, place: (step: number) => number) => {
      for (let step = 1; step <= steps; step++) {
        const shown = ((place(step) % FILM) + FILM) % FILM === frame;
        const last = keys[keys.length - 1].opacity === 1;
        if (shown !== last) keys.push({ at: from + ((to - from) * step) / steps, opacity: shown ? 1 : 0, ease: "step-end" });
      }
    };
    if (away) pass(away, (step) => step);
    pass(home, (step) => -step);
    return { part: `film-${frame}`, keys };
  });
  return [
    {
      part: "spin",
      keys: [
        ...(away
          ? [
              { at: away[0], transform: "rotate(0deg)", ease: "linear" },
              { at: away[1], transform: `rotate(${-turn}deg)`, ease: "linear" },
            ]
          : []),
        { at: home[0], transform: `rotate(${-turn}deg)`, ease: "linear" },
        { at: home[1], transform: "rotate(0deg)" },
      ],
    },
    ...film,
  ];
}

/** The glass leans: its rings open and its wall shortens together, and the whole of it rolls a little on its foot. */
function lean(roll: number): Track[] {
  const when = [0.21, 0.35, 0.44, 0.56] as const;
  return [
    ...(Object.keys(RINGS) as Ring[]).map((ring) => trip(`ring-${ring}`, { transform: ringPose(ring, STANDS) }, { transform: ringPose(ring, LEANS) }, when)),
    trip("wall", { transform: wallPose(STANDS) }, { transform: wallPose(LEANS) }, when),
    trip("glass", { transform: "rotate(0deg)" }, { transform: `rotate(${roll}deg)` }, when),
  ];
}

/** The label comes off its curve by degrees, each strip true to the curve it is on at every step. */
function peel(out: { x: number; y: number; turn: number; scale: number; by: number }): Track[] {
  const leaves = 0.1;
  const flat = 0.25;
  const wraps = 0.56;
  const on = 0.69;
  const steps = 6;
  const strips = Array.from({ length: LABEL.strips }, (_, k): Track => {
    const bend = (from: number, to: number, way: (t: number) => number) =>
      Array.from({ length: steps + 1 }, (_, step): Key => {
        const t = step / steps;
        return { at: from + (to - from) * t, transform: stripPose(k, way(t)), ease: "linear" };
      });
    const smooth = (t: number) => t * t * (3 - 2 * t);
    return { part: `strip-${k}`, keys: [...bend(leaves, flat, smooth), ...bend(wraps, on, (t) => 1 - smooth(t))] };
  });
  const off = move(out.x, out.y, out.turn, out.scale);
  // Where it goes down past the tag, it draws in and to the side first, and comes back the same way.
  const aside = move(out.by, out.y * 0.12, 0, out.scale);
  const label: Track = {
    part: "label",
    keys: [
      { at: leaves, ...move(0, 0), ease: OPEN },
      ...(out.by ? [{ at: 0.15, ...aside, ease: "cubic-bezier(.3,0,.2,1)" }] : []),
      { at: 0.27, ...off, ease: "linear" },
      { at: 0.53, ...off, ease: HOME },
      ...(out.by ? [{ at: 0.65, ...aside, ease: "cubic-bezier(.4,0,.2,1)" }] : []),
      { at: on, ...move(0, 0) },
    ],
  };
  return [
    ...strips,
    label,
    trip("curve", { opacity: 1 }, { opacity: 0 }, [leaves, leaves + 0.05, on - 0.05, on]),
  ];
}

type Air = { byX: number; byY: number; x: number; y: number; dx: number; dy: number; scale: number; fan: number; most: number };

/** The notes: up through the mouth folded, out to their places, open; then shut, back over the mouth, and down. */
function notes(feet: readonly number[], air: Air): Track[] {
  const held = handfuls(feet.length, HANDFULS);
  const hands = held[held.length - 1] + 1;
  const close = hands > 1 ? Math.min(1, air.most / (hands - 1)) : 1;
  return feet.flatMap((up, k): Track[] => {
    const hand = held[k];
    const inHand = k - held.indexOf(hand);
    const size = held.lastIndexOf(hand) - held.indexOf(hand);
    // The last in goes first out, and the first out goes last in: nothing passes through anything.
    const order = hands > 1 ? (hands - 1 - hand) / (hands - 1) : 0;
    const gap = Math.min(0.016 * (hands - 1), 0.07);
    const leaves = 0.15 + order * gap;
    const back = 0.43 + (1 - order) * gap;
    const rest = { transform: lies(k, up) };
    const over = move(0, -20 - NOTE.h * 0.5 * NOTE.small, 0, NOTE.small);
    // Down past the mouth first, and only then out, so it goes under the words beside the jar and never over them.
    const beside = move(air.byX, air.byY, 0, (NOTE.small + air.scale) / 2);
    const spread = hands > 1 ? hand / (hands - 1) - 0.5 : 0;
    const out = move(air.x + hand * air.dx * close + inHand * 0.8 - size * 0.4, air.y + hand * air.dy * close - inHand * 1.1 + Math.abs(spread) * air.fan * 1.6, spread * air.fan, air.scale);
    const drift = move(air.x + hand * air.dx * close + inHand * 0.8 - size * 0.4, air.y + hand * air.dy * close - inHand * 1.1 + Math.abs(spread) * air.fan * 1.6 - 2.5, spread * air.fan * 0.7, air.scale);
    return [
      {
        part: `note-${k}`,
        keys: [
          { at: leaves, ...rest, ease: "cubic-bezier(.45,0,.75,.65)" },
          { at: leaves + 0.055, ...over, ease: "cubic-bezier(.3,.4,.7,.8)" },
          { at: leaves + 0.085, ...beside, ease: "cubic-bezier(.2,.4,.2,1)" },
          { at: leaves + 0.15, ...out, ease: "linear" },
          { at: back, ...drift, ease: "cubic-bezier(.45,0,.75,.65)" },
          { at: back + 0.1, ...over, ease: LETS_DOWN },
          { at: back + 0.17, ...rest },
        ],
      },
      {
        part: `low-${k}`,
        keys: [
          { at: leaves + 0.07, transform: "scaleY(-1)", ease: "cubic-bezier(.4,0,.2,1)" },
          { at: leaves + 0.17, transform: "scaleY(1)", ease: "linear" },
          { at: back - 0.01, transform: "scaleY(1)", ease: "cubic-bezier(.5,0,.5,1)" },
          { at: back + 0.06, transform: "scaleY(-1)" },
        ],
      },
    ];
  });
}

/** Gently: its lid screws down the last of its thread, and the tag on its neck comes to hang straight. */
const closes = (): Track[] => {
  const home: Span = [0.1, 0.9];
  return [
    ...screw(7, home),
    { part: "lid", keys: [{ at: home[0], ...move(0, -1.6), ease: "linear" }, { at: home[1], ...move(0, 0) }] },
    { part: "tag", keys: [{ at: 0, transform: "rotate(9deg) scale(1)", ease: "cubic-bezier(.45,0,.25,1)" }, { at: 1, transform: "rotate(0deg) scale(1)" }] },
  ];
};

/**
 * The jar's row is taller than the jar by the room it gains: it starts up with the page, slows to about a quarter of the
 * scroll's speed while it is open, and leaves with the page again. Over the range it rises at about 40% of it, as the
 * timer does.
 */
const RISE = 0.43;
/** Midway through the part of the scroll where it stands whole and all but still, and how much of its room is behind it there. */
const RESTS = { at: 0.865, slipped: 0.88 };

/** Builds the jar `object` in its `row`, with a note at each of `feet`. */
export function buildJar(row: HTMLElement, object: HTMLElement, feet: readonly number[], settled: (progress: number) => void) {
  const style = getComputedStyle(object);
  const number = (name: string) => Number(style.getPropertyValue(name));
  const slip = (share: number) => `0 calc(var(--room) * ${share})`;
  const ride: Track = {
    part: "ride",
    rides: true,
    keys: [
      { at: 0, translate: slip(0), ease: "cubic-bezier(.6,0,.9,.2)" },
      { at: 0.28, translate: slip(0.05), ease: "linear" },
      { at: 0.9, translate: slip(0.93), ease: "cubic-bezier(.25,.49,.6,1)" },
      { at: 1, translate: slip(1) },
    ],
  };
  const open = number("--open-scale");
  const tracks: Track[] = [
    ride,
    {
      part: "stage",
      keys: [
        { at: 0, ...move(0, 0), ease: "cubic-bezier(.4,0,.3,1)" },
        { at: 0.24, ...move(number("--open-x"), number("--open-y"), 0, open), ease: "linear" },
        { at: 0.5, ...move(number("--open-x"), number("--open-y"), 0, open), ease: "cubic-bezier(.5,0,.2,1)" },
        { at: 0.76, ...move(0, 0) },
      ],
    },
    // The lid: up its thread by one turn's rise, then off; and back the same way.
    {
      part: "lid",
      keys: [
        { at: 0.01, ...move(0, 0), ease: "linear" },
        { at: 0.12, ...move(0, -4.4), ease: "cubic-bezier(.4,0,.2,1)" },
        { at: 0.25, ...move(number("--lid-x"), number("--lid-y"), number("--lid-turn")), ease: "linear" },
        { at: 0.55, ...move(number("--lid-x"), number("--lid-y") - 2, number("--lid-turn") * 0.8), ease: HOME },
        { at: 0.71, ...move(0, -4.4), ease: "linear" },
        { at: DONE - 0.005, ...move(0, 0) },
      ],
    },
    {
      part: "seal",
      keys: [
        { at: 0.01, ...move(0, 0), ease: "linear" },
        { at: 0.12, ...move(0, -4.4), ease: "cubic-bezier(.4,0,.2,1)" },
        { at: 0.27, ...move(number("--seal-x"), number("--seal-y"), number("--lid-turn") * -0.5), ease: "linear" },
        { at: 0.54, ...move(number("--seal-x"), number("--seal-y") + 1.5, number("--lid-turn") * -0.35), ease: HOME },
        { at: 0.69, ...move(0, -4.4), ease: "linear" },
        { at: DONE - 0.005, ...move(0, 0) },
      ],
    },
    ...screw(PASSES, [0.71, DONE - 0.005], [0.01, 0.12]),
    ...lean(number("--roll")),
    ...peel({ x: number("--label-x"), y: number("--label-y"), turn: number("--label-turn"), scale: number("--label-scale"), by: number("--label-by") }),
    trip("twine", move(0, 0), move(number("--twine-x"), number("--twine-y"), 4, 1.26), [0.13, 0.28, 0.56, 0.7]),
    // As the jar steps back the tag comes forward by as much, in step with it, so its words keep their size.
    {
      part: "tag",
      keys: [
        { at: 0, transform: "rotate(0deg) scale(1)", ease: "cubic-bezier(.4,0,.3,1)" },
        { at: 0.24, transform: `rotate(9deg) scale(${(1 / open).toFixed(3)})`, ease: "linear" },
        { at: 0.5, transform: `rotate(9deg) scale(${(1 / open).toFixed(3)})`, ease: "cubic-bezier(.5,0,.2,1)" },
        { at: 0.76, transform: "rotate(0deg) scale(1)" },
      ],
    },
    ...notes(feet, { byX: number("--by-x"), byY: number("--by-y"), x: number("--air-x"), y: number("--air-y"), dx: number("--air-dx"), dy: number("--air-dy"), scale: number("--air-scale"), fan: number("--air-fan"), most: number("--air-most") }),
    trip("bent", { opacity: 1 }, { opacity: 0 }, [0.15, 0.2, 0.55, 0.62]),
    { part: "stands", keys: [{ at: 0.05, opacity: 1 }, { at: 0.24, opacity: 0.8 }, { at: 0.5, opacity: 0.8 }, { at: 0.76, opacity: 1 }] },
    { part: "floats", keys: [{ at: 0.16, opacity: 0 }, { at: 0.3, opacity: 1 }, { at: 0.45, opacity: 1 }, { at: 0.56, opacity: 0 }] },
    // Its answer stands where its notes did, once they are home.
    { part: "panel", keys: [{ at: 0.62, opacity: 0, translate: "0 14px", ease: "cubic-bezier(.2,.6,.3,1)" }, { at: 0.76, opacity: 1, translate: "0 0" }] },
  ];
  return assemble(
    row,
    {
      tracks,
      gently: closes,
      range: () => {
        const length = spareRoom(row) / (1 - RISE);
        return { start: startToRestInTheMiddle(row, object, { ...RESTS, length }), length };
      },
    },
    settled,
  );
}
