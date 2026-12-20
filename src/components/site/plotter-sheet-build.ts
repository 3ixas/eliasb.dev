import { assemble, spareRoom, type Key, type Track } from "@/components/parts/assembly-engine";

/*
 * How BNP Paribas's plotter sheet opens (calm climb): it lies back on the desk with its run in ink; the run lifts off it
 * in three layers, hinged at Today, until each wire ends on the wall of pins that stands up along the horizon; one price
 * draws taut through them; then the layers lie down into ink, the wall folds flat, and the sheet turns to face you as
 * the clip bites and the calliper closes on the spread. Then it keeps still.
 */

/** Leaves slowly, arrives slowly: something with a little weight. */
const LIFT = "cubic-bezier(.45,0,.2,1)";
/** Quick to set off, long to settle. */
const LIE = "cubic-bezier(.5,0,.12,1)";

/** The build is done here; the rest of the range is the sheet, whole, riding up more slowly than the page. */
const DONE = 0.83;

/** Each layer, the lowest first: how steeply it lifts from Today, when it leaves the paper and when it is home. */
const LAYERS = [
  { lean: 5, leaves: 0.1, home: 0.45 },
  { lean: 14, leaves: 0.075, home: 0.485 },
  { lean: 24, leaves: 0.05, home: 0.52 },
] as const;
const LEAVING = 0.19;
const COMING = 0.15;
const PRICE_LEAN = 19;

/** Hinged at Today and leaning up by `degrees`, and as long as it has to be to still end over the horizon. */
const leaning = (degrees: number) => `rotateY(${-degrees}deg) scaleX(${(1 / Math.cos((degrees * Math.PI) / 180)).toFixed(4)})`;
const FLAT = leaning(0);

const layers: Track[] = LAYERS.flatMap(({ lean, leaves, home }, k): Track[] => [
  {
    part: `wires-${k}`,
    keys: [
      { at: leaves, transform: FLAT, opacity: 0, ease: "linear" },
      { at: leaves + 0.03, transform: leaning(lean * 0.06), opacity: 1, ease: LIFT },
      { at: leaves + LEAVING, transform: leaning(lean), opacity: 1 },
      { at: home, transform: leaning(lean), opacity: 1, ease: LIE },
      { at: home + COMING, transform: FLAT, opacity: 1, ease: "linear" },
      { at: home + COMING + 0.035, transform: FLAT, opacity: 0 },
    ],
  },
  {
    // Thrown down and to the right, further the higher its layer hangs, and drawn in under it as it lies down.
    part: `shadow-${k}`,
    keys: [
      { at: leaves, transform: "skewY(0deg) scaleX(1)", opacity: 0, ease: LIFT },
      { at: leaves + LEAVING, transform: `skewY(${(lean * 0.26).toFixed(2)}deg) scaleX(${(1 + lean * 0.003).toFixed(3)})`, opacity: 1 },
      { at: home, transform: `skewY(${(lean * 0.26).toFixed(2)}deg) scaleX(${(1 + lean * 0.003).toFixed(3)})`, opacity: 1, ease: LIE },
      { at: home + COMING, transform: "skewY(0deg) scaleX(1)", opacity: 0 },
    ],
  },
]);

const part = (name: string, keys: Key[]): Track => ({ part: name, keys });

function turn(desk: { x: number; y: number; scale: number; back: number; round: number }): Track {
  const pose = (x: number, y: number, scale: number, back: number, round: number) => `translate(${x}%, ${y}%) scale(${scale}) rotateX(${back}deg) rotateZ(${round}deg)`;
  const { x, y, scale, back, round } = desk;
  return {
    part: "turn",
    keys: [
      { at: 0, transform: pose(x, y - 6, scale * 1.02, back + 5, round - 7), ease: "cubic-bezier(.3,0,.4,1)" },
      { at: 0.28, transform: pose(x, y, scale, back, round), ease: "linear" },
      { at: 0.47, transform: pose(x, y, scale, back - 3, round + 5), ease: "cubic-bezier(.5,0,.2,1)" },
      { at: 0.745, transform: pose(0, 0, 1, 0, 0), ease: "cubic-bezier(.3,0,.5,1)" },
      // The clip bites, and the paper gives under it.
      { at: 0.785, transform: pose(0, 0.5, 1, 2.6, 0.25), ease: "cubic-bezier(.3,0,.2,1)" },
      { at: DONE, transform: pose(0, 0, 1, 0, 0) },
    ],
  };
}

/** The row is taller than the sheet by the room it gains, as the timer's is: over the range it rises at about 40% of the scroll's speed. */
const RISE = 0.43;

/**
 * On the homepage's stage (plotter-stage.ts) the build is re-timed so each beat rests whole: the price draws only once
 * the wall of pins stands, and the readout fills while it hangs taut; and the camera comes a little closer for the price.
 */
type Stage = { subject: HTMLElement; pace: (scroll: number) => number; paint: (scroll: number) => void };
const staging = {
  taut: [
    { at: 0.33, transform: `${leaning(PRICE_LEAN)} scaleX(0)`, opacity: 1, ease: "cubic-bezier(.6,0,.2,1)" },
    { at: 0.45, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1 },
    { at: 0.5, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1, ease: LIE },
    { at: 0.64, transform: `${FLAT} scaleX(1)`, opacity: 1, ease: "linear" },
    { at: 0.68, transform: `${FLAT} scaleX(1)`, opacity: 0 },
  ],
  readout: [
    { at: 0, opacity: 0 },
    { at: 0.38, opacity: 0 },
    { at: 0.46, opacity: 1 },
  ],
  camera: [
    { at: 0.32, transform: "translate(0%, 0%) scale(1)", ease: LIFT },
    { at: 0.45, transform: "translate(-3%, 2%) scale(1.06)" },
    { at: 0.5, transform: "translate(-3%, 2%) scale(1.06)", ease: LIE },
    { at: 0.66, transform: "translate(0%, 0%) scale(1)" },
  ],
} satisfies Record<string, Key[]>;

export function buildSheet(row: HTMLElement, object: HTMLElement, settled: (progress: number) => void, stage?: Stage) {
  const style = getComputedStyle(object);
  const number = (name: string) => Number(style.getPropertyValue(name));
  // Folded, the wall is squeezed until its beads lie on the dots they are in ink.
  const folded = `rotateY(0deg) scaleX(${number("--fold")})`;
  /** The calliper between its work (0) and where it lies on the paper until then (1), `up` px clear of the sheet. */
  const held = (away: number, up: number) => `translate3d(${number("--rest-x") * away}%, ${number("--rest-y") * away}%, ${up}px) rotate(${84 * away}deg)`;
  const slip = (share: number) => `0 calc(var(--room) * ${share})`;
  return assemble(
    row,
    {
      tracks: [
        {
          part: "ride",
          rides: true,
          keys: [
            { at: 0, translate: slip(0), ease: "cubic-bezier(.6,0,.9,.2)" },
            { at: 0.28, translate: slip(0.05), ease: "linear" },
            { at: 0.9, translate: slip(0.93), ease: "cubic-bezier(.25,.49,.6,1)" },
            { at: 1, translate: slip(1) },
          ],
        },
        turn({ x: number("--desk-x"), y: number("--desk-y"), scale: number("--desk-scale"), back: number("--desk-back"), round: number("--desk-round") }),
        ...layers,
        // Lifted, the run leaves only its impression in the paper.
        part("ink", [
          { at: 0.06, opacity: 1 },
          { at: 0.2, opacity: 0.1 },
          { at: 0.56, opacity: 0.1 },
          { at: 0.67, opacity: 1 },
        ]),
        part("pins", [
          { at: 0.13, transform: folded, opacity: 0, ease: "linear" },
          { at: 0.15, transform: folded, opacity: 1, ease: LIFT },
          { at: 0.32, transform: "rotateY(-90deg) scaleX(1)", opacity: 1 },
          { at: 0.5, transform: "rotateY(-90deg) scaleX(1)", opacity: 1, ease: LIE },
          { at: 0.66, transform: folded, opacity: 1, ease: "linear" },
          { at: 0.7, transform: folded, opacity: 0 },
        ]),
        part("ends", [
          { at: 0.12, opacity: 1 },
          { at: 0.16, opacity: 0 },
          { at: 0.655, opacity: 0 },
          { at: 0.69, opacity: 1 },
        ]),
        ...(stage ? [part("camera", staging.camera)] : []),
        part("taut", stage ? staging.taut : [
          { at: 0.27, transform: `${leaning(PRICE_LEAN)} scaleX(0)`, opacity: 1, ease: "cubic-bezier(.6,0,.2,1)" },
          { at: 0.39, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1 },
          { at: 0.5, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1, ease: LIE },
          { at: 0.64, transform: `${FLAT} scaleX(1)`, opacity: 1, ease: "linear" },
          { at: 0.68, transform: `${FLAT} scaleX(1)`, opacity: 0 },
        ]),
        part("readout", stage ? staging.readout : [
          { at: 0, opacity: 0 },
          { at: 0.66, opacity: 0 },
          { at: 0.76, opacity: 1 },
        ]),
        // The tools lie on the paper, clear of the run, until each is picked up and put to work.
        part("clip", [
          { at: 0.5, transform: "translate(-33%, 12%) rotate(17deg) scale(1)", ease: "cubic-bezier(.5,0,.3,1)" },
          { at: 0.685, transform: "translate(0%, -17%) rotate(-6deg) scale(1.1)", ease: "cubic-bezier(.5,0,.8,.5)" },
          { at: 0.755, transform: "translate(0%, 0%) rotate(0deg) scale(1)" },
        ]),
        part("calliper", [
          { at: 0.55, transform: held(1, 0), ease: "cubic-bezier(.5,0,.6,.6)" },
          // Carried over the wall as it folds, not through it.
          { at: 0.65, transform: held(0.42, 70), ease: "cubic-bezier(.3,.4,.2,1)" },
          { at: 0.76, transform: held(0, 0) },
        ]),
        part("jaw-high", [
          { at: 0.73, transform: "translateY(-13%)", ease: LIE },
          { at: DONE, transform: "translateY(0%)" },
        ]),
        part("jaw-low", [
          { at: 0.73, transform: "translateY(13%)", ease: LIE },
          { at: DONE, transform: "translateY(0%)" },
        ]),
      ],
      // It starts opening with a quarter of it on the screen; on the stage, half a screen before the stage holds (its track
      // is the stage's own screen and the hold), and it ends as the stage lets go.
      range: stage
        ? () => ({ start: window.innerHeight / 2, length: stage.subject.offsetHeight - window.innerHeight / 2 })
        : () => ({ start: object.offsetHeight / 4, length: spareRoom(row) / (1 - RISE) }),
      ...(stage && { staged: { subject: stage.subject, pace: stage.pace }, paint: stage.paint }),
    },
    settled,
  );
}
