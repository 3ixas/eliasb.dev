import { ease, mix, placeOf, width, type Shot } from "@/components/site/path-model";
import type { PathKind, PathLine } from "@/content/stretch/path-copy";

/** The page's colours, and the family its small words are set in. */
export type Inks = Record<PathKind | "page" | "ink" | "soft" | "family", string>;
export type Tip = { x: number; y: number; scale: number; radius: number; ended: boolean };

type Point = readonly [month: number, y: number];
type Track = { line: PathLine; points: readonly Point[] };

/** Every line's course from its start to now, sampled once: only the camera moves. */
export function layTracks(lines: readonly PathLine[], now: number): readonly Track[] {
  return lines.map((line) => {
    const points: Point[] = [];
    for (let month = line.from; month < now; month += 0.35) points.push([month, placeOf(line, month)]);
    points.push([now, placeOf(line, now)]);
    return { line, points };
  });
}

const dotOf = ({ tall, whole }: Shot, scale: number) => Math.min(9, Math.max(tall ? 1.7 : 2.2, 0.13 * scale)) * mix(1.05, 0.8, whole);

/** Draws the shot, and says where each line's tip came to on the screen (null for one that has not begun). */
export function drawPath(g: CanvasRenderingContext2D, shot: Shot, tracks: readonly Track[], inks: Inks): readonly (Tip | null)[] {
  const { W, H, p, tall, month, whole, still, now, place } = shot;
  g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = "round";
  drawMonths(g, shot, inks);

  const stroke = ({ line, points }: Track, halo: number) => {
    // One stroke for as long as the line keeps its width, to a quarter of a pixel: thousands of short ones cost a phone its frame.
    let pressed = -1;
    let from = place(points[0][0], points[0][1]);
    const press = (thick: number, faint: boolean) => {
      if (pressed >= 0) g.stroke();
      pressed = thick;
      g.globalAlpha = faint ? 0.28 : 1;
      g.lineWidth = thick;
      g.beginPath();
      g.moveTo(from.x, from.y);
    };
    const reach = (month: number, y: number) => {
      const to = place(month, y);
      // After a job ended its line goes on, faint and thin: what it taught did.
      const over = line.until !== undefined && month > line.until;
      if (from.depth < 0.5 || to.depth < 0.5 || (from.x < -40 && to.x < -40) || (over && halo)) {
        if (pressed >= 0) g.stroke();
        pressed = -1;
      } else {
        const thick = over ? 1.2 : Math.round(4 * (Math.min(9, Math.max(tall ? 1.7 : 2.2, (0.13 * (from.scale + to.scale)) / 2)) + halo * 2)) / 4;
        if (thick !== pressed) press(thick, over);
        g.lineTo(to.x, to.y);
      }
      from = to;
    };
    for (const [at, y] of points) if (at < month) reach(at, y);
    reach(month, placeOf(line, month));
    if (pressed >= 0) g.stroke();
    g.globalAlpha = 1;
  };
  // The newest is drawn first, so the line it left lies over it, and the page's colour round each keeps them apart.
  for (const track of [...tracks].sort((a, b) => b.line.from - a.line.from)) {
    if (track.line.from >= month) continue;
    g.strokeStyle = inks.page;
    stroke(track, 2.4 * (1 - whole * 0.6));
    g.strokeStyle = inks[track.line.kind];
    stroke(track, 0);
  }

  const ahead = still ? 1 : ease(0.945, 0.985, p);
  if (ahead > 0) drawNext(g, shot, ahead, now, inks);

  return tracks.map(({ line }) => {
    if (line.from >= month) return null;
    const ended = line.until !== undefined && month > line.until;
    const at = ended ? line.until! : month;
    const dot = place(at, placeOf(line, at));
    const radius = dotOf(shot, dot.scale);
    g.fillStyle = inks[line.kind];
    g.beginPath();
    g.arc(dot.x, dot.y, radius, 0, 7);
    g.fill();
    const tip = place(month, placeOf(line, month));
    return { x: tip.x, y: tip.y, scale: tip.scale, radius, ended };
  });
}

/** The months along the foot, each January with its year. */
function drawMonths(g: CanvasRenderingContext2D, { W, H, p, tall, month, whole, now, place }: Shot, inks: Inks) {
  const shown = Math.max(whole, ease(0.1, 0.15, p) * (1 - ease(0.77, 0.8, p)));
  if (shown <= 0) return;
  const y = mix(H - 24, Math.min(H - 30, place(0, width(now) / 2).y + (tall ? 46 : 58)), whole);
  // On an upright screen the whole line's years are too close for four figures.
  const short = tall && whole > 0.5;
  g.lineWidth = 1;
  g.strokeStyle = g.fillStyle = inks.soft;
  g.font = `500 13px ${inks.family}`;
  for (let at = 0; at <= month; at++) {
    const { x } = place(at, 0);
    if (x < -60 || x > W + 10) continue;
    const january = (at + 8) % 12 === 0;
    g.globalAlpha = (january ? 0.9 : 0.35) * shown;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - (january ? 12 : 5));
    g.stroke();
    if (!january) continue;
    const year = String(2021 + (at + 8) / 12);
    g.fillText(short ? `’${year.slice(2)}` : year, x + 5, y - (short ? 9 : 3));
  }
  g.globalAlpha = 1;
}

/** Past today: a dotted line to an open ring. */
function drawNext(g: CanvasRenderingContext2D, { tall, place }: Shot, drawn: number, now: number, inks: Inks) {
  const steps = 24;
  const from = now + 1.3;
  const to = now + (tall ? 9.5 : 8);
  const points = Array.from({ length: Math.max(1, Math.round(steps * drawn)) + 1 }, (_, i) => place(mix(from, to, i / steps), -1.1 * ease(0, 1, Math.min(1, (i / steps) * 1.35))));
  g.setLineDash([0.1, tall ? 5 : 7]);
  g.lineWidth = tall ? 2.4 : 3;
  g.strokeStyle = inks.ink;
  g.beginPath();
  points.forEach(({ x, y }, i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.setLineDash([]);
  const end = points[points.length - 1];
  g.fillStyle = inks.page;
  g.lineWidth = tall ? 1.8 : 2.2;
  g.beginPath();
  g.arc(end.x, end.y, tall ? 4.5 : 6, 0, 7);
  g.fill();
  g.stroke();
}
