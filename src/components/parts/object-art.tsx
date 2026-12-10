import type { ReactNode } from "react";
import type { FindKey } from "@/content/stretch/finds";

/** Brass, as every object is drawn (DESIGN.md "Tokens", Objects): one gradient for the page, from ObjectDefs, which each page that draws objects renders once (the homepage, the role stories). */
const brass = "url(#object-brass)";
const edge = "#3a2a08";

/** The objects a Role story or a case study holds of its own (stories/final/final.js `OWN`), which the visit never counts. */
export type OwnObject = "bag" | "chart" | "box" | "tag" | "cup";

/** Any object a picture can hold: one of the seven finds, or a page's own. */
export type ObjectKind = FindKey | OwnObject;

/**
 * The seven objects (DESIGN.md "Finds, objects and the receipt"), from the prototype (take-d/take.js `OBJ`), and the
 * pages' own: the Role stories' Joveen shopping bag and Optegra eye chart, and the case studies' Threshold moving box,
 * Argus Risk price tag and Flowtime cup, each drawn on a 48 unit square in brass and paper
 * with a crisp near-black edge. A find's drawing sits in its picture, in a socket on the receipt and on a pass's back,
 * and as a pin on the pass. A drawing only: whatever holds it names it.
 */
const drawings: Record<ObjectKind, ReactNode> = {
  chip: (
    <>
      <g stroke={brass} strokeWidth="3" strokeLinecap="round">
        <path d="M17 7v6M24 7v6M31 7v6M17 35v6M24 35v6M31 35v6M7 17h6M7 24h6M7 31h6M35 17h6M35 24h6M35 31h6" />
      </g>
      <rect x="11" y="11" width="26" height="26" rx="5" fill={brass} stroke={edge} />
      <rect x="14.5" y="14.5" width="19" height="19" rx="3" fill="#00965e" />
      <rect className="object__core" x="19" y="19" width="10" height="10" rx="1.5" fill={brass} />
      <path d="M16.5 18c1.6-1.8 3.4-2.4 5.4-2.4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  stopwatch: (
    <>
      <rect x="20" y="3.5" width="8" height="5.5" rx="1.5" fill={brass} stroke={edge} />
      <circle cx="24" cy="27" r="17" fill={brass} stroke={edge} />
      <circle cx="24" cy="27" r="13.5" fill="#1a1a1f" />
      <circle cx="24" cy="27" r="10.5" fill="#f3f2ee" />
      <path d="M24 18.5v2.5M32.5 27H30M15.5 27H18" stroke="#1a1a1f" strokeWidth="1.4" strokeLinecap="round" />
      <path className="object__hand" d="M24 27l5.5-6" stroke="#c2412d" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="27" r="1.8" fill="#1a1a1f" />
    </>
  ),
  eye: (
    <>
      <path d="M3 24C11 10.5 37 10.5 45 24C37 37.5 11 37.5 3 24Z" fill={brass} stroke={edge} />
      <path d="M8 24C14.5 14.5 33.5 14.5 40 24C33.5 33.5 14.5 33.5 8 24Z" fill="#f2fbfc" />
      <circle cx="24" cy="24" r="7.5" fill="#0f7f8a" />
      <circle cx="24" cy="24" r="3.6" fill="#03272b" />
      <circle cx="21.8" cy="21.8" r="1.5" fill="#fff" />
    </>
  ),
  key: (
    <>
      <circle cx="15" cy="24" r="10.5" fill={brass} stroke={edge} />
      <circle cx="15" cy="24" r="6.5" fill="#c58f5e" />
      <circle cx="15" cy="24" r="2.4" fill="#33210f" />
      <path d="M24.5 21.5h19v5h-3v5h-4v-5h-3v4h-4v-4h-5z" fill={brass} stroke={edge} strokeLinejoin="round" />
    </>
  ),
  hourglass: (
    <>
      <path d="M15 9h18c0 8-6 11-6 15s6 7 6 15H15c0-8 6-11 6-15s-6-7-6-15z" fill="#eaf1ff" stroke={brass} strokeWidth="2.6" />
      <path d="M18.6 13h10.8c-1 4-5.4 6.4-5.4 9.4 0-3-4.4-5.4-5.4-9.4zM17.6 37c1-4 6.4-6 6.4-9 0 3 5.4 5 6.4 9z" fill="#2f5fcf" />
      <path d="M11 4.5h26v4.5H11zM11 39h26v4.5H11z" fill={brass} stroke={edge} />
    </>
  ),
  tomato: (
    <>
      <circle cx="24" cy="27" r="17" fill={brass} stroke={edge} />
      <circle cx="24" cy="27" r="14" fill="#d9473a" />
      <path d="M24 15.5c-4-3-8-2-10 0 3 1 6 1.5 10 0zm0 0c4-3 8-2 10 0-3 1-6 1.5-10 0zM24 15.5l2.5-6" fill="#3e8a3a" stroke="#1f4d1d" strokeLinejoin="round" />
      <path d="M24 20.5v3M30.5 27h-3M24 33.5v-3M17.5 27h3" stroke="#fbe9e4" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15.5 25c1.5-4 4-6 7-6.5" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  file: (
    <>
      <path d="M12 4h17l9 9v29a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill={brass} stroke={edge} />
      <path d="M14 8h13v7h7v25H14z" fill="#f6f4ee" />
      <path d="M18 21h12M18 26h12M18 31h7" stroke="#00965e" strokeWidth="2" strokeLinecap="round" />
      <path className="object__tick" d="M27 33.5l2.5 2.5 5-5.5" fill="none" stroke="#00965e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M29 4v9h9" fill="#f2d685" stroke={edge} strokeLinejoin="round" />
    </>
  ),
  bag: (
    <>
      <path d="M10.5 17h27l2.6 25.2a2.2 2.2 0 0 1-2.2 2.4H10.1a2.2 2.2 0 0 1-2.2-2.4z" fill={brass} stroke={edge} />
      <path d="M13.6 20.5h20.8l2 20.6H11.6z" fill="#1a1a1f" />
      <path d="M18 17v-3.6a6 6 0 0 1 12 0V17" fill="none" stroke={edge} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="18" cy="23.5" r="1.7" fill="#f2d685" />
      <circle cx="30" cy="23.5" r="1.7" fill="#f2d685" />
      <path d="M18 23.5c0 5 12 5 12 0" fill="none" stroke="#f2d685" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  chart: (
    <>
      <rect x="9" y="3" width="30" height="42" rx="3" fill={brass} stroke={edge} />
      <rect x="12.5" y="6.5" width="23" height="35" rx="1.5" fill="#f2fbfc" />
      <g fill="#03272b">
        <path d="M19.5 10.5h9v2.4h-6.2v1.7h5.2v2.3h-5.2v1.8h6.2v2.4h-9z" />
        <rect x="16" y="24.5" width="6.5" height="3.6" rx=".8" />
        <rect x="25.5" y="24.5" width="6.5" height="3.6" rx=".8" />
        <rect x="15" y="31" width="4" height="2.4" rx=".6" />
        <rect x="22" y="31" width="4" height="2.4" rx=".6" />
        <rect x="29" y="31" width="4" height="2.4" rx=".6" />
        <rect x="16" y="36.3" width="16" height="1.6" rx=".6" fill="#0f7f8a" />
      </g>
    </>
  ),
  box: (
    <>
      <path className="object__lid" d="M7 17l17-8 17 8-17 8z" fill="#f2d685" stroke={edge} strokeLinejoin="round" />
      <path d="M7 17v19l17 8V25z" fill={brass} stroke={edge} strokeLinejoin="round" />
      <path d="M41 17v19l-17 8V25z" fill="#c9a24b" stroke={edge} strokeLinejoin="round" />
      <path d="M15.5 21v6l3 1.4v-6z" fill="#c58f5e" stroke={edge} strokeWidth=".8" strokeLinejoin="round" />
      <path d="M29 35.5l7-3.3" stroke={edge} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  tag: (
    <>
      <path d="M8 10.5a2.5 2.5 0 0 1 2.5-2.5h16.2l13.8 13.8a2.5 2.5 0 0 1 0 3.5L26.3 39.5a2.5 2.5 0 0 1-3.5 0L8 24.7z" fill={brass} stroke={edge} strokeLinejoin="round" />
      <path d="M12 12h13.4l11.6 11.6L25 35.6 12 22.7z" fill="#eaf1ff" />
      <circle cx="17" cy="17" r="3" fill="#4f86f7" stroke={edge} />
      <path d="M20 26l5-5M23 29l5-5" stroke="#0b1b46" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  cup: (
    <>
      <path className="object__steam" d="M18 4.5c-2 2.2 2 3.6 0 6M25 3c-2 2.4 2 4 0 6.8" fill="none" stroke="#ece4d8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 15h27l-2.6 23.5a4 4 0 0 1-4 3.5H15.1a4 4 0 0 1-4-3.5z" fill={brass} stroke={edge} strokeLinejoin="round" />
      <path d="M35 19.5h3a5.5 5.5 0 0 1 0 11h-4.1" fill="none" stroke={edge} strokeWidth="5.2" />
      <path d="M35 19.5h3a5.5 5.5 0 0 1 0 11h-4.1" fill="none" stroke={brass} strokeWidth="2.8" />
      <ellipse cx="22" cy="15.5" rx="12.5" ry="2.6" fill="#4a382c" stroke={edge} />
      <path d="M14.5 21.5l1.6 15" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};

/** One object's drawing, hidden from assistive technology. */
export function ObjectArt({ kind }: { kind: ObjectKind }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {drawings[kind]}
    </svg>
  );
}

/**
 * The brass every object is drawn in, once for the whole page (the document's body holds it), so the drawings share it
 * and a pass's printed back, which copies the gradients its drawings use from the page, carries it too.
 */
export function ObjectDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="object-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e6a8" />
          <stop offset=".42" stopColor="#d1a546" />
          <stop offset=".68" stopColor="#f2d685" />
          <stop offset="1" stopColor="#94701f" />
        </linearGradient>
      </defs>
    </svg>
  );
}
