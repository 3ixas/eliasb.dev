import type { CSSProperties, ReactNode } from "react";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * Flowtime's wind-up timer, its back (calm climb, crafted objects): the brown enamel shell on its small foot and the base
 * plate, with two cards under a clip; and the paints and shapes its front shares (timer-layers.tsx). All drawn in SVG and
 * CSS; styles in wind-up-timer.css. Shown only.
 *
 * Units: the stand is 400 square, the shell's middle at (200, 182), so each part is drawn about (0, 0).
 */

const { back } = thingsPictures.flowtime;
/** The mark, its last two words kept on one line. */
const [, illustrative, session] = back.mark.match(/^(.*) (\S+ \S+)$/)!;
export const r2 = (value: number) => Math.round(value * 100) / 100;
export const at = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return `${r2(Math.cos(angle) * radius)} ${r2(Math.sin(angle) * radius)}`;
};
/** A patch of a ring, from radius `r0` to `r1` and from `from` to `to` degrees, clockwise from the top. */
export const patch = (r0: number, r1: number, from: number, to: number) => `M${at(r1, from)}A${r1} ${r1} 0 0 1 ${at(r1, to)}L${at(r0, to)}A${r0} ${r0} 0 0 0 ${at(r0, from)}Z`;

export const SHELL = 176;
const VIEW = "-200 -182 400 400";

/** The gradients both sides of the shell share; `id` keeps the front's and the back's apart. */
export function ShellDefs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-enamel`} gradientUnits="userSpaceOnUse" cx="-72" cy="-96" r="300">
        <stop offset="0" stopColor="#86694f" />
        <stop offset=".2" stopColor="#5a4536" />
        <stop offset=".46" stopColor="#35291f" />
        <stop offset=".78" stopColor="#1f1813" />
        <stop offset="1" stopColor="#130e0b" />
      </radialGradient>
      <linearGradient id={`${id}-foot`} gradientUnits="userSpaceOnUse" x1="-112" y1="0" x2="112" y2="0">
        <stop offset="0" stopColor="#1a130f" />
        <stop offset=".16" stopColor="#5b4637" />
        <stop offset=".34" stopColor="#33281f" />
        <stop offset=".8" stopColor="#211914" />
        <stop offset="1" stopColor="#0e0a08" />
      </linearGradient>
      <linearGradient id={`${id}-under`} gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="194">
        <stop offset="0" stopColor="#000" stopOpacity=".75" />
        <stop offset=".75" stopColor="#000" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} gradientUnits="userSpaceOnUse" x1="-124" y1="-124" x2="124" y2="124">
        <stop className="wt__rim-lit" offset="0" />
        <stop className="wt__rim-mid" offset=".5" />
        <stop className="wt__rim-low" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-glide`} gradientUnits="userSpaceOnUse" x1="-114" y1="0" x2="114" y2="0">
        <stop offset="0" stopColor="#6b4c16" />
        <stop offset=".2" stopColor="#fbeab5" />
        <stop offset=".4" stopColor="#c59a41" />
        <stop offset=".72" stopColor="#8f6a24" />
        <stop offset="1" stopColor="#4e360d" />
      </linearGradient>
    </defs>
  );
}

/** The enamel shell on its foot, and its shadow on the ground. The light is at the upper left, as on every object. */
function Shell({ id }: { id: string }) {
  return (
    <>
      <ellipse className="wt__cast" cx="12" cy="199" rx="170" ry="37" fill={`url(#${id}-cast-g)`} />
      <ellipse className="wt__contact" cx="2" cy="197" rx="120" ry="12" fill={`url(#${id}-contact-g)`} />
      <g className="wt__down">
        <path d="M-84 140C-88 166 -100 182 -112 191.5H112C100 182 88 166 84 140Z" fill={`url(#${id}-foot)`} />
        <path d="M-84 140C-88 166 -100 182 -112 191.5H112C100 182 88 166 84 140Z" fill={`url(#${id}-under)`} />
        <rect x="-115" y="190.6" width="230" height="6.4" rx="2.6" fill={`url(#${id}-glide)`} />
        <path d="M-84 140C-88 166 -100 182 -112 191.5M84 140C88 166 100 182 112 191.5" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="1.3" />
        <path d="M-112 191.6H112" stroke="#fff5d0" strokeOpacity=".6" strokeWidth=".7" />
        {/* The shell's own thickness, turned away from the light, then its domed front. */}
        <circle cx="2.4" cy="3.4" r={SHELL} fill="#0d0907" />
        <circle r={SHELL} fill={`url(#${id}-enamel)`} />
        <circle r={SHELL - 1} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2" />
        {/* Light off the ground, low on the far side. */}
        <path d={patch(163, 171, 118, 172)} fill="#e8c9ac" opacity=".16" filter={`url(#${id}-soft)`} />
      </g>
    </>
  );
}

/* ---- The back: the base plate, its stamped words, and two printed cards under a clip ---- */

/** A cross-head screw, seen from above, set at its own turn. */
function Screw({ turn, place }: { turn: number; place: number }) {
  const [x, y] = at(139, place).split(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle cx=".7" cy="1.1" r="6.6" fill="#000" opacity=".35" />
      <circle r="6" fill="url(#wb-screw)" stroke="#4c4d50" strokeWidth=".6" />
      <path d="M-3.4 0H3.4M0 -3.4V3.4" stroke="#2c2d30" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

/** The slots the bell sounds through, pressed in rows low on the plate. */
const VENTS = [
  { y: 104, slots: 4 },
  { y: 114, slots: 3 },
  { y: 124, slots: 2 },
].flatMap(({ y, slots }) => Array.from({ length: slots }, (_, k) => ({ x: (k - (slots - 1) / 2) * 24 - 8.5, y })));

function PlateArt() {
  return (
    <svg className="wt__art" viewBox={VIEW} focusable="false">
      <ShellDefs id="wb" />
      <defs>
        <radialGradient id="wb-plate" gradientUnits="userSpaceOnUse" cx="-60" cy="-80" r="270">
          <stop offset="0" stopColor="#f1f1ee" />
          <stop offset=".5" stopColor="#cfcfcb" />
          <stop offset="1" stopColor="#a5a5a1" />
        </radialGradient>
        <radialGradient id="wb-screw" cx=".36" cy=".3" r=".8">
          <stop offset="0" stopColor="#fafafa" />
          <stop offset=".55" stopColor="#a9abaf" />
          <stop offset="1" stopColor="#63656a" />
        </radialGradient>
        {/* Spun steel: fine rings about its middle. */}
        <radialGradient id="wb-spun" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="3.2" spreadMethod="repeat">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".5" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#fff" stopOpacity=".2" />
        </radialGradient>
        <radialGradient id="wb-cast-g" cx="50%" cy="50%" r="50%">
          <stop className="wt__cast-s" offset="0" stopOpacity="1" />
          <stop className="wt__cast-s" offset=".46" stopOpacity=".95" />
          <stop className="wt__cast-s" offset=".64" stopOpacity=".74" />
          <stop className="wt__cast-s" offset=".78" stopOpacity=".42" />
          <stop className="wt__cast-s" offset=".9" stopOpacity=".14" />
          <stop className="wt__cast-s" offset="1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wb-contact-g" cx="50%" cy="50%" r="50%">
          <stop className="wt__contact-s" offset="0" stopOpacity="1" />
          <stop className="wt__contact-s" offset=".55" stopOpacity=".92" />
          <stop className="wt__contact-s" offset=".76" stopOpacity=".56" />
          <stop className="wt__contact-s" offset=".9" stopOpacity=".18" />
          <stop className="wt__contact-s" offset="1" stopOpacity="0" />
        </radialGradient>
        <filter id="wb-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
      </defs>
      <Shell id="wb" />
      <circle cx="1" cy="2" r="157" fill="#000" opacity=".6" filter="url(#wb-soft)" />
      <circle r="156" fill="url(#wb-plate)" />
      <circle r="156" fill="url(#wb-spun)" />
      <circle r="155.4" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1" />
      {/* A ring pressed up round the plate: lit on its near side, shaded on its far one. */}
      <circle cx="-.9" cy="-.9" r="126" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
      <circle cx=".7" cy=".7" r="126" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1.3" />
      {[50, 158, 202, 310].map((place, index) => (
        <Screw key={place} place={place} turn={index * 37 + 12} />
      ))}
      <g className="wt__vents">
        {VENTS.map(({ x, y }) => (
          <g key={`${x} ${y}`}>
            <rect x={x} y={y + 0.8} width="17" height="4.6" rx="2.3" fill="#fff" opacity=".7" />
            <rect x={x} y={y} width="17" height="4.6" rx="2.3" fill="#26241f" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** One printed card: a timer's name, what it does with the session, and the session drawn to scale (a minute is the same length on both). */
function SessionCard({ name, line, focus, rest, cut = false, children }: { name: string; line: string; focus: number; rest: number; cut?: boolean; children?: ReactNode }) {
  return (
    <div className={cut ? "wt__card wt__card--cut" : "wt__card"}>
      <p className="wt__name">{name}</p>
      <p>{line}</p>
      <div className="wt__bar" style={{ "--focus": focus, "--rest": rest } as CSSProperties}>
        <i />
        <i />
      </div>
      {children}
    </div>
  );
}

/** The back: why Flowtime was made, on the timer's base plate; described as the back it replaces. */
export function BasePlate() {
  return (
    <div className="wt wt--back" role="img" aria-label={back.description}>
      <div className="wt__stand" aria-hidden="true">
        <PlateArt />
        <p className="wt__stamped wt__stamped--h">{back.heading}</p>
        <div className="wt__cards">
          <SessionCard name={back.pomodoro.name} line={back.pomodoro.line} focus={back.pomodoro.cut} rest={back.pomodoro.rest} cut />
          <SessionCard name={back.flowtime.name} line={back.flowtime.line} focus={thingsPictures.flowtime.session} rest={back.flowtime.rest}>
            <dl>
              {back.labels.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt> <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </SessionCard>
          <p className="wt__stamped wt__stamped--mark">
            {illustrative} <span>{session}</span>
          </p>
        </div>
        <span className="wt__clip" />
      </div>
    </div>
  );
}
