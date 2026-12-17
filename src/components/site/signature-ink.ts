/*
 * The ink of a signature (calm climb, the visitor's pass): signature-state.ts's strokes on a canvas, wet when they are put
 * down and dry in two seconds. What has dried is drawn once, on a picture of its own, so a long name costs no more to add
 * to than a short one; and once all of it is dry nothing is drawn at all.
 */
import { LINE, type Dot, type Signature, type Stroke } from "./signature-state.ts";

const INK = "#1d2a5e";
const DRIES_MS = 2200;
/** Canvas px to a px of the line: sharp at twice the density, and when the pass is zoomed. */
const FINE = 3;
/** A name in type: its size, its baseline and the room it has. */
const TYPE = { size: 30, baseline: 47, from: 26, width: 184 } as const;
const ROUND = Math.PI * 2;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

function surface(canvas: HTMLCanvasElement) {
  canvas.width = LINE.width * FINE;
  canvas.height = LINE.height * FINE;
  const context = canvas.getContext("2d")!;
  context.scale(FINE, FINE);
  return context;
}

/** One stroke as it is now; returns whether any of it is still wet. */
function paintStroke(g: CanvasRenderingContext2D, stroke: Stroke, now: number): boolean {
  const down = stroke.filter(([, , , at]) => at <= now);
  if (!down.length) return true;
  let wet = down.length < stroke.length;

  // A smooth line through the middles of its dots, laid in small round ones that overlap.
  g.fillStyle = INK;
  g.beginPath();
  const dot = (x: number, y: number, half: number) => {
    g.moveTo(x + half, y);
    g.arc(x, y, half, 0, ROUND);
  };
  dot(down[0][0], down[0][1], down[0][2] * 1.12);
  const shine: [Dot, Dot, number][] = [];
  for (let k = 1; k < down.length; k += 1) {
    const [a, b] = [down[k - 1], down[k]];
    const z = down[k - 2] ?? a;
    const [x0, y0, x1, y1] = [(z[0] + a[0]) / 2, (z[1] + a[1]) / 2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.34));
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const q = 1 - t;
      dot(q * q * x0 + 2 * q * t * a[0] + t * t * x1, q * q * y0 + 2 * q * t * a[1] + t * t * y1, lerp((z[2] + a[2]) / 2, (a[2] + b[2]) / 2, t));
    }
    const age = now - b[3];
    if (age < DRIES_MS) {
      wet = true;
      shine.push([a, b, 1 - age / DRIES_MS]);
    }
  }
  const end = down[down.length - 1];
  dot(...(end.slice(0, 3) as [number, number, number]));
  g.globalAlpha = 0.93;
  g.fill();
  g.globalAlpha = 1;

  // On the ink alone: paler where the pen ran fast, deep where it stopped, and a shine along what is wet.
  g.globalCompositeOperation = "source-atop";
  for (let k = 2; k < down.length - 1; k += 1) {
    const [x, y, half] = down[k];
    if (half >= 0.95) continue;
    g.fillStyle = `rgb(120 135 190 / ${((0.95 - half) * 0.5).toFixed(2)})`;
    g.beginPath();
    g.arc(x, y, half * 0.8, 0, ROUND);
    g.fill();
  }
  for (const [x, y] of wet && down.length < stroke.length ? [down[0]] : [down[0], end]) {
    const pool = g.createRadialGradient(x, y, 0, x, y, 3.6);
    pool.addColorStop(0, "rgb(6 10 38 / 0.75)");
    pool.addColorStop(1, "rgb(6 10 38 / 0)");
    g.fillStyle = pool;
    g.fillRect(x - 4, y - 4, 8, 8);
  }
  g.lineCap = "round";
  for (const [a, b, left] of shine) {
    g.strokeStyle = `rgb(214 226 255 / ${(left * 0.75).toFixed(2)})`;
    g.lineWidth = Math.max(0.3, b[2] * 0.5);
    g.beginPath();
    g.moveTo(a[0] - a[2] * 0.25, a[1] - a[2] * 0.35);
    g.lineTo(b[0] - b[2] * 0.25, b[1] - b[2] * 0.35);
    g.stroke();
  }
  g.globalCompositeOperation = "source-over";
  return wet;
}

/** Draws `signature` on `canvas`, and the same again on `through`, the side the paper shows it from. */
export function inkSignature(signature: Signature, canvas: HTMLCanvasElement, through: HTMLCanvasElement) {
  const g = surface(canvas);
  const shown = surface(through);
  const dry = surface(document.createElement("canvas"));
  const face = `italic 400 ${TYPE.size}px ${getComputedStyle(canvas).fontFamily}`;
  let dried = 0;
  let version = -1;
  let frame = 0;

  const wipe = (context: CanvasRenderingContext2D) => context.clearRect(0, 0, LINE.width, LINE.height);
  const paint = () => {
    frame = 0;
    const now = performance.now();
    const strokes = signature.strokes();
    if (version !== signature.version || dried > strokes.length) {
      version = signature.version;
      dried = 0;
      wipe(dry);
    }
    while (dried < strokes.length && strokes[dried] !== signature.writing && strokes[dried].every(([, , , at]) => now - at >= DRIES_MS)) paintStroke(dry, strokes[dried++], now);
    wipe(g);
    g.drawImage(dry.canvas, 0, 0, LINE.width, LINE.height);
    const wet = strokes.slice(dried).filter((stroke) => paintStroke(g, stroke, now)).length > 0;
    if (signature.print) {
      const { text } = signature.print;
      g.font = face;
      g.fillStyle = INK;
      const fits = Math.min(1, TYPE.width / Math.max(1, g.measureText(text).width));
      g.save();
      g.translate(TYPE.from, TYPE.baseline);
      g.scale(fits, fits);
      g.fillText(text, 0, 0);
      g.restore();
    }
    wipe(shown);
    shown.drawImage(canvas, 0, 0, LINE.width, LINE.height);
    if (wet) draw();
  };
  const draw = () => {
    frame ||= requestAnimationFrame(paint);
  };
  draw();
  return { draw, stop: () => cancelAnimationFrame(frame) };
}
