import type { ReactNode } from "react";
import { Hand } from "@/components/site/hand";
import { passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * The drawn parts of Joveen's lightbox (calm climb, crafted objects), all the server's, so its script carries none of
 * them: the aluminium frame in four mitred lengths, its cord, what is written on the glass, the grease pencil's ring and
 * the tape it writes on, the curl the films go round into, and the box's back, open on its lamp and its three trays.
 * The films are painted (film-ink.ts), the box is worked in lightbox.tsx, and its sizes are lightbox.css's.
 */

const { joveen } = workPictures;

/** The filters the lightbox's drawings share: waxy pencil, brushed metal and its grain. */
export function LightboxDefs() {
  return (
    <svg className="lb-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* Grease pencil: a waxy line that skips on what it is drawn on. */}
        <filter id="lb-grease" x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="8" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="1.5" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="2" result="wax" />
          <feColorMatrix in="wax" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.5 2.2" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        {/* A film's back, wound round: one window's light down it, and the glass's along its near side. */}
        <linearGradient id="lb-coil">
          {(
            [
              [0, "#060607"],
              [0.08, "#1b1b1f"],
              [0.2, "#4a4a52"],
              [0.27, "#8e8e98"],
              [0.32, "#56565f"],
              [0.5, "#26262b"],
              [0.74, "#111113"],
              [0.9, "#2c2a2c"],
              [1, "#0a0a0b"],
            ] as const
          ).map(([offset, colour]) => (
            <stop key={offset} offset={offset} stopColor={colour} />
          ))}
        </linearGradient>
        {/* Brushed along its length: fine streaks, light and dark. */}
        <filter id="lb-brush" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".006 1.1" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .11  0 0 0 0 .13  0 0 0 -2.4 1.36" />
        </filter>
        <filter id="lb-brush-up" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1 .006" numOctaves="3" seed="9" />
          <feColorMatrix values="0 0 0 0 .1  0 0 0 0 .11  0 0 0 0 .13  0 0 0 -2.4 1.36" />
        </filter>
      </defs>
    </svg>
  );
}

/** The box itself: its near side and feet, and the frame's four lengths, each with its own light, mitred at the corners. */
export function LightboxFrame() {
  return (
    <span className="lb__box" aria-hidden="true">
      <i className="lb__foot lb__foot--a" />
      <i className="lb__foot lb__foot--b" />
      <i className="lb__side" />
      {(["top", "left", "right", "foot"] as const).map((rail) => (
        <i key={rail} className={`lb__rail lb__rail--${rail}`}>
          <svg width="100%" height="100%" aria-hidden="true" focusable="false">
            <rect width="100%" height="100%" filter={`url(#lb-brush${rail === "left" || rail === "right" ? "-up" : ""})`} />
          </svg>
        </i>
      ))}
      <i className="lb__bevel" />
    </span>
  );
}

/** The cord, out of the box's top edge and away along the ground, above the films. */
export function LightboxCord() {
  const run = "M20 50C20 32 22 20 40 14C70 4 110 22 170 20C260 17 330 8 440 12C640 19 800 10 1000 13S1500 14 2400 12";
  return (
    <svg className="lb__cord" viewBox="0 0 2400 60" aria-hidden="true" focusable="false">
      <path d={run} transform="translate(3 6)" className="lb__cord-shade" />
      <path d={run} className="lb__cord-run" />
      <path d={run} transform="translate(-.7 -1.2)" className="lb__cord-light" />
      <rect x="14.5" y="34" width="11" height="20" rx="3" className="lb__cord-boot" />
      <path d="M15.5 39h9M15.5 43h9M15.5 47h9" stroke="#000" strokeOpacity=".6" strokeWidth="1.2" />
    </svg>
  );
}

/** "Before" and "After", in black pencil on the glass over each film. */
export function GlassWords() {
  const { before, after } = joveen.latency;
  return (
    <>
      {[before.name, after.name].map((word, k) => (
        <svg key={word} className={`lb__word lb__word--${k}`} viewBox="0 0 90 34" aria-hidden="true" focusable="false">
          <g filter="url(#lb-grease)" stroke="#26262b" strokeWidth="2">
            <Hand text={word} x={5} y={25} size={11} rotate={-2.5} seed={k + 3} />
          </g>
        </svg>
      ))}
    </>
  );
}

/** The ring round the sixth frame, drawn from the top, clockwise, and a little past where it began. */
export function PencilRing() {
  return (
    <svg viewBox="-120 -90 240 180" aria-hidden="true" focusable="false">
      <g filter="url(#lb-grease)" stroke="#d23a18" fill="none" strokeLinecap="round">
        <path d="M2 -73C58 -76 105 -52 106 -8C107 44 62 72 -2 73C-66 74 -107 46 -106 -4C-105 -46 -62 -70 -1 -67" strokeWidth="4.6" />
        <path d="M-58 -62C-34 -70 -14 -72 3 -71" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** The editor's tape stuck to the film under the sixth frame. */
export function FilmTape() {
  return (
    <svg className="lb__tape" viewBox="0 0 176 40" aria-hidden="true" focusable="false">
      <path d="M2 4L5 1.5L8 4L11 1.5L14 3.5L172 1L170 6L174 10L170.5 15L174 20L171 25L174.5 30L172 37L9 39L5 35L7.5 30L3.5 25L6.5 20L3 14L5.5 9Z" fill="#000" opacity=".28" transform="translate(1.5 2.5)" />
      <path d="M2 4L5 1.5L8 4L11 1.5L14 3.5L172 1L170 6L174 10L170.5 15L174 20L171 25L174.5 30L172 37L9 39L5 35L7.5 30L3.5 25L6.5 20L3 14L5.5 9Z" fill="#f3ead0" />
      <path d="M8 4.5L171 2" stroke="#fff" strokeOpacity=".8" strokeWidth="1" />
      <path d="M9 13.5H171M9 22H171M9 30.5H171" stroke="#b39a5e" strokeOpacity=".16" strokeWidth=".8" />
    </svg>
  );
}

/** The headline, in red pencil on the tape: "page load −40%". */
export function TapeWords() {
  const { label, value } = passRecords.joveen.headline;
  return (
    <svg viewBox="0 0 176 40" aria-hidden="true" focusable="false">
      <g filter="url(#lb-grease)" stroke="#c22f10" strokeWidth="2.2">
        <Hand text={`${label} ${value}`} x={13} y={27} size={11.2} rotate={-1} seed={6} />
      </g>
    </svg>
  );
}

/** The curl a film goes round into past the box's edge, seen from a little in front: its back, its holes, its coiled end. */
export function FilmCurl() {
  const holes = Array.from({ length: 5 }, (_, k) => {
    // Round the curl, the holes crowd together towards either side.
    const from = -Math.cos(((k + 0.22) / 5) * Math.PI);
    const to = -Math.cos(((k + 0.78) / 5) * Math.PI);
    return { x: 50 + from * 49, w: (to - from) * 49 };
  });
  const bow = (x: number) => 7 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 50) ** 2));
  return (
    <svg className="lb__coil" viewBox="0 0 100 184" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 8A50 7 0 0 1 100 8V174A50 8 0 0 1 0 174Z" fill="url(#lb-coil)" />
      {holes.map(({ x, w }) => (
        <g key={x} fill="#050506" stroke="#fff" strokeOpacity=".22" strokeWidth=".8">
          <rect x={x} y={18 - bow(x + w / 2)} width={w} height="10.5" rx="1.6" />
          <rect x={x} y={157 - bow(x + w / 2) + 7} width={w} height="10.5" rx="1.6" />
        </g>
      ))}
      <path d="M0 8A50 7 0 0 1 100 8" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
      <ellipse cx="50" cy="174" rx="50" ry="8" fill="#09090b" />
      <g fill="none" stroke="#8d8a92" strokeWidth=".9">
        {[49, 41, 33.5, 26.5, 20].map((r, k) => (
          <ellipse key={r} cx={50 + k * 0.8} cy="174" rx={r} ry={r * 0.16} strokeOpacity={0.75 - k * 0.11} />
        ))}
      </g>
      <ellipse cx="53" cy="174" rx="15" ry="2.3" fill="#000" />
    </svg>
  );
}

/* ---- The back: its plate off, and the box open ---- */

/** Where the request goes down through all three trays, in a tray's own units: 480 across, 100 high. */
const DOWN = 326;

/** The lamp in its holders, and its wiring: out of the cord's gland, to the starter, and to the tube's two ends. */
function Lamp() {
  return (
    <svg className="lb__lamp-tube" viewBox="0 0 860 74" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lb-tube" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe9f2" />
          <stop offset=".25" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#fbfdff" />
          <stop offset="1" stopColor="#c9d6e2" />
        </linearGradient>
        <linearGradient id="lb-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d9197" />
          <stop offset=".24" stopColor="#f7f8f9" />
          <stop offset=".6" stopColor="#b1b5ba" />
          <stop offset="1" stopColor="#5f6369" />
        </linearGradient>
        <linearGradient id="lb-starter" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f7379" />
          <stop offset=".3" stopColor="#eceef0" />
          <stop offset="1" stopColor="#7b7f85" />
        </linearGradient>
      </defs>
      {/* The wires behind it: live, neutral and earth. */}
      <g fill="none" strokeWidth="3.4" strokeLinecap="round">
        <path d="M96 0C96 16 60 8 40 14C22 20 20 30 22 40" stroke="#7a4a22" />
        <path d="M104 0C104 20 150 8 240 9S640 13 780 8C826 7 842 18 839 40" stroke="#2b5fae" />
        <path d="M112 0C112 14 122 13 128 13" stroke="#2f8f4e" />
      </g>
      <g fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1">
        <path d="M95.4 0C95 15 60 7 40 13C22 19 19 30 21 40" />
        <path d="M103 0C103 19 150 7 240 8S640 12 780 7C826 6 841 17 838 40" />
      </g>
      <circle cx="131" cy="13" r="5" fill="#c9ccd0" stroke="#55585d" />
      <path d="M128.5 10.5l5 5" stroke="#55585d" strokeWidth="1.4" />
      {/* The tube, its frosted ends, its caps and its two holders. */}
      <rect x="44" y="37" width="772" height="30" rx="4" className="lb__tube-glow" />
      <rect x="40" y="36" width="780" height="28" rx="5" fill="url(#lb-tube)" className="lb__tube" />
      {[40, 784].map((x) => (
        <rect key={x} x={x} y="36" width="36" height="28" rx="3" fill="#8f8a86" opacity=".28" />
      ))}
      {[
        [26, 8],
        [810, 828],
      ].map(([cap, holder]) => (
        <g key={cap}>
          <rect x={cap} y="35" width="24" height="30" rx="3" fill="url(#lb-cap)" stroke="#4b4e53" strokeWidth=".8" />
          <path d={`M${cap + 12} 36V64`} stroke="#4b4e53" strokeOpacity=".5" />
          <path d={`M${holder} 28H${holder + 24}V66Q${holder + 24} 72 ${holder + 18} 72H${holder + 6}Q${holder} 72 ${holder} 66Z`} fill="#f3f2ee" stroke="#8b8a86" strokeWidth="1" />
          <circle cx={holder + 12} cy="50" r="6" fill="#d8d6d0" stroke="#9b9994" />
        </g>
      ))}
    </svg>
  );
}

/** Something behind smoked glass, with the light on or off. */
function Tile({ x, y, w, h, lit, children }: { x: number; y: number; w: number; h: number; lit: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {lit && <rect x="-5" y="-5" width={w + 10} height={h + 10} rx="8" fill="#fff6dc" opacity=".16" />}
      {lit && <rect x="-2.5" y="-2.5" width={w + 5} height={h + 5} rx="6" fill="#fff6dc" opacity=".3" />}
      <rect width={w} height={h} rx="4" fill={lit ? "#fffaf0" : "#34363c"} stroke={lit ? "#fff" : "#60636b"} strokeWidth="1" />
      {!lit && <path d={`M3 1.5H${w - 3}`} stroke="#fff" strokeOpacity=".2" />}
      <g fill="none" stroke={lit ? "#33363d" : "#767a83"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </g>
  );
}

/** React: a page in its parts. What it needs first is lit; the rest waits, dark, for its turn. */
function PageParts() {
  return (
    <>
      <Tile x={8} y={6} w={76} h={40} lit>
        <path d="M11 13H29M11 21H45M11 29H38" />
        <circle cx="62" cy="20" r="6.5" />
      </Tile>
      <Tile x={96} y={6} w={120} h={40} lit>
        <path d="M12 20H30M42 20H60M72 20H90M12 29H24M42 29H54" />
        <path d="M102 15l4 4 4-4" />
      </Tile>
      <Tile x={228} y={6} w={196} h={40} lit>
        <path d="M12 13H62M12 21H50" />
        <rect x="12" y="27" width="34" height="8" rx="4" fill="#33363d" />
        <path d="M106 34L128 13L146 28L158 19L184 34" />
        <circle cx="170" cy="11" r="3.5" />
      </Tile>
      <Tile x={436} y={6} w={36} h={40} lit>
        <path d="M8 12H12L16 25H27L30 16H14" />
        <path d="M17 31v.1M26 31v.1" strokeWidth="4" />
      </Tile>
      {[8, 88, 168].map((x) => (
        <Tile key={x} x={x} y={56} w={70} h={40} lit={false}>
          <path d="M10 26L22 14L32 22L40 16L60 28M10 33H36" />
        </Tile>
      ))}
      <Tile x={248} y={56} w={62} h={40} lit={false}>
        <path d="M10 13H50M10 21H44M10 29H32" />
      </Tile>
      <Tile x={342} y={56} w={62} h={40} lit={false}>
        <path d="M12 23l5-9 5 9M34 23l5-9 5 9M10 31H50" />
      </Tile>
      <Tile x={414} y={56} w={58} h={40} lit={false}>
        <rect x="10" y="12" width="38" height="16" rx="3" />
        <path d="M16 20H30" />
      </Tile>
    </>
  );
}

/** A plug-in module standing in its socket: the old kind in brown bakelite, the new one in bright metal with its lamp lit. */
function Module({ x, kind }: { x: number; kind: "old" | "new" }) {
  const fresh = kind === "new";
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="2" y="14" width="48" height="76" rx="3" fill="#000" opacity=".45" />
      <rect y="10" width="48" height="76" rx="3" fill={fresh ? "url(#lb-module)" : "url(#lb-bakelite)"} stroke={fresh ? "#f4f5f6" : "#b18a5e"} strokeWidth="1" />
      <path d="M2.5 12H45.5" stroke="#fff" strokeOpacity={fresh ? 0.95 : 0.4} strokeWidth="1.2" />
      {fresh ? (
        <>
          <path d="M9 40H39M9 47H39M9 54H39M9 61H39M9 68H39" stroke="#3b3f45" strokeOpacity=".75" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="37" cy="23" r="7.5" fill="#5bf09a" opacity=".3" />
          <circle cx="37" cy="23" r="4" fill="#37d97c" stroke="#0f6b37" strokeWidth=".8" />
          <path d="M9 20H23M9 26H19" stroke="#3b3f45" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="8" y="18" width="32" height="18" rx="2" fill="#e6d8b8" />
          <path d="M12 24H30M12 30H25" stroke="#5c4327" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="15" cy="57" r="8" fill="#3f2a17" stroke="#c09a6c" strokeOpacity=".7" />
          <circle cx="34" cy="57" r="8" fill="#3f2a17" stroke="#c09a6c" strokeOpacity=".7" />
          <path d="M11 57H19M34 53V61" stroke="#c09a6c" strokeWidth="1.8" />
        </>
      )}
    </g>
  );
}

/** PHP to Spring Boot: three modules still the old kind, four changed over, and the next on its way into its socket. */
function ModuleRack() {
  const at = (k: number) => 10 + k * 58.5;
  return (
    <>
      <defs>
        <linearGradient id="lb-module" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfbfc" />
          <stop offset=".45" stopColor="#cfd2d6" />
          <stop offset="1" stopColor="#9ca0a6" />
        </linearGradient>
        <linearGradient id="lb-bakelite" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6138" />
          <stop offset=".5" stopColor="#6b4726" />
          <stop offset="1" stopColor="#4a2f18" />
        </linearGradient>
      </defs>
      {/* The rail of sockets under them all. */}
      <rect x="2" y="84" width="476" height="13" rx="2" fill="#0c0d0f" stroke="#565961" />
      {[0, 1, 2].map((k) => (
        <Module key={k} x={at(k)} kind="old" />
      ))}
      {[4, 5, 6, 7].map((k) => (
        <Module key={k} x={at(k)} kind="new" />
      ))}
      {/* The empty socket, its holes showing, and the module over it with its pins out. */}
      <rect x={at(3) - 2} y="58" width="52" height="34" rx="2" fill="#08090a" stroke="#7b7f87" strokeWidth="1.2" />
      {Array.from({ length: 10 }, (_, k) => (
        <circle key={k} cx={at(3) + 6 + (k % 5) * 9} cy={k < 5 ? 69 : 81} r="2.4" fill="#c9974a" stroke="#f3d08c" strokeWidth=".7" />
      ))}
      <g className="lb__lifted">
        <g transform={`translate(${at(3) + 5} -29) rotate(7 24 48)`}>
          {Array.from({ length: 5 }, (_, k) => (
            <rect key={k} x={5 + k * 9} y="84" width="3" height="11" rx="1" fill="#f0cb83" />
          ))}
          <Module x={0} kind="new" />
        </g>
      </g>
    </>
  );
}

/** MySQL: a drawer of rows, one behind the next, with the index's tabs standing up from it. One tab leads to one row. */
function IndexDrawer() {
  const rows = 6;
  const found = 2;
  return (
    <>
      {Array.from({ length: rows }, (_, k) => {
        const y = 27 + k * 11.5;
        const hit = k === found;
        const tab = [52, 138, DOWN, 226, 410, 88][k];
        const inset = (rows - 1 - k) * 2.2;
        const fill = hit ? "#fffaf0" : "#cfc8b4";
        return (
          <g key={k} transform={hit ? "translate(0 -5)" : undefined}>
            {hit && <rect x={inset + 4} y={y - 4} width={472 - inset * 2} height="20" rx="4" fill="#fff6dc" opacity=".35" />}
            <path
              d={`M${inset + 6} ${y}H${tab - 26}L${tab - 21} ${y - 13}H${tab + 21}L${tab + 26} ${y}H${474 - inset}V${y + 16}H${inset + 6}Z`}
              fill={fill}
              stroke={hit ? "#d23a18" : "#837b66"}
              strokeWidth={hit ? 1.6 : 0.9}
            />
            <path d={`M${tab - 13} ${y - 6.5}H${tab + 13}`} stroke={hit ? "#d23a18" : "#6d6653"} strokeWidth="2.4" strokeLinecap="round" />
            {/* A row's own fields. */}
            {[18, 92, 206, 300, 392].map((x, f) => (
              <path key={x} d={`M${x} ${y + 6}h${[42, 78, 52, 60, 48][f]}`} stroke={hit ? "#2a2c31" : "#8f876f"} strokeWidth={hit ? 2.8 : 2} strokeLinecap="round" />
            ))}
          </g>
        );
      })}
      <path d="M0 91H480V99Q480 100 479 100H1Q0 100 0 99Z" fill="url(#lb-module)" />
      <rect x="212" y="93" width="56" height="4" rx="2" fill="#3b3f45" opacity=".7" />
    </>
  );
}

/** The request's own wire, in red, from the page down to its row: each tray has its length of it, and where it plugs in. What runs on past a tray's foot is behind the next. */
const WIRE = [
  { run: `M${DOWN} 50V210`, plug: 44 },
  { run: `M${DOWN} -9V6M${DOWN} 97V210`, plug: 3 },
  { run: `M${DOWN} -9V28`, plug: 25 },
];
const TRAYS = [PageParts, ModuleRack, IndexDrawer];

/**
 * The back: the lightbox turned over with its plate off, so you look into it, "Under the shop window.": the lamp and its
 * wiring, and three trays across it, a request's way down through the site: React, PHP to Spring Boot and MySQL.
 */
export function LightboxBack() {
  const { back } = joveen;
  return (
    <div className="lb lb--back">
      <span className="lb__cast" aria-hidden="true" />
      <span className="lb__glow" aria-hidden="true" />
      <LightboxFrame />
      <div className="lb__inside" role="img" aria-label={back.description}>
        <div aria-hidden="true">
          <p className="lb__title">{back.heading}</p>
          <Lamp />
          {back.bands.map((band, index) => {
            const Inside = TRAYS[index];
            return (
              <div key={band} className="lb__tray">
                <span className="lb__label">{band}</span>
                <svg viewBox="0 0 480 100" focusable="false">
                  <Inside />
                  <path d={WIRE[index].run} className="lb__request-shade" />
                  <path d={WIRE[index].run} className="lb__request" />
                  {/* On a phone a tray's label stands over its parts, so the wire has further to come down it. */}
                  {index > 0 && <path d={`M${DOWN} -50V-8`} className="lb__request lb__request--label" />}
                  <g transform={`translate(${DOWN - 7} ${WIRE[index].plug})`}>
                    <rect width="14" height="10" rx="2" fill="#26282d" stroke="#8d9198" strokeWidth=".9" />
                    <path d="M2.5 2.2H11.5" stroke="#fff" strokeOpacity=".55" />
                  </g>
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The lightbox's parts, which come with its code. */
export const lightboxArt = {
  defs: <LightboxDefs />,
  cord: <LightboxCord />,
  frame: <LightboxFrame />,
  words: <GlassWords />,
  curl: <FilmCurl />,
  tape: <FilmTape />,
  ring: <PencilRing />,
  written: <TapeWords />,
};
