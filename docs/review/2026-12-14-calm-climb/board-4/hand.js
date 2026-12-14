/* Handwriting drawn as strokes: one pen line per letter, set loosely with a little wobble, so a phrase looks written
   rather than typed. Units: x-height 10, ascender 17, descender 7, baseline at 0 (y down). Only the letters the board
   writes are drawn. */
"use strict";
const GLYPHS = {
  a: [8.5, "M7 -8 C5 -10.6 1 -10 .8 -5 C.6 -.4 5 -.6 7 -4 M7.1 -9.6 L7.3 0"],
  b: [8.8, "M1 -17 L1 0 M1 -5 C2 -10 8 -10.6 8 -5 C8 0 2 .5 1 -2"],
  c: [7.8, "M7 -8.4 C5 -10.6 .5 -10 .5 -5 C.5 0 5.6 .6 7.2 -2"],
  d: [8.6, "M7 -8 C5 -10.6 .8 -10 .8 -5 C.8 -.4 5 -.6 7 -4 M7.2 -17 L7.3 0"],
  e: [8.4, "M1 -5 L7.6 -5.6 C7.6 -10.2 1 -11 .8 -5 C.6 0 5.6 .7 7.6 -2"],
  f: [6, "M6 -16 C4 -17.6 2.5 -16 2.5 -13 L2.5 0 M0 -9.6 L5.6 -9.8"],
  g: [8.6, "M7 -8 C5 -10.6 .8 -10 .8 -5.6 C.8 -1.5 5 -1.5 7 -5 M7 -9.8 L7 2 C7 7.2 1.6 7.2 1 4"],
  h: [8.6, "M1 -17 L1 0 M1 -6 C2 -10 7.5 -11 7.5 -6 L7.6 0"],
  i: [3.4, "M1.5 -9.6 L1.5 0 M1.7 -13.8 L1.8 -13.1"],
  k: [8, "M1 -17 L1 0 M7 -10 L1.2 -4.4 M3.3 -6.4 L7.6 0"],
  l: [3.8, "M1.5 -17 L1.5 -1.6 C1.6 0 2.8 .2 3.6 -.6"],
  n: [8.6, "M1 -10 L1 0 M1 -6 C2 -10 7.5 -11 7.5 -6 L7.6 0"],
  o: [8.6, "M4.2 -10 C.4 -10 .4 0 4.2 0 C8 0 8 -10 4.2 -10"],
  p: [8.8, "M1 -10 L1 7 M1 -6 C2 -10.6 8 -10.6 8 -5 C8 0 2 .5 1 -2.6"],
  r: [6.4, "M1 -10 L1 0 M1 -6 C2 -9.6 4.5 -10.6 6.5 -9.6"],
  s: [7.2, "M6.5 -9 C5 -10.6 1 -10.4 1 -7.6 C1 -5 6.6 -5.6 6.6 -2.6 C6.6 .4 1.8 .4 .5 -1.4"],
  t: [6, "M2.8 -15 L2.8 -1.6 C2.9 0 4.6 .2 5.6 -.8 M0 -9.6 L5.8 -9.9"],
  u: [8.6, "M1 -10 L1 -4 C1 .6 7 .6 7.3 -4 M7.3 -10 L7.4 0"],
  v: [7.8, "M.5 -10 L4 0 L7.5 -10"],
  y: [7.8, "M.5 -10 L4 -.5 M7.5 -10 L3.5 2 C2.5 5 1 6.5 -.5 6"],
  O: [12.4, "M6 -17 C0 -17 0 0 6 0 C12 0 12 -17 6 -17"],
  T: [10.2, "M0 -16.6 L10 -16.9 M5 -16.8 L5.2 0"],
  0: [9, "M4.5 -16 C.5 -16 .5 0 4.5 0 C8.5 0 8.5 -16 4.5 -16"],
  1: [6.4, "M1.5 -13 L4.5 -16.6 L4.5 0"],
  2: [9.2, "M1 -13 C2 -17 8 -17.6 8 -12.6 C8 -8.6 3 -5 .8 0 L8.6 0"],
  3: [9.2, "M1 -14 C2.5 -17.6 8 -16.6 7.5 -12.6 C7 -9.6 4 -9 3 -9 C6 -9 8.5 -7.6 8.3 -4.6 C8 0 2 1 .6 -2"],
  4: [9.4, "M6.5 0 L6.5 -16.6 L.5 -5 L9 -5"],
  5: [9.2, "M8 -16.4 L2 -16.4 L1.3 -9.6 C3 -10.8 8.4 -11 8.4 -5.2 C8.4 .6 2.5 .6 .8 -1.8"],
  7: [8.8, "M.8 -16.4 L8.6 -16.4 L3 0"],
  8: [9.2, "M4.6 -9.2 C.8 -9.8 1 -16.6 4.6 -16.6 C8.2 -16.6 8.4 -9.8 4.6 -9.2 C.3 -8.8 .4 0 4.6 0 C8.8 0 8.9 -8.6 4.6 -9.2"],
  "%": [10, "M8.6 -16 L1 0 M2.3 -16 C.3 -16 .3 -11.6 2.3 -11.6 C4.3 -11.6 4.3 -16 2.3 -16 M7.3 -4.6 C5.3 -4.6 5.3 0 7.3 0 C9.3 0 9.3 -4.6 7.3 -4.6"],
  "−": [8.6, "M1 -7 L8 -7.3"],
  ",": [3.4, "M1.6 -.6 L.4 3"],
  ".": [3, "M1.2 -.5 L1.3 0"],
};
/** A phrase written by hand at (x, y) on its baseline; `size` is the x-height in the caller's units. */
function hand(text, x, y, size, { color = "#2b3040", width = 1.2, rot = 0, seed = 1, filter = "url(#pencil)", slant = -9, opacity = 1, anchor = "start" } = {}) {
  const r = rng(seed);
  let adv = 0, out = "";
  for (const ch of text) {
    if (ch === " ") { adv += 4.6; continue; }
    const g = GLYPHS[ch];
    if (!g) continue;
    const [w, d] = g;
    const j = r2((r() - 0.5) * 6), dy = r2((r() - 0.5) * 1.1), sc = r2(0.93 + r() * 0.13);
    out += `<path d="${d}" transform="translate(${r2(adv)} ${dy}) rotate(${j} ${w / 2} -5) scale(${sc})"/>`;
    adv += w * sc + 1.2;
  }
  const dx = anchor === "middle" ? -adv / 2 : anchor === "end" ? -adv : 0;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 10}) skewX(${slant}) translate(${r2(dx)} 0)" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${filter ? ` filter="${filter}"` : ""}>${out}</g>`;
}
