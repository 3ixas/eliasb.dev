import { placeOf, width, type Shot } from "@/components/site/path-model";
import type { PathKind, PathLine } from "@/content/stretch/path-copy";

/** The page's colours, and the family its small words are set in. */
export type Inks = Record<PathKind | "page" | "ink" | "family", string>;

type Point = readonly [month: number, y: number];
type Track = { line: PathLine; points: readonly Point[] };

/** Every line's course from its start to now, sampled once. */
export function layTracks(lines: readonly PathLine[], now: number): readonly Track[] {
  return lines.map((line) => {
    const points: Point[] = [];
    for (let month = line.from; month < now; month += 0.35) points.push([month, placeOf(line, month)]);
    points.push([now, placeOf(line, now)]);
    return { line, points };
  });
}

/** Draws the lines as far as the shot's month, over the scale of years they are drawn to. */
export function drawPath(g: CanvasRenderingContext2D, shot: Shot, tracks: readonly Track[], inks: Inks) {
  const { W, H, tall, scale, month, place } = shot;
  const thick = Math.min(9, Math.max(tall ? 1.7 : 2.2, 0.13 * scale));
  g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = "round";
  drawYears(g, shot, inks);

  // The newest is drawn first, so the line it left lies over it, and the page's colour round each keeps them apart.
  for (const { line, points } of [...tracks].sort((a, b) => b.line.from - a.line.from)) {
    if (line.from >= month) continue;
    /** The line's course from one month to another, stroked. */
    const stroke = (from: number, to: number, colour: string, wide: number, alpha = 1) => {
      g.globalAlpha = alpha;
      g.strokeStyle = colour;
      g.lineWidth = wide;
      g.beginPath();
      for (const [at, y] of [[from, placeOf(line, from)] as const, ...points.filter(([at]) => at > from && at < to), [to, placeOf(line, to)] as const]) {
        const { x, y: down } = place(at, y);
        g.lineTo(x, down);
      }
      g.stroke();
      g.globalAlpha = 1;
    };
    const until = Math.min(month, line.until ?? month);
    stroke(line.from, until, inks.page, thick + 2);
    stroke(line.from, until, inks[line.kind], thick);
    // After a job ended its line goes on, faint: what it taught did.
    if (until < month) stroke(until, month, inks[line.kind], 1.2, 0.28);
    const tip = place(until, placeOf(line, until));
    g.fillStyle = inks[line.kind];
    g.beginPath();
    g.arc(tip.x, tip.y, thick * 0.8, 0, 7);
    g.fill();
  }
}

const yearOf = (month: number) => 2021 + Math.floor((month + 8) / 12);

/** The time scale along the foot: a rule of months with its years under it, in ink as far as the line has got and faint from there to today. */
function drawYears(g: CanvasRenderingContext2D, { H, tall, month, now, place }: Shot, inks: Inks) {
  const y = Math.min(H - 30, place(0, width(now) / 2).y + (tall ? 46 : 58));
  const rule = (from: number, to: number, alpha: number) => {
    g.globalAlpha = alpha;
    g.beginPath();
    g.moveTo(place(from, 0).x, y);
    g.lineTo(place(to, 0).x, y);
    g.stroke();
  };
  g.strokeStyle = g.fillStyle = inks.ink;
  g.lineWidth = 1.5;
  rule(month, now, 0.25);
  rule(0, month, 1);

  g.font = `500 13px ${inks.family}`;
  for (let at = 0; at <= now; at++) {
    const { x } = place(at, 0);
    const january = (at + 8) % 12 === 0;
    const alpha = at > month ? 0.3 : 1;
    g.globalAlpha = alpha * (january ? 1 : 0.6);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + (january ? 20 : 7));
    g.stroke();
    if (!january) continue;
    g.globalAlpha = alpha;
    // On an upright screen the whole line's years are too close for four figures.
    g.fillText(tall ? `’${yearOf(at) % 100}` : String(yearOf(at)), x + 6, y + 21);
  }
  g.globalAlpha = 1;
}
