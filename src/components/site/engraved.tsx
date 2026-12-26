import type { CSSProperties } from "react";

/*
 * Engraved lettering (calm climb, crafted objects): an engraving machine's single-stroke capitals and lower case, each
 * letter one cut line, set straight or round a ring. Never a typeface, and drawing only: the words are read from the
 * picture's description. Threshold's notes print their sums in it, at a pen's width. Units: capitals 10 tall, x-height 7, baseline at 0 (y down). Only the letters the site engraves
 * are drawn; any other is an error, so a word is never engraved short.
 */
const bowl = "M0 -3.5A2.6 3.5 0 1 1 5.2 -3.5A2.6 3.5 0 1 1 0 -3.5";
const GLYPHS: Record<string, readonly [width: number, d: string]> = {
  A: [7, "M0 0L3.5 -10L7 0M1.2 -3.4H5.8"],
  B: [6.2, "M0 0V-10H3.4A2.4 2.4 0 0 1 3.4 -5.2H0M3.4 -5.2H3.6A2.6 2.6 0 0 1 3.6 0H0"],
  C: [7.2, "M7 -7.6A3.9 5 0 1 0 7 -2.4"],
  V: [7, "M0 -10L3.5 0L7 -10"],
  W: [10, "M0 -10L2.4 0L5 -9L7.6 0L10 -10"],
  a: [5.2, `${bowl}M5.2 -7V0`],
  b: [5.2, `M0 -10V0${bowl}`],
  e: [5.2, "M.1 -3.7H5.2A2.6 3.5 0 1 0 4.5 -1.1"],
  f: [3.6, "M3.8 -9.8C2 -10.4 1.4 -9.4 1.4 -8V0M0 -6.8H3.4"],
  i: [0.6, "M.3 -7V0M.3 -9.8V-9.4"],
  l: [0.6, "M.3 -10V0"],
  o: [5.2, bowl],
  p: [5.2, `M0 -7V3${bowl}`],
  r: [3.2, "M0 -7V0M0 -4.2C.3 -6.2 1.6 -7 3.2 -6.8"],
  s: [4.4, "M4.2 -5.9C3.4 -7.2 .3 -7.3 .3 -5.3C.3 -3.2 4.4 -4 4.4 -1.9C4.4 .4 .8 .3 0 -1.3"],
  t: [3.4, "M1.3 -9.2V-1.6C1.3 -.2 2.2 .1 3.3 -.2M0 -6.8H3.2"],
  "£": [6, "M5.6 -8.4C5 -10.6 1.6 -10.6 1.6 -7.4C1.6 -5.4 2.6 -3.6 1.4 -1.4C1 -.6 .4 0 0 0H5.8M.2 -4.9H4.4"],
  ",": [1.4, "M.9 -.7C1.2 .2 .9 1.2 .1 1.9"],
  "0": [5.8, "M2.9 -10C-.9 -10 -.9 0 2.9 0C6.7 0 6.7 -10 2.9 -10"],
  "1": [3.4, "M.2 -8.2L2 -10V0"],
  "2": [5.6, "M.2 -7.6C.4 -10.8 5.4 -10.8 5.4 -7.4C5.4 -5.2 2.4 -3.4 0 0H5.6"],
  "3": [5.6, "M.3 -8.4C1 -10.6 5.2 -10.5 5.2 -7.7C5.2 -6 3.8 -5.4 2.2 -5.4C4 -5.4 5.6 -4.6 5.6 -2.7C5.6 .6 .8 .7 0 -1.8"],
  "4": [6, "M4.4 0V-10L0 -3H6"],
  "5": [5.6, "M5 -10H1L.5 -5.6C2 -6.8 5.6 -6.6 5.6 -3.2C5.6 .6 1.2 .8 0 -1.4"],
  "6": [5.6, "M4.8 -9.8C1.8 -9 0 -6.4 0 -3.1A2.8 3.1 0 1 0 5.6 -3.1A2.8 3.1 0 0 0 .2 -4.2"],
  "7": [5.4, "M0 -10H5.4C3.4 -6.8 2.2 -3.6 1.7 0"],
  "8": [5.6, "M2.8 -5.4A2.3 2.3 0 1 1 2.8 -10A2.3 2.3 0 1 1 2.8 -5.4A2.8 2.7 0 1 0 2.8 0A2.8 2.7 0 1 0 2.8 -5.4"],
  "9": [5.6, "M.8 -.2C3.8 -1 5.6 -3.6 5.6 -6.9A2.8 3.1 0 1 0 0 -6.9A2.8 3.1 0 0 0 5.4 -5.8"],
  "%": [7.6, "M6.6 -10L1 0M1.8 -10A1.6 2.1 0 1 0 1.8 -5.8A1.6 2.1 0 1 0 1.8 -10M5.8 -4.2A1.6 2.1 0 1 0 5.8 0A1.6 2.1 0 1 0 5.8 -4.2"],
};
const TRACKING = 1.9;
const SPACE = 4.4;
const r3 = (value: number) => Math.round(value * 1000) / 1000;

/** `text`'s letters with each one's left and width, and the whole line's width. */
function set(text: string) {
  let advance = 0;
  const letters: { d: string; left: number; width: number }[] = [];
  for (const ch of text) {
    if (ch === " ") {
      advance += SPACE;
      continue;
    }
    const glyph = GLYPHS[ch];
    if (!glyph) throw new Error(`Engraved has no letter "${ch}"`);
    letters.push({ d: glyph[1], left: advance, width: glyph[0] });
    advance += glyph[0] + TRACKING;
  }
  return { letters, width: advance - TRACKING };
}

/** Each letter cut in turn: the bright lower lip of the cut under the cut itself. --g is its place in the line, 0 to 1. */
function Cut({ letters, place }: { letters: ReturnType<typeof set>["letters"]; place: (letter: { left: number; width: number }) => string }) {
  return letters.map((letter, index) => (
    <g key={index} transform={place(letter)} style={{ "--g": r3(index / Math.max(1, letters.length - 1)) } as CSSProperties}>
      <path className="engraved__lip" d={letter.d} transform="translate(.5 .8)" />
      <path className="engraved__cut" d={letter.d} />
    </g>
  ));
}

/** `text` engraved in a straight line from (x, y), its capitals `size` tall in the caller's units. */
export function Engraved({ text, x, y, size, className = "" }: { text: string; x: number; y: number; size: number; className?: string }) {
  return (
    <g className={`engraved ${className}`} transform={`translate(${x} ${y}) scale(${size / 10})`}>
      <Cut letters={set(text).letters} place={({ left }) => `translate(${r3(left)} 0)`} />
    </g>
  );
}

/**
 * `text` engraved round a ring about (0, 0), its middle at `at` (a share of the way round, clockwise from the top) on the
 * circle its capitals' middles follow, `radius`. `inward` turns its feet outward, so it reads upright on the lower half.
 */
export function EngravedRound({ text, at, radius, size, inward = false, className = "" }: { text: string; at: number; radius: number; size: number; inward?: boolean; className?: string }) {
  const { letters, width } = set(text);
  const k = size / 10;
  const foot = inward ? radius + size / 2 : radius - size / 2;
  return (
    <g className={`engraved ${className}`}>
      <Cut
        letters={letters}
        place={({ left, width: w }) => {
          const along = (((left + w / 2 - width / 2) * k) / radius) * (180 / Math.PI);
          const turn = inward ? at * 360 - along + 180 : at * 360 + along;
          return `rotate(${r3(turn)}) translate(${r3((-w / 2) * k)} ${r3(inward ? foot : -foot)}) scale(${k})`;
        }}
      />
    </g>
  );
}
