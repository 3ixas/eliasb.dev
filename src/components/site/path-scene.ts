import { ease, placeOf, width, type Shot } from "@/components/site/path-model";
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

const dotOf = ({ tall, still }: Shot, scale: number) => Math.min(9, Math.max(tall ? 1.7 : 2.2, 0.13 * scale)) * (still ? 0.8 : 1.05);

/** Draws the shot, and says where each line's tip came to on the screen (null for one that has not begun). */
export function drawPath(g: CanvasRenderingContext2D, shot: Shot, tracks: readonly Track[], inks: Inks): readonly (Tip | null)[] {
  const { W, H, tall, month, gathered, still, place, stand } = shot;
  g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = "round";
  drawMonths(g, shot, inks);

  const stroke = ({ line, points }: Track, halo: number) => {
    // One stroke for as long as the line keeps its width, to a quarter of a pixel: thousands of short ones cost a phone its frame.
    let pressed = -1;
    let from = place(points[0][0], stand(line.kind, points[0][0], points[0][1]));
    const press = (thick: number, faint: boolean) => {
      if (pressed >= 0) g.stroke();
      pressed = thick;
      // The work he has left goes, as the rest gathers.
      g.globalAlpha = faint ? 0.28 * (1 - gathered) : 1;
      g.lineWidth = thick;
      g.beginPath();
      g.moveTo(from.x, from.y);
    };
    const reach = (month: number, y: number) => {
      const to = place(month, stand(line.kind, month, y));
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
    stroke(track, (still ? 1 : 2.4) * (1 - gathered));
    g.strokeStyle = inks[track.line.kind];
    stroke(track, 0);
  }

  return tracks.map(({ line }) => {
    if (line.from >= month) return null;
    const ended = line.until !== undefined && month > line.until;
    const at = ended ? line.until! : month;
    const dot = place(at, stand(line.kind, at, placeOf(line, at)));
    const radius = dotOf(shot, dot.scale);
    g.fillStyle = inks[line.kind];
    g.beginPath();
    g.arc(dot.x, dot.y, radius, 0, 7);
    g.fill();
    const tip = place(month, stand(line.kind, month, placeOf(line, month)));
    return { x: tip.x, y: tip.y, scale: tip.scale, radius, ended };
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];
const yearOf = (month: number) => 2021 + Math.floor((month + 8) / 12);

/**
 * The time scale along the foot: a rule of months with its years under it, in ink as far as the story has got and faint
 * from there to today. A stem drops to it from where the lines have got to, and the month they have reached stands there.
 */
function drawMonths(g: CanvasRenderingContext2D, { W, H, p, tall, month, still, now, place }: Shot, inks: Inks) {
  const shown = still ? 1 : ease(0.1, 0.13, p) * (1 - ease(0.77, 0.8, p));
  if (shown <= 0) return;
  const y = still ? Math.min(H - 30, place(0, width(now) / 2).y + (tall ? 46 : 58)) : H - 38;
  const [begins, reached, ends] = [0, month, now].map((at) => place(at, 0).x);
  const rule = (from: number, to: number, alpha: number) => {
    g.globalAlpha = alpha * shown;
    g.beginPath();
    g.moveTo(Math.max(-10, from), y);
    g.lineTo(Math.min(W + 10, to), y);
    g.stroke();
  };
  g.strokeStyle = g.fillStyle = inks.ink;
  g.lineWidth = 1.5;
  rule(reached, ends, 0.25);
  rule(begins, reached, 1);

  g.font = `500 ${still ? 13 : 15}px ${inks.family}`;
  for (let at = 0; at <= now; at++) {
    const { x } = place(at, 0);
    if (x < -60 || x > W + 10) continue;
    const january = (at + 8) % 12 === 0;
    // A year gives way to the month the story is in, which says it too.
    const told = !january ? 0 : still ? 1 : 1 - ease(-76, -52, x - reached) * (1 - ease(104, 128, x - reached));
    const alpha = at > month ? 0.3 : 1;
    g.globalAlpha = alpha * (january ? 1 : 0.6) * shown;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + 7 + 13 * told);
    g.stroke();
    if (!told) continue;
    g.globalAlpha = alpha * told * shown;
    // On an upright screen the whole line's years are too close for four figures.
    g.fillText(tall && still ? `’${yearOf(at) % 100}` : String(yearOf(at)), x + 6, y + 21);
  }
  if (still) return;

  g.lineWidth = 1;
  g.globalAlpha = 0.3 * shown;
  g.beginPath();
  g.moveTo(reached, place(month, width(month) / 2).y);
  g.lineTo(reached, y);
  g.stroke();
  g.globalAlpha = shown;
  g.beginPath();
  g.arc(reached, y, 4.5, 0, 7);
  g.fill();
  g.font = `600 ${tall ? 17 : 19}px ${inks.family}`;
  g.fillText(`${MONTHS[(Math.floor(month) + 8) % 12]} ${yearOf(Math.floor(month))}`, reached - 4, y + 25);
  g.globalAlpha = 1;
}
