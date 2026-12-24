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
  const { W, H, month, gathered, still, place, stand } = shot;
  g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = "round";
  drawMonths(g, shot, inks);

  // The newest is drawn first, so the line it left lies over it, and the page's colour round each keeps them apart.
  for (const track of [...tracks].sort((a, b) => b.line.from - a.line.from)) {
    if (track.line.from >= month) continue;
    const { strong, faint } = traced(track, shot);
    const edge = (still ? 1 : 2.4) * (1 - gathered);
    if (edge > 0.05) fillRibbons(g, strong, edge, inks.page);
    fillRibbons(g, strong, 0, inks[track.line.kind]);
    if (gathered < 1) {
      // The work he has left goes, as the rest gathers.
      g.globalAlpha = 0.28 * (1 - gathered);
      g.strokeStyle = inks[track.line.kind];
      g.lineWidth = 1.2;
      g.beginPath();
      for (const run of faint) run.forEach(({ x, y }, i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.globalAlpha = 1;
    }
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

type Bead = { x: number; y: number; half: number };

/** A line's course on the screen, in the runs that can be seen. After a job ended its line goes on, faint: what it taught did. */
function traced({ line, points }: Track, { tall, month, place, stand }: Shot) {
  const runs = { strong: [] as Bead[][], faint: [] as Bead[][] };
  let run: Bead[] | undefined;
  let last: Bead | undefined;
  let faded = false;
  const reach = (at: number, y: number, tip: boolean) => {
    const { x, y: down, scale, depth } = place(at, stand(line.kind, at, y));
    const over = line.until !== undefined && at > line.until;
    if (depth < 0.5 || x < -40) return void (run = last = undefined);
    // Points a pixel or two apart add work and no shape.
    if (!tip && last && over === faded && Math.abs(x - last.x) + Math.abs(down - last.y) < 2) return;
    const bead = { x, y: down, half: Math.min(9, Math.max(tall ? 1.7 : 2.2, 0.13 * scale)) / 2 };
    if (!run || over !== faded) {
      run = last ? [last] : [];
      runs[over ? "faint" : "strong"].push(run);
      faded = over;
    }
    run.push(bead);
    last = bead;
  };
  for (const [at, y] of points) if (at < month) reach(at, y, false);
  reach(month, placeOf(line, month), true);
  return runs;
}

/**
 * Fills each run as one shape, as wide at every point as the line is there. Stroking it piece by piece took over 250
 * strokes a frame where the lines gather, and that is what made it stutter.
 */
function fillRibbons(g: CanvasRenderingContext2D, runs: readonly Bead[][], edge: number, colour: string) {
  g.fillStyle = colour;
  for (const run of runs) {
    if (run.length < 2) continue;
    const headings = run.map((_, i) => {
      const [before, after] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]];
      return Math.atan2(after.y - before.y, after.x - before.x);
    });
    const quarter = Math.PI / 2;
    g.beginPath();
    // Out along one side, round the end, back along the other, and round the start.
    const side = (i: number, turn: number) => g.lineTo(run[i].x + (run[i].half + edge) * Math.cos(headings[i] + turn), run[i].y + (run[i].half + edge) * Math.sin(headings[i] + turn));
    const round = (i: number, from: number) => g.arc(run[i].x, run[i].y, run[i].half + edge, headings[i] + from, headings[i] + from + Math.PI);
    for (let i = 0; i < run.length; i++) side(i, -quarter);
    round(run.length - 1, -quarter);
    for (let i = run.length - 1; i >= 0; i--) side(i, quarter);
    round(0, quarter);
    g.fill();
  }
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
