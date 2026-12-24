/*
 * The path's geometry, with no page in it: where each line stands in the bundle at any month, how far the story has got
 * at any point of the scroll, and the camera that sees it. x is months from September 2021 and y is lines.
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

/** How far through the scroll each beat is on the page: when its caption comes, and when it goes. */
export const BEATS = [
  [0.105, 0.19],
  [0.215, 0.3],
  [0.325, 0.43],
  [0.455, 0.555],
  [0.58, 0.675],
  [0.695, 0.79],
  [0.82, 0.895],
] as const;
/** The first caption waits for the opening's words to have left the screen, wherever that is on this one. */
export const LEFT = BEATS[0][0];
/** Where the rows stand still to be read and pressed, and where the end does. */
export const ROWS = 0.86;
export const END = 1;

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

/** The month the drawing has reached at `p` of the scroll. It slows for each beat. */
export function monthAt(p: number, now: number) {
  const told = [[0, 13], [LEFT, 16], [0.2, 25], [0.3, 34], [0.43, 43.4], [0.55, 50], [0.675, 56], [0.79, now]];
  for (let i = 1; i < told.length; i++) {
    const [before, after] = [told[i - 1], told[i]];
    if (p <= after[0]) return mix(before[1], after[1], (p - before[0]) / (after[0] - before[0]));
  }
  return now;
}

const FOCAL = 1 / Math.tan(0.33);

export type Shot = ReturnType<typeof shotAt>;

/**
 * What the screen shows at `p`: near the tip for the story, then turned to look along the lines so each has a row, then
 * far enough back for all of it. `still` is the whole of it, for a page that does not hold.
 */
export function shotAt(p: number, { width: W, height: H }: { width: number; height: number }, now: number, still: boolean) {
  // The still drawing on a phone is wide for its height, and as short of room.
  const tall = W < H || W < 600;
  /** Upright screens draw the lines further apart. */
  const apart = tall ? 1.55 : 1;
  const month = still ? now : monthAt(p, now);
  const listed = still ? 0 : ease(0.79, 0.835, p) * (1 - ease(0.9, 0.95, p));
  const whole = still ? 1 : ease(0.9, 0.955, p);
  const pitch = tall ? Math.min(54, H * 0.074) : Math.min(68, H * 0.08);
  // How tall a piece of the drawing the screen holds, in lines: room for the bundle, a row a line, or everything.
  const near = Math.max(tall ? 17 : 13, (width(month) * apart) / 0.34);
  const all = ((now + (tall ? 13 : 12)) / (W / H)) * (tall ? 1.06 : Math.max(1.1, W / Math.min(W - 80, 1216)));
  const away = (mix(mix(near, (H * apart) / pitch, listed), all, whole) / 2) * FOCAL;
  const turn = listed * (tall ? 1.2 : 0.95);
  const centreX = W * mix(mix(tall ? 0.34 : 0.4, tall ? 0.17 : 0.53, listed), 0.5, whole);
  const opening = 1 - ease(0.02, 0.12, p);
  const centreY = H * mix(mix(mix(0.75, tall ? 0.95 : 0.74, opening), tall ? 0.585 : 0.5, listed), still ? 0.42 : tall ? 0.76 : 0.78, whole);
  const looksAt = mix(month, (now + (tall ? 8.5 : 7.5)) / 2, whole);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  /** A point of the drawing on the screen, with its scale in px a unit there and its distance from the eye. */
  const place = (x: number, y: number) => {
    const along = x - looksAt;
    const depth = away - along * sin;
    const scale = (FOCAL * H) / 2 / depth;
    return { x: centreX + along * cos * scale, y: centreY + y * apart * scale, scale, depth };
  };
  return { p, W, H, tall, apart, month, whole, still, now, place };
}
