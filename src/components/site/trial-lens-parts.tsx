import type { CSSProperties, ReactNode } from "react";
import { EngravedRound } from "@/components/site/engraved";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Optegra's trial lens, the drawn parts (calm climb): the lens in its six elements, from the print up, and the print's
 * reverse with the results on it. The elements are the knurled front ring, the first glass, a brass spacer, the second
 * glass, the rim with its hundred engraved ticks and its lever, and the threaded ring that holds it all. Each is a group
 * (`data-part`) standing at its own depth on one axis, and the build moves the groups (trial-lens-build.ts).
 *
 * Thickness is real. An element is its face over a stack of caps, each lit as the wall at its place would be, so its edge
 * turns through the light as it leans, and a ring shows its inside wall through its opening. One light, at the upper
 * left. Lengths are the lens's own units, 100 to its outer radius. Drawn on the server; styles in trial-lens.css.
 */

const { vitals, back } = workPictures.optegra;
const { before, after } = vitals.rate;
const r2 = (value: number) => Math.round(value * 100) / 100;

/* ---- The rim's scale: a hundred ticks all the way round, set so the two rates stand either side of its top ---- */

const TICKS = 100;
const DEGREES = 360 / TICKS;
/** Where a tick stands, in degrees clockwise from the top. */
const turnOf = (tick: number) => (tick - (before + after) / 2) * DEGREES;
/** The lever's angle at Before and at After, and how far it swings between them. */
export const LEVER = { before: r2(turnOf(before)), after: r2(turnOf(after)), swing: r2(turnOf(after) - turnOf(before)) };
/** The radius of the glass that shows, and of the canvas the page is drawn on under the ring that holds it. */
export const SHOWS = 70;
export const GLASS = 73;

const at = (r: number, degrees: number) => {
  const a = ((degrees - 90) * Math.PI) / 180;
  return `${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`;
};
const circle = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const ring = (r: number, hole: number) => circle(r) + circle(hole);
const spokes = (count: number, from: number, to: number, offset = 0) => Array.from({ length: count }, (_, k) => `M${at(from, ((k + offset) * 360) / count)}L${at(to, ((k + offset) * 360) / count)}`).join("");
const ticks = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, k) => from + k).map((tick) => `M${at(74.6, turnOf(tick))}L${at(tick % 10 === 0 ? 81 : 79, turnOf(tick))}`).join("");

/* ---- Solid things in layers ---- */

/** A face: an SVG as wide as what it draws, `z` units up the axis. */
function Face({ r, z = 0, className = "", children }: { r: number; z?: number; className?: string; children?: ReactNode }) {
  return (
    <div className={`tl__f ${className}`} style={{ "--r": r, "--z": z } as CSSProperties}>
      <svg viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} focusable="false">
        {children}
      </svg>
    </div>
  );
}

type Metal = "black" | "steel" | "brass" | "glass";
/** Each across a wall, lit from the upper left, and the far inside wall of a ring. */
const METALS: Record<Metal, { wall: string[]; inside: [string, string] }> = {
  black: { wall: ["#2b2c30", "#6d6f76", "#b9bcc4", "#43454b", "#1d1e22", "#08090a", "#1c1d20"], inside: ["#08090a", "#3d3f45"] },
  steel: { wall: ["#8f9296", "#e1e3e5", "#ffffff", "#babdc1", "#7c8085", "#474a4f", "#74787d"], inside: ["#55585d", "#d9dbde"] },
  brass: { wall: ["#b58b3c", "#f6dc98", "#fffbe6", "#d7ad57", "#94691f", "#5c3f0e", "#7d5a1e"], inside: ["#7d5a1c", "#f3d791"] },
  glass: { wall: ["#9dbdba", "#eaf7f4", "#ffffff", "#bcd8d4", "#86aba7", "#5d8582", "#8fb4b0"], inside: ["#7ea5a1", "#d8ece8"] },
};
const STOPS = [0, 0.13, 0.24, 0.42, 0.66, 0.9, 1];
/** A cap stops a hair short of the face over it, so face on a stack of them never roughens the face's own edge. */
const HAIR = 0.6;
/** Where a wall's cuts stand along it, seen side on: closer together as they turn away. */
const cuts = (r: number, count: number, offset: number) => Array.from({ length: count }, (_, k) => r2(Math.sin(((k + offset) / count - 0.5) * Math.PI) * r));

type Wall = { r: number; hole?: number; metal: Metal; /** Cuts across half the wall; each cap's stand between its neighbour's, so they cross. */ knurl?: number };
/**
 * An element's body under its face: caps from `z` up by `deep`, near enough together that their outline is a cylinder's
 * at every lean. The near half of each is lit as the outside wall, and a ring's far half as its inside one.
 */
function Body({ r: full, hole: opening, z, deep, caps, metal, knurl }: Wall & { z: number; deep: number; caps: number }) {
  const r = full - HAIR;
  const hole = opening && opening + HAIR;
  return Array.from({ length: caps }, (_, k) => (
    <Face key={k} r={r} z={r2(z + (deep * k) / caps)} className="tl__cap">
      <path d={hole ? ring(r, hole) : circle(r)} fillRule="evenodd" fill={`url(#tlm-${metal})`} />
      {knurl && <path d={cuts(r, knurl, k % 2 ? 0.25 : 0.75).map((x) => `M${x} ${hole && Math.abs(x) < hole ? r2(Math.sqrt(hole * hole - x * x)) : 0}V${r2(Math.sqrt(Math.max(0, r * r - x * x)))}`).join("")} className="tl__cut" />}
      {hole && <path d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0H${hole}A${hole} ${hole} 0 0 0 ${-hole} 0Z`} fill={`url(#tlm-${metal}-in)`} />}
      {hole && <circle r={hole} fill="none" stroke="#000" strokeOpacity={k % 2 ? 0.28 : 0.06} strokeWidth=".7" />}
    </Face>
  ));
}

/**
 * A stroke with no hard edge, laid in widening passes: `by` units softer either side. A blur would look the same and cost
 * the frame the lens first shows on.
 */
function Soft({ d, width = 0, by, colour, opacity, filled = false, passes = 6 }: { d: string; width?: number; by: number; colour: string; opacity: number; filled?: boolean; passes?: number }) {
  return Array.from({ length: passes }, (_, k) => (
    <path key={k} d={d} fill={filled ? colour : "none"} fillOpacity={(opacity / passes).toFixed(3)} stroke={colour} strokeOpacity={(opacity / passes).toFixed(3)} strokeWidth={r2(width + (by * 2 * k) / (passes - 1))} strokeLinecap="round" strokeLinejoin="round" />
  ));
}

const Part = ({ part, children }: { part: string; children: ReactNode }) => (
  <div className="tl__p" data-part={part}>
    {children}
  </div>
);

function Paints() {
  return (
    <svg className="tl__defs" focusable="false">
      <defs>
        {Object.entries(METALS).map(([name, { wall, inside }]) => (
          <g key={name}>
            <linearGradient id={`tlm-${name}`} x1="0" x2="1" y1="0" y2="0">
              {wall.map((colour, k) => (
                <stop key={k} offset={STOPS[k]} stopColor={colour} />
              ))}
            </linearGradient>
            <linearGradient id={`tlm-${name}-in`} x1="0" x2="1" y1="0" y2="0">
              <stop offset=".08" stopColor={inside[0]} />
              <stop offset=".62" stopColor={inside[1]} />
              <stop offset="1" stopColor={inside[0]} />
            </linearGradient>
          </g>
        ))}
        {/* Glass face on: next to nothing in the middle, its own pale green gathering towards the edge. */}
        <radialGradient id="tl-body" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="84">
          <stop offset="0" stopColor="#e8fbf6" stopOpacity=".06" />
          <stop offset=".62" stopColor="#c8ebe4" stopOpacity=".09" />
          <stop offset=".88" stopColor="#5fa39b" stopOpacity=".2" />
          <stop offset="1" stopColor="#2c6b66" stopOpacity=".5" />
        </radialGradient>
        {/* The coating: the sky seen in it, violet where it is thickest and green where it thins. */}
        <linearGradient id="tl-coat" gradientUnits="userSpaceOnUse" x1="-60" y1="-50" x2="20" y2="20">
          <stop offset="0" stopColor="#8d6cff" stopOpacity=".05" />
          <stop offset=".3" stopColor="#8a63ee" stopOpacity=".5" />
          <stop offset=".62" stopColor="#c65fc0" stopOpacity=".34" />
          <stop offset="1" stopColor="#ff9d6a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tl-coat-2" gradientUnits="userSpaceOnUse" x1="-60" y1="-50" x2="20" y2="20">
          <stop offset="0" stopColor="#2fd39a" stopOpacity=".1" />
          <stop offset=".34" stopColor="#1fc79a" stopOpacity=".58" />
          <stop offset=".7" stopColor="#4fb8f0" stopOpacity=".36" />
          <stop offset="1" stopColor="#8a7bff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tl-glare" gradientUnits="userSpaceOnUse" x1="-66" y1="6" x2="6" y2="-66">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".62" />
          <stop offset=".66" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* What the glass does to the light at its edge, over the page that shows in it. */}
        <radialGradient id="tl-deep" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={SHOWS}>
          <stop offset=".74" stopColor="#0b3a3f" stopOpacity="0" />
          <stop offset=".9" stopColor="#0b3a3f" stopOpacity=".12" />
          <stop offset=".97" stopColor="#08292d" stopOpacity=".36" />
          <stop offset="1" stopColor="#051d20" stopOpacity=".66" />
        </radialGradient>
        <linearGradient id="tl-lever" gradientUnits="userSpaceOnUse" x1="-24" y1="0" x2="24" y2="0">
          <stop offset="0" stopColor="#8b8f94" />
          <stop offset=".16" stopColor="#fbfbfb" />
          <stop offset=".44" stopColor="#d2d5d8" />
          <stop offset=".8" stopColor="#a3a7ac" />
          <stop offset="1" stopColor="#6f7378" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---- 1. The front ring: black, knurled to be held, with a thread cut down its inside ---- */

function FrontRing() {
  return (
    <Part part="front">
      <Body r={100} hole={72} z={-46} deep={5} caps={2} metal="black" />
      <Body r={100} hole={87} z={-41} deep={29} caps={8} metal="black" knurl={46} />
      <Face r={100} z={-12}>
        <path d={ring(100, 87)} fillRule="evenodd" fill="#24262a" />
        <path d={spokes(150, 95.4, 99.6)} stroke="#050506" strokeWidth="1.7" />
        <path d={spokes(150, 95.4, 99.3, 0.42)} stroke="#8b8e96" strokeOpacity=".75" strokeWidth=".7" />
        <circle r="95" fill="none" stroke="#9fa2a9" strokeOpacity=".8" strokeWidth=".8" />
        <circle r="87.5" fill="none" stroke="#b8bbc2" strokeOpacity=".7" strokeWidth=".9" />
        <Soft d={`M${at(91.4, 282)}A91.4 91.4 0 0 1 ${at(91.4, 14)}`} width={2} by={2.4} colour="#fff" opacity={0.4} />
      </Face>
    </Part>
  );
}

/* ---- 2 and 4. The glasses: ground edges, a bevel, and the window in their coating ---- */

function Glass({ part, r, z, deep, coat }: { part: string; r: number; z: number; deep: number; coat: 1 | 2 }) {
  return (
    <Part part={part}>
      <Body r={r} hole={r - 3.4} z={z} deep={deep} caps={3} metal="glass" />
      <Face r={r} z={z + deep}>
        <circle r={r} fill="url(#tl-body)" />
        <path d={ring(r, r - 4.2)} fillRule="evenodd" fill="#f3fbf9" fillOpacity=".62" />
        <circle r={r - 0.5} fill="none" stroke="#fff" strokeWidth="1" />
        <circle r={r - 4.4} fill="none" stroke="#37635f" strokeOpacity=".55" strokeWidth=".8" />
        {/* The sky in the coating, bowed by the curve and with no edge of its own; and the same from the far face, small and low. */}
        <Soft d={`M${at(54, coat === 1 ? 296 : 302)}A54 54 0 0 1 ${at(54, coat === 1 ? 352 : 2)}`} width={7} by={9} colour={`url(#tl-coat${coat === 1 ? "" : "-2"})`} opacity={1.5} />
        <Soft d={`M${at(56, 122)}A56 56 0 0 1 ${at(56, 146)}`} width={2} by={5} colour="#fff" opacity={0.5} />
        <path d={`M${at(r - 9, 274)}A${r - 9} ${r - 9} 0 0 1 ${at(r - 9, 352)}A${r + 22} ${r + 22} 0 0 0 ${at(r - 9, 274)}Z`} fill="url(#tl-glare)" />
      </Face>
    </Part>
  );
}

/* ---- 3. The spacer: a thin turned band of brass that keeps them apart ---- */

function Spacer() {
  return (
    <Part part="spacer">
      <Body r={84} hole={77} z={-25} deep={9} caps={3} metal="brass" />
      <Face r={84} z={-16}>
        <path d={ring(84, 77)} fillRule="evenodd" fill="url(#tlm-brass)" transform="rotate(38)" />
        <circle r="83.5" fill="none" stroke="#fffbe6" strokeOpacity=".95" strokeWidth=".9" />
        <circle r="80.4" fill="none" stroke="#6b4a10" strokeOpacity=".5" strokeWidth=".7" />
        <circle r="77.5" fill="none" stroke="#5c3f0e" strokeOpacity=".7" strokeWidth=".9" />
      </Face>
    </Part>
  );
}

/* ---- 5. The rim: satin steel, engraved, with the lever that swings round it ---- */

/** The lever, pointing up: a foot that rides the rim, a neck, and a paddle for a fingertip. */
const LEVER_SHAPE = `M${at(92, -19)}A92 92 0 0 1 ${at(92, 19)}L${at(101, 16)}C22 -101 11.5 -106 13 -114L17 -134Q18 -144 0 -144Q-18 -144 -17 -134L-13 -114C-11.5 -106 -22 -101 ${at(101, -16)}Z`;

function Lever() {
  return (
    <div className="tl__turns" data-part="swing">
      <div className="tl__turns" data-swing="" style={{ transform: `rotate(${LEVER.after}deg)` }}>
        {[-9, -7.4, -5.8].map((z) => (
          <Face key={z} r={146} z={z}>
            <path d={LEVER_SHAPE} fill={z === -9 ? "#34373b" : "#6b6f74"} />
          </Face>
        ))}
        <Face r={146} z={-4.2}>
          <path d={LEVER_SHAPE} fill="url(#tl-lever)" />
          <path d={LEVER_SHAPE} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".9" />
          {/* Ridges for the fingertip, and the line that says which tick it stands at. */}
          <path d={Array.from({ length: 6 }, (_, k) => `M${-12.4 - k * 0.3} ${-120 - k * 3.6}H${12.4 + k * 0.3}`).join("")} stroke="#2c2f33" strokeOpacity=".78" strokeWidth="1.5" strokeLinecap="round" />
          <path d={Array.from({ length: 6 }, (_, k) => `M${-12.4 - k * 0.3} ${-118.8 - k * 3.6}H${12.4 + k * 0.3}`).join("")} stroke="#fff" strokeOpacity=".9" strokeWidth=".8" strokeLinecap="round" />
          <path d="M0 -113V-97" stroke="#07535b" strokeWidth="2.6" strokeLinecap="round" />
        </Face>
      </div>
    </div>
  );
}

/** The twenty-six ticks between the two rates, lit up to the lever: a half of the rim turns with it, and they stay put. */
function Gained() {
  return (
    <div className="tl__f tl__gained" style={{ "--r": 96, "--z": 2.2 } as CSSProperties}>
      <div className="tl__turns" data-part="swing">
        <div className="tl__turns" data-swing="" style={{ transform: `rotate(${LEVER.after}deg)` }}>
          <div className="tl__half">
            <div className="tl__turns" data-still="" style={{ transform: `rotate(${-LEVER.after}deg)` }}>
              <div className="tl__turns" data-part="still">
                <svg viewBox="-96 -96 192 192" focusable="false">
                  <path className="tl__lit" d={ticks(before + 1, after)} />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Rim() {
  return (
    <Part part="rim">
      <Lever />
      <Body r={95} hole={74} z={-10} deep={12} caps={4} metal="steel" />
      <div className="tl__f tl__plate" style={{ "--r": 95, "--z": 2 } as CSSProperties} />
      <Face r={96} z={2.1}>
        <circle r="94.5" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".9" />
        <circle r="93" fill="none" stroke="#33363a" strokeOpacity=".35" strokeWidth=".6" />
        <circle r="74.3" fill="none" stroke="#33363a" strokeOpacity=".7" strokeWidth=".8" />
        <path d={ticks(after + 1, TICKS)} stroke="#34383c" strokeOpacity=".62" strokeWidth=".85" />
        <path d={ticks(before + 1, after)} stroke="#34383c" strokeOpacity=".62" strokeWidth=".85" />
        <path className="tl__lit" d={ticks(1, before)} />
        <EngravedRound text={vitals.before} at={LEVER.before / 360} radius={87.2} size={7.4} />
        <EngravedRound text={`${vitals.after.name} ${vitals.after.value}`} at={LEVER.after / 360} radius={87.2} size={7.4} />
        <EngravedRound text={vitals.title} at={0.5} radius={87.2} size={6.4} inward />
        {/* The two pins it stops against. */}
        {[LEVER.before - 24, LEVER.after + 24].map((degrees) => (
          <g key={degrees} transform={`rotate(${r2(degrees)}) translate(0 -90)`}>
            <circle r="2.6" cx=".5" cy="1" fill="#000" opacity=".4" />
            <circle r="2.4" fill="#e8c675" />
            <circle r="1.1" cx="-.6" cy="-.7" fill="#fffbe6" />
          </g>
        ))}
      </Face>
      <Gained />
    </Part>
  );
}

/* ---- 6. The ring that holds it: black, threaded outside, with two slots for the key that turns it ---- */

function HoldingRing() {
  return (
    <Part part="holds">
      <Body r={77} hole={SHOWS} z={-7} deep={11} caps={4} metal="black" />
      <Face r={77} z={4}>
        <path d={ring(74.4, SHOWS)} fillRule="evenodd" fill="#1d1f22" />
        <path d={ring(77, 74.2)} fillRule="evenodd" fill="#3a3d42" />
        <circle r="74.2" fill="none" stroke="#a5a9b0" strokeOpacity=".75" strokeWidth=".7" />
        <circle r={SHOWS + 0.4} fill="none" stroke="#d6dade" strokeOpacity=".85" strokeWidth=".7" />
        {[90, 270].map((degrees) => (
          <path key={degrees} d="M-4 -74.4H4V-70H-4Z" transform={`rotate(${degrees})`} fill="#000" stroke="#777b82" strokeWidth=".5" />
        ))}
        <Soft d={`M${at(72.3, 290)}A72.3 72.3 0 0 1 ${at(72.3, 345)}`} width={0.6} by={1} colour="#fff" opacity={0.6} />
      </Face>
    </Part>
  );
}

/** What each element keeps from the light, on the print under it. */
const SHADES = ["front", "first", "spacer", "second", "rim", "holds"] as const;

/** The lens's drawing, which comes with its code: trial-lens.tsx moves it, and trial-lens-build.ts its elements. */
export const lensArt = {
  shades: (
    <>
      <Paints />
      {SHADES.map((part) => (
        <span key={part} className={`tl__shade tl__shade--${part}`} data-part={`shade-${part}`} />
      ))}
      <span className="tl__lies" data-part="lies" />
      <div className="tl__lever" data-part="lies">
        <div className="tl__turns" data-part="swing">
          <div className="tl__turns" data-swing="" style={{ transform: `rotate(${LEVER.after}deg)` }}>
            <svg viewBox="-160 -160 320 320" focusable="false">
              <Soft d={LEVER_SHAPE} by={9} colour="#100c08" opacity={0.62} filled passes={20} />
            </svg>
          </div>
        </div>
      </div>
    </>
  ),
  below: (
    <>
      <FrontRing />
      <Glass part="first" r={84} z={-36} deep={9} coat={1} />
      <Spacer />
    </>
  ),
  second: <Glass part="second" r={84} z={-15} deep={5} coat={2} />,
  /** Over the page in the glass: its dark edge, and the window's light lying across it. */
  light: (
    <svg viewBox={`${-GLASS} ${-GLASS} ${2 * GLASS} ${2 * GLASS}`} focusable="false">
      <circle r={GLASS} fill="url(#tl-deep)" />
      <path d={`M${at(63, 276)}A63 63 0 0 1 ${at(63, 350)}A86 86 0 0 0 ${at(63, 276)}Z`} fill="url(#tl-glare)" fillOpacity=".8" />
      <path d={`M${at(65, 118)}A65 65 0 0 1 ${at(65, 160)}`} fill="none" stroke="#9fe8d6" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${at(66.5, 290)}A66.5 66.5 0 0 1 ${at(66.5, 20)}`} fill="none" stroke="#a98bff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  above: (
    <>
      <Rim />
      <HoldingRing />
    </>
  ),
  /** What the glass shows once it is set down on the print's back: its squares, larger. */
  reverse: (
    <div className="tl__reverse">
      <Squares />
    </div>
  ),
};

/** The results as a hundred squares, filling from the foot: passing before, gained, and the rest open. */
function Squares() {
  return (
    <svg className="rev__squares" viewBox="0 0 99 99" focusable="false">
      {Array.from({ length: 100 }, (_, index) => {
        const kind = index < before ? "was" : index < after ? "gain" : "rest";
        return <rect key={index} className={`rev__sq rev__sq--${kind}`} x={(index % 10) * 10 + 0.5} y={(9 - Math.floor(index / 10)) * 10 + 0.5} width="8" height="8" rx=".8" />;
      })}
    </svg>
  );
}

/** A change's two lengths to scale, against the longer of the two. */
const share = (value: number, { from, to }: { from: number; to: number }) => `${r2((value / Math.max(from, to)) * 100)}%`;

/**
 * The back: the print turned over, its reverse printed with the results: "Measured first, then built." over the hundred
 * squares, 62 passing before and 88 after, where the lens is set down, and beside them the two changes and the labels. A
 * drawing with its description, as the back it replaces.
 */
export function PhotoPrintBack() {
  return (
    <div className="tl tl--back">
      <div className="rev" role="img" aria-label={back.description}>
        <div className="rev__print" aria-hidden="true">
          <p className="rev__h">{back.heading}</p>
          <Squares />
          <div className="rev__side">
            <p className="rev__pass">
              <b>{back.passing.value}</b> <span>{back.passing.label}</span>
            </p>
            {back.changes.map((change) => (
              <div key={change.what} className="rev__change">
                <p>
                  <span>{change.what}</span> <b>{change.value}</b>
                </p>
                <i style={{ "--w": share(change.from, change) } as CSSProperties} />
                <i style={{ "--w": share(change.to, change) } as CSSProperties} />
              </div>
            ))}
            <dl className="rev__labels">
              {back.labels.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
