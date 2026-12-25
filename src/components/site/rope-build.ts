/*
 * Where I'm headed's rope (calm climb): where its three cords lie, with no DOM in it (checked by scripts/verify-rope.mjs).
 * Each comes in by its own words and they are laid into one rope that runs on off the window's edge. `s` is the distance
 * along the rope's centre line; a cord winds round it once every `lay`. Lengths are CSS px from the canvas's top left.
 *
 * Wide, the cords run in from the right, ends first, and the lay comes back along them towards the words. On a phone the
 * rope runs down beside the words: each part's cord runs in from the right as its words come up the window, and the three
 * are laid a little way behind their ends, down past the reader.
 */

type Point = readonly [number, number];
/** Where a part's words are: `mid` is the middle of its title's height. */
export type Row = { top: number; bottom: number; mid: number };
/** The room there is: the window, the canvas's height, the frame's two edges and the parts' words. */
export type Room = { wide: number; high: number; tall: number; left: number; right: number; rows: readonly Row[] };
/** A cord drawn out of the lay: how far (0 to 1, a little past as it springs), where along the rope, and by what. */
export type Pulled = { out: number; at: number; side: number; hand: Point };
/** How far the rope is laid: the lay has reached `front`; wide, each cord has still `come` px to run in, and down, its other end has reached `tip`. */
export type Laid = { front: number; come: readonly number[]; tip: number };

type Line = { at: (s: number) => void; length: number };
type Wide = { kind: "wide"; ends: readonly Point[]; rest: number; /** The words' right edge. */ words: number };
type Down = { kind: "down"; gives: readonly { line: Line; s: number }[]; turn: number; start: number; off: number; /** Where the first two are a quarter turn into their lay. */ first: number; /** The scroll it is laid over, from the section's top reaching the window's foot, and where the cords' ends are along it, as places in the build. */ range: { start: number; length: number }; tips: readonly Point[] };
export type Rope = { r: number; lay: number; line: Line; width: number; height: number; step: number; spots: readonly number[]; shape: Wide | Down };

const TAU = Math.PI * 2;
export const CORDS = [0, 1, 2] as const;
/** The most points a cord is drawn through, and how many numbers each has. */
export const MOST = 900;
const SIZE = 9;
/** What a vertex is made of, in floats, two to a point: see `write`. */
export const STRIDE = 16;
/** Room for every cord's vertices. */
export const vertices = () => new Float32Array(CORDS.length * MOST * 2 * STRIDE);
/** Yarns in a cord, how steeply they lie, and how far the cords' middles stand from the rope's, in cord radii. */
export const YARNS = 12;
const STEEP = 0.64;
const APART = 1.155;
/** How far behind the cords' ends they are laid, down the page, in cord radii. */
const LOOSE = 9;
/** A lay's length, in cord radii. */
const LAY = 13.4;
/** The tightest a cord ever bends, as the radius of its middle line, in cord radii. Under one it would fold over itself. */
export const TIGHTEST = 2;
/** How much more of a cord comes out the further it is drawn. */
const WIDENS = 13;
/** Where each cord stands round the rope as it goes into the lay, wide. */
const TURNS = [TAU / 4, -TAU / 12, (7 * TAU) / 12] as const;

export const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (x: number, from: number, to: number) => clamp((x - from) / (to - from));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

/* ---- Lines ---- */

/** The last place a line was asked for: x, y and the way it runs. One, reused, as a frame asks some 1,500 times. */
const spot = { x: 0, y: 0, tx: 1, ty: 0 };

/** A line through points, as a table by distance. */
function line(points: readonly Point[]): Line {
  const STEP = 4;
  const table: Point[] = [];
  let length = 0;
  let next = 0;
  let [px, py] = points[0];
  for (const [x, y] of points.slice(1)) {
    const far = Math.hypot(x - px, y - py);
    while (far > 0 && next <= length + far) {
      const t = (next - length) / far;
      table.push([lerp(px, x, t), lerp(py, y, t)]);
      next += STEP;
    }
    length += far;
    px = x;
    py = y;
  }
  const last = table.length - 1;
  const at = (s: number) => {
    const place = Math.max(0, Math.min(last - 0.001, s / STEP));
    const index = Math.floor(place);
    const [ax, ay] = table[index];
    const [bx, by] = table[Math.min(index + 1, last)];
    const [cx, cy] = table[Math.max(0, index - 2)];
    const [dx, dy] = table[Math.min(last, index + 3)];
    const run = Math.hypot(dx - cx, dy - cy) || 1;
    spot.x = lerp(ax, bx, place - index);
    spot.y = lerp(ay, by, place - index);
    spot.tx = (dx - cx) / run;
    spot.ty = (dy - cy) / run;
  };
  return { at, length };
}

const bend = (a: Point, b: Point, c: Point, d: Point, steps = 160): Point[] =>
  Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps;
    const m = 1 - t;
    const along = (axis: 0 | 1) => m * m * m * a[axis] + 3 * m * m * t * b[axis] + 3 * m * t * t * c[axis] + t * t * t * d[axis];
    return [along(0), along(1)];
  });

/* ---- The rope, for the room there is ---- */

/** Beside the words: each cord's cut end by its own title, and the rope off the window's right edge. */
export function ropeAcross({ wide, high, tall, left, right, rows }: Room): Rope {
  const u = Math.max(0.78, Math.min(1.12, wide / 1432, high / 850));
  const r = 25 * u;
  const x = left + Math.max(408 * u, 322);
  const ends: Point[] = [
    [x + 16 * u, rows[0].mid - 2],
    [x - 14 * u, rows[1].mid],
    [x + 34 * u, rows[2].mid + 2],
  ];
  const a = ends[1];
  const end = wide + 130;
  const centre = line(bend(a, [a[0] + 400 * u, a[1] + 26 * u], [end - 420 * u, a[1] + 40 * u], [end, a[1] - 128 * u]));
  // Near the middle of what is laid, where a cord drawn out by its words is in plain sight.
  const near = centre.length - 420 * u;
  return { r, lay: LAY * r, line: centre, width: wide, height: tall, step: Math.max(0.128 * r, centre.length / (MOST - 8)), spots: [near, near, near], shape: { kind: "wide", ends, rest: 372 * u, words: right } };
}

/** Down the left of the words: each part gives its cord from the right, and the rope runs off the right edge below them. */
export function ropeDown({ wide, high, tall, left, right: edge, rows }: Room): Rope {
  const u = wide > 720 ? 1.4 : 1;
  const r = 14 * u;
  const x = left + 26 * u;
  const round = 46 * u;
  const gives = rows.map(({ top }) => top - 30 * u);
  const turn = rows[2].bottom + 26 * u;
  const foot = turn + 96 * u;
  const centre = line([
    [x, gives[0] + round],
    ...bend([x, turn], [x, turn + 92 * u], [x + 70 * u, turn + 104 * u], [x + 170 * u, foot], 60),
    ...bend([x + 170 * u, foot], [x + 262 * u, turn + 89 * u], [wide - 60, turn + 60 * u], [wide + 60, turn + 28 * u], 60).slice(1),
  ]);
  const cords = gives.map((y, k) => {
    const right = Math.min(wide - 34 * u - [0, 46, 18][k] * u, edge);
    return { line: line([[right, y + 3], ...bend([right - 40, y], [x + 150 * u, y + (k * 4 - 5) * u], [x + 2, y - 10 * u], [x, y + round], 60)]), s: y - gives[0] };
  });
  // The lay's length is set so that each cord joins behind the others and comes round to the front.
  const [, second, third] = cords.map(({ s }) => s + r * 2.2);
  const gap = third - second;
  const lay = gap / (Math.max(0, Math.ceil(gap / (LAY * r) - 1)) + 5 / 6);
  // The ends come in with the first cord's words at the foot of the window, go down it a little slower than the page goes
  // up, and are off its side as the foot of the rope nears the top.
  const begins = high * 0.1 + gives[0];
  const length = high * 0.8 + foot - begins;
  const when = (up: number, y: number) => (high * up + y - begins) / length;
  const tips: Point[] = [
    [0, -cords[0].line.length],
    [when(0.36, gives[0] + round), 0],
    [when(0.52, turn), turn - gives[0] - round],
    [1, centre.length + 60 + r * LOOSE],
  ];
  return {
    r,
    lay,
    line: centre,
    width: wide,
    height: tall,
    step: Math.max(0.186 * r, (centre.length + cords[0].line.length) / (MOST - 8)),
    spots: cords.map(({ s }) => s + r * 11),
    shape: { kind: "down", gives: cords, turn, start: gives[0] + round, off: (-TAU * second) / lay, first: second + lay / 4, range: { start: begins, length }, tips },
  };
}

/* ---- How far it is laid ---- */

/** When each cord runs in, wide, in the build; the lay follows. */
export const COMES = [0, 0.05, 0.1].map((from) => [from, from + 0.27] as const);
const LAYS = [0.3, 1] as const;

/** The rope at a place in the build, 0 to 1. The lay slows as it nears home. */
export function laid(rope: Rope, progress: number): Laid {
  const { line: centre, shape } = rope;
  const all = centre.length;
  if (shape.kind === "wide") {
    const t = span(progress, ...LAYS);
    return { front: lerp(all + 260, shape.rest, t * (1.35 - 0.35 * t)), come: COMES.map(([from, to]) => (1 - span(progress, from, to)) ** 2.2 * (all + 40)), tip: all };
  }
  const next = Math.max(1, shape.tips.findIndex(([at]) => clamp(progress) <= at));
  const [[from, was], [to, then]] = [shape.tips[next - 1], shape.tips[next]];
  const tip = lerp(was, then, span(progress, from, to));
  // The second always comes in behind the first and out at its side: lying straight over it, it would cut through it.
  return { front: Math.max(shape.first, tip - rope.r * LOOSE), come: [0, 0, 0], tip };
}

/** How a cord stands round the rope's middle, as an angle, before it is wound. */
const stands = ({ shape }: Rope, cord: number) => (shape.kind === "wide" ? TURNS[cord] : shape.off + (cord * TAU) / 3);

/**
 * Where a cord drawn out by its words leaves the rope: where it passes over the side it is drawn to, so it goes out in
 * front of the others and back in behind them, nearest the middle of what is laid.
 */
export function leaves(rope: Rope, cord: number, { front }: Laid): number {
  const across = rope.shape.kind === "wide";
  const over = (across ? front : 0) - (stands(rope, cord) / TAU) * rope.lay + ((across && cord === 2 ? -1 : 1) * rope.lay) / 4;
  return over + Math.round((rope.spots[cord] - over) / rope.lay) * rope.lay;
}

/** The same for one taken in the hand at `s`: taken by its front, it goes out over the side it is pulled to. */
export function taken(rope: Rope, s: number, [dx, dy]: Point): { at: number; side: number } {
  rope.line.at(s);
  const side = (rope.lay / 4) * Math.max(-1, Math.min(1, (dx * spot.ty - dy * spot.tx) / (rope.r * 2.5)));
  return { at: s + side, side };
}

/* ---- The cords' points ---- */

/**
 * A cord as points, SIZE numbers each: 0 to 2 where it is (z towards the eye), 3 to 5 how it stands off the rope's middle
 * in cord radii, 6 how far it is in the lay, 7 and 8 the way the rope runs. `s` is each point's place along the rope.
 */
export type Cord = { points: Float32Array; s: Float32Array; count: number };
export const cord = (): Cord => ({ points: new Float32Array(MOST * SIZE), s: new Float32Array(MOST), count: 0 });

/** One point of a cord as it is worked out: off the line by `ox`, `oy`, `wound` into the lay at `far` from its middle. */
const here = { ox: 0, oy: 0, wound: 1, far: 0, lies: 1, angle: 0, under: 0 };

/** Wide: loose between its end and the lay, with a little slack in it; then round the others. */
function placeAcross(rope: Rope, shape: Wide, k: number, s: number, front: number) {
  const { r } = rope;
  const reach = r * APART;
  const loose = front - s;
  here.ox = here.oy = 0;
  here.wound = 1;
  if (loose > 0) {
    const [end, middle] = [shape.ends[k], shape.ends[1]];
    const all = Math.max(shape.rest, front);
    const off = smooth(clamp(loose / Math.min(all, r * 21)) ** 0.92);
    here.ox = (end[0] - middle[0]) * off;
    here.oy = (end[1] - middle[1]) * off * (1 - 0.6 * smooth((s - shape.rest * 0.6) / (rope.line.length - shape.rest * 0.6)));
    // A long bend, and a shorter one that remembers the twist.
    const slack = Math.min(all, r * 40) * 0.026 + 6;
    here.oy += smooth(loose / (r * 9)) * smooth((all - loose) / (r * 6)) * (slack * Math.sin((all - loose) / (r * 5.6) + [0.3, 2.9, 4.6][k]) + 3.5 * Math.sin((all - loose) / (r * 1.75) + k * 2.1));
    here.wound = 1 - smooth((off * Math.abs(end[1] - middle[1] || shape.ends[2][1] - middle[1])) / (r * 2.5));
    here.wound += (1 - here.wound) * 0.14 * smooth(loose / (r * 5)) * Math.exp(-loose / (r * 7));
  }
  // The twist dies away a little past the lay, towards the cut ends.
  const turned = loose > 0 ? -1.2 * r * (1 - Math.exp(-loose / (1.2 * r))) : -loose;
  here.angle = stands(rope, k) + (TAU * turned) / rope.lay;
  here.far = reach;
  here.lies = here.wound;
  // Loose, the third cord lies under the other two.
  here.under = (1 - here.wound) * (reach * 0.9 + (k === 2 ? r * 1.7 : 0));
}

/** Down: alone, then two together, then all three, opening out again below the lay. */
function placeDown(rope: Rope, shape: Down, k: number, s: number, front: number) {
  const { r } = rope;
  const reach = r * APART;
  const joined = (by: number) => smooth((s - shape.gives[by].s + r * 1.5) / (r * 5));
  const third = joined(2);
  const loose = s - front;
  const open = loose > 0 ? 1 - Math.exp(-((loose / (r * 4.3)) ** 2)) : 0;
  here.ox = here.oy = 0;
  here.wound = joined(k);
  here.far = k === 2 ? reach * third : lerp(r * joined(1), reach, third);
  here.lies = here.wound * (0.25 + (0.75 * here.far) / reach) * (1 - 0.8 * open);
  here.far *= 1 + 0.6 * open;
  here.lies *= smooth(here.far / r);
  const turned = loose > 0 ? front + 1.2 * r * (1 - Math.exp(-loose / (1.2 * r))) : s;
  here.angle = stands(rope, k) + (TAU * turned) / rope.lay + (k === 1 ? (TAU / 6) * (1 - third) : 0);
  // Loose, the third lies under the other two here as well, so it comes in behind them however they have turned.
  here.under = (1 - here.wound) * reach * (k === 2 ? 1.05 : 0.9) + (k === 2 ? open * r * 2.4 * (1 + Math.cos(here.angle)) : 0);
}

/** How a drawn-out cord, and the two easing apart round where it was, move this point: by how much, and how near it stays. */
const moved = { x: 0, y: 0, z: 0 };
function draw(rope: Rope, k: number, s: number, pulled: readonly Pulled[]) {
  const { r } = rope;
  const across = rope.shape.kind === "wide";
  const { tx, ty } = spot;
  const into = here.wound;
  moved.x = moved.y = moved.z = 0;
  pulled.forEach(({ out, at, side, hand }, m) => {
    if (Math.abs(out) < 0.001) return;
    const away = Math.abs(s - at);
    const whole = clamp(out);
    if (m !== k) {
      const eased = smooth(1.15 - away / (r * 8.84));
      const way = (across && m !== 2 ? 1 : -1) * r * 0.55 * eased * out;
      here.far *= 1 + 0.16 * eased * out;
      moved.x -= ty * way;
      moved.y += tx * way;
      here.lies *= 1 - 0.45 * eased * whole;
      return;
    }
    const far = (across && k !== 2 ? -1 : 1) * r * (across ? 1.5 + 2.6 * into : 0.4 + 1.8 * into);
    let x = -ty * far;
    let y = tx * far;
    // Down the page it always comes out towards the words.
    if (!across && Math.abs(x) > 1) x = Math.abs(x);
    const pull = Math.hypot(...hand);
    if (pull > 1) {
      // In the hand it follows, and gives less the further it goes, and less again along the rope, which is taut.
      const most = r * 8;
      const gives = (most * (1 - Math.exp(-pull / most))) / pull;
      const along = (hand[0] * tx + hand[1] * ty) * 0.6;
      x = x * 0.25 + (hand[0] - tx * along) * gives;
      y = y * 0.25 + (hand[1] - ty * along) * gives;
    }
    // Beside the words below it, it stops short of them.
    if (!across && x > 0) x = r * 2.3 * (1 - Math.exp(-x / (r * 2.3)));
    // The further out, the more of it comes, so the bend at its crest stays an easy one.
    const near = smooth(1 - away / (r * Math.max(5.2, Math.sqrt((WIDENS * Math.hypot(x, y)) / r))));
    const by = near * out;
    moved.x += (x - tx * side * 0.45) * by;
    moved.y += (y - ty * side * 0.45) * by;
    moved.z += r * 1.5 * by;
    here.far *= 1 - whole * near * 0.94;
    here.lies *= 1 - whole * smooth(near * 2.6);
  });
}

/**
 * Keeps a cord from kinking: wherever its middle line bends tighter than `least`, as seen, the bend is shared with the
 * points either side until none does. A cord that bends no tighter is left as it is.
 */
function soften(points: Float32Array, count: number, least: number) {
  // Only the stretch still bent too tight is gone over again, there and back, so a bend is shared evenly both ways.
  let first = 1;
  let final = count - 2;
  for (let pass = 0; pass < 300 && first <= final; pass++) {
    let [low, high] = [count, 0];
    for (let n = first; n <= final; n++) {
      const k = pass % 2 ? final + first - n : n;
      const o = k * SIZE;
      const dx = (points[o - SIZE] + points[o + SIZE]) / 2 - points[o];
      const dy = (points[o - SIZE + 1] + points[o + SIZE + 1]) / 2 - points[o + 1];
      const run = Math.hypot(points[o + SIZE] - points[o - SIZE], points[o + SIZE + 1] - points[o - SIZE + 1]) / 2;
      const off = Math.hypot(dx, dy);
      const most = (run * run) / (2 * least);
      if (off <= most * 1.02 + 1e-4) continue;
      low = Math.min(low, k);
      high = Math.max(high, k);
      // A little more than its share: it comes to rest in half the passes.
      const share = (1 - most / off) * 1.5;
      points[o] += dx * share;
      points[o + 1] += dy * share;
      points[o + 2] += ((points[o - SIZE + 2] + points[o + SIZE + 2]) / 2 - points[o + 2]) * share;
    }
    first = Math.max(1, low - 2);
    final = Math.min(count - 2, high + 2);
  }
}

/** Works out where cord `k` lies. */
export function lie(rope: Rope, k: number, { front, come, tip }: Laid, pulled: readonly Pulled[], into: Cord) {
  const { r, line: centre, shape, step } = rope;
  const { points } = into;
  const give = shape.kind === "down" ? shape.gives[k] : null;
  const from = give ? give.s - give.line.length : come[k];
  const to = Math.min(tip, centre.length);
  const count = Math.min(MOST, Math.ceil((to - from) / step) + 1);
  // Shared out evenly, so its far end is where it should be to the pixel.
  const apart = (to - from) / (count - 1);
  into.count = count < 4 ? 0 : count;
  for (let j = 0; j < into.count; j++) {
    const s = from + j * apart;
    const own = give ? s - give.s : 0;
    if (give && own < 0) give.line.at(give.line.length + own);
    else centre.at(s);
    if (shape.kind === "wide") placeAcross(rope, shape, k, s, front);
    else placeDown(rope, shape, k, s, front);
    draw(rope, k, s, pulled);
    const { x, y, tx, ty } = spot;
    const aside = Math.sin(here.angle) * here.far * here.wound;
    const up = Math.cos(here.angle) * here.far * here.wound;
    const o = j * SIZE;
    into.s[j] = s;
    points[o] = x + here.ox + moved.x + ty * aside;
    points[o + 1] = y + here.oy + moved.y - tx * aside;
    points[o + 2] = up + moved.z - here.under;
    points[o + 3] = (ty * aside) / r;
    points[o + 4] = (-tx * aside) / r;
    points[o + 5] = up / r;
    points[o + 6] = here.lies;
    points[o + 7] = tx;
    points[o + 8] = ty;
    if (shape.kind === "down") continue;
    // Never up over the statement, nor back over its own words.
    const roof = r * 2.3;
    if (points[o + 1] < roof) points[o + 1] = r * 1.2 + r * 1.1 * Math.exp((points[o + 1] - roof) / (r * 1.1));
    points[o] = Math.max(points[o], shape.words + r * 0.3);
  }
  soften(points, into.count, r * TIGHTEST);
}

/* ---- What is drawn from them ---- */

const lengths = new Float32Array(MOST);

/**
 * Writes a cord into the vertices, two to a point, either side of it: where it is and which side; the way it runs and how
 * its yarns are turned; how it stands in the rope and how far it is laid; the way the rope runs, how far it is from the
 * cut end, and how far along the cord. A yarn keeps its place on the cord wherever the cord is laid.
 */
export function write(rope: Rope, k: number, { front, come }: Laid, { points, s, count }: Cord, into: Float32Array) {
  const { r, lay, shape } = rope;
  const across = shape.kind === "wide";
  const winds = (-YARNS * STEEP) / (TAU * r);
  const rolls = (-YARNS / lay) * 0.5 * (across ? -1 : 1);
  const turn = across ? (-YARNS * front) / lay : 0;
  lengths[0] = 0;
  for (let j = 1; j < count; j++) {
    const o = j * SIZE;
    lengths[j] = lengths[j - 1] + Math.hypot(points[o] - points[o - SIZE], points[o + 1] - points[o - SIZE + 1], points[o + 2] - points[o - SIZE + 2]);
  }
  const all = count ? lengths[count - 1] : 0;
  for (let j = 0; j < count; j++) {
    const o = j * SIZE;
    const a = Math.max(0, j - 1) * SIZE;
    const b = Math.min(count - 1, j + 1) * SIZE;
    const along = across ? lengths[j] - all - come[k] : lengths[j];
    const loose = Math.max(0, across ? front - s[j] : s[j] - front);
    const phase = winds * along + turn + rolls * loose + k * 5 + 200;
    for (let side = 0; side < 2; side++) {
      const v = (k * MOST * 2 + j * 2 + side) * STRIDE;
      into[v] = points[o];
      into[v + 1] = points[o + 1];
      into[v + 2] = points[o + 2];
      into[v + 3] = side ? 1 : -1;
      into[v + 4] = points[b] - points[a];
      into[v + 5] = points[b + 1] - points[a + 1];
      into[v + 6] = points[b + 2] - points[a + 2];
      into[v + 7] = phase;
      into[v + 8] = points[o + 3];
      into[v + 9] = points[o + 4];
      into[v + 10] = points[o + 5];
      into[v + 11] = points[o + 6];
      into[v + 12] = points[o + 7];
      into[v + 13] = points[o + 8];
      // Down the page a cord has two ends to be seen, until the far one is off the window.
      into[v + 14] = across ? lengths[j] : Math.min(lengths[j], all - lengths[j]);
      into[v + 15] = along + 3000;
    }
  }
}

/** The front-most cord under a point, and where along the rope; `slop` is how near is near enough. */
export function find(rope: Rope, cords: readonly Cord[], [x, y]: Point, slop: number): { cord: number; s: number } | null {
  let best: { cord: number; s: number; near: number } | null = null;
  cords.forEach(({ points, s, count }, index) => {
    for (let j = 0; j < count; j += 2) {
      const o = j * SIZE;
      const off = Math.hypot(points[o] - x, points[o + 1] - y);
      const near = points[o + 2] - off;
      if (off < rope.r + slop && (!best || near > best.near)) best = { cord: index, s: s[j], near };
    }
  });
  return best;
}

/** The tightest bend in a cord, as seen, as a radius in cord radii. */
export function tightest(rope: Rope, { points, count }: Cord): number {
  let least = Infinity;
  for (let j = 1; j < count - 1; j++) {
    const o = j * SIZE;
    const bendBy = Math.hypot(points[o - SIZE] + points[o + SIZE] - 2 * points[o], points[o - SIZE + 1] + points[o + SIZE + 1] - 2 * points[o + 1]);
    const run = Math.hypot(points[o + SIZE] - points[o - SIZE], points[o + SIZE + 1] - points[o - SIZE + 1]) / 2;
    least = Math.min(least, (run * run) / bendBy);
  }
  return least / rope.r;
}
