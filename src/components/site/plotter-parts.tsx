import type { CSSProperties } from "react";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * BNP Paribas's plotter sheet, the printed parts (calm climb, crafted objects): an A4 sheet in landscape (297 × 210 mm)
 * with a 5 mm grid, paper grain and a curled corner; the black bulldog clip that holds it; and its back, the routing
 * slip with one ink stamp per phase. All drawn in SVG and CSS at the sheet's own millimetres; the plotted paths are the
 * engine's (plotter-sheet.tsx). Styles in plotter.css. Shown only under the calm variant.
 */

const { back } = workPictures.bnp;

/** The gradients and filters every part shares: one set on the page, referenced by id. */
export function PlotterDefs() {
  return (
    <svg className="pl-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="pl-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.26  0 0 0 0 0.2  0 0 0 -1.25 0.72" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="pl-fibre" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.22" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 -0.7 0.42" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="pl-ink" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="11" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="0.9" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="5" result="holes" />
          <feColorMatrix in="holes" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.5" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        <filter id="pl-soft">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <pattern id="pl-grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0V5M0 5H5" fill="none" stroke="#2f8a6a" strokeOpacity=".16" strokeWidth=".16" />
        </pattern>
        <pattern id="pl-grid25" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M25 0V25M0 25H25" fill="none" stroke="#2f8a6a" strokeOpacity=".3" strokeWidth=".22" />
        </pattern>
        <linearGradient id="pl-curl" x1="1" y1="1" x2=".55" y2=".45">
          <stop offset="0" stopColor="#d9d5ca" />
          <stop offset=".55" stopColor="#f3f0e7" />
          <stop offset="1" stopColor="#fffdf7" />
        </linearGradient>
        <linearGradient id="pl-steel" x1="0" x2="1">
          <stop offset="0" stopColor="#8d8e94" />
          <stop offset=".28" stopColor="#f6f6f7" />
          <stop offset=".55" stopColor="#b4b5ba" />
          <stop offset=".8" stopColor="#e9e9eb" />
          <stop offset="1" stopColor="#7f8086" />
        </linearGradient>
        <linearGradient id="pl-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3c42" />
          <stop offset=".25" stopColor="#16171a" />
          <stop offset=".6" stopColor="#222428" />
          <stop offset="1" stopColor="#0e0f11" />
        </linearGradient>
        <linearGradient id="pl-lip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c4e55" />
          <stop offset=".5" stopColor="#26272b" />
          <stop offset="1" stopColor="#121315" />
        </linearGradient>
        <linearGradient id="pl-roll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b5d64" />
          <stop offset=".35" stopColor="#1d1e22" />
          <stop offset=".7" stopColor="#2e3035" />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <linearGradient id="pl-band" x1="0" x2="1">
          <stop offset="0" stopColor="#008a56" />
          <stop offset="1" stopColor="#00a467" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** The sheet's outline: square corners, but the bottom right lifts in a curl. */
const OUTLINE = "M0 0H297V193Q291 203 282.5 210H0Z";
/** The curl: the corner's underside folded back over the sheet, lit from above. */
const CURL = "M297 193Q291 203 282.5 210Q286.4 201.6 288.6 197.4Q292.6 195.2 297 193Z";

/**
 * The paper, at the sheet's millimetres: the stock with its grain and fibre, the 5 mm grid printed inside a margin, and
 * the curled corner with the shadow it casts. `reverse` is the back: the same stock, no grid.
 */
export function SheetPaper({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg className="sheet__paper" viewBox="0 0 297 210" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={OUTLINE} fill={reverse ? "#f0eee6" : "#f7f5ee"} />
      <path d={OUTLINE} filter="url(#pl-grain)" opacity=".26" />
      <path d={OUTLINE} filter="url(#pl-fibre)" opacity=".1" />
      {!reverse && (
        <>
          <rect x="9" y="9" width="279" height="190" fill="url(#pl-grid)" />
          <rect x="9" y="9" width="279" height="190" fill="url(#pl-grid25)" />
          <rect x="9" y="9" width="279" height="190" fill="none" stroke="#2f8a6a" strokeOpacity=".34" strokeWidth=".25" />
        </>
      )}
      {/* The curl's own shadow on the sheet, then the curl. */}
      <path d="M297 189Q289 201 280 210L284 210Q291 202 297 194Z" fill="#000" opacity=".1" filter="url(#pl-soft)" />
      <path d={CURL} fill="url(#pl-curl)" />
      <path d="M297 193Q292.6 195.2 288.6 197.4Q286.4 201.6 282.5 210" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".35" />
      <path d="M0 .25H297" stroke="#fff" strokeOpacity=".85" strokeWidth=".5" />
      <path d="M.3 0V210" stroke="#000" strokeOpacity=".06" strokeWidth=".6" />
    </svg>
  );
}

/** The top handle, folded back flat over the body: a wire loop from the hinge's ends to just short of the lip. */
const WIRE = "M-30.2 -6.2C-30.2 -1.6 -29.6 5.4 -27.8 8.2Q0 9.9 27.8 8.2C29.6 5.4 30.2 -1.6 30.2 -6.2";
/** The lower handle, folded back under the paper: only its loop shows past the hinge, edge-on. */
const UNDER = "M-30.4 -9.4Q-29.8 -11.6 -26 -11.9Q0 -12.7 26 -11.9Q29.8 -11.6 30.4 -9.4";

/**
 * A 51 mm bulldog clip seen from above, lying on the sheet: the black spring-steel body with its folded lip biting the
 * paper, the rolled hinge, and the two flat wire handles folded back, one lying over the body and the other under the
 * paper, its loop seen edge-on past the hinge: thin steel, each with one bright line where it catches the light.
 */
export function BulldogClip() {
  return (
    <svg className="sheet__clip" viewBox="-38 -25 76 47" aria-hidden="true" focusable="false">
      {/* The body's contact shadow on the paper. */}
      <path d="M-33 -4H33L31.4 17Q0 19.6 -31.4 17Z" fill="#000" opacity=".34" filter="url(#pl-soft)" transform="translate(1 2.6)" />
      <path d={UNDER} fill="none" stroke="#000" strokeWidth=".9" opacity=".3" filter="url(#pl-soft)" transform="translate(.4 1.2)" />
      <path d={UNDER} fill="none" stroke="#55575d" strokeWidth=".95" strokeLinecap="round" />
      <path d={UNDER} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".26" strokeLinecap="round" transform="translate(0 -.2)" />
      <path d="M-33 -5H33L31.4 13.4Q0 15.8 -31.4 13.4Z" fill="url(#pl-body)" />
      <path d="M-33 -5H33L31.4 13.4Q0 15.8 -31.4 13.4Z" filter="url(#pl-grain)" opacity=".25" />
      {/* The body's spine: one ridge catching the light, its shadow under it. */}
      <path d="M-32.2 1.8Q0 3.4 32.2 1.8" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth=".7" />
      <path d="M-32.2 2.7Q0 4.3 32.2 2.7" fill="none" stroke="#000" strokeOpacity=".55" strokeWidth=".7" />
      {/* The folded lip that grips the paper. */}
      <path d="M-31.4 12Q0 14.6 31.4 12L30.8 16.8Q0 19.8 -30.8 16.8Z" fill="url(#pl-lip)" />
      <path d="M-31.2 12.6Q0 15.2 31.2 12.6" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".55" />
      <path d="M-30.8 16.8Q0 19.8 30.8 16.8" fill="none" stroke="#000" strokeOpacity=".6" strokeWidth=".5" />
      {/* The rolled hinge. */}
      <rect x="-34.4" y="-9.6" width="68.8" height="7.4" rx="3.7" fill="url(#pl-roll)" />
      <path d="M-32 -8H32" stroke="#fff" strokeOpacity=".45" strokeWidth=".55" />
      {/* The top handle lying flat on the body: its shadow on the steel, the wire, and its one specular line. */}
      <path d={WIRE} fill="none" stroke="#000" strokeOpacity=".7" strokeWidth=".9" transform="translate(.3 .8)" />
      <path d={WIRE} fill="none" stroke="url(#pl-steel)" strokeWidth=".95" strokeLinecap="round" />
      <path d={WIRE} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth=".24" strokeLinecap="round" transform="translate(-.12 -.18)" />
      {[-30.2, 30.2].map((x) => (
        <ellipse key={x} cx={x} cy="-6" rx="1.1" ry=".9" fill="#121316" />
      ))}
    </svg>
  );
}

/** Rotations and nudges for the five stamps: a person's hand, not a grid. */
const STAMPED = [
  { r: -9, x: 1, y: -1, o: 0.86 },
  { r: 6, x: -2, y: 1, o: 0.74 },
  { r: -3, x: 2, y: 0, o: 0.9 },
  { r: 12, x: -1, y: -2, o: 0.7 },
  { r: -14, x: 0, y: 1, o: 0.82 },
];

/** One rubber stamp: a dated ring (24 ticks round the rim) or a ruled bar, its phase's number in the middle. */
function Stamp({ n, ring }: { n: number; ring: boolean }) {
  return (
    <svg className="slip__stamp" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
      <g filter="url(#pl-ink)" fill="none" stroke="currentColor">
        {ring ? (
          <>
            <circle r="10.4" strokeWidth="1.5" />
            <circle r="7.4" strokeWidth=".6" />
            {Array.from({ length: 24 }, (_, t) => {
              const a = (t / 24) * Math.PI * 2;
              return <path key={t} d={`M${(Math.cos(a) * 8.2).toFixed(2)} ${(Math.sin(a) * 8.2).toFixed(2)}L${(Math.cos(a) * 9.6).toFixed(2)} ${(Math.sin(a) * 9.6).toFixed(2)}`} strokeWidth=".55" />;
            })}
          </>
        ) : (
          <>
            <rect x="-11" y="-6.6" width="22" height="13.2" rx="1.8" strokeWidth="1.4" />
            <path d="M-8 -2.4H2.5M-8 2.4H0" strokeWidth="1.6" />
          </>
        )}
        <text x={ring ? 0 : 6.4} y="3.1" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="currentColor" stroke="none">
          {n}
        </text>
      </g>
    </svg>
  );
}

/**
 * The back: the sheet turned over, the plotted paths showing through faintly (the engine paints the ghost), and the
 * routing slip clipped on with one ink stamp per phase and the picture's labels. A drawing with its description, as the
 * back it replaces.
 */
export function PlotterBack() {
  return (
    <div className="sheet sheet--back">
      <SheetPaper reverse />
      <canvas className="sheet__ghost" aria-hidden="true" />
      <div className="slip" role="img" aria-label={back.description}>
        <div aria-hidden="true">
          <p className="slip__h">{back.heading}</p>
          <ol className="slip__phases">
            {back.phases.map((phase, index) => {
              const s = STAMPED[index];
              return (
                <li key={phase}>
                  <span className="slip__n">{index + 1}</span>
                  <span className="slip__p">{phase}</span>
                  <span className="slip__box">
                    <span className="slip__ink" style={{ "--r": `${s.r}deg`, "--x": `${s.x}px`, "--y": `${s.y}px`, "--o": s.o } as CSSProperties}>
                      <Stamp n={index + 1} ring={index % 2 === 0} />
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
          <dl className="slip__labels">
            {back.labels.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <BulldogClip />
    </div>
  );
}
