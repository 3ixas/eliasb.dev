/*
 * Wool, drawn (calm climb; approved on board 5): one stitch worked out pixel by pixel as two legs of plied yarn under the
 * page's light, from the upper left, and loose yarn laid along any line. The light lies on the diagonal, so a cloth that is
 * turned to run down the page is lit from the same side. scarf-ink.ts makes the year of it.
 */

export type Colour = readonly [number, number, number];
export type Point = readonly [number, number];
type Pen = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const LIGHT = [-0.46, -0.46, 0.76] as const;

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, at: number) => from + (to - from) * at;
export const rgb = (colour: readonly number[]) => colour.map((part) => part | 0).join(",");

/** The same run of numbers, 0 to 1, for the same seed. */
export function rng(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [x - i, y - j];
  const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

export function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  return canvas;
}

/** How bright a strand is: u across it (-1 to 1), l along it in its own widths, lying in the direction (cos, sin). */
function strand(u: number, l: number, cos: number, sin: number, seed: number) {
  const z = Math.sqrt(Math.max(0, 1 - u * u));
  const ply = l * 2.1 + Math.asin(clamp((u + 1) / 2) * 2 - 1) * 1.15 + seed;
  const turn = Math.sin(ply);
  const groove = Math.pow(Math.abs(Math.cos(ply)), 0.55);
  // Each ply is round itself, which tips the surface along the strand.
  const nu = u * 0.9 + turn * 0.14;
  const nl = turn * 0.3;
  const [nx, ny, nz] = [cos * nl - sin * nu, sin * nl + cos * nu, z * 0.85 + 0.2];
  const lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / Math.hypot(nx, ny, nz));
  const fibre = noise(l * 3.1 + u * 1.6 + seed * 9, (u * 3.6 - l * 1.1) * 2.4 + seed * 5) - 0.5;
  return (0.5 + 0.66 * lit) * (0.8 + 0.2 * groove) * (1 + fibre * 0.3) * (0.84 + 0.16 * z) + 0.07 * (1 - z);
}

/** Cream wool goes into shade, and takes shadow, its own way. */
const cream = (colour: Colour) => colour[0] > colour[1];
/** A colour in more light or less: shade deepens it in its own hue, and light warms it. */
export function tone(colour: Colour, light: number): Colour {
  const k = Math.max(0, light);
  const [r, g, b] = colour;
  if (k < 1) return cream(colour) ? [r * k ** 0.96, g * k ** 0.98, b * k ** 1.12] : [r * k ** 1.12, g * k, b * k ** 1.08];
  return [r + (255 - r) * (k - 1) * 0.75, g + (252 - g) * (k - 1) * 0.7, b + (240 - b) * (k - 1) * 0.6];
}

/** A stitch on its own canvas, and where its foot is on it. */
export type Stitch = { canvas: HTMLCanvasElement; x: number; y: number };

/** One stitch, `size` device px each way: a V whose foot is tucked into the row before. No two seeds are quite alike. */
export function stitch(size: number, colour: Colour, seed: number): Stitch {
  const random = rng(seed * 977 + 13);
  const [x0, y0] = [size * 0.55, size * 0.75];
  const [wide, high] = [Math.ceil(size * 2.5), Math.ceil(size * 1.5)];
  const canvas = sheet(wide, high);
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(wide, high);
  const legs = [-1, 1].map((side) => {
    const j = () => (random() - 0.5) * 0.07;
    const P = [
      [-0.28 + j(), side * 0.03],
      [0.3 + j(), side * (0.2 + j() * 0.6)],
      [0.8 + j(), side * (0.4 + j() * 0.5)],
      [1.22 + j(), side * (0.33 + j())],
    ];
    const points: { x: number; y: number; l: number; r: number; t: number }[] = [];
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 22;
      const q = 1 - t;
      const part = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
      const [x, y] = [0, 1].map((axis) => part.reduce((sum, by, at) => sum + P[at][axis] * by, 0) * size);
      const was = points[i - 1];
      points.push({ x, y, l: was ? was.l + Math.hypot(x - was.x, y - was.y) : 0, r: size * (0.13 + 0.125 * Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.82)), 0.7)), t });
    }
    return { points, seed: random() * 6 };
  });
  const fat = size * 0.24;
  const bright = 0.95 + random() * 0.13;
  const deep = cream(colour) ? [colour[0] * 0.54, colour[1] * 0.465, colour[2] * 0.33] : [colour[0] * 0.36, colour[1] * 0.34, colour[2] * 0.27];

  for (let j = 0; j < high; j += 1)
    for (let i = 0; i < wide; i += 1) {
      const [X, Y] = [i + 0.5 - x0, j + 0.5 - y0];
      let covered = 0;
      let light = 0;
      let shade = 0;
      for (const leg of legs) {
        // The nearest place on the leg's middle line, and how far along, how fat and which way it lies there.
        let best = Infinity;
        let [on, at] = [1, 0];
        for (let k = 1; k < leg.points.length; k += 1) {
          const [A, B] = [leg.points[k - 1], leg.points[k]];
          const [dx, dy] = [B.x - A.x, B.y - A.y];
          const f = clamp(((X - A.x) * dx + (Y - A.y) * dy) / (dx * dx + dy * dy));
          const d = (X - A.x - dx * f) ** 2 + (Y - A.y - dy * f) ** 2;
          if (d < best) [best, on, at] = [d, k, f];
        }
        const [A, B] = [leg.points[on - 1], leg.points[on]];
        const [dx, dy] = [B.x - A.x, B.y - A.y];
        const long = Math.hypot(dx, dy);
        const far = Math.sqrt(best);
        const side = Math.sign(dx * (Y - A.y - dy * at) - dy * (X - A.x - dx * at));
        const r = lerp(A.r, B.r, at);
        const t = lerp(A.t, B.t, at);
        const fuzz = (noise(X * 0.9 + leg.seed * 20, Y * 0.9) - 0.5) * r * 0.3;
        const here = clamp((r + fuzz - far) * 1.1 + 0.5);
        if (here > covered) {
          covered = here;
          light = strand(clamp(far / r) * side, lerp(A.l, B.l, at) / fat, dx / long, dy / long, leg.seed) * (0.6 + 0.4 * clamp(t * 2.4)) * (1 - 0.2 * clamp((t - 0.72) * 3.4));
        }
        shade = Math.max(shade, (1 - clamp(Math.max(0, far - r * 0.8) / (size * 0.17))) * 0.42 * clamp(t * 3));
      }
      const alpha = covered + shade * (1 - covered);
      if (alpha <= 0) continue;
      const lit = covered ? tone(colour, light * bright) : [0, 0, 0];
      const o = (j * wide + i) * 4;
      for (let q = 0; q < 3; q += 1) image.data[o + q] = (lit[q] * covered + deep[q] * shade * (1 - covered)) / alpha;
      image.data[o + 3] = alpha * 255;
    }
  g.putImageData(image, 0, 0);
  return { canvas, x: x0, y: y0 };
}

/* ---- Loose yarn: short lengths of it, lit for sixteen directions, laid along a line ---- */

type Strip = { canvas: HTMLCanvasElement; period: number };
/** Lengths already made, kept by whoever draws with them and let go with it. */
export type Skein = Map<string, Strip>;

export function strip(skein: Skein, width: number, colour: Colour, turn: number): Strip {
  const key = `${width.toFixed(2)} ${colour} ${turn}`;
  const made = skein.get(key);
  if (made) return made;
  const period = Math.max(8, Math.round((TAU / 2.1) * width * 2.08));
  const [wide, high] = [period + 4, Math.ceil(width * 1.5)];
  const canvas = sheet(wide, high);
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(wide, high);
  const angle = (turn / 16) * TAU;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const step = ((TAU / 2.1) * 4) / period;
  for (let j = 0; j < high; j += 1)
    for (let i = 0; i < wide; i += 1) {
      const u = (j + 0.5 - high / 2) / (width / 2);
      const l = i % period;
      const lit = tone(colour, strand(clamp(Math.abs(u)) * Math.sign(u), l * step, cos, sin, 0.4) * 1.02);
      const o = (j * wide + i) * 4;
      for (let q = 0; q < 3; q += 1) image.data[o + q] = lit[q];
      image.data[o + 3] = clamp((1 - Math.abs(u)) * width * 0.55 + 0.5 + (noise(l * 0.5, j * 0.8) - 0.5) * 0.5) * 255;
    }
  g.putImageData(image, 0, 0);
  const cut = { canvas, period };
  skein.set(key, cut);
  return cut;
}

/**
 * Lays yarn along a line: the line and the yarn's width in the pen's units, k device px to one of them. Each straight of
 * the line is one length of it, cut only where the twist comes round again, so a long lead is a hundred cuts and not a
 * thousand; each runs on a pixel or two under the next, which closes the bends.
 */
export function yarn(g: Pen, skein: Skein, points: readonly Point[], width: number, colour: Colour, k: number, from = 0) {
  const base = g.getTransform();
  const lit: Strip[] = [];
  let run = from;
  for (let i = 1; i < points.length; i += 1) {
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
    const long = Math.hypot(bx - ax, by - ay);
    if (!long) continue;
    const [cos, sin] = [(bx - ax) / long, (by - ay) / long];
    const turn = (Math.round((Math.atan2(sin, cos) / TAU) * 16) + 16) % 16;
    const { canvas, period } = (lit[turn] ??= strip(skein, width * k, colour, turn));
    const high = canvas.height / k;
    g.setTransform(base);
    g.transform(cos, sin, -sin, cos, ax, ay);
    for (let at = 0; at < long; ) {
      const twist = ((run + at) * k) % period;
      const cut = Math.max(1 / k, Math.min(long - at, (period - twist) / k));
      g.drawImage(canvas, twist, 0, cut * k + 2, canvas.height, at, -high / 2, cut + 2 / k, high);
      at += cut;
    }
    run += long;
  }
  g.setTransform(base);
}

/** A smooth line through points. */
export function curve(through: readonly Point[], steps: number): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < through.length - 1; i += 1) {
    const [a, b, c, d] = [through[Math.max(0, i - 1)], through[i], through[i + 1], through[Math.min(through.length - 1, i + 2)]];
    for (let j = i ? 1 : 0; j <= steps; j += 1) {
      const t = j / steps;
      const on = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      out.push([on(0), on(1)]);
    }
  }
  return out;
}
export function trace(g: Pen, points: readonly Point[]) {
  g.beginPath();
  points.forEach(([x, y], index) => (index ? g.lineTo(x, y) : g.moveTo(x, y)));
}
/** A line of one colour along points. */
export function line(g: Pen, points: readonly Point[], style: string, width: number) {
  trace(g, points);
  g.strokeStyle = style;
  g.lineWidth = width;
  g.stroke();
}

/**
 * The shadow alone of what `draw` draws, thrown down and to the right on the page whichever way the cloth runs: the thing
 * itself is drawn far off the canvas, since a canvas blurs shadows in every browser and filters in only some.
 */
export function cast(g: Pen, draw: (g: Pen) => void, { k, x, y, blur, alpha, dark }: { k: number; x: number; y: number; blur: number; alpha: number; dark: boolean }) {
  const far = 20000;
  const m = g.getTransform();
  const turned = m.a === 0;
  g.save();
  g.shadowColor = `rgba(${dark ? "0,0,0" : "18,12,5"},${alpha})`;
  g.shadowBlur = blur * k;
  g.shadowOffsetX = (turned ? y : x) * k + far;
  g.shadowOffsetY = (turned ? x : y) * k;
  g.setTransform(m.a, m.b, m.c, m.d, m.e - far, m.f);
  g.fillStyle = g.strokeStyle = "#000";
  draw(g);
  g.restore();
}
