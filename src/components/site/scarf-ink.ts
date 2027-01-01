import { lay, lean, levelAt, middle, needles, onNeedle, rise, type Lie, type Needle, type Year } from "@/components/site/scarf-state";
import { cast, clamp, curve, line, noise, rgb, rng, sheet, stitch, strip, tone, trace, yarn, type Colour, type Point, type Skein, type Stitch } from "@/components/site/wool";

/*
 * How GitHub's year is drawn (calm climb; approved on board 5): the cloth laid once on one canvas, which the scroll then
 * only uncovers; the two needles with the loops on them, redrawn where they stand; the ball, and the yarn going off to it.
 * Making it is a couple of hundred milliseconds of work, so it is made in small steps and given back between them
 * (`makeScarf` is a generator, scarf.ts its clock). Everything is in the scarf's own directions, s and t (scarf-state.ts).
 */

type Pen = CanvasRenderingContext2D;

/** Stitches to a day, each way. */
const PER = 3;
const TAU = Math.PI * 2;
/** Wool for a day with nothing and GitHub's four greens, and last the plain rows before the year begins. */
const WOOL: { light: readonly Colour[]; dark: readonly Colour[] } = {
  light: [[252, 243, 222], [158, 221, 156], [82, 186, 104], [42, 143, 72], [20, 92, 50], [226, 212, 184]],
  dark: [[190, 183, 164], [128, 188, 128], [66, 160, 88], [36, 126, 64], [24, 94, 54], [160, 151, 130]],
};
const PLAIN = 5;
/** A needle's length, and the day beside the total: its side and the room round it for its shadow. */
const NEEDLE = 10.6;
const SWATCH = { across: 62, down: 48, pad: 12 } as const;
/** How much larger the chosen day stands. */
const LIFTED = 1.42;

const light = (alpha: number) => `rgba(255,252,240,${alpha})`;
const shade = (alpha: number) => `rgba(22,15,6,${alpha})`;

/** A canvas and the room it takes, with the scarf's 0, 0 at (s, t) in it. */
type Piece = { canvas: HTMLCanvasElement; g: Pen; s: number; t: number };
export type Stand = { /** Where each needle is along the cloth, as far across as t from its middle. */ working: (t: number) => number; resting: (t: number) => number; from: Point };
export type Scarf = {
  cloth: Piece;
  pins: Piece;
  lead: Piece;
  lift: Piece;
  wool: Piece;
  under: Piece;
  /** Builds and caches one level's swatch canvas on demand (skipped when hidden). */
  swatch: (level: number) => HTMLCanvasElement;
  ball: number;
  /** Draws the needles where the cloth is `along` long, its middle row at 0, 0. */
  stand: (along: number, tick: number) => Stand;
  /** Draws the yarn from the last stitch to the ball; `at` is where 0, 0 is. */
  pay: (from: Point, ball: Point, at: Point) => void;
  /** Draws a day come up off the cloth, ringed for the keyboard; returns where its middle is. */
  raise: (day: number, ringed: boolean) => Point;
  free: () => void;
};

export function* makeScarf(year: Year, lie: Lie, k: number, dark: boolean): Generator<void, Scarf> {
  const { b, across, weeks } = lie;
  const { before, last } = year;
  const wool = WOOL[dark ? "dark" : "light"];
  const cells = before + year.days.length;
  const [W, full] = [b / PER, weeks * b];
  const skein: Skein = new Map();
  const at = (s: number, t: number) => lay(lie, s, t);
  const kind = (cell: number) => (cell < before ? PLAIN : levelAt(year, cell));
  const throwing = (x: number, y: number, blur: number, alpha: number) => ({ k, x: b * x, y: b * y, blur: b * blur, alpha, dark });

  const view = ({ g, s, t }: Pick<Piece, "g" | "s" | "t">) => (across ? g.setTransform(k, 0, 0, k, s * k, t * k) : g.setTransform(0, k, k, 0, t * k, s * k));
  const piece = (along: number, over: number, s: number, t: number): Piece => {
    const [wide, high] = across ? [along, over] : [over, along];
    const canvas = sheet(wide * k, high * k);
    canvas.style.width = `${canvas.width / k}px`;
    canvas.style.height = `${canvas.height / k}px`;
    const made = { canvas, g: canvas.getContext("2d")!, s, t };
    view(made);
    return made;
  };
  const wipe = (on: Piece) => {
    on.g.setTransform(1, 0, 0, 1, 0, 0);
    on.g.clearRect(0, 0, on.canvas.width, on.canvas.height);
    view(on);
  };

  /* ---- The stitches: a few of each colour ---- */

  const stitches: Stitch[][] = [];
  for (const [index, colour] of wool.entries()) {
    const some: Stitch[] = [];
    for (let n = 1; n <= 8; n += 1) {
      some.push(stitch(W * k, colour, index * 31 + n));
      yield;
    }
    stitches.push(some);
  }
  /** Across: blocks stand a hair apart, and the outermost stitches roll under. */
  const column = (q: number) => {
    const t = (Math.floor(q / PER) - 3 + (((q % PER) + 0.5) / PER - 0.5) * 0.93) * b;
    const edge = Math.abs(t) / (3.5 * b);
    return edge > 0.94 ? t * (1 - (edge - 0.94) * 0.55) : t;
  };
  const row = (r: number) => (Math.floor(r / PER) + 0.5 + (((r % PER) + 0.02) / PER - 0.5) * 0.93) * b;
  /** One row of a day's stitches, the same three each time. */
  const knitRow = (g: Pen, cell: number, r: number) => {
    const some = stitches[kind(cell)];
    const first = (cell % 7) * PER;
    for (let q = first; q < first + PER; q += 1) {
      const random = rng(r * 211 + q * 7 + 3);
      const [x, y] = at(row(r), column(q));
      const one = some[(random() * some.length) | 0];
      const m = g.getTransform();
      g.translate(x + (random() - 0.5) * b * 0.018, y + (random() - 0.5) * b * 0.018);
      g.rotate(Math.atan(lean(lie, x)) + (random() - 0.5) * 0.1);
      const size = 0.97 + random() * 0.08;
      g.scale(size, size * (q === 0 || q === 7 * PER - 1 ? 0.84 : 1));
      g.drawImage(one.canvas, -one.x / k, -one.y / k, one.canvas.width / k, one.canvas.height / k);
      g.setTransform(m);
    }
  };

  /* ---- The cloth ---- */

  const cloth = piece(3.4 * b + (weeks + 1.6) * b, 12.4 * b, 3.4 * b, 6 * b);
  const g = cloth.g;
  const random = rng(77);
  const along = (t: number, off = 0, from = 0): Point[] => {
    const line: Point[] = [];
    for (let s = from; s <= full; s += b / 2) {
      const [x, y] = at(s, t);
      line.push([x, y + off]);
    }
    return line;
  };
  // Deep wool under the stitches, so a gap in them is never the ground.
  for (let cell = 0; cell < cells; cell += 1) {
    const [week, day] = [Math.floor(cell / 7), cell % 7];
    const colour = wool[kind(cell)];
    const pale = colour[0] > colour[1] ? 1.3 : 1;
    const end = (day < last ? weeks : weeks - 1) * b - 0.1 * b;
    const edge = 3.4 * b;
    const corner = (s: number, t: number) => at(Math.min(s, end), Math.max(-edge, Math.min(edge, t)));
    g.fillStyle = `rgb(${rgb([colour[0] * 0.46 * pale, colour[1] * 0.45 * pale, colour[2] * 0.4 * pale])})`;
    const [s, t] = [week * b - 0.5, (day - 3.5) * b - 0.5];
    trace(g, [corner(s, t), corner(s + b + 1, t), corner(s + b + 1, t + b + 1), corner(s, t + b + 1)]);
    g.fill();
  }
  yield;
  for (let r = 0; r < weeks * PER; r += 1) {
    const week = Math.floor(r / PER) * 7;
    for (let day = 0; day < 7; day += 1) if (week + day < cells) knitRow(g, week + day, r);
    if (r % 4 === 3) yield;
  }
  g.globalCompositeOperation = "source-atop";
  g.lineCap = "round";
  // Each day stands up a little from the next: a soft valley round it, lit on its far lip. The plain rows have none.
  for (let day = 1; day < 7; day += 1) {
    const [t, from] = [(day - 3.5) * b, day < before ? b : 0];
    const valley = along(t, 0, from);
    line(g, valley, shade(0.13), b * 0.13);
    line(g, valley, shade(0.1), b * 0.06);
    line(g, along(t, b * 0.09, from), light(0.13), b * 0.07);
  }
  yield;
  for (let week = 1; week < weeks; week += 1) {
    const valley = [at(week * b - b * 0.03, -3.5 * b), at(week * b - b * 0.03, 3.5 * b)];
    line(g, valley, shade(0.12), b * 0.13);
    line(g, valley, shade(0.1), b * 0.06);
    line(g, valley.map(([x, y]) => [x + b * 0.09, y] as const), light(0.11), b * 0.07);
  }
  yield;
  // Its edges roll away: the near one into shade, the far one lit along its top.
  for (const [width, alpha] of [[0.5, 0.1], [0.3, 0.14], [0.14, 0.2]]) line(g, along(3.42 * b), shade(alpha), b * width);
  line(g, along(-3.4 * b), shade(0.16), b * 0.14);
  line(g, along(-3.16 * b), light(0.1), b * 0.2);
  // The two rises: light on the side that faces it, and shade going down the other.
  const [falling, facing] = [g.createLinearGradient(0, 0, full, 0), g.createLinearGradient(0, 0, full, 0)];
  for (let i = 0; i <= 160; i += 1) {
    const s = (i / 160) * full;
    const slope = (rise(lie, s + 3) - rise(lie, s - 3)) / 6;
    falling.addColorStop(i / 160, `rgba(26,17,6,${clamp(-slope * 1.1).toFixed(3)})`);
    facing.addColorStop(i / 160, `rgba(255,246,214,${clamp(slope * 0.5).toFixed(3)})`);
  }
  for (const fill of [falling, facing]) {
    g.fillStyle = fill;
    g.fillRect(-b, -6 * b, (weeks + 2) * b, 12 * b);
  }
  g.globalCompositeOperation = "source-over";
  yield;
  // Loose hairs: a bloom along the edges, and a few lying across the face.
  const hair = (on: Pen, x: number, y: number, angle: number, long: number, turn: number) => {
    on.beginPath();
    on.moveTo(x, y);
    on.quadraticCurveTo(x + Math.cos(angle) * long * 0.6, y + Math.sin(angle) * long * 0.6, x + Math.cos(angle + turn) * long, y + Math.sin(angle + turn) * long);
    on.stroke();
  };
  g.lineWidth = b * 0.026;
  for (let i = 0; i < 1500; i += 1) {
    const edge = i < 900;
    const s = random() * (weeks - 1) * b;
    const side = random() < 0.5 ? -1 : 1;
    const t = edge ? side * 3.36 * b : (random() * 2 - 1) * 3.3 * b;
    const colour = wool[kind(Math.floor(s / b) * 7 + Math.max(0, Math.min(6, Math.floor(t / b + 3.5))))];
    const [x, y] = at(s, t);
    g.strokeStyle = `rgba(${rgb(tone(colour, edge ? 1.02 : 1.25))},${(edge ? 0.5 : 0.3) * (0.5 + random() * 0.5)})`;
    hair(g, x, y, edge ? (side * Math.PI) / 2 + (random() - 0.5) * 2 : random() * TAU, b * (0.07 + random() * 0.13), 0.9);
    if (i % 250 === 249) yield;
  }

  /* ---- Its oldest end: the fringe, tied, and the chain it was cast on with ---- */

  const cream = wool[0];
  const deep = (alpha: number, by = 0.3) => `rgba(${rgb(cream.map((part) => part * by))},${alpha})`;
  const thread = b * 0.165;
  const foot = middle(lie, 0);
  const TASSELS = 14;
  const tassel = (index: number) => (index - (TASSELS - 1) / 2) * ((6.75 * b) / TASSELS) + foot;
  const strands: Point[][] = [];
  for (let i = 0; i < TASSELS; i += 1) {
    const t = tassel(i);
    const drift = (random() - 0.5) * 0.5 * b;
    for (const j of [-1, 1, 0]) {
      const long = b * (2.15 + random() * 0.4);
      const bend = [(random() - 0.5) * b * 0.12, random(), (random() - 0.5) * b * 0.22];
      strands.push(
        curve(
          [
            [0.02 * b, t + j * thread * 0.4],
            [-0.34 * b, t + j * thread * 0.35],
            [-0.8 * b, t + j * thread * 0.95 + drift * 0.1],
            [-1.4 * b, t + j * thread * 1.15 + drift * 0.3 + bend[0]],
            [-long, t + j * thread * (1.2 + bend[1]) + drift * 0.62 + bend[2]],
          ],
          10,
        ),
      );
    }
  }
  g.lineJoin = "round";
  const every = (on: Pen) => {
    on.lineWidth = thread;
    for (const points of strands) {
      trace(on, points);
      on.stroke();
    }
  };
  cast(g, every, throwing(0.03, 0.05, 0.08, dark ? 0.9 : 0.5));
  yield;
  cast(g, every, throwing(0.1, 0.14, 0.3, dark ? 0.6 : 0.2));
  yield;
  for (const [index, points] of strands.entries()) {
    line(g, points, deep(0.5), thread * 1.2);
    yarn(g, skein, points, thread, cream, k, index * 7.3);
    const [x, y] = points[points.length - 1];
    g.lineWidth = b * 0.028;
    g.strokeStyle = `rgba(${rgb(tone(cream, 1))},.8)`;
    for (let n = 0; n < 5; n += 1) {
      const angle = Math.PI + (random() - 0.5) * 1.3;
      const long = b * (0.08 + random() * 0.12);
      line(g, [[x, y + (random() - 0.5) * thread * 0.7], [x + Math.cos(angle) * long, y + Math.sin(angle) * long]], `rgba(${rgb(tone(cream, 1))},.8)`, b * 0.028);
    }
    if (index % 4 === 3) yield;
  }
  for (let i = 0; i < TASSELS; i += 1) {
    const t = tassel(i);
    for (const x of [-0.42, -0.31]) {
      const tie = curve([[(x + 0.07) * b, t - thread * 1.12], [x * b, t - thread * 0.5], [(x - 0.035) * b, t + thread * 0.3], [(x + 0.04) * b, t + thread * 1.12]], 5);
      line(g, tie, deep(0.55, 0.28), thread * 1.35);
      yarn(g, skein, tie, thread * 1.02, cream, k, i * 5);
    }
    if (i % 4 === 3) yield;
  }
  for (let t = -3.42 * b; t < 3.36 * b; t += b * 0.235) {
    const link = curve([[-0.1 * b, t - b * 0.02 + foot], [0.02 * b, t + b * 0.06 + foot], [0.03 * b, t + b * 0.2 + foot], [-0.1 * b, t + b * 0.3 + foot]], 5);
    line(g, link, deep(0.5), thread * 1.35);
    yarn(g, skein, link, thread * 0.98, cream, k, t + 99 * b);
  }
  yield;
  // What it throws on the ground: furthest where it is lifted, and where it lies flat only the line it touches along.
  g.globalCompositeOperation = "destination-over";
  const shadow = (up: number) => (on: Pen) => {
    const near: Point[] = [];
    for (let s = full; s >= 0; s -= b / 2) {
      const [x, y] = at(s, 3.36 * b);
      near.push([x + rise(lie, s) * up * 0.4, y + rise(lie, s) * up]);
    }
    trace(on, [...along(-3.3 * b), ...near]);
    on.fill();
  };
  cast(g, shadow(0.5), throwing(0.05, 0.08, 0.1, dark ? 0.9 : 0.5));
  yield;
  cast(g, shadow(1), throwing(0.2, 0.26, 0.42, dark ? 0.8 : 0.28));
  yield;
  cast(g, shadow(1.3), throwing(0.45, 0.62, 1.3, dark ? 0.7 : 0.17));
  g.globalCompositeOperation = "source-over";
  yield;

  /* ---- The needles: turned rosewood, a black knob on each, drawn point down ---- */

  const thick = b * 0.4;
  function* needle(up: 1 | -1): Generator<void, HTMLCanvasElement> {
    const [wide, high] = [Math.ceil(b * k), Math.ceil(NEEDLE * b * k)];
    const canvas = sheet(wide, high);
    const on = canvas.getContext("2d")!;
    const knob = b * 0.42;
    const dim = dark ? 0.86 : 1;
    const band = 48;
    for (let top = 0; top < high; top += band) {
      const rows = Math.min(band, high - top);
      const image = on.createImageData(wide, rows);
      for (let j = 0; j < rows; j += 1)
        for (let i = 0; i < wide; i += 1) {
          const [x, y] = [(i + 0.5) / k - b / 2, (j + top + 0.5) / k];
          const out = Math.hypot(x, y - knob);
          let colour: readonly number[];
          let alpha: number;
          if (out < knob + 0.5 && y < knob * 1.86) {
            alpha = clamp((knob - out) * k + 0.5);
            const [nx, ny] = [x / knob, (up * (y - knob)) / knob];
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const v = 18 + 52 * Math.max(0, nx * -0.46 + ny * -0.46 + nz * 0.76);
            const shine = Math.pow(Math.max(0, nx * -0.28 + ny * -0.28 + nz * 0.92), 46);
            const rim = Math.pow(1 - nz, 3) * 0.35 * clamp(nx + ny);
            colour = [v + 190 * shine + 90 * rim, v * 0.95 + 186 * shine + 86 * rim, v * 0.95 + 180 * shine + 84 * rim];
          } else {
            const tip = (NEEDLE * b - y) / (1.9 * b);
            const r = (thick / 2) * (tip < 1 ? Math.pow(Math.max(0, Math.sin((clamp(tip * 0.94 + 0.06) * Math.PI) / 2)), 0.8) : 1);
            alpha = clamp((r - Math.abs(x)) * k + 0.5);
            if (alpha <= 0 || y < knob) continue;
            const u = clamp(Math.abs(x) / Math.max(0.1, r)) * Math.sign(x);
            const nz = Math.sqrt(1 - u * u);
            const shine = Math.pow(Math.max(0, u * -0.36 + nz * 0.93), 60);
            const grain = noise(x * 2.6 + Math.sin(y * 0.02) * 2, y * 0.035) * 0.6 + noise(x * 8, y * 0.11) * 0.4;
            const v = (0.3 + 0.82 * Math.max(0, u * -0.62 + nz * 0.78)) * (0.62 + grain * 0.72) * (y < knob * 2.1 ? 0.62 : 1);
            colour = [158 * v + 78 * shine, 95 * v + 70 * shine, 62 * v + 60 * shine];
          }
          const o = (j * wide + i) * 4;
          for (let q = 0; q < 3; q += 1) image.data[o + q] = colour[q] * dim;
          image.data[o + 3] = alpha * 255;
        }
      on.putImageData(image, 0, top);
      yield;
    }
    return canvas;
  }
  const working = yield* needle(1);
  const resting = yield* needle(-1);
  const still = needles(year, b);
  const above = NEEDLE * b - still.working.t + 0.9 * b;
  const pins = piece(10 * b, above + still.resting.t + NEEDLE * b + 0.9 * b, 6 * b, above);

  // Pre-render the needles' blurred shadow capsules once so per-frame stand() never runs ctx.shadowBlur.
  const needleShadow = (blur: number, alpha: number) => {
    const pad = Math.ceil((blur * 3 + thick) * 1.1);
    const length = 9.75 * b;
    const wide = pad * 2;
    const high = length + pad * 2;
    const canvas = sheet(wide * k, high * k);
    const g = canvas.getContext("2d")!;
    g.setTransform(k, 0, 0, k, pad * k, (pad + 10.1 * b) * k);
    cast(
      g,
      (pen) => {
        trace(pen, [[0, -10.1 * b], [0, -0.35 * b]]);
        pen.lineWidth = (thick / 2) * 1.8;
        pen.lineCap = "round";
        pen.stroke();
      },
      { k, x: 0, y: 0, blur, alpha, dark },
    );
    return { canvas, x: pad, y: pad + 10.1 * b, w: canvas.width / k, h: canvas.height / k };
  };
  const strong = dark ? 0.8 : 1;
  const pinShadows = [
    { ...needleShadow(b * 0.12, 0.42 * strong), ox: b * 0.08, oy: b * 0.1 },
    { ...needleShadow(b * 0.5, 0.2 * strong), ox: b * 0.26, oy: b * 0.34 },
  ] as const;
  yield;

  const stand = (length: number, tick: number): Stand => {
    const on = pins.g;
    const pair = needles(year, b, tick);
    const r = thick / 2;
    const week = Math.min(weeks - 1, Math.max(0, Math.ceil(length / b - 0.02) - 1));
    wipe(pins);
    const base = on.getTransform();
    const leanAngle = Math.atan(lean(lie, length));
    const drawShadow = ({ s, t, a }: Needle, up: boolean) => {
      for (const sh of pinShadows) {
        on.setTransform(base);
        on.translate(sh.ox, sh.oy);
        on.rotate(leanAngle);
        on.translate(s, t);
        on.rotate(a);
        if (up) on.scale(1, -1);
        on.drawImage(sh.canvas, -sh.x, -sh.y, sh.w, sh.h);
      }
    };
    drawShadow(pair.resting, true);
    drawShadow(pair.working, false);
    on.setTransform(base);
    on.rotate(leanAngle);
    const draw = ({ s, t, a }: Needle, canvas: HTMLCanvasElement, up: boolean) => {
      const m = on.getTransform();
      on.translate(s, t);
      on.rotate(a);
      if (up) on.scale(1, -1);
      on.drawImage(canvas, -b / 2, -NEEDLE * b, b, NEEDLE * b);
      on.setTransform(m);
    };
    /** The live stitches over a needle, each drawn out of the row it was knitted in. */
    const loops = (which: Needle, from: number, to: number, of: number, edge: number) => {
      for (let q = from; q < to; q += 1) {
        const cell = Math.max(0, Math.min(cells - 1, of * 7 + Math.floor(q / PER)));
        const t = column(q);
        const s = onNeedle(which, t);
        const sway = Math.sin(q * 5.3) * W * 0.06;
        const loop = curve([[Math.min(edge, s - r * 1.5), t + W * 0.2], [s - r * 1.15, t + W * 0.14 + sway], [s - r * 0.1, t - W * 0.08], [s + r * 1.02, t - W * 0.16 + sway], [s + r * 1.2, t - W * 0.02]], 5);
        on.lineCap = "butt";
        line(on, loop, "rgba(20,12,4,.5)", W * 0.8);
        yarn(on, skein, loop, W * 0.62, wool[kind(cell)], k, q * 3.1);
      }
    };
    draw(pair.resting, resting, true);
    loops(pair.resting, last * PER, 7 * PER, Math.max(0, week - 1), -b - W * 0.5);
    draw(pair.working, working, false);
    loops(pair.working, 0, last * PER, week, -W * 0.4);
    const leaves = pair.step + 0.12 * b;
    return {
      working: (t) => length + onNeedle(pair.working, t),
      resting: (t) => length + onNeedle(pair.resting, t),
      from: [length + onNeedle(pair.working, leaves) + r, middle(lie, length) + leaves],
    };
  };

  /* ---- The ball: strands wound side by side round one axis, then the ball is turned and wound again ---- */

  const radius = 2.75 * b;
  const dye = wool[Math.max(1, levelAt(year, cells - 1))];
  const strandOf = b * 0.2;
  const side = 2 * radius + b;
  const ball = piece(side, side, side / 2, side / 2);
  {
    const on = ball.g;
    const chance = rng(31);
    type Axis = readonly [number, number, number];
    const unit = (v: Axis) => v.map((part) => part / Math.hypot(...v)) as unknown as Axis;
    const cross = (p: Axis, q: Axis): Axis => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    on.lineCap = on.lineJoin = "round";
    on.save();
    on.beginPath();
    on.arc(0, 0, radius - strandOf * 0.1, 0, TAU);
    on.clip();
    on.fillStyle = `rgb(${rgb(dye.map((part) => part * 0.42))})`;
    on.fill();
    for (let n = 0; n < 17; n += 1) {
      const angle = n * 2.399 + chance() * 0.5;
      const tilt = n < 13 ? 0.15 + chance() * 0.75 : [0.3, 0.62, 0.2, 0.48][n - 13];
      const axis = unit([Math.cos(angle), Math.sin(angle), tilt]);
      const u = unit(cross(axis, [0.31, 0.2, 0.93]));
      const v = cross(axis, u);
      const wide = n < 13 ? 11 : 8;
      const off = (chance() - 0.5) * 0.7;
      for (let j = 0; j < wide; j += 1) {
        const up = off + (j - wide / 2) * (strandOf / radius) * 1.02 + (chance() - 0.5) * 0.02;
        let seen: Point[] = [];
        const wind = () => {
          if (seen.length > 3) {
            line(on, seen, `rgba(${rgb(dye.map((part) => part * 0.16))},.42)`, strandOf * 1.42);
            yarn(on, skein, seen, strandOf, dye, k, j * 9 + n * 4);
          }
          seen = [];
        };
        for (let a = 0; a <= 72; a += 1) {
          const turn = (a / 72) * TAU + 0.4;
          const [x, y, z] = [0, 1, 2].map((q) => axis[q] * Math.sin(up) + Math.cos(up) * (u[q] * Math.cos(turn) + v[q] * Math.sin(turn)));
          if (z > -0.04) seen.push([x * (radius - strandOf * 0.4), y * (radius - strandOf * 0.4)]);
          else wind();
        }
        wind();
        if (j % 3 === 2) yield;
      }
    }
    on.restore();
    on.strokeStyle = `rgba(${rgb(tone(dye, 0.8))},.75)`;
    on.lineWidth = strandOf * 0.4;
    on.beginPath();
    on.arc(0, 0, radius - strandOf * 0.26, 0, TAU);
    on.stroke();
    on.strokeStyle = `rgba(${rgb(tone(dye, 0.95))},.5)`;
    on.lineWidth = b * 0.026;
    for (let i = 0; i < 260; i += 1) {
      const a = chance() * TAU;
      const long = b * (0.1 + chance() * 0.22);
      hair(on, Math.cos(a) * radius * 0.97, Math.sin(a) * radius * 0.97, a + (chance() - 0.5) * 2, long, 0.8);
    }
  }
  yield;
  const pool = 2 * radius + 5 * b;
  const under = piece(pool, pool, pool / 2, pool / 2);
  const disc = (by: number) => (on: Pen) => {
    on.beginPath();
    on.arc(0, 0, radius * by, 0, TAU);
    on.fill();
  };
  cast(under.g, disc(0.9), throwing(0.42, 0.5, 0.35, dark ? 0.67 : 0.42));
  cast(under.g, disc(0.96), throwing(0.8, 1, 1.1, dark ? 0.38 : 0.24));
  yield;

  /* ---- The yarn between them, slack along the ground and taken up as the year is knitted ---- */

  const lead = across ? piece((weeks + 9) * b, 9 * b, 0, 2 * b) : piece(8 * b, 10 * b, 0, 0);
  const pay = (from: Point, to: Point, origin: Point) => {
    [lead.s, lead.t] = origin;
    const on = lead.g;
    const width = b * 0.185;
    const [x, y] = from;
    const end: Point = [to[0] - radius * 0.5, to[1] + radius * 0.58];
    const far = end[0] - x;
    const slack = clamp((far - 4.5 * b) / (9 * b));
    const sets = Math.min(0.9 * b, far * 0.14);
    const loose: Point[] = [[x, y], [x + sets, y + 0.9 * b], [x + far * 0.34, 4.5 * b], [x + far * 0.56, 3.1 * b], [x + far * 0.8, 4.7 * b], end];
    // Pulled short it hangs in one easy bend, from wherever across the needle today's last stitch is. From the first days
    // of a week, with the ball across from it, it goes over in one slow S and in under the ball.
    const low = Math.max(3.95 * b, y + 1.1 * b);
    const tight: Point[] =
      y < 0.2 * b
        ? [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => {
            const [p, q, r, u] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
            return [x + far * (0.6 * q + 0.42 * r + u), y * p + (y + 0.3 * b) * q + to[1] * (r + u)];
          })
        : [[x, y], [x + sets, y + 0.9 * b], [x + far * 0.34, (y + 0.9 * b + low) / 2], [x + far * 0.56, low], [x + far * 0.76, Math.max(3.85 * b, y + 0.7 * b)], end];
    const lies = curve(tight.map(([s, t], n): Point => [s + (loose[n][0] - s) * slack, t + (loose[n][1] - t) * slack]), 26);
    const shadowInk = dark ? "0,0,0" : "18,12,5";
    const softStroke = (ox: number, oy: number, passes: readonly (readonly [number, number])[]) => {
      on.save();
      on.translate(ox, oy);
      on.lineCap = on.lineJoin = "round";
      trace(on, lies);
      for (const [w, alpha] of passes) {
        on.strokeStyle = `rgba(${shadowInk},${alpha.toFixed(3)})`;
        on.lineWidth = w;
        on.stroke();
      }
      on.restore();
    };
    const tightAlpha = dark ? 0.8 : 0.45;
    const wideAlpha = dark ? 0.6 : 0.2;
    wipe(lead);
    // Widening translucent strokes match the soft falloff of ctx.shadowBlur without CPU blur readback on every scroll frame.
    softStroke(b * 0.1, b * 0.15, [
      [width + b * 0.84, wideAlpha * 0.06],
      [width + b * 0.58, wideAlpha * 0.14],
      [width + b * 0.34, wideAlpha * 0.24],
      [width + b * 0.14, wideAlpha * 0.3],
    ]);
    softStroke(b * 0.05, b * 0.07, [
      [width + b * 0.2, tightAlpha * 0.16],
      [width + b * 0.1, tightAlpha * 0.34],
      [width + b * 0.02, tightAlpha * 0.46],
    ]);
    yarn(on, skein, lies, width, dye, k);
  };

  /* ---- One day, come up off the cloth, and large beside the total ---- */

  const lift = piece(2.8 * b, 2.8 * b, 1.4 * b, 1.4 * b);
  const raise = (day: number, ringed: boolean): Point => {
    const cell = day + before;
    const on = lift.g;
    const [x, y] = at((Math.floor(cell / 7) + 0.5) * b, ((cell % 7) - 3) * b);
    const angle = Math.atan(lean(lie, x));
    const box = (half: number, round: number) => {
      on.beginPath();
      on.roundRect(-half * b * LIFTED, -half * b * LIFTED, 2 * half * b * LIFTED, 2 * half * b * LIFTED, b * round);
    };
    const block = (pen: Pen) => {
      pen.save();
      pen.rotate(angle);
      box(0.47, 0.12);
      pen.fill();
      pen.restore();
    };
    wipe(lift);
    const round = (half: number, radius: number, style: string, width: number) => {
      on.save();
      on.rotate(angle);
      box(half, radius);
      on.strokeStyle = style;
      on.lineWidth = width;
      on.stroke();
      on.restore();
    };
    cast(on, block, throwing(0.1, 0.14, 0.16, 0.6));
    cast(on, block, throwing(0.24, 0.34, 0.5, 0.42));
    on.fillStyle = `rgb(${rgb(wool[kind(cell)].map((part) => part * 0.44))})`;
    block(on);
    on.save();
    on.scale(LIFTED, LIFTED);
    on.translate(-x, -y);
    const first = Math.floor(cell / 7) * PER;
    for (let r = first; r < first + PER; r += 1) knitRow(on, cell, r);
    // Drawn last, round the outside of its stitches, which stand past the block at its sides.
    on.restore();
    if (ringed) {
      round(0.655, 0.24, dark ? "#0c0f17" : "#fffdf6", 5.5);
      round(0.645, 0.23, dark ? "#f4f4f2" : "#141416", 2.5);
    } else round(0.6, 0.2, light(dark ? 0.6 : 0.95), 1.5);
    return [x - b * 0.08, y - b * 0.12];
  };
  const swatches: (HTMLCanvasElement | undefined)[] = [];
  const big = SWATCH[across ? "across" : "down"];
  const swatchOf = (level: number): HTMLCanvasElement => {
    const existing = swatches[level];
    if (existing) return existing;
    const size = big / PER;
    const some: Stitch[] = [];
    for (let n = 0; n < 5; n += 1) some.push(stitch(size * k, wool[level], 400 + n + level * 9));
    const whole = big + SWATCH.pad * 2;
    const { canvas, g: on } = piece(whole, whole, SWATCH.pad, SWATCH.pad);
    const square = (pen: Pen) => pen.fillRect(2, 2, big - 4, big - 4);
    cast(on, square, { k, x: 1.5, y: 2, blur: 3, alpha: 0.45, dark });
    cast(on, square, { k, x: 3, y: 4, blur: 9, alpha: 0.2, dark });
    on.fillStyle = `rgb(${rgb(wool[level].map((part) => part * 0.44))})`;
    on.fillRect(1.5, 1.5, big - 3, big - 3);
    const chance = rng(9);
    for (let r = 0; r < PER; r += 1)
      for (let q = 0; q < PER; q += 1) {
        const one = some[(r * 2 + q * 3) % 5];
        const m = on.getTransform();
        on.translate((r + 0.06) * size, (q + 0.5) * size);
        on.rotate((chance() - 0.5) * 0.08);
        on.drawImage(one.canvas, -one.x / k, -one.y / k, one.canvas.width / k, one.canvas.height / k);
        on.setTransform(m);
      }
    swatches[level] = canvas;
    return canvas;
  };

  // Pre-cut the yarn angles the needle loops (along s) and the lead ask for, so scroll frames never stall cutting strips.
  for (const turn of [14, 15, 0, 1, 2]) {
    for (const colour of wool) strip(skein, W * 0.62 * k, colour, turn);
    yield;
  }
  for (let turn = 0; turn < 16; turn += 1) {
    strip(skein, b * 0.185 * k, dye, turn);
    if (turn % 4 === 3) yield;
  }

  const all = [cloth, pins, lead, lift, ball, under].map(({ canvas }) => canvas);
  const free = () => {
    for (const canvas of [...all, ...swatches.filter((c): c is HTMLCanvasElement => Boolean(c)), working, resting, ...pinShadows.map((sh) => sh.canvas)]) {
      canvas.width = canvas.height = 0;
    }
    skein.clear();
  };
  return { cloth, pins, lead, lift, wool: ball, under, swatch: swatchOf, ball: radius, stand, pay, raise, free };
}
