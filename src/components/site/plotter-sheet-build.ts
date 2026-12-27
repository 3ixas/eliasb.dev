import { assemble, spareRoom, type Key, type Track } from "@/components/parts/assembly-engine";

/*
 * How BNP Paribas's plotter sheet opens (calm climb): it lies back on the desk with its run in ink; the run lifts off it
 * in three layers, hinged at Today, until each wire ends on the wall of pins that stands up along the horizon; one price
 * draws taut through them; then the layers lie down into ink, the wall folds flat, and the sheet turns to face you as
 * the clip and the calliper are carried to their places on it. Each is on its way before the last is home. Then it keeps still.
 */

/** Leaves slowly, arrives slowly: something with a little weight. */
const LIFT = "cubic-bezier(.4,0,.3,1)";
/** The same way down. */
const LIE = "cubic-bezier(.45,0,.25,1)";

/** The build is done here; the rest of the range is the sheet, whole, riding up more slowly than the page. */
const DONE = 0.83;

/** Each layer, the lowest first: how steeply it lifts from Today, when it leaves the paper and when it is home. */
const LAYERS = [
  { lean: 5, leaves: 0.1, home: 0.38 },
  { lean: 14, leaves: 0.075, home: 0.405 },
  { lean: 24, leaves: 0.05, home: 0.43 },
] as const;
const LEAVING = 0.22;
const COMING = 0.25;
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
      { at: 0.4, transform: pose(x, y, scale, back - 3, round + 5), ease: "cubic-bezier(.45,0,.25,1)" },
      { at: DONE, transform: pose(0, 0, 1, 0, 0) },
    ],
  };
}

/** Gently: the calliper closes on the run. */
const measures = (): Track[] => [
  part("jaw-high", [{ at: 0.2, transform: "translateY(-34%)", ease: LIE }, { at: 1, transform: "translateY(0%)" }]),
  part("jaw-low", [{ at: 0.2, transform: "translateY(34%)", ease: LIE }, { at: 1, transform: "translateY(0%)" }]),
];

/** The row is taller than the sheet by the room it gains, as the timer's is: over the range it rises at about 40% of the scroll's speed. */
const RISE = 0.43;

export function buildSheet(row: HTMLElement, object: HTMLElement, settled: (progress: number) => void) {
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
          { at: 0.42, transform: "rotateY(-90deg) scaleX(1)", opacity: 1, ease: LIE },
          { at: 0.66, transform: folded, opacity: 1, ease: "linear" },
          { at: 0.7, transform: folded, opacity: 0 },
        ]),
        part("ends", [
          { at: 0.12, opacity: 1 },
          { at: 0.16, opacity: 0 },
          { at: 0.655, opacity: 0 },
          { at: 0.69, opacity: 1 },
        ]),
        part("taut", [
          { at: 0.27, transform: `${leaning(PRICE_LEAN)} scaleX(0)`, opacity: 1, ease: "cubic-bezier(.6,0,.2,1)" },
          { at: 0.39, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1 },
          { at: 0.41, transform: `${leaning(PRICE_LEAN)} scaleX(1)`, opacity: 1, ease: LIE },
          { at: 0.64, transform: `${FLAT} scaleX(1)`, opacity: 1, ease: "linear" },
          { at: 0.68, transform: `${FLAT} scaleX(1)`, opacity: 0 },
        ]),
        part("readout", [
          { at: 0, opacity: 0 },
          { at: 0.66, opacity: 0 },
          { at: 0.76, opacity: 1 },
        ]),
        // The tools lie on the paper, clear of the run, until each is picked up and put to work.
        part("clip", [
          { at: 0.44, transform: "translate(-33%, 12%) rotate(17deg) scale(1)", ease: "cubic-bezier(.4,0,.7,.7)" },
          { at: 0.6, transform: "translate(-13%, -3%) rotate(5deg) scale(1.05)", ease: "cubic-bezier(.3,.35,.4,1)" },
          { at: 0.79, transform: "translate(0%, 0%) rotate(0deg) scale(1)" },
        ]),
        part("calliper", [
          { at: 0.5, transform: held(1, 0), ease: "cubic-bezier(.4,0,.7,.7)" },
          // Carried over the wall as it folds, not through it.
          { at: 0.64, transform: held(0.48, 60), ease: "cubic-bezier(.3,.35,.4,1)" },
          { at: 0.81, transform: held(0, 0) },
        ]),
        part("jaw-high", [
          { at: 0.66, transform: "translateY(-13%)", ease: LIE },
          { at: DONE, transform: "translateY(0%)" },
        ]),
        part("jaw-low", [
          { at: 0.66, transform: "translateY(13%)", ease: LIE },
          { at: DONE, transform: "translateY(0%)" },
        ]),
      ],
      gently: measures,
      // It starts opening with a quarter of it on the screen.
      range: () => ({ start: object.offsetHeight / 4, length: spareRoom(row) / (1 - RISE) }),
    },
    settled,
  );
}
