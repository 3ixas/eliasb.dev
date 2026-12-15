import type { CSSProperties } from "react";
import { Hand } from "@/components/site/hand";
import { roleStories } from "@/content/stretch/role-stories";
import { passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Joveen's lightbox (calm climb, crafted objects): a slim lightbox, aluminium round a glowing opal diffuser (brushed
 * mid-grey in light mode, dark in dark mode: the frame's colours are lightbox.css's, --alu-*), on
 * rubber feet with its cord, and two cut strips of 35 mm film laid on it, five frames each, printed with the page
 * loading: blank, then its skeleton, then whole by the sixth frame, which is ringed in red grease pencil with its figure
 * written beside it. All drawn in SVG at the lightbox's own millimetres; the frames are crops of the page's own
 * screenshot. Its back is the lightbox's underside with the cross-section card taped to it. Styles in lightbox.css; shown
 * only under the calm variant, as the plotter sheet is.
 */

const { joveen } = workPictures;
const shot = roleStories.joveen.figures?.["the-role"];
const page = shot?.kind === "screens" ? shot.images[0] : undefined;

/** The lightbox's outer size and its diffuser, in millimetres. */
const BOX = { w: 214, h: 138 };
const LIT = { x: 8, y: 8, w: 198, h: 122 };
/** 35 mm film: frames 36 × 24 at a 38 mm pitch, perforations every 4.75 mm. */
const STRIP = { length: 196, height: 35, pitch: 38, perf: 4.75 };
const STRIPS = [
  { from: 1, x: 9, y: 16, r: -0.6 },
  { from: 6, x: 10.5, y: 62, r: 0.5 },
];
const r2 = (value: number) => Math.round(value * 100) / 100;
/** The cord, from the lightbox's right side round to its plug on the ground. */
const CORD = `M${BOX.w} 24C${BOX.w + 14} 24 ${BOX.w + 18} 46 ${BOX.w + 14} 80S${BOX.w + 2} 132 ${BOX.w + 7} 140`;

/** Edge print's digits, drawn as strokes in a 4 × 6 cell: film's own plain figures, not set type. */
const DIGITS = [
  "M.5 0H3.5V6H.5Z",
  "M1.2 1L2.4 0V6",
  "M.5 0H3.5V3H.5V6H3.5",
  "M.5 0H3.5V6H.5M.8 3H3.5",
  "M.5 0V3.4H3.5M3 0V6",
  "M3.5 0H.5V3H3.5V6H.5",
  "M3.5 0H.5V6H3.5V3H.5",
  "M.5 0H3.5L1.5 6",
  "M.5 0H3.5V6H.5ZM.5 3H3.5",
  "M3.5 3H.5V0H3.5V6H.5",
];

/** A frame's number in the film's edge print, `x` its left and `y` its top, 1.5 mm tall. */
function EdgeNumber({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.25)`} fill="none" stroke="#e2a33f" strokeWidth="1.1" strokeLinejoin="round">
      {[...String(n)].map((digit, index) => (
        <path key={index} d={DIGITS[Number(digit)]} transform={`translate(${index * 5.4} 0)`} />
      ))}
    </g>
  );
}

/** How much of the page a frame has drawn, top down, and what still shows as skeleton under it. */
function Frame({ k, x, y }: { k: number; x: number; y: number }) {
  const shown = k <= 3 ? 0 : k === 4 ? 0.3 : k === 5 ? 0.66 : 1;
  const top = r2(24 * shown);
  return (
    <g className="lb__frame" style={{ "--k": k - 1 } as CSSProperties}>
      <svg x={x} y={y} width="36" height="24" overflow="hidden">
        <rect width="36" height="24" fill="#fbfbf9" />
        {k >= 2 && shown < 1 && (
          <g fill="#d9d9dc">
            <rect x="15" y="1.4" width="6" height="1.1" rx=".3" />
            <rect x="5" y="3.4" width="20" height=".6" rx=".3" fill="#e4e4e6" />
            {k >= 3 && <rect x="0" y="5" width="36" height="12.6" fill="#ececee" />}
            {k >= 3 && <rect x="12" y="8" width="12" height="1.4" rx=".4" />}
            {k >= 3 && <rect x="15" y="11" width="6" height="1.3" rx=".6" fill="#c9c9cd" />}
            {k >= 4 && [3, 10.5, 18, 25.5].map((left) => <rect key={left} x={left} y="19" width="6.4" height="4" rx=".4" fill="#e6e6e8" />)}
          </g>
        )}
        {page && shown > 0 && (
          <svg width="36" height={top} overflow="hidden">
            <image href={page.src} width="36" height="24" preserveAspectRatio="xMidYMin slice" />
          </svg>
        )}
        <rect width="36" height="24" fill="url(#lb-emulsion)" />
      </svg>
      <rect x={x} y={y} width="36" height="24" rx=".7" fill="none" stroke="#000" strokeOpacity=".55" strokeWidth=".35" />
    </g>
  );
}

/** One cut strip of five frames: its base in Joveen's colour, perforations, amber edge numbers and a slight curl. */
function Strip({ from, x, y, r }: (typeof STRIPS)[number]) {
  const { length: L, height: H } = STRIP;
  const perfs = Array.from({ length: Math.floor((L - 2) / STRIP.perf) }, (_, i) => r2(1.6 + i * STRIP.perf));
  // The long edges bow a little: cut film curls across its width.
  const outline = `M0 0Q${L / 2} -.55 ${L} 0V${H}Q${L / 2} ${H + 0.55} 0 ${H}Z`;
  return (
    <g className="lb__strip" style={{ "--s": from === 1 ? 0 : 1 } as CSSProperties}>
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <path d={outline} fill="#000" opacity=".3" filter="url(#lb-soft)" transform="translate(1 1.9)" />
        <path d={outline} fill="#1a1a1f" fillOpacity=".94" />
        <path d={outline} fill="url(#lb-curl)" />
        <g fill="#f6f7f4">
          {perfs.map((px) => (
            <g key={px}>
              <rect x={px} y="2" width="2.8" height="1.98" rx=".5" />
              <rect x={px} y={H - 3.98} width="2.8" height="1.98" rx=".5" />
            </g>
          ))}
        </g>
        {Array.from({ length: 5 }, (_, j) => (
          <Frame key={j} k={from + j} x={4 + j * STRIP.pitch} y={5.5} />
        ))}
        <g fill="#e2a33f" className="lb__edge">
          {Array.from({ length: 5 }, (_, j) => {
            const fx = 4 + j * STRIP.pitch;
            return (
              <g key={j}>
                <EdgeNumber n={from + j} x={fx + 13} y={H - 1.95} />
                <path d={`M${fx + 17.4} ${H - 1.6}l1.3 .55l-1.3 .55z`} />
                <path d={`M${fx + 24} ${H - 1.65}h.4v1.1h-.4zM${fx + 25} ${H - 1.65}h.8v1.1h-.8zM${fx + 26.4} ${H - 1.65}h.4v1.1h-.4zM${fx + 27.4} ${H - 1.65}h.4v1.1h-.4z`} opacity=".8" />
              </g>
            );
          })}
        </g>
        <path d={`M0 .15Q${L / 2} -.4 ${L} .15`} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".3" />
      </g>
    </g>
  );
}

/** The grease-pencil ring round frame 6 (the second strip's first), its tail, and the figure written beside it. */
function Ring() {
  const { headline } = passRecords.joveen;
  const cx = STRIPS[1].x + 4 + 18;
  const cy = STRIPS[1].y + 5.5 + 12;
  return (
    <g className="lb__pencil" filter="url(#lb-grease)" stroke="#c9381b">
      <g className="lb__ring" fill="none" strokeLinecap="round">
        <path
          d={`M${cx - 20} ${cy - 6}C${cx - 25} ${cy + 9} ${cx - 12} ${cy + 19} ${cx + 4} ${cy + 18}C${cx + 20} ${cy + 17} ${cx + 27} ${cy + 7} ${cx + 24} ${cy - 5}C${cx + 21} ${cy - 16} ${cx + 5} ${cy - 19} ${cx - 9} ${cy - 16}C${cx - 17} ${cy - 14} ${cx - 22} ${cy - 9} ${cx - 21} ${cy - 1}`}
          strokeWidth="1.55"
          pathLength={1}
        />
        <path d={`M${cx + 20} ${cy + 13}Q${cx + 27} ${cy + 20} ${cx + 31} ${cy + 27}`} strokeWidth="1" pathLength={1} />
      </g>
      <Hand className="lb__words" text={`${headline.label} ${headline.value}`} x={cx + 30} y={cy + 37} size={4.6} rotate={-3} seed={6} />
    </g>
  );
}

/** The gradients and filters the lightbox draws with, inside its own drawing. */
function LightboxDefs() {
  return (
    <defs>
      <linearGradient id="lb-alu" x1="0" y1="0" x2="0" y2="1">
        {["0", ".05", ".4", ".92", "1"].map((offset, index) => (
          <stop key={offset} offset={offset} style={{ stopColor: `var(--alu-${index + 1})` }} />
        ))}
      </linearGradient>
      <radialGradient id="lb-opal" cx=".5" cy=".42" r=".78">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".65" stopColor="#f8f9f7" />
        <stop offset="1" stopColor="#e4e7e5" />
      </radialGradient>
      <linearGradient id="lb-curl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".16" />
        <stop offset=".14" stopColor="#fff" stopOpacity="0" />
        <stop offset=".84" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".3" />
      </linearGradient>
      <linearGradient id="lb-emulsion" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1d6" stopOpacity=".12" />
        <stop offset="1" stopColor="#2a1d10" stopOpacity=".08" />
      </linearGradient>
      <linearGradient id="lb-cord" x1="0" x2="1">
        <stop offset="0" stopColor="#0c0c0f" />
        <stop offset=".5" stopColor="#2e2e35" />
        <stop offset="1" stopColor="#0c0c0f" />
      </linearGradient>
      <filter id="lb-soft" x="-10%" y="-30%" width="120%" height="160%">
        <feGaussianBlur stdDeviation="1.1" />
      </filter>
      <filter id="lb-ground" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      {/* Brushed: fine streaks along the frame, light and dark. */}
      <filter id="lb-brush" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".02 1.9" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 .16  0 0 0 0 .17  0 0 0 0 .19  0 0 0 -2 1.15" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <filter id="lb-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="3" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.4 .7" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {/* Grease pencil: a waxy line that skips on the glass. */}
      <filter id="lb-grease" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale=".7" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="2" result="wax" />
        <feColorMatrix in="wax" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.55" result="mask" />
        <feComposite in="d" in2="mask" operator="in" />
      </filter>
    </defs>
  );
}

/**
 * The front: the lightbox on the ground with the two strips on it. Hidden from assistive technology, which reads the
 * picture's description; its glow on the ground (dark only) and its sheen are drawn by the stylesheet.
 */
export function Lightbox() {
  return (
    <div className="lb lb--front" role="img" aria-label={joveen.filmstrip.description}>
      <span className="lb__glow" aria-hidden="true" />
      <svg className="lb__art" viewBox="-6 -6 244 162" aria-hidden="true" focusable="false">
        <LightboxDefs />
        <g className="lb__body">
          <ellipse cx={BOX.w / 2 + 4.5} cy={BOX.h + 3.5} rx={BOX.w / 2} ry="5" fill="#000" opacity=".28" filter="url(#lb-ground)" className="lb__cast" />
          {/* The cord leaves the right side and loops away on the ground to its plug. */}
          <path d={CORD} fill="none" stroke="url(#lb-cord)" strokeWidth="2.4" strokeLinecap="round" />
          <path d={CORD} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth=".5" transform="translate(-.5 -.4)" />
          <g transform="translate(221.5 141) rotate(148)">
            <rect x="-1.4" y="-3" width="2.8" height="4" rx=".8" fill="#141418" />
            <rect x="-4" y="-12" width="8" height="10" rx="1.6" fill="#1d1d22" />
            <path d="M-3.2 -10.8h6.4" stroke="#fff" strokeOpacity=".22" strokeWidth=".5" />
            <path d="M-2 -12v-3.6M2 -12v-3.6" stroke="#b9bcc2" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <rect x={BOX.w - 1} y="20.5" width="5" height="7" rx="1.2" fill="#1a1a1f" />
          {/* Rubber feet, just showing under the frame. */}
          {[14, BOX.w - 26].map((fx) => (
            <rect key={fx} x={fx} y={BOX.h - 2} width="12" height="4.2" rx="1.8" fill="#0b0b0d" />
          ))}
          <rect width={BOX.w} height={BOX.h} rx="5" fill="url(#lb-alu)" />
          <rect width={BOX.w} height={BOX.h} rx="5" filter="url(#lb-grain)" opacity=".1" />
          <rect className="lb__brush" width={BOX.w} height={BOX.h} rx="5" filter="url(#lb-brush)" />
          <rect className="lb__bevel" x=".4" y=".4" width={BOX.w - 0.8} height={BOX.h - 0.8} rx="4.6" fill="none" strokeWidth=".45" />
          {/* The diffuser: grey opal when off, lit from behind when on, with its faint ruled grid. */}
          <rect x={LIT.x} y={LIT.y} width={LIT.w} height={LIT.h} rx="1.4" fill="#c4c7c4" />
          <rect className="lb__on" x={LIT.x} y={LIT.y} width={LIT.w} height={LIT.h} rx="1.4" fill="url(#lb-opal)" />
          <g stroke="#6f93ab" strokeWidth=".18" className="lb__grid">
            {Array.from({ length: 19 }, (_, i) => (
              <path key={`v${i}`} d={`M${LIT.x + 9 + i * 10} ${LIT.y}V${LIT.y + LIT.h}`} />
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <path key={`h${i}`} d={`M${LIT.x} ${LIT.y + 6 + i * 10}H${LIT.x + LIT.w}`} />
            ))}
          </g>
          <rect x={LIT.x} y={LIT.y} width={LIT.w} height={LIT.h} rx="1.4" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth=".6" />
          <path d={`M${LIT.x} ${LIT.y + 0.5}H${LIT.x + LIT.w}`} stroke="#000" strokeOpacity=".18" strokeWidth="1.2" />
          {/* The switch's lamp, amber when on. */}
          <circle cx={BOX.w - 10} cy={BOX.h - 3.9} r="1" fill="#3a2a10" />
          <circle className="lb__lamp" cx={BOX.w - 10} cy={BOX.h - 3.9} r="1" fill="#ffb648" />
        </g>
        {STRIPS.map((strip) => (
          <Strip key={strip.from} {...strip} />
        ))}
        <Ring />
      </svg>
      <span className="lb__sheen" aria-hidden="true" />
    </div>
  );
}

const BANDS = ["plain", "hatch", "dots"] as const;

/**
 * The back: the lightbox turned over, its underside with four rubber feet, and the cross-section card taped to it:
 * "Under the shop window." over the three bands, React, PHP to Spring Boot and MySQL. A drawing with its description.
 */
export function LightboxBack() {
  const { back } = joveen;
  return (
    <div className="lb lb--back">
      <svg className="lb__art" viewBox="-6 -6 244 162" aria-hidden="true" focusable="false">
        <ellipse cx={BOX.w / 2} cy={BOX.h + 3} rx={BOX.w / 2 + 2} ry="5" fill="#000" opacity=".28" filter="url(#lb-ground)" />
        <rect width={BOX.w} height={BOX.h} rx="5" fill="url(#lb-alu)" />
        <rect x="4" y="4" width={BOX.w - 8} height={BOX.h - 8} rx="3" className="lb__plate" />
        <rect x="4" y="4" width={BOX.w - 8} height={BOX.h - 8} rx="3" filter="url(#lb-grain)" opacity=".08" />
        {[
          [14, 12],
          [BOX.w - 14, 12],
          [14, BOX.h - 12],
          [BOX.w - 14, BOX.h - 12],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y + 0.6} r="5" fill="#000" opacity=".5" />
            <circle cx={x} cy={y} r="4.6" fill="#0b0b0d" />
            <circle cx={x} cy={y - 0.4} r="3.6" fill="#26262b" />
          </g>
        ))}
        <rect x={BOX.w / 2 - 14} y={BOX.h - 16} width="28" height="7" rx="1" fill="#2a2a31" stroke="#000" strokeOpacity=".5" strokeWidth=".3" />
      </svg>
      <div className="xcard" role="img" aria-label={back.description}>
        <div aria-hidden="true">
          <p className="xcard__h">{back.heading}</p>
          <ol className="xcard__bands">
            {back.bands.map((band, index) => (
              <li key={band}>
                <span className="xcard__name">{band}</span>
                <span className={`xcard__band xcard__band--${BANDS[index]}`} />
              </li>
            ))}
          </ol>
        </div>
        <span className="xcard__tape xcard__tape--a" aria-hidden="true" />
        <span className="xcard__tape xcard__tape--b" aria-hidden="true" />
      </div>
    </div>
  );
}
