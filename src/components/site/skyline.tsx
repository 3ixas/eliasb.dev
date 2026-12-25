import { rng } from "@/components/site/hand";

/** The drawing's own size: a phone is shown the middle of it, St Paul's to the Shard, and a laptop all of it. */
const WIDE = 1440;
const HIGH = 200;

/** Plain buildings shoulder to shoulder from one end to the other, as one shape. */
function blocks(seed: number, least: number, most: number, narrow: number, broad: number) {
  const random = rng(seed);
  let path = `M0 ${HIGH}`;
  for (let x = 0; x < WIDE; ) {
    const next = Math.min(WIDE, x + Math.round(narrow + random() * (broad - narrow)));
    path += `V${HIGH - Math.round(least + random() * (most - least))}H${next}`;
    x = next;
  }
  return `${path}V${HIGH}Z`;
}

const FAR = blocks(21, 34, 84, 16, 44);
const NEAR = blocks(8, 10, 30, 22, 60);

/** West to east along the river: Westminster, St Paul's, the City, the Shard, Tower Bridge and Canary Wharf. */
const LANDMARKS = [
  // The Elizabeth Tower and the Houses of Parliament.
  "M352 200V104H349V84H352L362 52L372 84H375V104H372V200Z",
  "M372 200V168l3-6 3 6h14l3-6 3 6h14l3-6 3 6h14l3-6 3 6V200ZM438 200V126l2-8 2 8h16l2-8 2 8V200Z",
  // St Paul's: its two west towers, the drum, the dome and the lantern.
  "M552 200V152l5-12 5 12v16h16v-20h3c0-17 9-27 17-29v-9h1v-9h-3v-2h3v-5h2v5h3v2h-3v9h1v9c8 2 17 12 17 29h3v20h16v-16l5-12 5 12V200Z",
  // The Cheesegrater, 22 Bishopsgate, the Gherkin and the Walkie-Talkie.
  "M676 200V84l3-4L716 200ZM722 200V74l8-6h16l6 6V200Z",
  "M758 200V152c0-30 8-50 17-60 9 10 17 30 17 60V200Z",
  "M804 200L798 112c8-10 30-10 38 0L830 200Z",
  "M858 200L878 50l1-6 1 9 2-5L902 200Z",
  // Tower Bridge.
  "M1050 200V130l3-9 6-10 6 10 3 9V200ZM1112 200V130l3-9 6-10 6 10 3 9V200ZM1068 137H1112V143H1068ZM980 178H1200V184H980Z",
  "M1290 200V94l14-16 14 16V200ZM1262 200V110H1286V200ZM1322 200V106H1346V200Z",
].join("");

/** The London Eye's spokes. */
const SPOKES = Array.from({ length: 12 }, (_, n) => {
  const turn = (n * Math.PI) / 12;
  const [x, y] = [Math.cos(turn) * 52, Math.sin(turn) * 52];
  return `M${(262 - x).toFixed(1)} ${(128 - y).toFixed(1)}L${(262 + x).toFixed(1)} ${(128 + y).toFixed(1)}`;
}).join("");

/** Where windows can be lit: the buildings broad enough to have some, as [left, right, top]. */
const FLOORS = [
  [684, 690, 116],
  [726, 748, 82],
  [764, 786, 122],
  [805, 829, 118],
  [874, 887, 104],
  [1293, 1315, 100],
  [1265, 1283, 116],
  [1325, 1343, 112],
  [560, 640, 184],
  [470, 540, 182],
  [910, 1000, 182],
  [90, 200, 182],
  [1180, 1250, 184],
] as const;

/** The lit windows, in three lots, so they come on a few at a time as the sun goes down. */
const WINDOWS = [0, 1, 2].map((lot) => {
  const random = rng(40 + lot);
  let path = "";
  for (const [left, right, top] of FLOORS) {
    for (let y = top; y < 196; y += 7) for (let x = left; x <= right; x += 5) if (random() < 0.055) path += `M${x} ${y}h2v3h-2z`;
  }
  return path;
});

/** London along the foot of every page (docs/design/DESIGN.md "The end of the page"): two depths of it, and its windows, lit after sunset. */
export function Skyline() {
  return (
    <svg className="skyline" viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path className="skyline__far" d={FAR} />
      <g className="skyline__near">
        <path d={NEAR + LANDMARKS} />
        <path d={`${SPOKES}M262 128L240 200M262 128L284 200M1052 122Q1026 176 980 179M1128 122Q1154 176 1200 179`} />
        <circle cx="262" cy="128" r="52" />
      </g>
      {WINDOWS.map((path, lot) => (
        <path key={lot} className="skyline__lit" d={path} />
      ))}
    </svg>
  );
}
