import type { CSSProperties } from "react";
import { EnginePlan } from "@/components/site/engine-plan";
import { Engraved } from "@/components/site/engraved";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * BNP Paribas's plotter sheet, the printed parts (calm climb, crafted objects): an A4 sheet in landscape (297 × 210 mm)
 * with a 5 mm grid, paper grain and a curled corner; the black bulldog clip that holds it; and its back, the routing
 * slip with one ink stamp per phase. All drawn in SVG and CSS at the sheet's own millimetres; the plotted paths are the
 * engine's (plotter-sheet.tsx). Styles in plotter.css. Shown only.
 */

const { back } = workPictures.bnp;
/** What each phase has and what a pricer takes are the slip's; what the engine is stands beside its drawing. */
const [eachPhase, engine, integrating] = back.labels;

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
        {/* The sheet's stock, its grain and fibre: a pattern, so an engine works the noise out once rather than at every paint. */}
        <pattern id="pl-stock" width="297" height="210" patternUnits="userSpaceOnUse">
          <rect width="297" height="210" filter="url(#pl-grain)" opacity=".26" />
          <rect width="297" height="210" filter="url(#pl-fibre)" opacity=".1" />
        </pattern>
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
        <linearGradient id="pl-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#a4a9ae" />
          <stop offset=".2" stopColor="#f5f6f7" />
          <stop offset=".62" stopColor="#d5d8db" />
          <stop offset="1" stopColor="#9a9fa5" />
        </linearGradient>
        <linearGradient id="pl-blade" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="58">
          <stop offset="0" stopColor="#f4f5f6" />
          <stop offset=".5" stopColor="#b2b7bc" />
          <stop offset=".52" stopColor="#f0f2f3" />
          <stop offset="1" stopColor="#9aa0a6" />
        </linearGradient>
        <linearGradient id="pl-slider" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f8f9" />
          <stop offset=".45" stopColor="#c3c7cb" />
          <stop offset="1" stopColor="#83898f" />
        </linearGradient>
        <linearGradient id="pl-pad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#565a60" />
          <stop offset=".4" stopColor="#2d3034" />
          <stop offset="1" stopColor="#15171a" />
        </linearGradient>
        <linearGradient id="pl-rail" x1="0" x2="1">
          <stop offset="0" stopColor="#8c9197" />
          <stop offset=".25" stopColor="#f6f7f8" />
          <stop offset=".6" stopColor="#b3b8bd" />
          <stop offset="1" stopColor="#6e7379" />
        </linearGradient>
        <linearGradient id="pl-band" x1="0" x2="1">
          <stop offset="0" stopColor="#008a56" />
          <stop offset="1" stopColor="#00a467" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * The paper, at its own millimetres: the stock with its grain and fibre, the 5 mm grid printed inside a margin, and the
 * curled corner (its underside folded back over the sheet, lit from above) with the shadow it casts. A4 in landscape, or
 * cut squarer for a phone; `reverse` is the back, the same stock with no grid.
 */
function Paper({ w, h, cut, reverse }: { w: number; h: number; cut: "wide" | "narrow"; reverse: boolean }) {
  const outline = `M0 0H${w}V${h - 17}Q${w - 6} ${h - 7} ${w - 14.5} ${h}H0Z`;
  const under = `M${w} ${h - 17}Q${w - 4.4} ${h - 14.8} ${w - 8.4} ${h - 12.6}Q${w - 10.6} ${h - 8.4} ${w - 14.5} ${h}`;
  return (
    <svg className={`sheet__paper sheet__paper--${cut}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={outline} fill={reverse ? "#f0eee6" : "#f7f5ee"} />
      <path d={outline} fill="url(#pl-stock)" />
      {!reverse && (
        <>
          <rect x="9" y="9" width={w - 18} height={h - 20} fill="url(#pl-grid)" />
          <rect x="9" y="9" width={w - 18} height={h - 20} fill="url(#pl-grid25)" />
          <rect x="9" y="9" width={w - 18} height={h - 20} fill="none" stroke="#2f8a6a" strokeOpacity=".34" strokeWidth=".25" />
        </>
      )}
      <path d={`M${w} ${h - 21}Q${w - 8} ${h - 9} ${w - 17} ${h}L${w - 13} ${h}Q${w - 6} ${h - 8} ${w} ${h - 16}Z`} fill="#000" opacity=".1" filter="url(#pl-soft)" />
      <path d={`M${w} ${h - 17}Q${w - 6} ${h - 7} ${w - 14.5} ${h}Q${w - 10.6} ${h - 8.4} ${w - 8.4} ${h - 12.6}Q${w - 4.4} ${h - 14.8} ${w} ${h - 17}Z`} fill="url(#pl-curl)" />
      <path d={under} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".35" />
      <path d={`M0 .25H${w}`} stroke="#fff" strokeOpacity=".85" strokeWidth=".5" />
      <path d={`M.3 0V${h}`} stroke="#000" strokeOpacity=".06" strokeWidth=".6" />
    </svg>
  );
}

export function SheetPaper({ reverse = false }: { reverse?: boolean }) {
  return (
    <>
      <span className="sheet__cast" aria-hidden="true" />
      <Paper cut="wide" w={297} h={210} reverse={reverse} />
      <Paper cut="narrow" w={210} h={236} reverse={reverse} />
    </>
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
      {/* The folded lip that grips the paper, its fold the one line across the plain body. */}
      <path d="M-31.4 12Q0 14.6 31.4 12L30.8 16.8Q0 19.8 -30.8 16.8Z" fill="url(#pl-lip)" />
      <path d="M-31.2 12.6Q0 15.2 31.2 12.6" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".55" />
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

/** The calliper's beam: a slim steel rule, its edge cut with a mark for every step and a longer one for every fifth. */
export function CalliperBeam() {
  return (
    <svg viewBox="0 0 24 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect x="1" y="0" width="22" height="300" rx="3" fill="url(#pl-beam)" />
      <rect x="1.4" y=".4" width="21.2" height="299.2" rx="2.6" fill="none" stroke="#54585e" strokeWidth=".8" />
      <path d="M3.4 3V297" stroke="#fff" strokeOpacity=".9" strokeWidth=".9" />
      {Array.from({ length: 47 }, (_, k) => (
        <path key={k} d={`M22 ${12 + k * 6}H${k % 5 === 3 ? 11 : 16}`} stroke="#33373c" strokeWidth={k % 5 === 3 ? 1 : 0.7} />
      ))}
    </svg>
  );
}

/**
 * One of the calliper's two jaws: a blade that tapers to a point on the horizon, its inner edge the measure, on a slider
 * that runs along the beam and is moved by its knurled pad. `end` is which end of the spread it stands at: the 90th's
 * stands above its edge and the 10th's below. The light is the same on both.
 */
export function CalliperJaw({ end }: { end: "high" | "low" }) {
  const s = end === "high" ? -1 : 1;
  const y = (from: number) => 40 + s * from;
  const blade = `M2 ${y(0)}L86 ${y(0)}V${y(17)}H70C48 ${y(16)} 22 ${y(9)} 2 ${y(1.4)}Z`;
  const box = { y: Math.min(y(0), y(26)), height: 26 };
  const pad = { y: Math.min(y(4), y(22)), height: 18 };
  return (
    <svg viewBox="0 0 128 80" aria-hidden="true" focusable="false">
      <g transform="translate(2.4 4.5)" filter="url(#pl-soft)" opacity=".34">
        <path d={blade} />
        <rect x="78" width="42" rx="4" {...box} />
      </g>
      <path d={blade} fill="url(#pl-blade)" stroke="#4d5157" strokeWidth=".8" strokeLinejoin="round" />
      <path d={end === "high" ? `M70 ${y(16.2)}C48 ${y(15.2)} 22 ${y(8.4)} 4 ${y(1.6)}` : `M4 ${y(0.9)}H84`} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="1" />
      <path d={`M60 ${y(4)}C48 ${y(4)} 38 ${y(3.6)} 30 ${y(3)}`} fill="none" stroke="#5d6268" strokeOpacity=".55" strokeWidth=".8" />
      <rect x="76" width="40" rx="3.6" fill="url(#pl-slider)" stroke="#43474c" strokeWidth=".9" {...box} />
      <path d={`M79 ${box.y + 1.3}H113`} stroke="#fff" strokeOpacity=".9" strokeWidth="1" />
      {/* The window over the beam, with the line that is read against it. */}
      <rect x="80" y={y(13) - 6.5} width="13" height="13" rx="1.6" fill="#d9dcdf" stroke="#4d5157" strokeWidth=".8" />
      {[-4, 0, 4].map((at) => (
        <path key={at} d={`M86.5 ${y(13) + at}H93`} stroke="#33373c" strokeWidth=".8" />
      ))}
      <path d={`M80.5 ${y(13)}H86`} stroke="#0b6a45" strokeWidth="1.3" />
      {/* The knurled pad a thumb sits on. */}
      <rect x="99" width="26" rx="4.4" fill="url(#pl-pad)" stroke="#1d1f22" strokeWidth=".8" {...pad} />
      {Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M102 ${pad.y + 2.8 + k * 2.5}H122`} stroke="#0b0c0d" strokeWidth="1" />
      ))}
      {Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M102 ${pad.y + 3.6 + k * 2.5}H122`} stroke="#fff" strokeOpacity=".28" strokeWidth=".55" />
      ))}
    </svg>
  );
}

/** The plotter itself, there only while it draws: a steel rail across the sheet, and the pen that runs along it. */
export function PlotterRail() {
  return (
    <svg viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect x="1" y="0" width="14" height="100" fill="url(#pl-rail)" />
      <path d="M3.2 0V100" stroke="#fff" strokeOpacity=".9" strokeWidth="1" />
      <path d="M8 0V100" stroke="#3c4045" strokeOpacity=".6" strokeWidth="1.6" />
    </svg>
  );
}
export function PlotterPen() {
  return (
    <svg viewBox="-24 -20 48 40" aria-hidden="true" focusable="false">
      <rect x="-13" y="-13" width="32" height="28" rx="4" fill="#000" opacity=".3" filter="url(#pl-soft)" transform="translate(2 4)" />
      <rect x="-8" y="-14" width="28" height="28" rx="4" fill="url(#pl-body)" stroke="#0a0b0c" strokeWidth=".8" />
      <path d="M-5 -12.6H17" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
      <circle cx="0" cy="0" r="9.4" fill="url(#pl-slider)" stroke="#2c2f33" strokeWidth=".9" />
      <circle cx="0" cy="0" r="6" fill="#00965e" stroke="#054a30" strokeWidth=".9" />
      <path d="M-4 -2.4A4.6 4.6 0 0 1 2 -4.2" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="14" cy="-7" r="1.6" fill="#8d9197" />
      <circle cx="14" cy="7" r="1.6" fill="#8d9197" />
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

/** A stamp's numeral: its scale on the engraving machine's letters, which are 10 tall. */
const NUMERAL = 0.84;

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
        {/* The number is cut into the rubber as a stroke, not set type: the phase's own number beside it is the text. */}
        <g className="slip__cut">
          <Engraved text={String(n)} x={(ring ? 0 : 6.2) - NUMERAL * (n === 1 ? 1 : 2.8)} y={NUMERAL * 5} size={NUMERAL * 10} />
        </g>
      </g>
    </svg>
  );
}

/**
 * The back: the sheet turned over, the plotted paths showing through faintly (the engine paints the ghost), and the
 * routing slip clipped on with one ink stamp per phase. From the fifth stamp the route crosses the paper into the engine,
 * drawn there by the same pen (engine-plan.tsx). A drawing with its description, as the back it replaces.
 */
export function PlotterBack() {
  return (
    <div className="sheet sheet--back">
      <SheetPaper reverse />
      <canvas className="sheet__ghost" aria-hidden="true" />
      <div className="sheet__reverse" role="img" aria-label={back.description}>
        <div className="slip" aria-hidden="true">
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
            {[eachPhase, integrating].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="plan" aria-hidden="true">
          <EnginePlan />
          <p className="plan__name">
            <b>{engine[0]}</b> {engine[1]}
          </p>
        </div>
        <span className="sheet__route" aria-hidden="true" />
      </div>
      <BulldogClip />
    </div>
  );
}

/** The plotter sheet's parts, which come with its code: the homepage's and the Role story's. */
export const sheetArt = {
  paper: <SheetPaper />,
  clip: <BulldogClip />,
  beam: <CalliperBeam />,
  high: <CalliperJaw end="high" />,
  low: <CalliperJaw end="low" />,
  rail: <PlotterRail />,
  pen: <PlotterPen />,
};
