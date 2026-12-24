/*
 * The path's geometry, with no page in it: where each line stands in the bundle at any month, how far the story has got
 * at any point of the scroll, and the camera that sees it. x is months from September 2021 and y is lines.
 */
import { pathLines, type PathKind, type PathLine } from "../../content/stretch/path-copy.ts";

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 before `from`, 1 after `to`, and still at both ends. */
export function ease(from: number, to: number, at: number) {
  const x = clamp((at - from) / (to - from));
  return x * x * x * (x * (6 * x - 15) + 10);
}
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

const START = Date.UTC(2021, 8, 1);
const MONTH = (365.25 / 12) * 86_400_000;
/** The months as every date on the site prints them: three letters. */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A date in the drawing's months. */
export const monthOf = (date: number) => (date - START) / MONTH;

/** How far through the scroll each beat is on the page: when its caption comes, and when it goes. */
export const BEATS = [
  [0.105, 0.2],
  [0.215, 0.31],
  [0.325, 0.44],
  [0.455, 0.565],
  [0.58, 0.68],
  [0.695, 0.79],
  [0.8, 0.895],
] as const;
/** The first caption waits for the opening's words to have left the screen, wherever that is on this one. */
export const LEFT = BEATS[0][0];
/** Where the rows stand still to be read and pressed. */
export const ROWS = 0.86;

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

/** Reads a value off a line of straight pieces: what stands at `at`, between the points either side of it. */
function along(points: readonly (readonly [at: number, value: number])[], at: number) {
  for (let i = 1; i < points.length; i++) {
    const [before, after] = [points[i - 1], points[i]];
    if (at <= after[0]) return mix(before[1], after[1], (at - before[0]) / (after[0] - before[0]));
  }
  return points[points.length - 1][1];
}

/**
 * How far through the story the scroll has got, once the opening's words have left. The two moments where every line
 * moves at once, the turn to the rows and the gathering, take over twice the scroll the rest does: less of the drawing
 * changes from one frame to the next.
 */
const PACE = [[0, LEFT], [0.654, 0.785], [0.77, 0.845], [0.818, 0.895], [0.957, 0.955], [1, 1]] as const;
export const paced = (scrolled: number) => along(PACE, scrolled);
/** The scroll that takes the story to a place in it. */
export const scrollFor = (p: number) => along(PACE.map(([scrolled, at]) => [at, scrolled] as const), p);

/** The month the drawing has reached at `p` of the scroll. It slows for each beat, and a caption that names a month comes in it. */
export const monthAt = (p: number, now: number) =>
  along([[0, 13], [LEFT, 16], [0.2, 25], [0.3, 33.2], [0.345, 35.6], [0.43, 42.4], [0.475, 46.1], [0.55, 50], [0.675, 56], [0.79, now]], p);

/** How far down the screen the two he follows now end: his own words are the longer, and longest on an upright one. */
const NOW_AT = { tall: { bank: 0.24, own: 0.505 }, wide: { bank: 0.32, own: 0.6 } };
const FOCAL = 1 / Math.tan(0.33);

export type Shot = ReturnType<typeof shotAt>;

/**
 * What the screen shows at `p`: near the tip for the story, then turned to look along the lines so each has a row, where
 * they gather into the two he follows now. `still` is the whole of it, for a page that does not hold.
 */
export function shotAt(p: number, { width: W, height: H }: { width: number; height: number }, now: number, still: boolean) {
  // The still drawing on a phone is wide for its height, and as short of room.
  const tall = W < H || W < 600;
  /** Upright screens draw the lines further apart. */
  const apart = tall ? 1.55 : 1;
  const month = still ? now : monthAt(p, now);
  const listed = still ? 0 : ease(0.79, 0.835, p);
  const gathered = still ? 0 : ease(0.9, 0.95, p);
  const pitch = tall ? Math.min(54, H * 0.074) : Math.min(68, H * 0.08);
  // How tall a piece of the drawing the screen holds, in lines: room for the bundle, a row a line, or everything.
  const near = Math.max(tall ? 17 : 13, (width(month) * apart) / 0.34);
  const all = ((now + (tall ? 13 : 12)) / (W / H)) * (tall ? 1.06 : Math.max(1.1, W / Math.min(W - 80, 1216)));
  const away = ((still ? all : mix(near, (H * apart) / pitch, listed)) / 2) * FOCAL;
  const turn = listed * (tall ? 1.2 : 0.95);
  const centreX = W * (still ? 0.5 : mix(tall ? 0.34 : 0.4, tall ? 0.17 : 0.53, listed));
  const opening = 1 - ease(0.02, 0.12, p);
  const centreY = H * (still ? 0.42 : mix(mix(0.75, tall ? 0.95 : 0.74, opening), tall ? 0.585 : 0.5, listed));
  const looksAt = still ? (now + 2) / 2 : month;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  /** A point of the drawing on the screen, with its scale in px a unit there and its distance from the eye. */
  const place = (x: number, y: number) => {
    const along = x - looksAt;
    const depth = away - along * sin;
    const scale = (FOCAL * H) / 2 / depth;
    return { x: centreX + along * cos * scale, y: centreY + y * apart * scale, scale, depth };
  };
  const tip = place(month, 0);
  /** Where a line stands: its own place in the bundle, until it bends to the one of the two it is part of now. */
  const stand = (kind: PathKind, at: number, y: number) =>
    gathered > 0 ? mix(y, (NOW_AT[tall ? "tall" : "wide"][kind === "own" ? "own" : "bank"] * H - tip.y) / (apart * tip.scale), gathered * ease(now - 13, now - 2, at)) : y;
  return { p, W, H, tall, apart, month, gathered, still, now, place, stand };
}
