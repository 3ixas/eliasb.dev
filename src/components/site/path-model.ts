/*
 * The path's geometry, with no page in it: where each line stands in the bundle at any month, and where that is in the
 * drawing. x is months from September 2021 and y is lines.
 */
import { pathLines, type PathLine } from "../../content/stretch/path-copy.ts";

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 before `from`, 1 after `to`, and still at both ends. */
export function ease(from: number, to: number, at: number) {
  const x = clamp((at - from) / (to - from));
  return x * x * x * (x * (6 * x - 15) + 10);
}
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

const START = Date.UTC(2021, 8, 1);
const MONTH = (365.25 / 12) * 86_400_000;
/** A date in the drawing's months. */
export const monthOf = (date: number) => (date - START) / MONTH;

/** A line joins the bundle over this many months. */
const JOIN = 5;
const share = (line: PathLine, month: number) => (line.left === undefined ? 1 : ease(line.from, line.from + JOIN, month));
/** How many lines wide the bundle is. */
export const width = (month: number) => pathLines.reduce((sum, line) => sum + share(line, month), 0);

/** Where a line stands at a month: it leaves the line it came from for its own place, and the bundle opens to let it in. */
export function placeOf(line: PathLine, month: number): number {
  let y = -width(month) / 2;
  for (const other of pathLines) {
    if (other === line) break;
    y += share(other, month);
  }
  const joined = share(line, month);
  y += joined / 2;
  return line.left === undefined || joined >= 1 ? y : mix(placeOf(pathLines[line.left], month), y, joined);
}

/** Room for the line's round ends, in px. */
const EDGE = 4;

export type Shot = ReturnType<typeof shotAt>;

/** The whole of the drawing in its box, from one edge to the other, as far as `month` has got. */
export function shotAt({ width: W, height: H }: { width: number; height: number }, now: number, month: number) {
  const tall = W < 600;
  // Upright screens draw the lines further apart, and leave less room round them.
  const apart = tall ? 1.55 : 1;
  const scale = W / ((now + (tall ? 13 : 12)) * (tall ? 1.06 : Math.max(1.1, W / Math.min(W - 80, 1216))));
  const place = (x: number, y: number) => ({ x: mix(EDGE, W - EDGE, x / now), y: H * 0.42 + y * apart * scale });
  return { W, H, tall, scale, month, now, place };
}
