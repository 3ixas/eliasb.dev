import type { CSSProperties } from "react";
import { rng } from "@/components/site/hand";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * Argus Risk's swing tags, the drawn parts (calm climb, crafted objects): a brushed-steel rail on two screwed mounts, a
 * tag's card with its gummed ring, the string that ties it to the rail, and, behind them, the wiring card that hangs
 * from the same rail. All drawn in SVG and CSS; the print is live text (swing-tags.tsx). Styles and the build in
 * swing-tags.css. Shown only under the calm variant.
 */

const { back } = thingsPictures.argus;
const r2 = (value: number) => Math.round(value * 100) / 100;

/* ---- The rail ---- */

/** A cross-head screw, set at its own turn. */
function Screw({ y, turn }: { y: number; turn: number }) {
  return (
    <g transform={`translate(15 ${y}) rotate(${turn})`}>
      <circle r="4.1" fill="#4c4f55" />
      <circle r="3.5" fill="url(#sw-dome)" />
      <path d="M-2.2 0H2.2M0 -2.2V2.2" stroke="#2c2e33" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M-2.2 .65H2.2" stroke="#fff" strokeOpacity=".55" strokeWidth=".3" strokeLinecap="round" />
    </g>
  );
}

/** One mount: a pressed plate with two screws and the socket the rail's end sits in. */
function Mount({ end }: { end: "left" | "right" }) {
  return (
    <svg className={`sw__mount sw__mount--${end}`} viewBox="0 0 30 64" focusable="false">
      <rect x="2" y="2" width="26" height="60" rx="5" fill="url(#sw-plate)" />
      <rect x="2" y="2" width="26" height="60" rx="5" fill="url(#sw-brush)" opacity=".5" />
      <rect x="2.4" y="2.4" width="25.2" height="59.2" rx="4.6" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".8" />
      <rect x="1.8" y="1.8" width="26.4" height="60.4" rx="5.2" fill="none" stroke="#42454b" strokeOpacity=".7" strokeWidth=".6" />
      <Screw y={11} turn={end === "left" ? 24 : -11} />
      <Screw y={53} turn={end === "left" ? -38 : 52} />
      {/* The socket: a turned collar, its bore, and the rail's end in it. */}
      <circle cx="15" cy="33.4" r="11" fill="#1a1c20" opacity=".4" />
      <circle cx="15" cy="32" r="10.6" fill="url(#sw-collar)" />
      <circle cx="15" cy="32" r="10.6" fill="none" stroke="#3b3e44" strokeWidth=".6" />
      <circle cx="15" cy="32" r="9.4" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".5" />
      <circle cx="15" cy="32" r="6.6" fill="#2a2c31" />
      <circle cx="15" cy="32" r="5.6" fill="url(#sw-dome)" />
      <path d="M9.6 29.6A6 6 0 0 1 20 28.8" fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="1" />
    </svg>
  );
}

/** The rail on its mounts, and the shadow it throws on the ground behind it. */
export function SteelRail() {
  return (
    <div className="sw__rail" aria-hidden="true">
      <span className="sw__bar" />
      <Mount end="left" />
      <Mount end="right" />
    </div>
  );
}

/** The gradients the rail and the tags share. Drawn once, with the front; the back's rail reads them too. */
export function SwingDefs() {
  return (
    <svg className="sw__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sw-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9eaec" />
          <stop offset=".35" stopColor="#b9bbc0" />
          <stop offset=".6" stopColor="#d6d7da" />
          <stop offset="1" stopColor="#85888e" />
        </linearGradient>
        <linearGradient id="sw-collar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8f8f9" />
          <stop offset=".4" stopColor="#a5a8ae" />
          <stop offset=".62" stopColor="#71747b" />
          <stop offset="1" stopColor="#c9cbcf" />
        </linearGradient>
        <radialGradient id="sw-dome" cx=".38" cy=".3" r=".85">
          <stop offset="0" stopColor="#fbfbfc" />
          <stop offset=".5" stopColor="#a9acb2" />
          <stop offset="1" stopColor="#5c5f66" />
        </radialGradient>
        <pattern id="sw-brush" width="30" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 .6H30M0 2.1H30M0 3.9H30" stroke="#fff" strokeOpacity=".5" strokeWidth=".35" />
          <path d="M0 1.3H30M0 3H30" stroke="#3a3d43" strokeOpacity=".3" strokeWidth=".35" />
        </pattern>
        <linearGradient id="sw-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcfaf3" />
          <stop offset=".6" stopColor="#f6f2e7" />
          <stop offset="1" stopColor="#ece6d7" />
        </linearGradient>
        <filter id="sw-blur" x="-60%" y="-20%" width="220%" height="140%">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---- A tag's card ---- */

/** The card's own units: it is stretched to its print, so nothing on it but its edge is drawn in them. */
const CARD = { w: 184, h: 300, chamfer: 21 };

/** The card's outline, cut corners at the top, its edges torn a hair unevenly where the thick stock was pressed out. */
function deckled(seed: number) {
  const random = rng(seed);
  const { w, h, chamfer } = CARD;
  const corners = [[chamfer, 0], [w - chamfer, 0], [w, chamfer], [w, h], [0, h], [0, chamfer]];
  const points = corners.flatMap(([x1, y1], index) => {
    const [x2, y2] = corners[(index + 1) % corners.length];
    const steps = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 5));
    return Array.from({ length: steps }, (_, k) => {
      const rough = k ? 0.6 : 0.2;
      return [x1 + ((x2 - x1) * k) / steps + (random() - 0.5) * rough, y1 + ((y2 - y1) * k) / steps + (random() - 0.5) * rough];
    });
  });
  return `M${points.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}Z`;
}

/** A tag's thick uncoated card: the stock's side showing at its foot and right, its face, its fibres and its lit edge. */
export function TagCard({ seed }: { seed: number }) {
  const edge = deckled(seed);
  return (
    <svg className="sw__card" viewBox={`0 0 ${CARD.w} ${CARD.h}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={edge} fill="#a99f88" transform="translate(1.5 2.1)" />
      <path d={edge} fill="#d8cfba" transform="translate(.9 1.3)" />
      <path d={edge} fill="url(#sw-card)" />
      <path d={edge} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1" transform="translate(.5 .6)" />
      <path d={edge} fill="none" stroke="#8d8167" strokeOpacity=".4" strokeWidth=".5" />
    </svg>
  );
}

/* ---- The string ---- */

/** One length of waxed cotton: its shade, its body, its twist and the light along it. */
function Cord({ d, w = 2.3 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#7d7259" strokeWidth={w + 0.8} />
      <path d={d} stroke="#ece3cd" strokeWidth={w} />
      <path d={d} stroke="#9d9174" strokeWidth={w} strokeLinecap="butt" strokeDasharray=".7 1.7" strokeOpacity=".75" />
      <path d={d} stroke="#fffdf4" strokeOpacity=".75" strokeWidth={w * 0.26} transform="translate(-.5 -.2)" />
    </g>
  );
}

/**
 * The string, 40 × 110 with the rail's middle at y 10 and the tag's hole at (20, 100): a loop over the rail, knotted on
 * itself above the tag with two tails, its lower loop through the hole. `behind` is what passes behind the tag.
 */
export function TagString({ behind = false }: { behind?: boolean }) {
  return (
    <svg className={behind ? "sw__string sw__string--behind" : "sw__string"} viewBox="0 0 40 110" aria-hidden="true" focusable="false">
      {behind ? (
        <>
          <path className="sw__string-cast" d="M20 12C20 36 20 54 20 70C18 80 18 90 20 99" fill="none" strokeWidth="3" filter="url(#sw-blur)" />
          <Cord d="M23.6 14C23.8 34 22.4 52 21 68" />
          <Cord d="M21.4 73C25.2 80 25.6 91 21.4 99" />
        </>
      ) : (
        <>
          {/* Over the rail's top and down its front. */}
          <Cord d="M23.2 5C21.4 2.6 17.4 3 16.8 8C16.6 30 17.6 52 19.4 68" />
          <Cord d="M18.8 73C14.6 80 14.8 92 19 99.4" />
          {/* An overhand knot, and its two cut ends. */}
          <Cord d="M17.6 73.4C13.4 75.4 10.6 79.6 10.4 85.6" w={1.9} />
          <Cord d="M22.8 73C26.8 74.6 29.4 77.8 30.6 82.4" w={1.9} />
          <path d="M9.4 85.2L8.8 88.4M10.4 85.6L10.4 89M11.3 85.4L12 88.2M30 82.2L30 85.2M30.8 82.4L32 85.2M31.4 81.8L33.4 84" stroke="#b9ad90" strokeWidth=".55" strokeLinecap="round" />
          <ellipse cx="20.2" cy="71.4" rx="5.4" ry="4.6" fill="#6f654d" opacity=".5" transform="translate(.5 .9)" />
          <Cord d="M15.8 72.6C16.4 68.4 22.6 67 24.8 70" w={2.6} />
          <Cord d="M16 71C17.6 75.4 23.4 75.6 25 71.6" w={2.6} />
          <Cord d="M18.2 68.4C20.6 70 22 72.4 22 75" w={2.4} />
        </>
      )}
    </svg>
  );
}

/* ---- The back: the wiring card, hung from the same rail ---- */

const { sims, pipe, engine, push, dash, store } = back.services;
/** Each part of the system: its place on the card, in per cent of the diagram, wide and on a phone. */
const NODES = [
  { name: sims[0], kind: "box", wide: [11, 16], phone: [17, 13] },
  { name: sims[1], kind: "box", wide: [11, 64], phone: [17, 51] },
  { name: pipe, kind: "pipe", wide: [34, 40], phone: [50, 32] },
  { name: engine, kind: "box", wide: [58, 40], phone: [84, 32] },
  { name: push, kind: "box", wide: [87, 16], phone: [50, 87] },
  { name: dash, kind: "box", wide: [87, 64], phone: [17, 87] },
  { name: store, kind: "store", wide: [58, 87], phone: [84, 87] },
] as const;
/** The printed traces between them, square-cornered with mitred turns, and the solder pads they end on. */
const TRACES = {
  wide: {
    lines: ["M11 16H22.3L24.3 22V34L26.2 40H34", "M11 64H22.3L24.3 58V46L26.2 40", "M34 40H58", "M58 40H70.5L72.6 34V22L74.6 16H87", "M87 16V64", "M58 40V87"],
    pads: [[22.3, 16], [22.3, 64], [26.2, 40], [41.9, 40], [46.7, 40], [69.3, 40], [75.7, 16], [87, 28.2], [87, 51.8], [58, 52.2], [58, 72]],
  },
  phone: {
    lines: ["M17 13H35L37.7 17V28L39.6 32H50", "M17 51H35L37.7 47V36L39.6 32", "M50 32H84", "M78 32V56L75 60H53L50 64V87", "M50 87H17", "M90 32V87"],
    pads: [[39.6, 32], [60.5, 32], [69, 32], [78, 43], [90, 43], [90, 73], [50, 76], [38.8, 87], [31.6, 87]],
  },
} as const;

/** The card's two strings. */
const HANGS = ["left", "right"] as const;

function Traces({ set }: { set: keyof typeof TRACES }) {
  const { lines, pads } = TRACES[set];
  const d = lines.join("");
  const dots = pads.map(([x, y]) => `M${x} ${y}h.01`).join("");
  return (
    <svg className={`wc__traces wc__traces--${set}`} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
      <path className="wc__cast" d={d} />
      <path className="wc__trace" d={d} />
      <path className="wc__shine" d={d} />
      <path className="wc__pad" d={dots} />
      <path className="wc__bore" d={dots} />
    </svg>
  );
}

/** The back: how Argus Risk runs, printed on the card the tags came on; described as the back it replaces. */
export function WiringCard() {
  return (
    <div className="sw sw--back">
      <SteelRail />
      <div className="wc" role="img" aria-label={back.description}>
        <div aria-hidden="true">
          {HANGS.map((side) => (
            <span key={side} className={`wc__hang wc__hang--${side}`}>
              <TagString behind />
            </span>
          ))}
          <div className="wc__card">
            <p className="wc__h">{back.heading}</p>
            <div className="wc__board">
              <Traces set="wide" />
              <Traces set="phone" />
              {NODES.map(({ name, kind, wide, phone }) => (
                <span key={name} className={`wc__node wc__node--${kind}`} style={{ "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%`, "--px": `${phone[0]}%`, "--py": `${phone[1]}%` } as CSSProperties}>
                  {name}
                </span>
              ))}
            </div>
            <dl className="wc__labels">
              {back.labels.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {HANGS.map((side) => (
            <span key={side} className={`wc__hang wc__hang--${side}`}>
              <i className="sw__ring" />
              <TagString />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
