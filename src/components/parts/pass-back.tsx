"use client";

import { useSyncExternalStore } from "react";
import { passBackNote, punchedYears } from "@/content/stretch/staff-pass";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
 * A staff pass's drawn back (DESIGN.md "The staff pass"): the employer's colour along the top, where the slot is cut; and
 * a punch card of the months of the role (PunchCard). The flat pass shows it when turned, and the 3D card prints it
 * (lanyard/face.ts).
 * It is drawn once the page has hydrated, in the visitor's own month: nothing turns the pass before then, so the page's
 * first load carries none of it (about 1.5 KB brotli on the homepage, scripts/verify-release.mjs "First-load budgets").
 */
export function PassBack({ id, from, to, field, current }: { id: string; from: string; to: string; field: string; current: boolean }) {
  const now = useSyncExternalStore(unchanging, thisMonth, () => null);
  // One element, empty and then drawn: it takes the pass's presses from the first (lanyard.ts), so it is never replaced.
  return (
    <span className="pass__back" aria-hidden="true">
      {now !== null && <PunchCard id={id} from={from} to={to} field={field} first={monthOf(from)} last={current ? now : monthOf(to)} current={current} />}
    </span>
  );
}

/** The punch card's grid, in the art's units: its columns' middles, the ground it is centred on, and its rows' step. */
const CARD = { left: 40.4, pitch: 8.2, top: 43.5, bottom: 119.5, head: 9.5, step: 17, hole: 2.75 };
const column = (month: number) => round(CARD.left + CARD.pitch * month);

/**
 * A pass's back, a punch card: the employer's colour, where the slot is cut, and a magnetic stripe; under them the
 * months of the year head twelve columns, and each year of the role is a row with its year at its left: a hole punched
 * through for a month worked, a printed dot for one that was not, and this month ringed in the pass's colour while the
 * role is current. The role's two dates are printed at the foot. One row or five, the grid sits centred between the two.
 */
function PunchCard({ id, from, to, field, first, last, current }: { id: string; from: string; to: string; field: string; first: number | null; last: number | null; current: boolean }) {
  const years = first === null || last === null ? [] : punchedYears(first, last);
  const step = Math.min(CARD.step, (CARD.bottom - CARD.top - CARD.head) / Math.max(1, years.length));
  const head = (CARD.top + CARD.bottom - CARD.head - step * years.length) / 2 + CARD.head / 2;
  const row = (index: number) => round(head + CARD.head / 2 + step * (index + 0.5));
  const url = (name: string) => `url(#${id}-${name})`;
  const r = CARD.hole;
  return (
    <>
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
          <linearGradient id={`${id}-hole`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c0b0a" />
            <stop offset=".35" stopColor="#24211e" />
            <stop offset="1" stopColor="#35312d" />
          </linearGradient>
        </defs>
        <rect width="145" height="23.5" fill={field} />
        <rect width="145" height="23.5" fill={url("lines")} />
        <rect width="145" height="23.5" fill={url("sheen")} />
        <rect y="23.2" width="145" height=".4" fill="#000" fillOpacity=".12" />
        <rect x="57.3" y="8.3" width="30.4" height="9.4" rx="4.7" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth=".7" />
        <rect y="28.5" width="145" height="11.5" fill={url("stripe")} />
        <rect y="28.5" width="145" height=".45" fill="#fff" fillOpacity=".1" />
        {years.map(({ year, worked }, index) => (
          <g key={year} className="pass__year" data-year={year}>
            <path d={`M11.5 ${round(row(index) - step / 2)}H133.5`} stroke="#000" strokeOpacity=".13" strokeWidth=".4" />
            {worked.map((was, month) => {
              const cx = column(month);
              const cy = row(index);
              if (!was) return <circle key={month} className="pass__blank" cx={cx} cy={cy} r=".75" fill="#a19e95" />;
              return (
                <g key={month}>
                  <circle cx={cx} cy={round(cy + 0.45)} r={r} fill="#fff" />
                  <circle className="pass__hole" cx={cx} cy={cy} r={r} fill={url("hole")} />
                  {current && year * 12 + month === last && <circle className="pass__this-month" cx={cx} cy={cy} r={r + 1.7} fill="none" stroke={field} strokeWidth="1.1" />}
                </g>
              );
            })}
          </g>
        ))}
        <path d="M11.5 122.4H133.5" stroke="#000" strokeOpacity=".13" strokeWidth=".4" />
        <rect x="1.4" y="1.4" width="142.2" height="142.2" rx="6.6" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth=".35" />
        <rect x="1.8" y="1.8" width="141.4" height="141.4" rx="6.2" fill="none" stroke="#000" strokeOpacity=".05" strokeWidth=".35" />
      </svg>
      <i className="pass__slot" />
      <span className="pass__punch">
        {MONTHS.map((month, index) => (
          <b key={month} style={{ left: `${column(index) / 10}em`, top: `${round(head) / 10}em` }}>
            <span>{month[0]}</span>
          </b>
        ))}
        {years.map(({ year }, index) => (
          <em key={year} style={{ top: `${row(index) / 10}em` }}>
            <span>{year}</span>
          </em>
        ))}
      </span>
      <span className="pass__span pass__span--foot">
        <span>{from}</span>
        <span>{to}</span>
      </span>
    </>
  );
}

/** A pass's description (its back, for assistive technology): its dates. */
export function PassBackNote({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <span id={id} hidden>
      {passBackNote(from, to)}
    </span>
  );
}
