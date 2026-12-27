import { assemble, spareRoom, startToRestInTheMiddle, type Key, type Track } from "@/components/parts/assembly-engine";

/*
 * How Flowtime's timer comes apart and goes back together (calm climb): whole in three-quarter view, it opens along its
 * own axis from both ends, its train turns while it stands open, and it closes in working order, from the case back to
 * the knob, as it turns to face you. Then it keeps still. Every length is in the timer's units (wind-up-timer.css --u).
 */

const u = (units: number) => `calc(var(--u) * ${units})`;
const z = (units: number, turn = 0) => `translateZ(${u(units)})${turn ? ` rotate(${turn}deg)` : ` rotate(0deg)`}`;

/** Leaves slowly, arrives slowly: a part with some weight to it. */
const OPEN = "cubic-bezier(.4,0,.3,1)";
/** The same way home, so all of them close as one. */
const HOME = "cubic-bezier(.45,0,.25,1)";

/** The build is done here; the rest of the range is the timer, whole, riding up more slowly than the page. */
const DONE = 0.83;

/** Each part, from the back of the timer to the front: how far it goes, when it leaves and when it comes home. */
const PARTS = [
  { part: "back", out: -470, leaves: 0.06, home: 0.38 },
  { part: "shell", out: -275, leaves: 0.075, home: 0.4 },
  { part: "movement", out: -80, leaves: 0.08, home: 0.42 },
  { part: "spring", out: 88, leaves: 0.09, home: 0.44 },
  { part: "dial", out: 236, leaves: 0.08, home: 0.46 },
  { part: "hand", out: 362, leaves: 0.06, home: 0.48 },
  { part: "bezel", out: 484, leaves: 0.03, home: 0.5 },
  { part: "knob", out: 640, leaves: 0, home: 0.52 },
] as const;
const LEAVING = 0.26;
const COMING = 0.31;

/** `spread` is how far apart this screen has room for them, as a share of the whole distance. */
const parts = (spread: number): Track[] => PARTS.map(({ part, out, leaves, home }) => ({
  part,
  keys: [
    { at: leaves, transform: z(0), ease: OPEN },
    { at: leaves + LEAVING, transform: z(out * spread) },
    { at: home, transform: z(out * spread, part === "knob" ? -50 : 0), ease: HOME },
    { at: home + COMING, transform: z(0) },
  ],
}));

/**
 * The going train, turned by the mainspring while it stands open: every wheel at its own ratio, so the teeth stay
 * meshed (timer-layers.tsx draws them at the same counts).
 */
export const TRAIN = { centre: 60, centrePinion: 10, third: 48, thirdPinion: 8, fourth: 40, fourthPinion: 8, escape: 15 } as const;
const second = -TRAIN.centre / TRAIN.centrePinion;
const third = (second * -TRAIN.third) / TRAIN.thirdPinion;
const fourth = (third * -TRAIN.fourth) / TRAIN.fourthPinion;
const turns = (part: string, ratio: number): Track => ({
  part,
  keys: [
    { at: 0.2, transform: "rotate(0deg)", ease: "cubic-bezier(.4,0,.6,1)" },
    { at: 0.6, transform: `rotate(${ratio * 7}deg)` },
  ],
});
const train = [turns("centre", 1), turns("third", second), turns("fourth", third), turns("escape", fourth)];

/** The whole timer's turn, about an axis across the line it opens along, and the step back that keeps it all in view. */
function turn(lean: { x: number; y: number }, open: { x: number; y: number; scale: number }): Track {
  const pose = (x: number, y: number, scale: number, tilt: number) => `translate(${u(x)}, ${u(y)}) scale(${scale}) rotate3d(${lean.x}, ${lean.y}, 0, ${tilt}deg)`;
  return {
    part: "turn",
    keys: [
      { at: 0, transform: pose(0, 0, 0.9, 36), ease: "cubic-bezier(.4,0,.3,1)" },
      { at: 0.28, transform: pose(open.x, open.y, open.scale, 57), ease: "linear" },
      { at: 0.38, transform: pose(open.x, open.y, open.scale, 54), ease: "cubic-bezier(.45,0,.25,1)" },
      { at: DONE, transform: pose(0, 0, 1, 0) },
    ],
  };
}

/** Gently: whole, it turns the last of the way to face you as its knob is wound. */
const winds = (lean: { x: number; y: number }) => (): Track[] => [
  {
    part: "turn",
    keys: [
      { at: 0, transform: `rotate3d(${lean.x}, ${lean.y}, 0, 22deg)`, ease: HOME },
      { at: 0.9, transform: `rotate3d(${lean.x}, ${lean.y}, 0, 0deg)` },
    ],
  },
  { part: "knob", keys: [{ at: 0.1, transform: z(0, -70), ease: HOME }, { at: 1, transform: z(0) }] },
];

/** One shadow for the timer standing and one, wider and fainter, for it open: they cross-fade, and neither changes. */
const fades = (part: string, keys: Key[]): Track => ({ part, keys });

/**
 * The timer's row is taller than the timer by the room it gains: it starts up with the page, slows to about a quarter of
 * the scroll's speed while it is open, and leaves with the page again. Over the range it rises at about 40% of it.
 */
const RISE = 0.43;
/** Midway through the part of the scroll where it stands whole and all but still, and how much of its room is behind it there. */
const RESTS = { at: 0.865, slipped: 0.88 };

export function buildTimer(row: HTMLElement, object: HTMLElement, settled: (progress: number) => void) {
  const style = getComputedStyle(object);
  const number = (name: string) => Number(style.getPropertyValue(name));
  // How far down its row it has slipped at each point, as a share of the room: none while it enters, then most of it.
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
  const lean = { x: number("--lean-x"), y: number("--lean-y") };
  return assemble(
    row,
    {
      gently: winds(lean),
      tracks: [
        ride,
        turn(lean, { x: number("--open-x"), y: number("--open-y"), scale: number("--open-scale") }),
        ...parts(number("--open-spread")),
        ...train,
        fades("stands", [
          { at: 0, opacity: 0.8 },
          { at: 0.16, opacity: 0 },
          { at: 0.62, opacity: 0 },
          { at: DONE, opacity: 1 },
        ]),
        fades("floats", [
          { at: 0.06, opacity: 0 },
          { at: 0.26, opacity: 1 },
          { at: 0.48, opacity: 1 },
          { at: 0.72, opacity: 0 },
        ]),
        fades("shade", [
          { at: 0.02, opacity: 1 },
          { at: 0.1, opacity: 0 },
          { at: 0.74, opacity: 0 },
          { at: DONE, opacity: 1 },
        ]),
        // Its answer stands where its back and its shell did, once they are home: its words come in, and its slider is
        // drawn from the left end, where the thumb starts as a point and runs out to the minutes it stands at.
        { part: "words", keys: [{ at: 0.66, opacity: 0, translate: "0 14px", ease: "cubic-bezier(.2,.6,.3,1)" }, { at: 0.8, opacity: 1, translate: "0 0" }] },
        { part: "track", keys: [{ at: 0.655, transform: "scaleX(0)", ease: "cubic-bezier(.4,0,.2,1)" }, { at: 0.785, transform: "scaleX(1)" }] },
        { part: "run", keys: [{ at: 0.69, transform: "translateX(-100%)", ease: "cubic-bezier(.45,0,.2,1)" }, { at: DONE, transform: "translateX(0%)" }] },
        { part: "fill", keys: [{ at: 0.69, transform: "scaleX(0)", ease: "cubic-bezier(.45,0,.2,1)" }, { at: DONE, transform: "scaleX(1)" }] },
        { part: "thumb", keys: [{ at: 0.65, transform: "scale(0)", ease: "cubic-bezier(.3,0,.2,1)" }, { at: 0.71, transform: "scale(1)" }] },
      ],
      range: () => {
        const length = spareRoom(row) / (1 - RISE);
        return { start: startToRestInTheMiddle(row, object, { ...RESTS, length }), length };
      },
    },
    settled,
  );
}
