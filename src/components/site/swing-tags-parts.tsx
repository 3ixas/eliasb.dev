import type { CSSProperties } from "react";
import { CORD } from "@/components/site/string-ink";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * Argus Risk's swing tags, the drawn parts (calm climb, crafted objects): a brushed-steel rail on two screwed mounts, the
 * two faces of a tag's card, its knot and its shadow, and, behind them, the wiring card that hangs from the same rail.
 * Drawn in SVG and CSS; the print is live text (swing-tags.tsx), the strings are painted (string-ink.ts). Styles in
 * swing-tags.css. Shown only.
 */

const { back } = thingsPictures.argus;

const noise = (id: string, frequency: string, seed: number, ink: string) =>
  `<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='${ink}'/></filter>`;
const FIBRE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>${noise("f", ".03 .34", 6, "0 0 0 0 .36 0 0 0 0 .3 0 0 0 0 .18 0 0 0 -2.2 1.16")}${noise("g", ".62", 3, "0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .15 0 0 0 -2.4 1.2")}<rect width='300' height='300' filter='url(#f)' opacity='.15'/><rect width='300' height='300' filter='url(#g)' opacity='.34'/></svg>`,
)}`;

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
      <span className="sw__bar-cast" />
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
        <linearGradient id="sw-cream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdfbf4" />
          <stop offset=".55" stopColor="#f7f2e6" />
          <stop offset="1" stopColor="#ebe4d3" />
        </linearGradient>
        <linearGradient id="sw-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#86aefc" />
          <stop offset=".55" stopColor="#749ff8" />
          <stop offset="1" stopColor="#648fec" />
        </linearGradient>
        <linearGradient id="sw-raking" x1="0" y1="0" x2="1" y2=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".6" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id="sw-nickel" x1=".1" y1="0" x2=".9" y2="1">
          <stop offset="0" stopColor="#f5f6f7" />
          <stop offset=".35" stopColor="#b4b7bd" />
          <stop offset=".62" stopColor="#75787f" />
          <stop offset="1" stopColor="#dfe1e4" />
        </linearGradient>
        {/* Uncoated stock: its fibres and flecks. */}
        <pattern id="sw-fibre" width="150" height="150" patternUnits="userSpaceOnUse">
          <image width="150" height="150" href={FIBRE} />
        </pattern>
        <filter id="sw-near" x="-30%" y="-20%" width="160%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="sw-far" x="-30%" y="-20%" width="160%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="sw-blur" x="-60%" y="-20%" width="220%" height="140%">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---- A tag: its card's two faces, its knot and its shadow ---- */

/** The card in its own units: 200 to its width. Its corners are cut at the top, and its string goes through the hole. */
const CARD = { w: 200, h: 322, cut: 28, hole: 27 };
const { w: W, h: H, cut: CUT, hole: HOLE } = CARD;
const OUTLINE = `M${CUT} 0H${W - CUT}L${W} ${CUT}V${H - 2.5}Q${W} ${H} ${W - 2.5} ${H}H2.5Q0 ${H} 0 ${H - 2.5}V${CUT}Z`;
const BORE = 7.2;
const PUNCHED = `M${W / 2 - BORE} ${HOLE}a${BORE} ${BORE} 0 1 0 ${BORE * 2} 0a${BORE} ${BORE} 0 1 0 ${-BORE * 2} 0Z`;

/** A line pressed into the stock with no ink: its far lip in shade, its near one catching the light. */
function Pressed({ d }: { d: string }) {
  return (
    <g fill="none" strokeWidth=".9">
      <path d={d} stroke="#fff" strokeOpacity=".75" transform="translate(.5 .9)" />
      <path d={d} stroke="#3d3318" strokeOpacity=".3" />
    </g>
  );
}

/** The string's loop, from its knot over the card's top and into the hole. */
function Loop({ lean }: { lean: 1 | -1 }) {
  const d = `M${W / 2 + lean * 1.4} -7C${W / 2 + lean * 3.6} 6 ${W / 2 + lean * 3.2} 16 ${W / 2 + lean * 0.4} ${HOLE + 1}`;
  return (
    <>
      <path d={d} fill="none" stroke="#2c2308" strokeOpacity=".26" strokeWidth="3.4" transform="translate(2.2 2.6)" />
      <Cord d={d} w={2.9} />
      {/* Where it goes through, it goes into the dark. */}
      <path d={`M${W / 2 - BORE + 0.6} ${HOLE - 3}A${BORE - 0.4} ${BORE - 0.4} 0 0 1 ${W / 2 + BORE - 0.6} ${HOLE - 3}`} fill="none" stroke="#17120a" strokeOpacity=".34" strokeWidth="1.6" />
    </>
  );
}

/**
 * One face of a tag's card: two-ply stock, cream on its front and Argus's blue on its reverse, a fibre patch and a nickel
 * eyelet round a hole that is cut right through, a frame pressed in with no ink, and the string's loop going in.
 */
export function CardFace({ side }: { side: "front" | "back" }) {
  const front = side === "front";
  const frame = `M${CUT + 2.5} 7H${W - CUT - 2.5}L${W - 7} ${CUT + 3.5}V${H - 7}H7V${CUT + 3.5}Z`;
  return (
    <svg className="sw__card" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      {/* The two plies at its foot, seen from a little below. */}
      <path d={OUTLINE + PUNCHED} fillRule="evenodd" fill={front ? "#3f6bc9" : "#b9ad90"} transform="translate(0 3.4)" />
      <path d={OUTLINE + PUNCHED} fillRule="evenodd" fill={front ? "#c9bea3" : "#4a78d8"} transform="translate(0 1.8)" />
      <path d={OUTLINE + PUNCHED} fillRule="evenodd" fill={front ? "url(#sw-cream)" : "url(#sw-blue)"} />
      <path d={OUTLINE + PUNCHED} fillRule="evenodd" fill="url(#sw-fibre)" opacity={front ? 1 : 0.75} />
      <path d={OUTLINE} fill="none" stroke="#fff" strokeOpacity={front ? 0.95 : 0.5} strokeWidth="1.1" transform="translate(.55 .6)" />
      <path d={OUTLINE} fill="none" stroke={front ? "#7d7052" : "#1d3f8c"} strokeOpacity=".42" strokeWidth=".6" />
      <Pressed d={frame} />
      {/* The patch that keeps the hole from tearing, and the eyelet closed through it. */}
      <g fillRule="evenodd">
        <path d={`M${W / 2 - 18.5} ${HOLE}a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z${PUNCHED}`} fill="#3a2f14" opacity=".22" transform="translate(.8 1.3)" />
        <path d={`M${W / 2 - 18} ${HOLE}a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z${PUNCHED}`} fill={front ? "#5a8df5" : "#f3ecdb"} />
        <path d={`M${W / 2 - 18} ${HOLE}a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z${PUNCHED}`} fill="url(#sw-fibre)" />
      </g>
      <circle cx={W / 2} cy={HOLE} r="17.6" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".7" />
      <circle cx={W / 2 + 0.5} cy={HOLE + 1} r="9.8" fill="none" stroke="#141008" strokeOpacity=".4" strokeWidth="5.4" />
      <circle cx={W / 2} cy={HOLE} r="9.6" fill="none" stroke="url(#sw-nickel)" strokeWidth="5" />
      <circle cx={W / 2} cy={HOLE} r="12" fill="none" stroke="#33363c" strokeOpacity=".7" strokeWidth=".5" />
      <path d={`M${W / 2 - 9.4} ${HOLE + 1}A9.6 9.6 0 0 1 ${W / 2 + 4} ${HOLE - 8.7}`} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={W / 2} cy={HOLE} r="7.1" fill="none" stroke="#22252a" strokeOpacity=".85" strokeWidth=".8" />
      <Loop lean={front ? 1 : -1} />
    </svg>
  );
}

/** The card's shape in one flat colour, for the light and the dark that cross its face as it turns. */
export function CardWash({ kind }: { kind: "dark" | "lit" }) {
  return (
    <svg className="sw__card" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <path d={OUTLINE + PUNCHED} fillRule="evenodd" fill={kind === "dark" ? "#171106" : "url(#sw-raking)"} />
    </svg>
  );
}

/** The card's two-ply edge: down its sides and along its cut corners. */
export const CARD_EDGES = ["left", "right", "cut-left", "cut-right"] as const;

/** The card's shadow on the wall behind: close and soft, or further off and softer. */
export function CardCast({ far = false }: { far?: boolean }) {
  return (
    <svg className={far ? "sw__shade sw__shade--far" : "sw__shade"} viewBox="-50 -50 300 422" aria-hidden="true" focusable="false">
      <path d={OUTLINE} fill="#000" filter={far ? "url(#sw-far)" : "url(#sw-near)"} />
    </svg>
  );
}

/* ---- The string ---- */

/** One length of waxed cotton: its edge, its body, its plies and the light along it. */
function Cord({ d, w = 2.3 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={CORD.edge} strokeWidth={w + 0.9} />
      <path d={d} stroke={CORD.body} strokeWidth={w} />
      <path d={d} stroke={CORD.ply} strokeWidth={w} strokeLinecap="butt" strokeDasharray=".6 1.5" strokeOpacity=".7" />
      <path d={d} stroke={CORD.light} strokeOpacity=".85" strokeWidth={w * 0.26} transform="translate(-.6 -.2)" />
    </g>
  );
}

/** The knot above the card: three turns round both strands, drawn up tight, and its two cut ends. */
export function TagKnot() {
  return (
    <svg className="sw__knot" viewBox="-20 -24 40 44" aria-hidden="true" focusable="false">
      <Cord d="M-3.4 -2C-7.6 1 -10.6 5.4 -11.6 11.6" w={2.3} />
      <Cord d="M3.4 -2.6C8 -.4 11.4 3.4 13.2 8.8" w={2.3} />
      <path d="M-12.8 11.2L-13.8 15.4M-11.7 11.8L-12 16.2M-10.6 11.5L-10 15.2M12.2 8.9L12.4 13M13.3 8.9L14.6 12.8M14.2 8.3L16.6 11.4" stroke={CORD.body} strokeWidth=".8" strokeLinecap="round" />
      <ellipse cx=".8" cy="-5" rx="6.6" ry="9" fill="#2a2008" opacity=".3" />
      {[-11.6, -7.6, -3.6, 0.2].map((y, k) => (
        <Cord key={y} d={`M-4.4 ${y + 1.7}C-1.6 ${y + 2.5} 2.2 ${y + 0.5} 4.4 ${y - 1.5}`} w={k === 0 || k === 3 ? 3.2 : 3.6} />
      ))}
    </svg>
  );
}

/** Both strands of a string hanging still over the rail, for the wiring card: 40 x 110, its knot at (20, 71). */
function TagString({ behind = false }: { behind?: boolean }) {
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
          <Cord d="M23.2 5C21.4 2.6 17.4 3 16.8 8C16.6 30 17.6 52 19.4 68" />
          <Cord d="M18.8 73C14.6 80 14.8 92 19 99.4" />
          <Cord d="M17.6 73.4C13.4 75.4 10.6 79.6 10.4 85.6" w={1.9} />
          <Cord d="M22.8 73C26.8 74.6 29.4 77.8 30.6 82.4" w={1.9} />
          {[64.6, 67.6, 70.6, 73.4].map((y) => (
            <Cord key={y} d={`M16.6 ${y + 1.2}C18.6 ${y + 1.8} 21.6 ${y + 0.4} 23.4 ${y - 1}`} w={2.6} />
          ))}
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

/** The rail and the parts of a tag, which come with the stream's code. */
export const swingTagArt = {
  rail: (
    <>
      <SwingDefs />
      <SteelRail />
    </>
  ),
  front: <CardFace side="front" />,
  back: <CardFace side="back" />,
  dark: <CardWash kind="dark" />,
  lit: <CardWash kind="lit" />,
  knot: <TagKnot />,
  near: <CardCast />,
  far: <CardCast far />,
  edges: CARD_EDGES,
};
