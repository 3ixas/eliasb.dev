import type { CSSProperties } from "react";

/*
 * Handwriting drawn as strokes (calm climb, crafted objects; from board 4's hand.js): one pen line per letter, set loosely
 * with a little wobble, so a phrase looks written rather than typed. Never a handwriting font. Units: x-height 10,
 * ascender 17, descender 7, baseline at 0 (y down). Only the letters the site writes are drawn; any other is skipped.
 */
const GLYPHS: Record<string, readonly [number, string]> = {
  a: [8.5, "M7 -8 C5 -10.6 1 -10 .8 -5 C.6 -.4 5 -.6 7 -4 M7.1 -9.6 L7.3 0"],
  c: [7.8, "M7 -8.4 C5 -10.6 .5 -10 .5 -5 C.5 0 5.6 .6 7.2 -2"],
  d: [8.6, "M7 -8 C5 -10.6 .8 -10 .8 -5 C.8 -.4 5 -.6 7 -4 M7.2 -17 L7.3 0"],
  e: [8.4, "M1 -5 L7.6 -5.6 C7.6 -10.2 1 -11 .8 -5 C.6 0 5.6 .7 7.6 -2"],
  f: [6, "M6.4 -15.6 C4.6 -17.8 2.6 -16.6 2.6 -13.4 L2.5 0 M.2 -9.4 L5.8 -9.8"],
  g: [8.6, "M7 -8 C5 -10.6 .8 -10 .8 -5.6 C.8 -1.5 5 -1.5 7 -5 M7 -9.8 L7 2 C7 7.2 1.6 7.2 1 4"],
  h: [8.6, "M1 -17 L1 0 M1 -6 C2 -10 7.5 -11 7.5 -6 L7.6 0"],
  l: [3.8, "M1.5 -17 L1.5 -1.6 C1.6 0 2.8 .2 3.6 -.6"],
  n: [8.6, "M1 -10 L1 0 M1 -6 C2 -10 7.5 -11 7.5 -6 L7.6 0"],
  o: [8.6, "M4.2 -10 C.4 -10 .4 0 4.2 0 C8 0 8 -10 4.2 -10"],
  p: [8.8, "M1 -10 L1 7 M1 -6 C2 -10.6 8 -10.6 8 -5 C8 0 2 .5 1 -2.6"],
  r: [6.4, "M1 -10 L1 0 M1 -6 C2 -9.6 4.5 -10.6 6.5 -9.6"],
  s: [7.2, "M6.5 -9 C5 -10.6 1 -10.4 1 -7.6 C1 -5 6.6 -5.6 6.6 -2.6 C6.6 .4 1.8 .4 .5 -1.4"],
  u: [8.6, "M1 -10 L1 -4 C1 .6 7 .6 7.3 -4 M7.3 -10 L7.4 0"],
  A: [10.6, "M.4 0 L5.4 -16.8 L10 0 M2.2 -5.8 L8.6 -6.1"],
  B: [10, "M1.2 -16.6 L1.2 0 M.4 -16.4 C10 -17.8 10 -9 1.6 -8.8 C11.6 -9.4 11 .6 .6 0"],
  L: [9, "M1.6 -16.8 L1.2 -.2 L8.4 -.6"],
  O: [12.4, "M6 -17 C0 -17 0 0 6 0 C12 0 12 -17 6 -17"],
  t: [5.8, "M2.4 -14.4 L2.4 -2.6 C2.4 .2 4.4 .4 6 -1 M.1 -9.6 L5.6 -10"],
  T: [10.2, "M0 -16.6 L10 -16.9 M5 -16.8 L5.2 0"],
  "0": [9, "M4.5 -16 C.5 -16 .5 0 4.5 0 C8.5 0 8.5 -16 4.5 -16"],
  "4": [9.4, "M6.5 0 L6.5 -16.6 L.5 -5 L9 -5"],
  ",": [3.4, "M1.6 -.6 L.4 3"],
  ".": [3, "M1.2 -.5 L1.3 0"],
  "%": [10, "M8.6 -16 L1 0 M2.3 -16 C.3 -16 .3 -11.6 2.3 -11.6 C4.3 -11.6 4.3 -16 2.3 -16 M7.3 -4.6 C5.3 -4.6 5.3 0 7.3 0 C9.3 0 9.3 -4.6 7.3 -4.6"],
  "−": [8.6, "M1 -7 L8 -7.3"],
};

/** A small seeded generator: the same wobble on the server and in every browser. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r2 = (value: number) => Math.round(value * 100) / 100;

/**
 * `text` written by hand with its baseline at (x, y), `size` its x-height in the caller's units. Each letter is one
 * path of length 1 carrying its place (--g, 0 to 1 along the phrase), so a stylesheet can write it a letter at a time
 * with stroke-dashoffset. Drawing only: the words are read from the picture's description.
 */
export function Hand({ text, x, y, size, rotate = 0, seed = 1, slant = -9, className }: { text: string; x: number; y: number; size: number; rotate?: number; seed?: number; slant?: number; className?: string }) {
  const random = rng(seed);
  const letters = [...text].filter((ch) => ch === " " || GLYPHS[ch]);
  let advance = 0;
  const strokes: { d: string; transform: string }[] = [];
  for (const ch of letters) {
    if (ch === " ") {
      advance += 4.6;
      continue;
    }
    const [width, d] = GLYPHS[ch];
    const turn = r2((random() - 0.5) * 6);
    const dy = r2((random() - 0.5) * 1.1);
    const scale = r2(0.93 + random() * 0.13);
    strokes.push({ d, transform: `translate(${r2(advance)} ${dy}) rotate(${turn} ${width / 2} -5) scale(${scale})` });
    advance += width * scale + 1.2;
  }
  return (
    <g className={className} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 10}) skewX(${slant})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map(({ d, transform }, index) => (
        <path key={index} d={d} transform={transform} pathLength={1} style={{ "--g": r2(index / Math.max(1, strokes.length - 1)) } as CSSProperties} />
      ))}
    </g>
  );
}
