"use client";

import { useId, useState } from "react";
import { flipFlag } from "@/components/parts/visit";

/*
 * The flag, beside Decisions on BNP Paribas's Role story (calm climb, board 6, run 35): a bat-handle toggle switch on a
 * brushed steel plate, beside a strip cut from the plotter sheet with both paths drawn on it. Up, where it rests, feeds
 * live pricing along today's path, through the data file drawn dashed (no longer reliably there). Thrown down, the ink
 * leaves that branch and runs the new path, through the cache. The whole plate is one switch, named by the new path and
 * described by its state; each throw is read out and counts on the visit's receipt. Styles in role-story-objects.css.
 */

/** The strip's millimetres to the drawing's units. */
const K = 2.9;
const BRANCH = { up: "M34 40C46 40 46 22 58 22H124C136 22 138 40 150 40", down: "M34 40C46 40 46 58 58 58H124C136 58 138 40 150 40" };
const COMMON = "M12 40H34M150 40H168";
const PAPER = "M0 0H180V63Q174 73 165.5 80H0Z";
const HEX = Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k + Math.PI / 6;
  return `${(Math.cos(a) * 21).toFixed(2)},${(Math.sin(a) * 21).toFixed(2)}`;
}).join(" ");

function Screw({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="7.4" fill="#000" opacity=".28" filter="url(#pl-soft)" transform="translate(1.2 1.6)" />
      <circle r="6.6" fill="url(#fs-dome)" stroke="#5a5f65" strokeWidth=".7" />
      <path d="M-5 0H5" transform={`rotate(${turn})`} stroke="#4a4e54" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-5 .9H5" transform={`rotate(${turn})`} stroke="#fff" strokeOpacity=".7" strokeWidth=".6" />
    </g>
  );
}

/** The plate, its own drawing so a phone can set it larger than the strip beside it. */
function Plate() {
  return (
    <svg className="fs__art fs__art--plate" viewBox="0 40 170 250" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fs-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f5f6" />
          <stop offset=".35" stopColor="#c9ccd0" />
          <stop offset=".7" stopColor="#dfe1e4" />
          <stop offset="1" stopColor="#9ea3a8" />
        </linearGradient>
        <linearGradient id="fs-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f6f7" />
          <stop offset=".3" stopColor="#d5d8db" />
          <stop offset=".85" stopColor="#b8bcc1" />
          <stop offset="1" stopColor="#8a8f95" />
        </linearGradient>
        <radialGradient id="fs-dome" cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".25" stopColor="#e3e5e8" />
          <stop offset=".7" stopColor="#8f949a" />
          <stop offset="1" stopColor="#4e5258" />
        </radialGradient>
        <linearGradient id="fs-bat" x1="0" x2="1">
          <stop offset="0" stopColor="#6d7278" />
          <stop offset=".3" stopColor="#fbfbfc" />
          <stop offset=".55" stopColor="#b9bdc2" />
          <stop offset="1" stopColor="#5d6268" />
        </linearGradient>
        <filter id="fs-blur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <g className="fs__plate">
        <rect className="fs__cast" x="26" y="74" width="122" height="196" rx="10" filter="url(#fs-blur)" transform="translate(7 10)" />
        <rect className="fs__contact" x="20" y="64" width="122" height="196" rx="10" filter="url(#pl-soft)" transform="translate(1 2)" />
        <rect x="18" y="60" width="122" height="196" rx="10" fill="url(#fs-plate)" stroke="#6c7177" strokeWidth="1" />
        <rect x="18" y="60" width="122" height="196" rx="10" filter="url(#pl-fibre)" opacity=".5" />
        <path d="M27 61.5H131" stroke="#fff" strokeWidth="1.4" strokeOpacity=".9" />
        <path d="M19.5 70V246" stroke="#fff" strokeWidth="1.2" strokeOpacity=".7" />
        <path d="M30 254.5H128" stroke="#5b6066" strokeWidth="1.2" strokeOpacity=".6" />
        <Screw x={79} y={80} turn={28} />
        <Screw x={79} y={236} turn={-40} />
        {/* Engraved: a bar above the lever's throw, a dot below it. */}
        <path d="M70 108H88" stroke="#3e4248" strokeWidth="2" strokeLinecap="round" />
        <path d="M70 109.4H88" stroke="#fff" strokeOpacity=".8" strokeWidth=".7" />
        <circle cx="79" cy="207" r="3" fill="#3e4248" />
        <circle cx="79.4" cy="207.8" r="3" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".6" />
        <g transform="translate(79 158)">
          {/* The nut, the bushing and the lever: a tapered shaft that flips through upright, and its ball at the tip. */}
          <polygon points={HEX} fill="#000" opacity=".3" filter="url(#pl-soft)" transform="translate(2 3)" />
          <polygon points={HEX} fill="url(#fs-beam)" stroke="#55595f" strokeWidth=".9" />
          <polygon points={HEX} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".8" transform="scale(.9)" />
          <circle r="13.5" fill="url(#fs-bat)" stroke="#4b4f55" strokeWidth=".9" />
          <circle r="8.4" fill="#1a1c1f" />
          <circle r="8.4" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".8" transform="translate(.6 .8)" />
          <g transform="translate(9 11)" filter="url(#fs-blur)" opacity=".45" fill="#14110c">
            <path className="fs__flip" d="M-6 0L-4.2 -52L4.2 -52L6 0Z" />
            <circle className="fs__tip" r="8" />
          </g>
          <path className="fs__flip" d="M-6.2 0L-4.6 -53H4.6L6.2 0Z" fill="url(#fs-bat)" stroke="#3d4146" strokeWidth=".9" />
          <path className="fs__flip" d="M-3.4 -4L-2.6 -50" stroke="#fff" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round" />
          <g className="fs__tip">
            <circle r="8.4" fill="url(#fs-dome)" stroke="#3d4146" strokeWidth=".9" />
            <ellipse cx="-2.8" cy="-3.1" rx="3" ry="2.2" fill="#fff" opacity=".9" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** The strip with both paths. */
function Paths() {
  return (
    <svg className="fs__art fs__art--strip" viewBox="170 20 530 260" aria-hidden="true" focusable="false">
      <g className="fs__strip">
        <g transform={`translate(176 34) rotate(.5) scale(${K})`}>
          <rect className="fs__cast" x="1.5" y="2.6" width="180" height="80" filter="url(#pl-soft)" />
          <rect className="fs__contact" x=".2" y=".5" width="180" height="80" filter="url(#pl-soft)" />
          <path d={PAPER} fill="#f7f5ee" />
          <path d={PAPER} filter="url(#pl-grain)" opacity=".26" />
          <path d={PAPER} filter="url(#pl-fibre)" opacity=".1" />
          <rect x="9" y="9" width="162" height="60" fill="url(#pl-grid)" />
          <rect x="9" y="9" width="162" height="60" fill="url(#pl-grid25)" />
          <rect x="9" y="9" width="162" height="60" fill="none" stroke="#2f8a6a" strokeOpacity=".34" strokeWidth=".25" />
          <path d="M180 59Q172 71 163 80L167 80Q174 72 180 64Z" fill="#000" opacity=".1" filter="url(#pl-soft)" />
          <path d="M180 63Q174 73 165.5 80Q169.4 71.6 171.6 67.4Q175.6 65.2 180 63Z" fill="url(#pl-curl)" />
          <path d="M0 .25H180" stroke="#fff" strokeOpacity=".85" strokeWidth=".5" />
          <g className="fs__pencil" fill="none" stroke="#8b8a82" strokeWidth=".42" strokeLinecap="round">
            <path d={COMMON} />
            <path d={BRANCH.up} />
            <path d={BRANCH.down} />
            {/* The data file, no longer reliably there: drawn dashed on today's path. */}
            <g transform="translate(87 16.5)" strokeDasharray="1 .8">
              <path d="M0 0H6.2L9 2.8V11H0Z" fill="#f7f5ee" />
              <path d="M6.2 0V2.8H9" />
            </g>
            {/* The cache, a drum on the new path. */}
            <g transform="translate(91 58)">
              <path d="M-5 -4V4A5 1.8 0 0 0 5 4V-4" fill="#f7f5ee" />
              <ellipse cy="-4" rx="5" ry="1.8" fill="#f7f5ee" />
              <path d="M-5 0A5 1.8 0 0 0 5 0" />
            </g>
          </g>
          <g className="fs__ink" fill="none" stroke="#0b6a45" strokeWidth=".85" strokeLinecap="round" filter="url(#pl-ink)">
            <path d={COMMON} />
            <path className="fs__branch fs__branch--up" d={BRANCH.up} />
            <path className="fs__branch fs__branch--down" d={BRANCH.down} />
          </g>
          <circle cx="12" cy="40" r="1.7" fill="#0b6a45" />
          <circle cx="168" cy="40" r="2.2" fill="#f7f5ee" stroke="#0b6a45" strokeWidth=".7" />
          <circle cx="168" cy="40" r=".8" fill="#0b6a45" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Off by default, as it shipped. One button, the plate itself: Space and Enter throw it, as a press does; with reduced
 * motion the lever and the ink change without moving. Without script it is the still figure, drawn off.
 */
export function FlagSwitch({ live, toggled, state, on: onState, said }: { live: string; toggled: string; state: string; on: string; said: { on: string; off: string } }) {
  const id = useId();
  const [on, setOn] = useState(false);
  const [status, setStatus] = useState("");
  const flip = () => {
    const next = !on;
    setOn(next);
    setStatus(next ? said.on : said.off);
    flipFlag();
  };
  return (
    <div className="fs__obj" data-on={on ? "" : undefined}>
      <div className="fs__plateBox">
        <Plate />
        <button type="button" role="switch" className="fs__switch" aria-checked={on} aria-labelledby={`${id}-name`} aria-describedby={`${id}-state`} onClick={flip} />
        <span className="fs__state" id={`${id}-state`}>
          {on ? onState : state}
        </span>
      </div>
      <div className="fs__stripBox">
        <Paths />
        <span className="fs__lab fs__lab--live" aria-hidden="true">
          {live}
        </span>
        <span className="fs__lab fs__lab--new" id={`${id}-name`}>
          {toggled}
        </span>
      </div>
      <span className="sr-only" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
