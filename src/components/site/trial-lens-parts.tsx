import type { CSSProperties } from "react";
import { Engraved, EngravedRound } from "@/components/site/engraved";
import { roleStories } from "@/content/stretch/role-stories";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Optegra's trial lens, the drawn parts (calm climb, crafted objects): a matte photo print of the hospital's homepage
 * lying on the ground, a touch out of focus; an optician's 38 mm trial lens on it, its rim cut with a hundred ticks and
 * the two pass rates; and the print's reverse, with the results printed on it. All drawn in SVG and CSS at true
 * millimetres; the lens's place is trial-lens.tsx's. Styles in trial-lens.css. Shown only under the calm variant.
 */

const { vitals, back } = workPictures.optegra;
const shot = roleStories.optegra.figures?.["the-role"];
const page = shot?.kind === "screens" ? shot.images[0] : undefined;

/** The ground the object takes, and the print on it, in millimetres: an 11 cm print with a 5 mm white border. */
const VIEW = "0 0 126 88";
const PRINT = { x: 8, y: 8, w: 110, h: 72.5, border: 5 };
const IMAGE = { x: PRINT.x + PRINT.border, y: PRINT.y + PRINT.border, w: 100, h: 62.5 };
/** How the print lies. The glass shows the same print under the same turn, so the two always agree. */
const LIES = `rotate(-2 ${PRINT.x + PRINT.w / 2} ${PRINT.y + PRINT.h / 2})`;
/** The print's outline: cut square, its long edges lifting a hair, as paper does. */
const OUTLINE = `M${PRINT.x} ${PRINT.y}Q${PRINT.x + PRINT.w / 2} ${PRINT.y + 0.25} ${PRINT.x + PRINT.w} ${PRINT.y}V${PRINT.y + PRINT.h}Q${PRINT.x + PRINT.w / 2} ${PRINT.y + PRINT.h - 0.35} ${PRINT.x} ${PRINT.y + PRINT.h}Z`;

const r3 = (value: number) => Math.round(value * 1000) / 1000;

/** The lens: 38 mm across, its glass inside a 2.7 mm rim. */
const RIM = 19;
const GLASS = 16.3;
/**
 * The glass, from its edge in: clear and magnifying a little to 14.4 mm, then bending the picture back towards its edge,
 * in rings fine enough to read as one curve.
 */
const MAGNIFIES = 1.07;
const CLEAR = 14.4;
const BENDS = Array.from({ length: 14 }, (_, index) => {
  const edge = 1 - index / 13;
  return { r: r3(CLEAR + (GLASS - CLEAR) * edge), m: r3(MAGNIFIES - 0.13 * edge * edge) };
});
const TICKS = 100;

/** The rim's ticks at `at`, each from just outside the glass. */
function ticks(at: (tick: number) => number | null) {
  let d = "";
  for (let tick = 0; tick < TICKS; tick++) {
    const long = at(tick);
    if (long === null) continue;
    const a = (tick / TICKS) * Math.PI * 2 - Math.PI / 2;
    const from = GLASS + 0.26;
    d += `M${r3(Math.cos(a) * from)} ${r3(Math.sin(a) * from)}L${r3(Math.cos(a) * (from + long))} ${r3(Math.sin(a) * (from + long))}`;
  }
  return d;
}
const { before, after } = vitals.rate;
const picked = (tick: number) => tick === before || tick === after;

/** The tab: short and flat, flaring to its end, as a trial lens's is. */
const TAB = "M17.6 -5.5Q19.4 -4.5 21 -4.7L30.6 -6.3Q32.4 -6.5 32.7 -4.7Q33.2 0 32.7 4.7Q32.4 6.5 30.6 6.3L21 4.7Q19.4 4.5 17.6 5.5Z";

/** The print on the ground, a touch soft: the stock, its grain, the picture printed on it and the shadow it casts. */
export function PhotoPrint() {
  return (
    <svg className="tl__print" viewBox={VIEW} role="img" aria-label={page?.alt} focusable="false">
      <defs>
        <filter id="tl-soft" x="-2%" y="-2%" width="104%" height="104%">
          <feGaussianBlur stdDeviation=".42" />
        </filter>
        <filter id="tl-cast" x="-20%" y="-20%" width="140%" height="150%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="tl-edge" x="-5%" y="-5%" width="110%" height="115%">
          <feGaussianBlur stdDeviation=".45" />
        </filter>
        <filter id="tl-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="3.4" numOctaves="2" seed="12" />
          <feColorMatrix values="0 0 0 0 0.32  0 0 0 0 0.3  0 0 0 0 0.27  0 0 0 -1.25 0.72" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id="tl-image">
          <rect x={IMAGE.x} y={IMAGE.y} width={IMAGE.w} height={IMAGE.h} />
        </clipPath>
        <linearGradient id="tl-matte" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".03" />
          <stop offset="1" stopColor="#1b130c" stopOpacity=".09" />
        </linearGradient>
      </defs>
      <g transform={LIES}>
        <path className="tl__cast" d={OUTLINE} transform="translate(1.2 4.2)" filter="url(#tl-cast)" />
        <path className="tl__edge" d={OUTLINE} transform="translate(.2 .55)" filter="url(#tl-edge)" />
        <path d={OUTLINE} fill="#fbfaf6" />
        {page && (
          <g clipPath="url(#tl-image)">
            <image href={page.src} x={IMAGE.x} y={IMAGE.y} width={IMAGE.w} height={IMAGE.h} filter="url(#tl-soft)" />
          </g>
        )}
        <path d={OUTLINE} filter="url(#tl-grain)" opacity=".13" />
        <path d={OUTLINE} fill="url(#tl-matte)" />
        {/* The cut edge: lit along the top, the stock's thickness along the bottom. */}
        <path d={`M${PRINT.x} ${PRINT.y + 0.1}Q${PRINT.x + PRINT.w / 2} ${PRINT.y + 0.35} ${PRINT.x + PRINT.w} ${PRINT.y + 0.1}`} fill="none" stroke="#fff" strokeWidth=".2" />
        <path d={`M${PRINT.x} ${PRINT.y + PRINT.h - 0.08}Q${PRINT.x + PRINT.w / 2} ${PRINT.y + PRINT.h - 0.43} ${PRINT.x + PRINT.w} ${PRINT.y + PRINT.h - 0.08}`} fill="none" stroke="#8d877a" strokeOpacity=".6" strokeWidth=".16" />
      </g>
    </svg>
  );
}

/**
 * The trial lens, drawn about its own middle (0, 0) and carried to its place by the stylesheet (--x, --y). Through the
 * glass is the print itself, sharp, under the print's own turn, magnified a little and bent at the edge; then the rim's
 * turned metal, and the engraving cut into it. Drawing only.
 */
export function TrialLensArt() {
  return (
    <>
      <svg className="tl__art" viewBox={VIEW} aria-hidden="true" focusable="false">
        <defs>
          <g id="tl-face">
            <rect className="tl__ground" x="-80" y="-80" width="300" height="260" />
            <g transform={LIES}>
              <path d={OUTLINE} fill="#000" opacity=".07" transform="translate(.8 2.2)" />
              <path d={OUTLINE} fill="#000" opacity=".12" transform="translate(.3 .8)" />
              <path d={OUTLINE} fill="#fdfcf9" />
              {page && <image href={page.src} x={IMAGE.x} y={IMAGE.y} width={IMAGE.w} height={IMAGE.h} />}
            </g>
          </g>
          {BENDS.map(({ r }, index) => (
            <clipPath key={r} id={`tl-bend-${index}`}>
              <circle r={r} />
            </clipPath>
          ))}
          {/* The glass: clear in the middle, thicker and darker towards its edge. */}
          <radialGradient id="tl-glass" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={GLASS}>
            <stop offset=".7" stopColor="#0b3a3f" stopOpacity="0" />
            <stop offset=".87" stopColor="#0b3a3f" stopOpacity=".1" />
            <stop offset=".95" stopColor="#08292d" stopOpacity=".3" />
            <stop offset="1" stopColor="#051d20" stopOpacity=".62" />
          </radialGradient>
          <linearGradient id="tl-tab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f4f2" />
            <stop offset=".3" stopColor="#d2d3d5" />
            <stop offset=".62" stopColor="#b9bbbf" />
            <stop offset="1" stopColor="#dcdcda" />
          </linearGradient>
          <linearGradient id="tl-neck" gradientUnits="userSpaceOnUse" x1="18" y1="0" x2="24" y2="0">
            <stop offset="0" stopColor="#1e2124" stopOpacity=".5" />
            <stop offset="1" stopColor="#1e2124" stopOpacity="0" />
          </linearGradient>
          <filter id="tl-far" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <filter id="tl-near" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation=".7" />
          </filter>
          <filter id="tl-brush" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".05 2.4" numOctaves="2" seed="5" />
            <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 -1.6 .9" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        {/* Its shadow: wide and faint while it is held above the print, tight and dark once it lies on it. */}
        {["far", "near"].map((which) => (
          <g key={which} className={`tl__shadow tl__shadow--${which}`}>
            <g filter={`url(#tl-${which})`}>
              <circle r={(RIM + GLASS) / 2} fill="none" stroke="#000" strokeWidth={RIM - GLASS} />
              <path d={TAB} fill="#000" transform="rotate(-7)" />
            </g>
          </g>
        ))}
        {page && (
          <g clipPath="url(#tl-bend-0)">
            <g className="tl__unfocused" filter="url(#tl-soft)">
              <g transform={`scale(${MAGNIFIES})`}>
                <use href="#tl-face" className="tl__through" />
              </g>
            </g>
            <g className="tl__focused">
              {BENDS.map(({ r, m }, index) => (
                <g key={r} clipPath={`url(#tl-bend-${index})`}>
                  <g transform={`scale(${m})`}>
                    <use href="#tl-face" className="tl__through" />
                  </g>
                </g>
              ))}
            </g>
          </g>
        )}
        <circle r={GLASS} fill="url(#tl-glass)" />
        {/* The light the glass gathers, low on the side away from the lamp. */}
        <path d="M12.4 7.5A14.5 14.5 0 0 1 4.7 13.7" fill="none" stroke="#f4fffd" strokeOpacity=".5" strokeWidth=".8" strokeLinecap="round" filter="url(#tl-near)" />
        <g transform="rotate(-7)">
          <path d={TAB} fill="url(#tl-tab)" />
          <path d={TAB} filter="url(#tl-brush)" opacity=".3" />
          <path d={TAB} fill="url(#tl-neck)" />
          <path d={TAB} fill="none" stroke="#3f4246" strokeOpacity=".75" strokeWidth=".16" />
          <path d="M19.8 -4.35L21 -4.46L30.6 -6.06Q32 -6.2 32.45 -4.7" fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth=".22" />
          <path d="M21 4.48L30.6 6.08Q32 6.2 32.45 4.7" fill="none" stroke="#52555a" strokeOpacity=".5" strokeWidth=".24" />
        </g>
      </svg>
      <span className="tl__metal" aria-hidden="true" />
      <svg className="tl__art tl__cuts" viewBox={VIEW} aria-hidden="true" focusable="false">
        <defs>
          <mask id="tl-cutting" maskUnits="userSpaceOnUse" x="-20" y="-20" width="40" height="40">
            <circle className="tl__cutting" r={GLASS + 0.8} fill="none" stroke="#fff" strokeWidth="2" pathLength={1} transform="rotate(-91)" />
          </mask>
        </defs>
        {/* The rim's edges: its outer bevel, and the lip that holds the glass with one bright line. */}
        <circle r={RIM - 0.08} fill="none" stroke="#33363a" strokeOpacity=".8" strokeWidth=".16" />
        <circle r={RIM - 0.3} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".16" />
        <circle r={GLASS + 0.06} fill="none" stroke="#1c2022" strokeOpacity=".85" strokeWidth=".24" />
        <circle r={GLASS - 0.2} fill="none" stroke="#fff" strokeOpacity=".92" strokeWidth=".16" />
        <g mask="url(#tl-cutting)" fill="none">
          <path d={ticks((tick) => (picked(tick) ? null : tick % 10 === 0 ? 0.72 : 0.42))} stroke="#2b2f33" strokeWidth=".1" />
          <path d={ticks((tick) => (picked(tick) ? 0.86 : null))} stroke="#07535b" strokeWidth=".3" strokeLinecap="round" />
        </g>
        <EngravedRound text={vitals.before} at={before / TICKS} radius={18} size={1.06} inward />
        <EngravedRound text={`${vitals.after.name} ${vitals.after.value}`} at={after / TICKS} radius={18} size={1.06} className="engraved--teal" />
        <g transform="rotate(-7)">
          <TabWords />
        </g>
        {/* One soft arc of the window's light on the glass. */}
        <path className="tl__arc" d="M-12.6 -5.4A13.7 13.7 0 0 1 -2.6 -13.4" fill="none" stroke="#fff" strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    </>
  );
}

/** "Core Web Vitals pass rate" on the tab, over two lines. */
function TabWords() {
  const words = vitals.title.split(" ");
  return [words.slice(0, 3), words.slice(3)].map((line, index) => <Engraved key={index} text={line.join(" ")} x={20.8} y={-0.3 + index * 2} size={1.1} />);
}

/** A change's two lengths to scale, against the longer of the two. */
const share = (value: number, { from, to }: { from: number; to: number }) => `${r3((value / Math.max(from, to)) * 100)}%`;

/**
 * The back: the print turned over, its reverse printed with the results: "Measured first, then built." over the hundred
 * squares, 62 passing before and 88 after, the two changes and the labels. A drawing with its description, as the back it
 * replaces.
 */
export function PhotoPrintBack() {
  return (
    <div className="tl tl--back">
      <div className="rev" role="img" aria-label={back.description}>
        <div className="rev__print" aria-hidden="true">
          <p className="rev__h">{back.heading}</p>
          <div className="rev__results">
            <svg className="rev__squares" viewBox="0 0 99 99" focusable="false">
              {Array.from({ length: 100 }, (_, index) => {
                const kind = index < before ? "was" : index < after ? "gain" : "rest";
                return <rect key={index} className={`rev__sq rev__sq--${kind}`} x={(index % 10) * 10 + 0.5} y={(9 - Math.floor(index / 10)) * 10 + 0.5} width="8" height="8" rx=".8" />;
              })}
            </svg>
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
            </div>
          </div>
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
  );
}
