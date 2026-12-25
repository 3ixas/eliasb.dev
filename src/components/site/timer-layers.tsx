import type { CSSProperties, ReactNode } from "react";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { breakMinutes } from "@/content/stretch/flowtime-break";
import { at, patch, r2, SHELL, ShellDefs } from "@/components/site/wind-up-timer-parts";
import { TRAIN } from "@/components/site/wind-up-timer-build";

/*
 * Flowtime's wind-up timer in its layers, back to front (calm climb): the steel case back with its bell, the enamel shell
 * on its foot, the gilt movement and its going train, the mainspring in its barrel, the dial, the hand on its ring, the
 * bezel with its crystal, and the ribbed knob. Each is a group (`data-part`) that stands at its own depth, in the timer's
 * units, and the build moves the groups (wind-up-timer-build.ts). Face on it is the same timer as ever.
 *
 * Thickness is real. A part is its face over a stack of caps, each lit as the wall at its place would be, so every edge
 * turns through the light as the timer leans, and a ring shows its inside wall through its opening. The light is at the
 * upper left. Drawn on the server; styles in wind-up-timer.css.
 */

/** A part's face: an SVG as wide as the part, `z` units up. */
function Face({ r, z = 0, className, children, part }: { r: number; z?: number; className?: string; children: ReactNode; part?: string }) {
  return (
    <div className={className ? `wt__f ${className}` : "wt__f"} data-part={part} style={{ "--r": r, "--z": z } as CSSProperties}>
      <svg viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} focusable="false">
        {children}
      </svg>
    </div>
  );
}

const HAIR = 0.8;
const circle = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const ring = (r: number, hole: number) => circle(r) + circle(hole);
type Metal = "brass" | "steel" | "enamel" | "gilt" | "black";
/** Where a wall's flutes stand along it, seen side on: closer together as they turn away. */
const flutes = (r: number, count: number) => Array.from({ length: Math.floor(count / 2) }, (_, k) => r2(Math.sin(((k + 0.5) / Math.floor(count / 2) - 0.5) * Math.PI) * r));

/**
 * One slice of a part: its near half is lit as its outside wall, and a ring's far half as its inside one. It stops a hair
 * short of the face over it, so face on a stack of them never roughens the face's own edge.
 */
function Cap({ r: full, z, metal, hole: opening, ribs = 0 }: { r: number; z: number; metal: Metal; hole?: number; ribs?: number }) {
  const r = full - HAIR;
  const hole = opening && opening + HAIR;
  return (
    <Face r={r} z={z} className="wt__cap">
      <path d={hole ? ring(r, hole) : circle(r)} fillRule="evenodd" fill={`url(#wm-${metal})`} />
      {ribs > 0 && <path d={flutes(r, ribs).map((x) => `M${x} ${hole && Math.abs(x) < hole ? r2(Math.sqrt(hole * hole - x * x)) : 0}V${r2(Math.sqrt(r * r - x * x))}`).join("")} className="wt__flute" />}
      {hole && <path d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0H${hole}A${hole} ${hole} 0 0 0 ${-hole} 0Z`} fill={`url(#wm-${metal}-in)`} />}
    </Face>
  );
}

/**
 * A part's body under its face: caps from `z` up by `deep`, close enough together that their outline is a cylinder's at
 * every tilt, and what is seen of each is its band of the wall. A ring shows its inside wall the same way. All are
 * parallel, so nothing crosses and the browser never has to cut one layer by another.
 */
function Body({ z, deep, caps, ...cap }: { r: number; hole?: number; z: number; deep: number; caps: number; metal: Metal; ribs?: number }) {
  return Array.from({ length: caps }, (_, k) => <Cap key={k} z={r2(z + (deep * k) / caps)} {...cap} />);
}

const Part = ({ part, children }: { part: string; children: ReactNode }) => (
  <div className="wt__part" data-part={part}>
    {children}
  </div>
);

/* ---- The paints: every metal across a wall, lit from the upper left, and the inside of a ring, lit on its far side ---- */

const METALS: Record<Metal, { wall: string[]; inside: [string, string] }> = {
  brass: { wall: ["#b58b3c", "#f6dc98", "#fffbe6", "#d7ad57", "#94691f", "#5c3f0e", "#7d5a1e"], inside: ["#7d5a1c", "#f3d791"] },
  gilt: { wall: ["#b79457", "#f5e0b0", "#fffaf0", "#d3b06c", "#93703a", "#604622", "#866634"], inside: ["#7a5c2c", "#e8cd94"] },
  steel: { wall: ["#96989b", "#dfe0e1", "#ffffff", "#b9bbbe", "#7d8084", "#4b4d52", "#74777c"], inside: ["#5f6267", "#d5d6d8"] },
  enamel: { wall: ["#4c3a2c", "#8c6d55", "#c7a78b", "#5b4535", "#30251c", "#15100c", "#2c2119"], inside: ["#120d0a", "#5d4737"] },
  black: { wall: ["#2c221b", "#59463a", "#957b68", "#3a2d24", "#1d1612", "#0b0806", "#1d1612"], inside: ["#0b0806", "#3a2d24"] },
};
const STOPS = [0, 0.13, 0.24, 0.42, 0.66, 0.9, 1];

function Paints() {
  return (
    <svg className="wt__defs" focusable="false">
      <ShellDefs id="wt" />
      <defs>
        {Object.entries(METALS).map(([name, { wall, inside }]) => (
          <g key={name}>
            <linearGradient id={`wm-${name}`} x1="0" x2="1" y1="0" y2="0">
              {wall.map((colour, k) => (
                <stop key={k} offset={STOPS[k]} stopColor={colour} />
              ))}
            </linearGradient>
            <linearGradient id={`wm-${name}-in`} x1="0" x2="1" y1="0" y2="0">
              <stop offset=".08" stopColor={inside[0]} />
              <stop offset=".62" stopColor={inside[1]} />
              <stop offset="1" stopColor={inside[0]} />
            </linearGradient>
          </g>
        ))}
        <linearGradient id="wm-plate" x1=".1" y1=".05" x2=".9" y2=".95">
          <stop offset="0" stopColor="#fbeecb" />
          <stop offset=".3" stopColor="#e3c88d" />
          <stop offset=".55" stopColor="#c8a765" />
          <stop offset=".74" stopColor="#e0c589" />
          <stop offset="1" stopColor="#a27f43" />
        </linearGradient>
        <linearGradient id="wm-wheel" x1=".1" y1=".05" x2=".9" y2=".95">
          <stop offset="0" stopColor="#fff3cb" />
          <stop offset=".34" stopColor="#e5bd68" />
          <stop offset=".62" stopColor="#b98b38" />
          <stop offset="1" stopColor="#e2bc6c" />
        </linearGradient>
        <linearGradient id="wm-sheet" x1=".1" y1=".05" x2=".9" y2=".95">
          <stop offset="0" stopColor="#fafafa" />
          <stop offset=".38" stopColor="#d4d5d6" />
          <stop offset=".6" stopColor="#b3b5b8" />
          <stop offset=".8" stopColor="#dcdddf" />
          <stop offset="1" stopColor="#94979b" />
        </linearGradient>
        {/* The case back: darker than the ground it stands before, so its edge holds in the light. */}
        <linearGradient id="wm-back" x1=".1" y1=".05" x2=".9" y2=".95">
          <stop offset="0" stopColor="#d9dadc" />
          <stop offset=".4" stopColor="#a7aaae" />
          <stop offset=".68" stopColor="#85888d" />
          <stop offset="1" stopColor="#63666b" />
        </linearGradient>
        <linearGradient id="wm-flange" x1=".1" y1=".05" x2=".9" y2=".95">
          <stop offset="0" stopColor="#f3f3f4" />
          <stop offset=".3" stopColor="#8f9297" />
          <stop offset=".62" stopColor="#5d6065" />
          <stop offset=".84" stopColor="#a9acb0" />
          <stop offset="1" stopColor="#4a4d52" />
        </linearGradient>
        <filter id="wm-sheen" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <radialGradient id="wm-bell" cx=".34" cy=".28" r=".86">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset=".2" stopColor="#f3d68f" />
          <stop offset=".55" stopColor="#bd8d38" />
          <stop offset=".86" stopColor="#77520f" />
          <stop offset="1" stopColor="#a87a2b" />
        </radialGradient>
        <radialGradient id="wm-screw" cx=".36" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#a9abaf" />
          <stop offset="1" stopColor="#5c5e63" />
        </radialGradient>
        <radialGradient id="wm-jewel" cx=".36" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffc2cf" />
          <stop offset=".45" stopColor="#c92a50" />
          <stop offset="1" stopColor="#5d0a1f" />
        </radialGradient>
        <radialGradient id="wm-blued" cx=".34" cy=".28" r=".85">
          <stop offset="0" stopColor="#a9c4ea" />
          <stop offset=".4" stopColor="#3c5f97" />
          <stop offset="1" stopColor="#131f3a" />
        </radialGradient>
        {/* Blued spring steel: the light lies across every coil in the same two bands. */}
        <linearGradient id="wm-spring" gradientUnits="userSpaceOnUse" x1="-60" y1="-60" x2="60" y2="60">
          <stop offset="0" stopColor="#eaf3ff" />
          <stop offset=".16" stopColor="#86a6d2" />
          <stop offset=".36" stopColor="#2c4673" />
          <stop offset=".52" stopColor="#1a2a49" />
          <stop offset=".7" stopColor="#4a6b9f" />
          <stop offset=".82" stopColor="#b4cbea" />
          <stop offset="1" stopColor="#2b4470" />
        </linearGradient>
        {/* Perlage: the overlapping spots a movement's plate is finished with. */}
        <radialGradient id="wm-spot">
          <stop offset="0" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".04" />
          <stop offset=".9" stopColor="#4a3004" stopOpacity=".13" />
          <stop offset="1" stopColor="#4a3004" stopOpacity="0" />
        </radialGradient>
        <pattern id="wm-perlage" width="11" height="19" patternUnits="userSpaceOnUse">
          {[
            [0, 0],
            [11, 0],
            [5.5, 9.5],
            [0, 19],
            [11, 19],
          ].map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r="7.4" fill="url(#wm-spot)" />
          ))}
        </pattern>
        {/* Geneva stripes: broad, even passes of the grindstone across the nickel. */}
        <linearGradient id="wm-stripe">
          <stop offset="0" stopColor="#b9bcc0" />
          <stop offset=".45" stopColor="#f4f5f6" />
          <stop offset=".96" stopColor="#d3d5d8" />
          <stop offset="1" stopColor="#8f9398" />
        </linearGradient>
        <pattern id="wm-stripes" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="11" height="11" fill="url(#wm-stripe)" />
        </pattern>
        <filter id="wm-cast" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>
    </svg>
  );
}

/** A slotted screw set at its own turn, with the recess it sits in. */
function Screw({ x, y, r = 5, turn, paint = "wm-blued" }: { x: number; y: number; r?: number; turn: number; paint?: string }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${turn})`}>
      <circle r={r + 1.5} fill="#2c1c04" opacity=".55" />
      <circle r={r} fill={`url(#${paint})`} />
      <path d={`M${-r} 0H${r}`} stroke="#0b1020" strokeWidth={r2(r * 0.34)} />
      <path d={`M${-r} ${r2(r * 0.22)}H${r}`} stroke="#fff" strokeOpacity=".45" strokeWidth=".5" />
    </g>
  );
}
const around = (r: number, places: number[]) => places.map((place) => at(r, place).split(" ").map(Number) as [number, number]);

/* ---- The case back, from inside: grained steel, its rim, four posts and the bell ---- */

function CaseBack() {
  return (
    <Part part="back">
      <Body r={157} z={-96} deep={7} caps={2} metal="steel" />
      <Face r={157} z={-89}>
        <circle r="157" fill="url(#wm-flange)" />
        <circle r="156.2" fill="none" stroke="#2f3136" strokeOpacity=".8" strokeWidth="1.6" />
        <circle r="154.6" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1" />
        <circle r="147" fill="url(#wm-back)" />
        {/* Turned metal: its light lies in two narrow fans across the middle, and its shade between them. */}
        <g filter="url(#wm-sheen)">
          {[304, 124].map((way) => (
            <path key={way} d={patch(70, 140, way - 13, way + 13)} fill="#fff" opacity=".85" />
          ))}
          {[34, 214].map((way) => (
            <path key={way} d={patch(70, 140, way - 20, way + 20)} fill="#33363b" opacity=".42" />
          ))}
        </g>
        {Array.from({ length: 24 }, (_, k) => (
          <circle key={k} r={72 + k * 3.1} fill="none" stroke={k % 2 ? "#fff" : "#1d1f24"} strokeOpacity={k % 2 ? 0.3 : 0.2} strokeWidth="1" />
        ))}
        <circle r="147.4" fill="none" stroke="#22242a" strokeOpacity=".7" strokeWidth="1.5" />
        <circle cx=".9" cy=".9" r="148.4" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1" />
        {around(137, [45, 135, 225, 315]).map(([x, y], k) => (
          <Screw key={k} x={x} y={y} r={6.4} turn={k * 47 + 20} paint="wm-screw" />
        ))}
        <circle cx="7" cy="9" r="76" fill="#15161a" opacity=".42" filter="url(#wm-cast)" />
      </Face>
      <Body r={74} z={-88} deep={17} caps={4} metal="brass" />
      <Face r={74} z={-71}>
        <circle r="74" fill="url(#wm-bell)" />
        <circle r="72.6" fill="none" stroke="#fffbe6" strokeOpacity=".8" strokeWidth="1.3" />
        {[64, 52, 40, 28].map((r) => (
          <g key={r} fill="none">
            <circle r={r} stroke="#5c3d08" strokeOpacity=".4" strokeWidth=".9" />
            <circle cx=".6" cy=".7" r={r} stroke="#fff6d2" strokeOpacity=".5" strokeWidth=".7" />
          </g>
        ))}
        <path d={patch(43, 61, 296, 340)} fill="#fff" opacity=".5" filter="url(#wt-soft)" />
        <Screw x={0} y={0} r={9} turn={-32} paint="wm-screw" />
      </Face>
    </Part>
  );
}

/* ---- The shell: an open drum of brown enamel, standing on its foot ---- */

const HOLE = 145;
/** From under the shell's rim, so none of it shows through the opening. */
const FOOT = "M-86 152C-90.5 169 -101 183 -112 191.5H112C101 183 90.5 169 86 152Z";
const FOOT_DEPTHS = Array.from({ length: 26 }, (_, k) => -73 + k * 2);

function ShellLayer() {
  const foot = (z: number, children: ReactNode) => (
    <div className="wt__f wt__foot" style={{ "--z": z } as CSSProperties}>
      <svg viewBox="-120 130 240 68" focusable="false">
        {children}
      </svg>
    </div>
  );
  return (
    <Part part="shell">
      <Body r={SHELL} hole={HOLE} z={-84} deep={84} caps={12} metal="enamel" />
      {FOOT_DEPTHS.map((z, k) => (
        <div key={z} className="wt__slice">
          {foot(
            z,
            <>
              <path d={FOOT} fill={k ? "url(#wt-foot)" : "#0e0a08"} />
              {k > 0 && <path d={FOOT} fill="url(#wt-under)" />}
              <rect x="-115" y="190.6" width="230" height="6.4" rx="2.6" fill={k ? "#9a7228" : "#4e360d"} />
            </>,
          )}
        </div>
      ))}
      {foot(
        -21,
        <>
          <path d={FOOT} fill="url(#wt-foot)" />
          <path d={FOOT} fill="url(#wt-under)" />
          <rect x="-115" y="190.6" width="230" height="6.4" rx="2.6" fill="url(#wt-glide)" />
          <path d="M-86 152C-90.5 169 -101 183 -112 191.5M86 152C90.5 169 101 183 112 191.5" fill="none" stroke="url(#wt-rim)" strokeWidth="1.3" />
          <path d="M-112 191.6H112" stroke="#fff5d0" strokeOpacity=".6" strokeWidth=".7" />
        </>,
      )}
      <Face r={180} z={0}>
        <defs>
          <linearGradient id="wt-window" gradientUnits="userSpaceOnUse" x1="-140" y1="-110" x2="-70" y2="-140">
            <stop offset="0" stopColor="#fff" stopOpacity=".34" />
            <stop offset="1" stopColor="#fff" stopOpacity=".82" />
          </linearGradient>
        </defs>
        {/* Its own thickness, turned away from the light, then its domed front. */}
        <path d={ring(SHELL, HOLE + 8)} fillRule="evenodd" transform="translate(2.4 3.4)" fill="#0d0907" />
        <path d={ring(SHELL, HOLE)} fillRule="evenodd" fill="url(#wt-enamel)" />
        <circle r={SHELL - 1} fill="none" stroke="url(#wt-rim)" strokeWidth="2" />
        <path d={patch(163, 171, 118, 172)} fill="#e8c9ac" opacity=".16" filter="url(#wt-soft)" />
        <g fill="url(#wt-window)" filter="url(#wt-soft)">
          <path d={patch(155, 170, 297, 313)} />
          <path d={patch(155, 170, 315.4, 334)} />
        </g>
        <path d={patch(160.5, 162, 284, 294)} fill="#fff" opacity=".3" filter="url(#wt-soft)" />
        {/* The bezel sits in the shell: a dark line round it and the shade it throws down and to the right. */}
        <circle cx="2.4" cy="4" r="149" fill="none" stroke="#000" strokeWidth="5.5" opacity=".62" filter="url(#wt-soft)" />
        <circle r={HOLE} fill="none" stroke="#b99a80" strokeOpacity=".5" strokeWidth=".8" />
      </Face>
    </Part>
  );
}

/* ---- The movement: a gilt plate and its going train, every wheel at its real count, so the teeth mesh ---- */

/**
 * A wheel's outline: `n` teeth of module `m` on its pitch circle, one of them pointing at `from` degrees, with `arms`
 * crossed out of it.
 */
function wheel(n: number, m: number, from: number, arms: number) {
  const pitch = (n * m) / 2;
  const step = 360 / n;
  const point = (r: number, degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${r2(Math.cos(angle) * r)} ${r2(Math.sin(angle) * r)}`;
  };
  const tip = pitch + m * 0.95;
  const root = pitch - m * 1.15;
  const teeth = Array.from({ length: n }, (_, k) => {
    const middle = from + k * step;
    return [point(root, middle - step * 0.29), point(pitch, middle - step * 0.235), point(tip, middle - step * 0.1), point(tip, middle + step * 0.1), point(pitch, middle + step * 0.235), point(root, middle + step * 0.29)].join("L");
  });
  const outer = root - Math.max(3, pitch * 0.13);
  const hub = Math.max(3.4, pitch * 0.2);
  const gap = 360 / Math.max(1, arms);
  const windows = Array.from({ length: arms }, (_, k) => {
    const half = (r: number) => gap / 2 - (Math.asin(Math.min(1, (pitch * 0.055 + 0.7) / r)) * 180) / Math.PI;
    const mid = from + (k + 0.5) * gap;
    return `M${point(outer, mid - half(outer))}A${r2(outer)} ${r2(outer)} 0 0 1 ${point(outer, mid + half(outer))}L${point(hub, mid + half(hub))}A${r2(hub)} ${r2(hub)} 0 0 0 ${point(hub, mid - half(hub))}Z`;
  });
  return { path: `M${teeth.join("L")}Z${windows.join("")}`, reach: r2(tip + 1), pitch };
}
/** The escape wheel: fifteen raked teeth. */
const escapePath = (n: number, r: number) =>
  `M${Array.from({ length: n }, (_, k) => {
    const a = (k / n) * 360;
    return `${at(r * 0.72, a)}L${at(r, a + 9)}L${at(r * 0.97, a + 11)}L${at(r * 0.7, a + 15)}`;
  }).join("L")}Z${circle(r * 0.5)}`;

/** Each pair's line of centres, in degrees, and where that puts every arbor. */
const M1 = 1.9;
const M2 = 1.5;
const M3 = 1.25;
const LINES = { third: 208, fourth: 300, escape: 8 };
const step = (from: readonly [number, number], distance: number, degrees: number): [number, number] => [from[0] + Math.cos((degrees * Math.PI) / 180) * distance, from[1] + Math.sin((degrees * Math.PI) / 180) * distance];
const CENTRE = [0, 0] as const;
const THIRD = step(CENTRE, ((TRAIN.centre + TRAIN.centrePinion) * M1) / 2, LINES.third);
const FOURTH = step(THIRD, ((TRAIN.third + TRAIN.thirdPinion) * M2) / 2, LINES.fourth);
const ESCAPE = step(FOURTH, ((TRAIN.fourth + TRAIN.fourthPinion) * M3) / 2, LINES.escape);
const BALANCE = [62, -72] as const;

/** The bridge's middle line, round the foot of the plate, clear of the centre wheel. */
const BRIDGE = `M${at(92, 117)}A92 92 0 0 1 ${at(92, 237)}`;

/** A wheel on its arbor, with thickness; `pinion` is the small one on the same arbor that the wheel before it drives. */
function Wheel({ part, place, z, path, reach, pinion, pinionZ = 0 }: { part: string; place: readonly [number, number]; z: number; path: string; reach: number; pinion?: { path: string; reach: number }; pinionZ?: number }) {
  return (
    <div className="wt__at" style={{ "--x": r2(place[0]), "--y": r2(place[1]) } as CSSProperties}>
      <div className="wt__turns" data-part={part}>
        {pinion && (
          <>
            <Face r={pinion.reach} z={pinionZ - 3}>
              <path d={pinion.path} fill="#55585e" />
            </Face>
            <Face r={pinion.reach} z={pinionZ}>
              <path d={pinion.path} fill="url(#wm-sheet)" />
            </Face>
          </>
        )}
        {[0, 1.3, 2.6].map((up) => (
          <Face key={up} r={reach} z={z - 4 + up}>
            <path d={path} fillRule="evenodd" fill="#7b5818" />
          </Face>
        ))}
        <Face r={reach} z={z}>
          <path d={path} fillRule="evenodd" fill="url(#wm-wheel)" stroke="#fff3c9" strokeOpacity=".65" strokeWidth=".5" />
          <circle r={Math.min(4.4, reach * 0.14)} fill="url(#wm-sheet)" stroke="#5a5c61" strokeWidth=".5" />
        </Face>
      </div>
    </div>
  );
}

function Movement() {
  const centre = wheel(TRAIN.centre, M1, LINES.third, 6);
  const meet = (n: number, line: number) => line + 180 + 180 / n;
  const thirdPinion = wheel(TRAIN.centrePinion, M1, meet(TRAIN.centrePinion, LINES.third), 0);
  const third = wheel(TRAIN.third, M2, LINES.fourth, 5);
  const fourthPinion = wheel(TRAIN.thirdPinion, M2, meet(TRAIN.thirdPinion, LINES.fourth), 0);
  const fourth = wheel(TRAIN.fourth, M3, LINES.escape, 5);
  const escapePinion = wheel(TRAIN.fourthPinion, M3, meet(TRAIN.fourthPinion, LINES.escape), 0);
  const casts: [readonly [number, number], number][] = [
    [CENTRE, centre.pitch],
    [THIRD, third.pitch],
    [FOURTH, fourth.pitch],
    [ESCAPE, 17],
    [BALANCE, 33],
  ];
  return (
    <Part part="movement">
      <Body r={126} z={-66} deep={6} caps={2} metal="gilt" />
      <Face r={126} z={-60}>
        <circle r="126" fill="url(#wm-plate)" />
        <circle r="118" fill="url(#wm-perlage)" />
        <circle r="125" fill="none" stroke="#fffaf0" strokeOpacity=".9" strokeWidth="1.3" />
        <circle r="118" fill="none" stroke="#6b4b14" strokeOpacity=".55" strokeWidth=".9" />
        <g opacity=".5" filter="url(#wm-cast)" fill="#2c1b02">
          {casts.map(([[x, y], r], k) => (
            <circle key={k} cx={x + 4} cy={y + 5.5} r={r} />
          ))}
        </g>
        <path d={BRIDGE} transform="translate(4 6)" fill="none" stroke="#2c1b02" strokeOpacity=".5" strokeWidth="46" strokeLinecap="round" filter="url(#wm-cast)" />
        {around(109, [72, 284]).map(([x, y], k) => (
          <Screw key={k} x={x} y={y} r={5.4} turn={k * 53 + 14} />
        ))}
      </Face>
      {/* The barrel's bridge: nickel, striped, its edges turned over, with the name cut into it. */}
      {[-58, -56, -54].map((z) => (
        <Face key={z} r={118} z={z}>
          <path d={BRIDGE} fill="none" stroke="#6f7277" strokeWidth="45" strokeLinecap="round" />
        </Face>
      ))}
      <Face r={118} z={-52}>
        <path d={BRIDGE} fill="none" stroke="url(#wm-sheet)" strokeWidth="46" strokeLinecap="round" />
        <path d={BRIDGE} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="44" strokeLinecap="round" />
        <path d={BRIDGE} fill="none" stroke="url(#wm-stripes)" strokeWidth="42" strokeLinecap="round" />
        <g className="wt__cut">
          <path id="wm-arc" d={`M${at(98, 232)}A98 98 0 0 0 ${at(98, 128)}`} fill="none" />
          <text className="wt__cut-lit" dy="1">
            <textPath href="#wm-arc" startOffset="50%" textAnchor="middle">
              {thingsPictures.flowtime.back.flowtime.name}
            </textPath>
          </text>
          <text>
            <textPath href="#wm-arc" startOffset="50%" textAnchor="middle">
              {thingsPictures.flowtime.back.flowtime.name}
            </textPath>
          </text>
        </g>
        {around(92, [117, 237]).map(([x, y], k) => (
          <Screw key={k} x={x} y={y} r={7.4} turn={k * 71 + 24} />
        ))}
      </Face>
      <Wheel part="third" place={THIRD} z={-50} path={third.path} reach={third.reach} pinion={thirdPinion} pinionZ={-41} />
      <Wheel part="fourth" place={FOURTH} z={-41} path={fourth.path} reach={fourth.reach} pinion={fourthPinion} pinionZ={-49} />
      <Wheel part="centre" place={CENTRE} z={-41} path={centre.path} reach={centre.reach} />
      <Wheel part="escape" place={ESCAPE} z={-49} path={escapePath(TRAIN.escape, 18)} reach={19} pinion={escapePinion} pinionZ={-41} />
      {/* The balance: a heavy rim on two arms, its hairspring, and the bridge that holds it. */}
      <div className="wt__at" style={{ "--x": BALANCE[0], "--y": BALANCE[1] } as CSSProperties}>
        {[-50, -48.5].map((z) => (
          <Face key={z} r={34} z={z}>
            <path d={ring(33, 27.5)} fillRule="evenodd" fill="#7b5818" />
            <path d="M-28 0H28" stroke="#7b5818" strokeWidth="4.4" />
          </Face>
        ))}
        <Face r={34} z={-47}>
          <circle r="30.2" fill="none" stroke="url(#wm-wheel)" strokeWidth="5.6" />
          <circle r="32.8" fill="none" stroke="#fff3c9" strokeOpacity=".7" strokeWidth=".5" />
          <path d="M-28 0H28" stroke="url(#wm-wheel)" strokeWidth="4.4" />
          {Array.from({ length: 12 }, (_, k) => (
            <circle key={k} cx={r2(Math.cos((k * Math.PI) / 6 + 0.26) * 30.2)} cy={r2(Math.sin((k * Math.PI) / 6 + 0.26) * 30.2)} r="1.5" fill="#6b4b14" />
          ))}
          <path d={spiral(4, 17, 6)} fill="none" stroke="#27406b" strokeWidth=".8" />
          <circle r="4.4" fill="url(#wm-jewel)" stroke="#e9c986" strokeWidth="1.5" />
        </Face>
      </div>
      {[THIRD, FOURTH, ESCAPE].map(([x, y], k) => (
        <div key={k} className="wt__at" style={{ "--x": r2(x), "--y": r2(y) } as CSSProperties}>
          <Face r={6} z={-38}>
            <circle r="5.2" fill="url(#wm-bell)" />
            <circle r="3.1" fill="url(#wm-jewel)" />
            <circle cx="-1" cy="-1.1" r=".8" fill="#fff" opacity=".85" />
          </Face>
        </div>
      ))}
    </Part>
  );
}

/* ---- The mainspring, blued, coiled in its barrel ---- */

/** A spiral from radius `from` to `to` in `coils`, its coils closing up towards the outside as a wound spring's do. */
function spiral(from: number, to: number, coils: number) {
  const points = Math.round(coils * 30);
  return `M${Array.from({ length: points + 1 }, (_, k) => {
    const t = k / points;
    return at(from + (to - from) * (1 - (1 - t) ** 1.25), t * coils * 360);
  }).join("L")}`;
}

function Mainspring() {
  const coil = spiral(15, 76, 9);
  return (
    <Part part="spring">
      <Body r={90} z={-36} deep={4} caps={1} metal="gilt" />
      <Face r={90} z={-32}>
        <circle r="90" fill="url(#wm-plate)" />
        <circle r="90" fill="#150e06" opacity=".86" />
      </Face>
      <Body r={90} hole={82} z={-32} deep={15} caps={5} metal="gilt" ribs={72} />
      {[-30, -27, -24, -21].map((z) => (
        <Face key={z} r={82} z={z}>
          <path d={coil} fill="none" stroke="#0e1930" strokeWidth="3.1" />
        </Face>
      ))}
      <Face r={90} z={-17}>
        <path d={coil} fill="none" stroke="#0c1529" strokeWidth="3.5" />
        <path d={coil} fill="none" stroke="url(#wm-spring)" strokeWidth="2.3" />
        <path d={ring(90, 82)} fillRule="evenodd" fill="url(#wm-plate)" />
        <circle r="89.2" fill="none" stroke="#fffaf0" strokeOpacity=".85" strokeWidth=".9" />
        <circle r="82" fill="none" stroke="#6b4b14" strokeWidth=".8" />
        {/* The arbor the knob winds: squared, with the spring's inner end hooked on it. */}
        <circle r="14" fill="url(#wm-sheet)" stroke="#4d5056" strokeWidth=".9" />
        <rect x="-6.4" y="-6.4" width="12.8" height="12.8" rx="1" fill="#70737a" stroke="#fff" strokeOpacity=".7" strokeWidth=".8" transform="rotate(18)" />
      </Face>
    </Part>
  );
}

/* ---- The dial: cream enamel on brass, printed like an instrument ---- */

/** The minutes printed on the face: a tick each (every fifth longer, every tenth longer still), a numeral every ten. */
const TICKS = [
  { className: "wt__ticks", r: 122.5, width: 7, every: 1, thick: 0.1 },
  { className: "wt__ticks wt__ticks--five", r: 121, width: 10, every: 5, thick: 0.15 },
  { className: "wt__ticks wt__ticks--ten", r: 119.5, width: 13, every: 10, thick: 0.28 },
] as const;
const { session } = thingsPictures.flowtime;

function Dial() {
  return (
    <Part part="dial">
      <Body r={129} z={-15} deep={6} caps={2} metal="brass" />
      <div className="wt__f wt__face" style={{ "--r": 129, "--z": -9 } as CSSProperties} />
      {/* Turned under the hand by the minutes wound (wind-up-timer.tsx); here, at the session. */}
      <div className="wt__f wt__print" style={{ "--r": 129, "--z": -8.5 } as CSSProperties}>
        <svg viewBox="-129 -129 258 258" focusable="false">
          <g data-turns="face" style={{ rotate: `${session * -4}deg` }}>
          {/* The minutes from nought to the hand, then, for a focus, the break it earns, painted round the ticks' inner ends. */}
          <circle className="wt__focus" data-arc="minutes" r="103" pathLength={90} strokeDasharray={`${session} 400`} />
          <circle className="wt__break" data-arc="break" r="103" pathLength={90} strokeDasharray={`${breakMinutes(session)} 400`} style={{ rotate: `${session * 4 - 90}deg` }} />
          <circle r="110.6" className="wt__track" />
          <circle r="95.4" className="wt__track" />
          {TICKS.map(({ className, r, width, every, thick }) => (
            <circle key={every} className={className} r={r} pathLength={90} strokeWidth={width} strokeDasharray={`${thick} ${r2(every - thick)}`} strokeDashoffset={thick / 2} />
          ))}
          {Array.from({ length: 9 }, (_, ten) => (
            <text key={ten} transform={`rotate(${ten * 40}) translate(0 -70)`} textAnchor="middle">
              {ten * 10}
            </text>
          ))}
          </g>
        </svg>
      </div>
      <Face r={14} z={-8}>
        <circle r="13" fill="url(#wm-bell)" />
        <circle r="8" fill="#1d1209" />
      </Face>
    </Part>
  );
}

/* ---- The hand, on the thin ring that carries it round inside the bezel ---- */

function Hand() {
  return (
    <Part part="hand">
      <div className="wt__beats" data-beats="">
        <Body r={137} hole={131.4} z={-6} deep={3.4} caps={2} metal="brass" />
        <Face r={138} z={-2.6}>
          <path d={ring(137, 131.4)} fillRule="evenodd" fill="url(#wm-wheel)" />
          <path d="M2.5 -107L-8 -134H14Z" fill="#2a1c08" opacity=".4" filter="url(#wt-soft)" />
          <path d="M0 -111L-9.4 -136H9.4Z" fill="#2a211b" />
          <path d="M0 -111L-9.4 -136H-1Z" fill="#6d5544" />
          <path d="M-9.4 -136L0 -111L9.4 -136" fill="none" stroke="#f3dc98" strokeOpacity=".75" strokeWidth=".8" />
        </Face>
      </div>
    </Part>
  );
}

/* ---- The bezel: knurled brass, a polished lip and the crystal ---- */

function Bezel() {
  return (
    <Part part="bezel">
      <Body r={147} hole={130} z={-1} deep={17} caps={4} metal="brass" ribs={144} />
      <div className="wt__f wt__well" style={{ "--r": 130, "--z": 1 } as CSSProperties} />
      <div className="wt__f wt__knurl" style={{ "--r": 147, "--z": 16 } as CSSProperties} />
      <div className="wt__f wt__lip" style={{ "--r": 137.5, "--z": 16.3 } as CSSProperties} />
      <Face r={132} z={12} className="wt__glass">
        <defs>
          <linearGradient id="wt-glare" gradientUnits="userSpaceOnUse" x1="-110" y1="10" x2="10" y2="-110">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".3" stopColor="#fff" stopOpacity=".5" />
            <stop offset=".68" stopColor="#fff" stopOpacity=".78" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle r="131" fill="#dfe9f2" opacity=".07" />
        <circle r="128.5" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
        {/* One arc of light on the dome, thick in its middle and running out at both ends. */}
        <path d={`M${at(125, 274)}A125 125 0 0 1 ${at(125, 356)}A168 168 0 0 0 ${at(125, 274)}Z`} fill="url(#wt-glare)" filter="url(#wt-soft)" />
        <path d={patch(121.5, 123, 122, 160)} fill="#fff" opacity=".6" filter="url(#wt-soft)" />
      </Face>
      {/* What the knob throws on the crystal, once it is home. */}
      <div className="wt__f wt__shade" data-part="shade" style={{ "--r": 56, "--z": 12.5 } as CSSProperties} />
    </Part>
  );
}

/* ---- The knob, and the steel stem it winds the spring by ---- */

/** Its ribbed skirt: thirty flutes round it. */
const RIBS = (() => {
  const count = 30;
  const turn = 360 / count;
  return `M${at(44, 0)}${Array.from({ length: count }, (_, k) => `A4.1 4.1 0 0 1 ${at(44, k * turn + turn * 0.62)}A3 3 0 0 0 ${at(44, (k + 1) * turn)}`).join("")}Z`;
})();

function Knob() {
  return (
    <Part part="knob">
      <Body r={6.4} z={-26} deep={36} caps={15} metal="steel" />
      <Body r={15} z={9} deep={8} caps={4} metal="brass" />
      <Body r={44.4} z={17} deep={26} caps={8} metal="black" ribs={60} />
      <div className="wt__f wt__ribs" style={{ "--r": 48, "--z": 43 } as CSSProperties}>
        <svg viewBox="-48 -48 96 96" focusable="false">
          <g data-turns="knob" style={{ rotate: `${session * 4}deg` }}>
          <path d={RIBS} fill="#241a14" />
          <path className="wt__flutes" d={Array.from({ length: 30 }, (_, k) => `M${at(34, k * 12 + 9.7)}L${at(42.6, k * 12 + 9.7)}`).join("")} />
          <path className="wt__flutes wt__flutes--lit" d={Array.from({ length: 30 }, (_, k) => `M${at(34, k * 12 + 2.6)}L${at(43.2, k * 12 + 2.6)}`).join("")} />
          <circle r="33" fill="#33271f" />
          <path d={`M${at(19, 0)}L${at(29, 0)}`} stroke="#ffe9a8" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <div className="wt__f wt__crown" style={{ "--r": 44.2, "--z": 43.4 } as CSSProperties} />
    </Part>
  );
}

/** The front's drawing, which comes with its code: wind-up-timer.tsx turns the minutes and wind-up-timer-build.ts the parts. */
export const timerArt = (
  <>
    <Paints />
    <span className="wt__stands" data-part="stands" />
    <span className="wt__floats" data-part="floats" />
    <div className="wt__shake" data-shakes="">
      <div className="wt__turn" data-part="turn">
        <CaseBack />
        <ShellLayer />
        <Movement />
        <Mainspring />
        <Dial />
        <Hand />
        <Bezel />
        <Knob />
      </div>
    </div>
  </>
);
