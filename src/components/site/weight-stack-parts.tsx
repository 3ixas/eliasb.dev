import type { ReactNode } from "react";
import { rng } from "@/components/site/hand";
import { DAYS, FACE, holeAt, LUG, MIDDLE as MID } from "@/components/site/weight-stack-state";
import { offTheClock } from "@/content/stretch/off-the-clock";

/*
 * Off the clock's weight stack, drawn (calm climb; board-5/clock.js): a cable machine's seven ground steel plates on their
 * rods between a painted base and beam, the cable over its sheave, and a red pin on a coiled cord. One light, from the
 * upper left, falls across the whole stack, so one plate carries on from the next. Drawn on the server, in the scene's
 * units; weight-stack.tsx moves it. The plates' words are print on a picture: each is said in full beside it.
 */

const WIDE = 372;
const HIGH = 560;
/** The plates' left edge and width, and the two rods. */
const LEFT = 26;
const PLATE = 320;
const RODS = [70, 302] as const;
const r2 = (value: number) => Math.round(value * 100) / 100;
const days = Array.from({ length: DAYS }, (_, day) => day);

type Stop = readonly [offset: number, colour: string, opacity?: number];
const stops = (list: readonly Stop[]) => list.map(([offset, colour, opacity]) => <stop key={offset} offset={offset} stopColor={colour} stopOpacity={opacity} />);
const Across = ({ id, down = false, list }: { id: string; down?: boolean; list: readonly Stop[] }) => (
  <linearGradient id={id} x1="0" y1="0" x2={down ? 0 : 1} y2={down ? 1 : 0}>
    {stops(list)}
  </linearGradient>
);
const Round = ({ id, at = [0.36, 0.3, 0.85], list }: { id: string; at?: readonly [number, number, number]; list: readonly Stop[] }) => (
  <radialGradient id={id} cx={at[0]} cy={at[1]} r={at[2]}>
    {stops(list)}
  </radialGradient>
);
/** A fine grain over a flat surface: brushed steel, sprayed paint or a card's fibres. */
const Grain = ({ id, grain, octaves, seed, ink }: { id: string; grain: string; octaves: number; seed: number; ink: string }) => (
  <filter id={id} x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency={grain} numOctaves={octaves} seed={seed} />
    <feColorMatrix values={ink} />
  </filter>
);

/** The paints and grains every object in the still life is drawn with. */
export function StillPaints() {
  return (
    <svg className="still__paints" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <Across id="sl-steel" list={[[0, "#8f9193"], [0.1, "#b7b9bb"], [0.24, "#cfd0d1"], [0.4, "#a8aaac"], [0.62, "#868889"], [0.84, "#6c6e71"], [1, "#55575b"]]} />
        <Across id="sl-shade" down list={[[0, "#fff", 0.5], [0.07, "#fff", 0.16], [0.4, "#fff", 0], [0.6, "#15171b", 0], [0.9, "#15171b", 0.3], [1, "#0c0d10", 0.62]]} />
        <Across id="sl-top" list={[[0, "#b9bdc1"], [0.22, "#f2f3f4"], [0.5, "#cfd2d5"], [1, "#878b91"]]} />
        <Across id="sl-rod" list={[[0, "#6d7176"], [0.12, "#c9ccd0"], [0.26, "#ffffff"], [0.4, "#d9dbde"], [0.56, "#80848a"], [0.74, "#3e4147"], [0.88, "#85898f"], [1, "#4a4d53"]]} />
        <Across id="sl-stem" list={[[0, "#8f9399"], [0.2, "#eceeef"], [0.5, "#b3b7bb"], [0.85, "#6f7379"], [1, "#4c4f55"]]} />
        <Across id="sl-paint" down list={[[0, "#5b5f66"], [0.12, "#3a3d43"], [0.55, "#25272c"], [1, "#101114"]]} />
        <Across id="sl-paint-light" list={[[0, "#fff", 0.04], [0.2, "#fff", 0.2], [0.36, "#fff", 0.04], [1, "#000", 0.32]]} />
        <Across id="sl-paint-top" list={[[0, "#5d6168"], [0.24, "#8b9098"], [0.5, "#5a5e65"], [1, "#34373c"]]} />
        <Across id="sl-rubber" list={[[0, "#1c1b1a"], [0.25, "#6b6764"], [0.45, "#383533"], [1, "#0c0b0b"]]} />
        <Across id="sl-cable" list={[[0, "#17181a"], [0.35, "#7e828a"], [0.6, "#2a2c30"], [1, "#0a0a0c"]]} />
        <linearGradient id="sl-sink" x1=".15" y1=".1" x2=".85" y2=".9">
          {stops([[0, "#3d4046"], [0.45, "#7d8187"], [1, "#f4f5f6"]])}
        </linearGradient>
        <Round id="sl-hole" at={[0.5, 0.42, 0.6]} list={[[0, "#050506"], [0.75, "#0d0e10"], [1, "#2b2d31"]]} />
        <Round id="sl-screw" at={[0.36, 0.3, 0.8]} list={[[0, "#ffffff"], [0.5, "#a9abaf"], [1, "#5c5e63"]]} />
        <Round id="sl-sheave" list={[[0, "#f6f7f8"], [0.4, "#b7babe"], [0.8, "#74787e"], [1, "#44474d"]]} />
        <Round id="sl-knob" at={[0.36, 0.28, 0.82]} list={[[0, "#ffb09a"], [0.16, "#f0654a"], [0.48, "#d23c22"], [0.8, "#97200e"], [1, "#641105"]]} />
        <Round id="sl-cap" at={[0.4, 0.34, 0.75]} list={[[0, "#e9573c"], [0.6, "#c43219"], [1, "#8e1d0c"]]} />
        <Round id="sl-floor" at={[0.5, 0.5, 0.5]} list={[[0, "#f0e9dc", 0.15], [0.6, "#f0e9dc", 0.05], [1, "#f0e9dc", 0]]} />
        <Grain id="sl-brush" grain=".003 1.15" octaves={3} seed={7} ink="0 0 0 0 .05  0 0 0 0 .055  0 0 0 0 .07  0 0 0 -2.6 1.5" />
        <Grain id="sl-brush-light" grain=".005 1.4" octaves={2} seed={21} ink="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -3.2 1.6" />
        <Grain id="sl-spray" grain=".9" octaves={2} seed={3} ink="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.25" />
        <Grain id="sl-fibre" grain=".5 .7" octaves={3} seed={4} ink="0 0 0 0 .34  0 0 0 0 .27  0 0 0 0 .16  0 0 0 -1.5 .82" />
        <filter id="sl-soft-1" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <filter id="sl-soft-2" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="sl-soft-14" x="-40%" y="-300%" width="180%" height="700%">
          <feGaussianBlur stdDeviation="14 7" />
        </filter>
      </defs>
    </svg>
  );
}

/** A drawing on the whole stack's sheet. */
const Sheet = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/* ---- The frame ---- */

const Tube = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => (
  <>
    <rect x={x} y={y} width={width} height={height} rx="3" fill="url(#sl-paint)" />
    <rect x={x} y={y} width={width} height={height} rx="3" fill="url(#sl-paint-light)" />
    <rect x={x} y={y} width={width} height={height} rx="3" filter="url(#sl-spray)" opacity=".1" />
    <path d={`M${x + 3} ${y + 0.8}H${x + width - 3}`} stroke="#aeb3bb" strokeOpacity=".8" strokeWidth="1.1" />
    <path d={`M${x + 3} ${y + height - 0.8}H${x + width - 3}`} stroke="#7d838c" strokeOpacity=".35" strokeWidth=".8" />
  </>
);

const Bolt = ({ x, y, r, turn }: { x: number; y: number; r: number; turn: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 2.4} cx=".8" cy="1.4" fill="#000" opacity=".5" filter="url(#sl-soft-1)" />
    <circle r={r + 1.6} fill="url(#sl-screw)" />
    <path
      transform={`rotate(${turn})`}
      d={`M${Array.from({ length: 6 }, (_, k) => `${r2(Math.cos((k * Math.PI) / 3) * r)} ${r2(Math.sin((k * Math.PI) / 3) * r)}`).join("L")}Z`}
      fill="url(#sl-sheave)"
      stroke="#33363b"
      strokeWidth=".7"
    />
    <path d={`M${r2(-r * 0.5)} ${r2(-r * 0.62)}H${r2(r * 0.4)}`} stroke="#fff" strokeOpacity=".8" strokeWidth=".9" />
  </g>
);

function Base() {
  return (
    <Sheet>
      <ellipse className="still__floor" cx="200" cy="562" rx="250" ry="17" fill="url(#sl-floor)" />
      <ellipse cx="208" cy="562" rx="206" ry="9" fill="#14110c" opacity=".2" filter="url(#sl-soft-14)" />
      <ellipse cx="194" cy="560.5" rx="180" ry="3.2" fill="#0e0b07" opacity=".5" filter="url(#sl-soft-2)" />
      {[24, 302].map((x) => (
        <g key={x}>
          <path d={`M${x} 551H${x + 46}L${x + 43} 560.4H${x + 3}Z`} fill="url(#sl-rubber)" />
          <path d={`M${x + 3} 560H${x + 43}`} stroke="#000" />
        </g>
      ))}
      <path d="M18 518H354L368 529H4Z" fill="url(#sl-paint-top)" />
      <path d="M18 518H354" stroke="#9aa0a8" strokeOpacity=".6" strokeWidth=".7" />
      <path d="M40 519.5H336L344 528H36Z" fill="#000" opacity=".42" filter="url(#sl-soft-2)" />
      <Tube x={4} y={528} width={364} height={25} />
      <Bolt x={30} y={540.5} r={5.4} turn={8} />
      <Bolt x={342} y={540.5} r={5.4} turn={24} />
    </Sheet>
  );
}

function Rods() {
  return (
    <Sheet>
      {RODS.map((x) => (
        <g key={x}>
          <rect x={x - 6.5} y="66" width="13" height="456" rx="2" fill="url(#sl-rod)" />
          <ellipse cx={x} cy="66.5" rx="6.4" ry="2" fill="#f3f4f5" />
          <path d={`M${x - 17} 509C${x - 17} 505.6 ${x + 17} 505.6 ${x + 17} 509V518C${x + 17} 524 ${x - 17} 524 ${x - 17} 518Z`} fill="url(#sl-rubber)" />
          <path d={`M${x - 16.4} 514.5C${x - 12} 518 ${x + 12} 518 ${x + 16.4} 514.5`} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="1.2" />
        </g>
      ))}
    </Sheet>
  );
}

/** The bar down through the plates' middles, with a hole for the pin behind each plate's own. */
function Stem() {
  return (
    <Sheet>
      <rect x={MID - 10.5} y="200" width="21" height="302" fill="url(#sl-stem)" />
      <path d={`M${MID - 9.8} 200V500`} stroke="#fff" strokeOpacity=".8" strokeWidth=".8" />
      {days.map((day) => (
        <g key={day}>
          <circle cx={MID} cy={holeAt(day)} r="5.6" fill="#0c0d0f" />
          <path d={`M${MID - 4} ${holeAt(day) + 4}A5.6 5.6 0 0 0 ${MID + 5.4} ${holeAt(day) + 1}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".9" />
        </g>
      ))}
    </Sheet>
  );
}

/** What joins the stem to the cable, over the top plate. */
function Head() {
  return (
    <Sheet>
      <rect x={MID - 10.5} y="198" width="21" height="30" fill="url(#sl-stem)" />
      <ellipse cx={MID + 4} cy="199" rx="36" ry="3" fill="#000" opacity=".45" filter="url(#sl-soft-1)" />
      {["steel", "shade"].map((paint) => (
        <path key={paint} d={`M${MID - 30} 190H${MID + 30}V200H${MID - 30}Z`} fill={`url(#sl-${paint})`} />
      ))}
      <path d={`M${MID - 29.5} 190.5H${MID + 29.5}`} stroke="#fff" />
      <path d={`M${MID - 13} 178H${MID + 13}L${MID + 15} 190H${MID - 15}Z`} fill="url(#sl-rod)" />
      {[-6, 4].map((d) => (
        <path key={d} d={`M${MID + d} 178.5V189.5`} stroke="#2a2c31" strokeOpacity=".4" strokeWidth=".9" />
      ))}
      <path d={`M${MID - 13} 178.4H${MID + 13}`} stroke="#fff" strokeOpacity=".9" />
      <rect x={MID - 6} y="154" width="12" height="25" rx="2.4" fill="url(#sl-rod)" />
      {[160, 165, 170].map((y) => (
        <g key={y}>
          <path d={`M${MID - 6} ${y}h12`} stroke="#1f2125" strokeOpacity=".5" strokeWidth="1.1" />
          <path d={`M${MID - 6} ${y + 1.1}h12`} stroke="#fff" strokeOpacity=".5" strokeWidth=".7" />
        </g>
      ))}
    </Sheet>
  );
}

/** The beam across the rods, and the sheave the cable turns on. */
function Beam() {
  return (
    <Sheet>
      <path d={`M${MID + 2} 64L${MID + 8} 34A11.5 11.5 0 0 1 ${MID + 30} 34L${MID + 36} 64Z`} fill="url(#sl-paint)" stroke="#0c0d0f" strokeWidth=".6" />
      <g transform={`translate(${MID + 19} 44)`}>
        <g data-sheave="">
          <circle r="21.5" fill="#1d1f23" />
          <circle r="21" fill="url(#sl-sheave)" />
          <circle r="16.5" fill="none" stroke="#2b2d32" strokeOpacity=".55" />
          {[0, 72, 144, 216, 288].map((turn) => (
            <circle key={turn} transform={`rotate(${turn}) translate(0 -11.2)`} r="3.1" fill="#24262b" />
          ))}
        </g>
        <path d="M-21.4 0A21.4 21.4 0 0 1 21.4 0" fill="none" stroke="#111214" strokeWidth="4.6" />
        <path d="M-21.4 -1A21.4 21.4 0 0 1 6 -20.6" fill="none" stroke="#8b9098" strokeWidth="1.2" />
      </g>
      <Bolt x={MID + 19} y={44} r={4.4} turn={0} />
      <path d="M48 62H324L334 68H38Z" fill="url(#sl-paint-top)" />
      <Tube x={36} y={67} width={300} height={24} />
      {RODS.map((x, k) => (
        <g key={x}>
          <rect x={x - 13} y="90" width="26" height="11" rx="2" fill="url(#sl-rod)" />
          <path d={`M${x - 13} 91.5h26`} stroke="#000" strokeOpacity=".55" strokeWidth="2" />
          <circle cx={x} cy="96.5" r="2.3" fill="#1b1c20" />
          <Bolt x={x} y={79} r={5.2} turn={k ? 4 : 30} />
        </g>
      ))}
      <rect x={MID - 7} y="88.5" width="14" height="5.5" rx="1.6" fill="#0d0d0f" />
    </Sheet>
  );
}

const Cable = () => (
  <Sheet>
    <rect x={MID + 35.8} y="44" width="4.4" height="460" fill="url(#sl-cable)" />
    <rect x={MID - 2.4} y="44" width="4.8" height="140" fill="url(#sl-cable)" />
  </Sheet>
);

/* ---- The plates ---- */

/** A plate's front, its day and its session stamped in, and no two marked alike. */
function Plate({ day }: { day: number }) {
  const random = rng(40 + day);
  const nicks = Array.from({ length: 7 }, () => {
    const x = r2(random() * (PLATE - 12) + 4);
    const long = r2(1.5 + random() * 5);
    const low = random() > 0.6;
    return { d: `M${x} ${low ? FACE - 2.6 : 1.5}h${long}`, opacity: r2(low ? 0.3 : 0.5 + random() * 0.4), width: r2(0.8 + random() * 0.8) };
  });
  const scuffs = Array.from({ length: 4 }, () => {
    const [x, y, long] = [185 + random() * 95, 7 + random() * 28, 8 + random() * 26];
    return { d: `M${r2(x)} ${r2(y)}l${r2(long)} ${r2((random() - 0.5) * 5)}`, light: random() > 0.5, opacity: r2(0.12 + random() * 0.16) };
  });
  const brushed = r2(0.12 + random() * 0.08);
  const sheen = { x: r2(52 + random() * 34), wide: r2(40 + random() * 24), opacity: r2(0.1 + random() * 0.13) };
  const { short, cue } = offTheClock.training.days[day];
  const hole = MID - LEFT;
  return (
    <svg viewBox={`0 -8 ${PLATE} ${FACE + 8}`} aria-hidden="true" focusable="false">
      <rect x="3" y={FACE - 4} width={PLATE - 6} height="6" fill="#08090a" />
      <rect x=".5" width={PLATE - 1} height={FACE} rx="3" fill="url(#sl-steel)" />
      <rect x="1" y="1" width={PLATE - 2} height={FACE - 2} rx="3" filter="url(#sl-brush)" opacity={brushed} />
      <rect x="1" y="1" width={PLATE - 2} height={FACE - 2} rx="3" filter="url(#sl-brush-light)" opacity=".22" />
      <path d={`M${sheen.x} 2h${sheen.wide}l-22 ${FACE - 4}h-44z`} fill="#fff" opacity={sheen.opacity} filter="url(#sl-soft-2)" />
      {scuffs.map(({ d, light, opacity }) => (
        <path key={d} d={d} stroke={light ? "#fff" : "#16181c"} strokeOpacity={opacity} strokeWidth=".8" strokeLinecap="round" />
      ))}
      <rect x=".5" width={PLATE - 1} height={FACE} rx="3" fill="url(#sl-shade)" />
      <path d={`M3 .7H${PLATE - 3}`} stroke="#fff" strokeOpacity=".95" strokeWidth="1.3" />
      <path d={`M3 2.6H${PLATE - 3}`} stroke="#2c2e33" strokeOpacity=".18" strokeWidth=".8" />
      <path d={`M3 ${FACE - 3.1}H${PLATE - 3}`} stroke="#fff" strokeOpacity=".3" strokeWidth=".8" />
      <path d={`M2.6 ${FACE - 1}H${PLATE - 2.6}`} stroke="#0b0c0e" strokeOpacity=".8" strokeWidth="1.8" />
      <path d={`M1.2 3V${FACE - 3}`} stroke="#fff" strokeOpacity=".75" />
      <path d={`M${PLATE - 1.3} 3V${FACE - 3}`} stroke="#17181b" strokeOpacity=".65" strokeWidth="1.6" />
      {nicks.map(({ d, opacity, width }) => (
        <path key={d} d={d} stroke="#fff" strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" />
      ))}
      <ellipse cx={hole + 2} cy={FACE / 2 + 2} rx="13.5" ry="13" fill="#000" opacity=".2" filter="url(#sl-soft-1)" />
      <circle cx={hole} cy={FACE / 2} r="11.6" fill="url(#sl-sink)" />
      <circle cx={hole} cy={FACE / 2} r="8.2" fill="url(#sl-hole)" />
      <path d={`M${hole - 6.4} ${FACE / 2 + 5.2}A8.2 8.2 0 0 0 ${hole + 8} ${FACE / 2 + 1.6}`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".9" />
      <g className="stack__stamp" fontSize="21" fontWeight="650" letterSpacing="-.2">
        <text x="20" y="29.6" fill="#fff" fillOpacity=".62">
          {short}
        </text>
        <text x="20" y="28.6" fill="#16171a">
          {short}
        </text>
      </g>
      <g className="stack__stamp" fontSize="16" fontWeight="500">
        <text x="74" y="29.6" fill="#fff" fillOpacity=".62">
          {cue}
        </text>
        <text x="74" y="28.6" fill="#16171a">
          {cue}
        </text>
      </g>
      {/* The lug the pin's cord is screwed to. */}
      {day === 0 && (
        <g transform={`translate(${LUG.x - LEFT} ${LUG.down - 0.4})`}>
          <circle cy="1" r="7" fill="#000" opacity=".35" filter="url(#sl-soft-1)" />
          <circle r="6" fill="url(#sl-screw)" stroke="#3b3d42" strokeWidth=".7" />
          <circle r="2.4" fill="#22242a" />
        </g>
      )}
    </svg>
  );
}

/** What is seen of a plate from above when the one over it has gone up: its ground top, the rods' bushings and the stem's hole. */
const PlateTop = () => (
  <svg viewBox={`0 -9 ${PLATE} 14`} aria-hidden="true" focusable="false">
    <path d={`M6 -8.4H${PLATE - 6}L${PLATE - 0.6} 4H.6Z`} fill="url(#sl-top)" />
    <path d={`M6 -8.4H${PLATE - 6}`} stroke="#50545a" strokeWidth=".8" />
    {RODS.map((x) => (
      <g key={x}>
        <ellipse cx={x - LEFT} cy="-4" rx="13" ry="3.5" fill="#2a2b2f" />
        <ellipse cx={x - LEFT} cy="-4.4" rx="10.5" ry="2.6" fill="#0c0c0e" />
      </g>
    ))}
    <ellipse cx={MID - LEFT} cy="-4" rx="13.5" ry="3.3" fill="#0b0b0d" />
    <rect x="4" y="-8.4" width={PLATE - 8} height="9" fill="#0b0c0e" opacity=".26" />
  </svg>
);

/* ---- The pin ---- */

function Pin() {
  return (
    <svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">
      <g data-pin="cast">
        <circle cx="3.5" cy="5" r="16.5" fill="#0a0705" opacity=".5" filter="url(#sl-soft-2)" />
      </g>
      <g data-pin="shank" transform="scale(0)">
        <path d="M0 0L-9 -13" stroke="#3f4248" strokeWidth="10.5" />
        <path d="M-1.6 1L-10.6 -12" stroke="#e7e9eb" strokeWidth="3.4" />
      </g>
      <circle r="16.4" fill="#4d0c03" />
      {Array.from({ length: 24 }, (_, n) => (
        <rect key={n} transform={`rotate(${n * 15})`} x="-1.5" y="-17.4" width="3" height="4" rx="1.2" fill={n < 4 || n > 17 ? "#f08468" : "#7d1a0a"} />
      ))}
      <circle r="15.2" fill="url(#sl-knob)" />
      <circle r="9.6" fill="url(#sl-cap)" />
      <circle r="9.6" fill="none" stroke="#5d1005" strokeOpacity=".6" />
      <path d="M-12 -3A12.4 12.4 0 0 1 -2 -12.2" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.2" strokeLinecap="round" filter="url(#sl-soft-1)" />
      <circle cx="9.4" cy="9" r="2.7" fill="#33363b" />
      <circle cx="9" cy="8.6" r="1.5" fill="#d7d9dc" />
    </svg>
  );
}

/** Every part of the stack, for weight-stack.tsx to put in its place and move. */
export const stackArt = {
  base: <Base />,
  cable: <Cable />,
  rods: <Rods />,
  stem: <Stem />,
  head: <Head />,
  beam: <Beam />,
  pin: <Pin />,
  plates: days.map((day) => <Plate key={day} day={day} />),
  tops: days.map((day) => <PlateTop key={day} />),
};
export type StackArt = typeof stackArt;
