"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { ObjectArt } from "@/components/parts/object-art";
import { useVisit } from "@/components/parts/visit";
import { findKeys } from "@/content/stretch/finds";
import { passBackNote } from "@/content/stretch/staff-pass";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** The seven sockets, one for each thing to find, in the art's units (the card is 145 a side). */
const SOCKETS = [
  [26.75, 93.5],
  [57.25, 93.5],
  [87.75, 93.5],
  [118.25, 93.5],
  [42, 120],
  [72.5, 120],
  [103, 120],
] as const;
/** The month strip: its left edge, its width, and the holes' middle line. */
const STRIP = { x: 11.5, width: 122, y: 56.25 };

/** "Jul 2025" as a count of months, or null for anything else ("now"). */
const monthOf = (text: string) => {
  const match = text.match(/^([A-Z][a-z]{2})[a-z]*\s+(\d{4})$/);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  return match && month >= 0 ? Number(match[2]) * 12 + month : null;
};
const thisMonth = () => {
  const date = new Date();
  return date.getFullYear() * 12 + date.getMonth();
};
const unchanging = () => () => {};
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * A staff pass's drawn back (DESIGN.md "The staff pass"): the employer's colour along the top, where the slot is cut; a
 * magnetic stripe; a strip with a hole punched for every month of the role, ringed on this month while it is current,
 * with a longer rule where a year turns, and its two ends printed under it; and a board of seven sockets, one for each
 * thing to find, empty until found, then holding its object on a raised disc (`.pass__board` holds the objects). The flat
 * pass shows it when turned, and the 3D card prints it (lanyard/face.ts), again whenever the visit finds something.
 * It is drawn once the page has hydrated, in the visitor's own month: nothing turns the pass before then, so the page's
 * first load carries none of it (about 1.5 KB brotli on the homepage, scripts/verify-release.mjs "First-load budgets").
 */
export function PassBack({ id, from, to, field, current }: { id: string; from: string; to: string; field: string; current: boolean }) {
  const now = useSyncExternalStore(unchanging, thisMonth, () => null);
  const { found } = useVisit();
  if (now === null) return <span className="pass__back" aria-hidden="true" />;
  const first = monthOf(from);
  const last = current ? now : monthOf(to);
  const count = first === null || last === null ? 0 : Math.max(1, last - first + 1);
  const pitch = STRIP.width / Math.max(1, count);
  const r = round(Math.min(2.1, pitch * 0.3));
  const url = (name: string) => `url(#${id}-${name})`;
  return (
    <span className="pass__back" aria-hidden="true">
      <svg className="pass__back-art" viewBox="0 0 145 145" focusable="false">
        <defs>
          <pattern id={`${id}-lines`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
            <rect width=".5" height="3" fill="#fff" fillOpacity=".06" />
          </pattern>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".1" />
            <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d3631" />
            <stop offset=".45" stopColor="#221e1b" />
            <stop offset="1" stopColor="#2e2824" />
          </linearGradient>
          <radialGradient id={`${id}-hole`} cx=".45" cy=".4" r=".6">
            <stop offset="0" stopColor="#0e0d0c" />
            <stop offset=".7" stopColor="#2c2a26" />
            <stop offset="1" stopColor="#5a574f" />
          </radialGradient>
          <radialGradient id={`${id}-well`} cx=".5" cy=".62" r=".62">
            <stop offset=".55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".1" />
          </radialGradient>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4e0a0" />
            <stop offset=".5" stopColor="#c99a3d" />
            <stop offset="1" stopColor="#8f6a20" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation=".7" />
          </filter>
        </defs>
        <rect width="145" height="23.5" fill={field} />
        <rect width="145" height="23.5" fill={url("lines")} />
        <rect width="145" height="23.5" fill={url("sheen")} />
        <rect y="23.2" width="145" height=".4" fill="#000" fillOpacity=".12" />
        <rect x="57.3" y="8.3" width="30.4" height="9.4" rx="4.7" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth=".7" />
        <rect y="29" width="145" height="13" fill={url("stripe")} />
        <rect y="29" width="145" height=".45" fill="#fff" fillOpacity=".1" />
        <rect x={STRIP.x} y="50" width={STRIP.width} height="12.5" rx="2" fill="#fff" fillOpacity=".4" stroke="#8a877f" strokeWidth=".5" />
        {Array.from({ length: count }, (_, i) => {
          const cx = round(STRIP.x + pitch * (i + 0.5));
          const x = round(STRIP.x + pitch * i);
          const january = first !== null && (first + i) % 12 === 0;
          return (
            <g key={i} className="pass__month">
              {i > 0 && (january ? <path d={`M${x} 47.6V64.9`} stroke="#5f5c55" strokeWidth=".6" /> : <path d={`M${x} 50.4V62.1`} stroke="#b5b2a9" strokeWidth=".35" />)}
              <circle className="pass__hole" cx={cx} cy={STRIP.y} r={r} fill={url("hole")} />
              <path d={`M${round(cx - r * 0.8)} ${round(STRIP.y + r * 0.55)}A${r} ${r} 0 0 0 ${round(cx + r * 0.8)} ${round(STRIP.y + r * 0.55)}`} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".35" />
              {current && i === count - 1 && <circle className="pass__this-month" cx={cx} cy={STRIP.y} r={round(r + 1.15)} fill="none" stroke="#2443d6" strokeWidth=".8" />}
            </g>
          );
        })}
        <rect x="11.5" y="78" width="122" height="57.5" rx="5" fill="#000" fillOpacity=".03" />
        <rect x="13.3" y="79.8" width="118.4" height="53.9" rx="3.6" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth=".4" strokeDasharray="1.6 1.2" />
        {SOCKETS.map(([x, y], i) =>
          found.includes(findKeys[i]) ? (
            <g key={`${x} ${y}`} className="pass__socket" data-found="">
              <circle cx={x + 0.5} cy={y + 1} r="10.6" fill="#000" fillOpacity=".24" filter={url("soft")} />
              <circle cx={x} cy={y} r="10.6" fill={url("gold")} />
              <circle cx={x} cy={y} r="9.3" fill="#f8f6f0" />
              <circle cx={x} cy={y} r="9.3" fill="none" stroke="#000" strokeOpacity=".14" strokeWidth=".35" />
            </g>
          ) : (
            <g key={`${x} ${y}`} className="pass__socket">
              <circle cx={x} cy={y} r="10.5" fill={url("well")} />
              <circle cx={x} cy={y} r="10.5" fill="none" stroke="#99968d" strokeWidth=".55" strokeDasharray="1.9 1.3" />
              <path d={`M${round(x - 8.6)} ${y + 6}A10.5 10.5 0 0 0 ${round(x + 8.6)} ${y + 6}`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth=".4" />
              <circle cx={x} cy={y} r=".95" fill="#3a3732" />
              <circle cx={round(x - 0.28)} cy={round(y - 0.3)} r=".32" fill="#fff" fillOpacity=".55" />
            </g>
          ),
        )}
        <rect x="1.4" y="1.4" width="142.2" height="142.2" rx="6.6" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth=".35" />
        <rect x="1.8" y="1.8" width="141.4" height="141.4" rx="6.2" fill="none" stroke="#000" strokeOpacity=".05" strokeWidth=".35" />
      </svg>
      <i className="pass__slot" />
      <span className="pass__span">
        <span>{from}</span>
        <span>{to}</span>
      </span>
      <span className="pass__board">
        {SOCKETS.map(([x, y], i) => (
          <i key={i} data-socket={findKeys[i]} style={{ left: `${x / 10}em`, top: `${y / 10}em` }}>
            {found.includes(findKeys[i]) && <ObjectArt kind={findKeys[i]} />}
          </i>
        ))}
      </span>
    </span>
  );
}

/** A pass's description (its back, for assistive technology): its dates, and how many of the seven the visit has found. */
export function PassBackNote({ id, from, to }: { id: string; from: string; to: string }) {
  const { found } = useVisit();
  return (
    <span id={id} hidden>
      {passBackNote(from, to, found.length)}
    </span>
  );
}

/** With all seven found, the pass wears them, pinned to its band like enamel pins: three over four, in their order. */
export function PassPins() {
  const { found } = useVisit();
  if (found.length < findKeys.length) return null;
  return (
    <span className="pass__pins" aria-hidden="true">
      {findKeys.map((key, k) => (
        <i key={key} style={{ "--k": k } as CSSProperties}>
          <ObjectArt kind={key} />
        </i>
      ))}
    </span>
  );
}
