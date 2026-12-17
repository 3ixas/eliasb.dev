/*
 * A name on the visitor's pass (calm climb), with no DOM: the strokes a pen puts on the line, the letters a typed name is
 * written in, and what of it is kept. signature-ink.ts draws it, and guest-pass.tsx holds the pen.
 *
 * A stroke is dots of x, y, half the line's width there, and the time it was put down, in the line's own units. A slow pen
 * leaves a wide line and a quick one a thin line, and where it rests the ink pools.
 */
import { HAND } from "./signature-hand.ts";

/** The piece of the pass that takes a pen, in its own units, which are the pass's px. */
export const LINE = { width: 220, height: 66 } as const;

export type Dot = [x: number, y: number, half: number, at: number];
export type Stroke = Dot[];
/** A name the hand has not the letters for, set in type. */
export type Print = { text: string; at: number };

/** Where a typed name starts, the room it keeps at the right, the smallest a long one is written, its baseline, and its size beside the hand's units. */
const TYPED = { from: 24, spare: 8, least: 0.5, baseline: 44, size: 1.52, space: 9, gap: 1.5, slant: 0.2 } as const;
/** How a pen writes a letter: ms a step, more in the bends, and between strokes. */
const PACE = { step: 4.2, bend: 14, lift: 40 } as const;
/** The most dots kept, and the most characters of a name set in type. */
const MOST = { dots: 6000, print: 40 } as const;
/** Long dry. */
const DRY = -1e9;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const r2 = (value: number) => Math.round(value * 100) / 100;

/* ======== The typed hand ======== */

/** The letter as the hand has it: itself, its other case, or the letter under its accent. */
const letterOf = (ch: string) => {
  const plain = ch.normalize("NFD").replace(/\p{M}/gu, "");
  return HAND[ch] ?? HAND[plain] ?? HAND[plain.toLowerCase()] ?? null;
};
/** Whether the hand can write all of it. */
export const inHand = (text: string) => [...text].every((ch) => ch === " " || letterOf(ch));
const advance = (ch: string) => (ch === " " ? TYPED.space : ((letterOf(ch)?.[0] ?? 0) + TYPED.gap) * TYPED.size);
/** Where the next letter would go after this text, at full size. */
const reach = (text: string) => [...text].reduce<number>((x, ch) => x + advance(ch), TYPED.from);
/** How small this text has to be written to keep to the line. */
const fit = (text: string) => Math.min(1, (LINE.width - TYPED.spare - TYPED.from) / Math.max(1, reach(text) - TYPED.from));
/** A stroke drawn smaller, about where the name starts; its pen is a little finer. */
const smaller = (stroke: Stroke, size: number): Stroke => stroke.map(([x, y, half, at]) => [TYPED.from + (x - TYPED.from) * size, TYPED.baseline + (y - TYPED.baseline) * size, half * (0.35 + 0.65 * size), at]);

/** A letter's path as lines, one for each time the pen goes down. Only M, L and C, absolute, as signature-hand.ts has them. */
function lines(path: string): [number, number][][] {
  return path.split(/(?=M)/).map((down) => {
    const points: [number, number][] = [];
    for (const [, command, numbers] of down.matchAll(/([MLC])([^MLC]*)/g)) {
      const n = (numbers.match(/-?\d*\.?\d+/g) ?? []).map(Number);
      if (command !== "C") {
        points.push([n[0], n[1]]);
        continue;
      }
      const [x, y] = points[points.length - 1];
      for (let step = 1; step <= 20; step += 1) {
        const t = step / 20;
        const q = 1 - t;
        const along = (a: number, b: number, c: number, d: number) => q ** 3 * a + 3 * q * q * t * b + 3 * q * t * t * c + t ** 3 * d;
        points.push([along(x, n[0], n[2], n[4]), along(y, n[1], n[3], n[5])]);
      }
    }
    return points;
  });
}

/** Even steps along a line. */
function paced(line: [number, number][], step: number): [number, number][] {
  const lengths = line.slice(1).map(([x, y], k) => Math.hypot(x - line[k][0], y - line[k][1]));
  const whole = lengths.reduce((sum, length) => sum + length, 0);
  const steps = Math.max(3, Math.ceil(whole / step));
  const points: [number, number][] = [];
  let k = 0;
  let before = 0;
  for (let at = 0; at <= steps; at += 1) {
    const along = (whole * at) / steps;
    while (k < lengths.length - 1 && before + lengths[k] < along) before += lengths[k++];
    const t = lengths[k] ? clamp((along - before) / lengths[k]) : 0;
    points.push([lerp(line[k][0], line[k + 1][0], t), lerp(line[k][1], line[k + 1][1], t)]);
  }
  return points;
}

type Letter = { ch: string; strokes: Stroke[] };

/** A letter written at its place, from `start`; `still` puts it down at once. Returns when the pen is free. */
function write(ch: string, x0: number, index: number, start: number, still: boolean): { letter: Letter; done: number } {
  const path = letterOf(ch)?.[1];
  let at = start;
  if (!path) return { letter: { ch, strokes: [] }, done: at };
  const drift = Math.sin((index + 1) * 2.4) * 0.9;
  const strokes = lines(path).map((line) => {
    const points = paced(line, 0.9);
    let half = 1.25;
    let before: number | null = null;
    const stroke = points.map(([x, y], k): Dot => {
      const [nx, ny] = points[Math.min(k + 1, points.length - 1)];
      const heading = k === points.length - 1 ? (before ?? 0) : Math.atan2(ny - y, nx - x);
      const bend = before === null ? 0 : Math.abs(Math.atan2(Math.sin(heading - before), Math.cos(heading - before)));
      before = heading;
      // Down strokes press, up strokes do not, and a bend slows the pen.
      half = lerp(half, 0.62 + 0.62 * (0.5 + 0.5 * Math.sin(heading)) + bend * 0.7, 0.35);
      at += still ? 0 : PACE.step + bend * PACE.bend;
      const ends = k < 2 || k > points.length - 2;
      return [x0 + (x - y * TYPED.slant) * TYPED.size, TYPED.baseline + drift + y * TYPED.size, ends ? half * 0.85 : half, at];
    });
    at += still ? 0 : PACE.lift;
    return stroke;
  });
  return { letter: { ch, strokes }, done: at };
}

/* ======== The signature ======== */

/** What is kept on this device: the pen's strokes without their times, and the typed name. */
type Kept = { strokes: [number, number, number][][]; typed: string };

function unpack(stored: string | null): Kept {
  const none: Kept = { strokes: [], typed: "" };
  try {
    const kept = JSON.parse(stored ?? "null") as Partial<Kept> | null;
    if (!kept) return none;
    const dot = (value: unknown): value is [number, number, number] => Array.isArray(value) && value.length === 3 && value.every((part) => typeof part === "number" && Number.isFinite(part));
    const strokes = Array.isArray(kept.strokes) && kept.strokes.every((stroke) => Array.isArray(stroke) && stroke.length > 0 && stroke.every(dot)) ? kept.strokes : [];
    return { strokes: strokes.flat().length <= MOST.dots ? strokes : [], typed: typeof kept.typed === "string" ? kept.typed : "" };
  } catch {
    return none;
  }
}

export type Signature = ReturnType<typeof createSignature>;

/** The name on the line, as it was kept. Times are the caller's clock, in ms. */
export function createSignature(stored: string | null = null) {
  const kept = unpack(stored);
  const drawn: Stroke[] = kept.strokes.map((stroke) => stroke.map(([x, y, half]): Dot => [x, y, half, DRY]));
  let letters: Letter[] = [];
  /** The typed name's size, and its strokes at that size. */
  let size = 1;
  let written: Stroke[] = [];
  let print: Print | null = null;
  let typed = "";
  let pen: { stroke: Stroke; last: number } | null = null;
  /** When the typing pen is free for the next letter. */
  let free = DRY;
  /** Raised when ink that may have dried is taken away, so that it is drawn again without it. */
  let version = 0;

  const type = (text: string, now: number, still = false): string => {
    let next = [...text.replace(/[\p{Cc}\p{Cs}]+/gu, " ").replace(/^ +/, "")];
    const hand = inHand(next.join(""));
    if (hand) while (next.length && fit(next.join("")) < TYPED.least) next.pop();
    else next = next.slice(0, MOST.print);
    const name = next.join("");
    if (name === typed) return typed;
    typed = name;
    if (!hand) {
      letters = [];
      written = [];
      print = { text: name, at: now };
      version += 1;
      return typed;
    }
    print = null;
    let same = 0;
    while (same < letters.length && letters[same].ch === next[same]) same += 1;
    if (same < letters.length) {
      letters.length = same;
      version += 1;
      free = now;
    }
    free = Math.max(free, now);
    for (let index = same; index < next.length; index += 1) {
      const { letter, done } = write(next[index], reach(next.slice(0, index).join("")), index, free, still);
      letters.push(letter);
      free = done;
    }
    if (size !== (size = fit(name))) version += 1;
    written = letters.flatMap(({ strokes }) => (size < 1 ? strokes.map((stroke) => smaller(stroke, size)) : strokes));
    return typed;
  };
  type(kept.typed, DRY, true);

  return {
    get typed() {
      return typed;
    },
    get print() {
      return print;
    },
    get version() {
      return version;
    },
    get signed() {
      return drawn.length > 0 || typed.trim().length > 0;
    },
    /** The stroke the pen is on, which is not finished. */
    get writing() {
      return pen?.stroke ?? null;
    },
    /** Every stroke, the pen's and then the typed hand's, in the order they were begun. */
    strokes: (): Stroke[] => [...drawn, ...written],
    /** Types the whole name; returns as much of it as the line has room for. */
    type,

    begin(x: number, y: number, now: number) {
      if (drawn.reduce((sum, stroke) => sum + stroke.length, 0) >= MOST.dots) return;
      pen = { stroke: [[x, y, 1.5, now]], last: now };
      drawn.push(pen.stroke);
      // The typed letters after it have moved along.
      if (letters.length) version += 1;
    },
    /** The pen goes on to x, y; `at` is when it was there, and `now` when it is drawn. */
    move(x: number, y: number, at: number, now = at) {
      if (!pen || pen.stroke.length >= MOST.dots) return;
      const [px, py, half] = pen.stroke[pen.stroke.length - 1];
      const gone = Math.hypot(x - px, y - py);
      if (gone < 0.5) return;
      const speed = gone / Math.max(4, at - pen.last);
      pen.last = at;
      const wide = lerp(1.95, 0.5, clamp((speed / 1.05) ** 0.75));
      pen.stroke.push([lerp(px, x, 0.82), lerp(py, y, 0.82), lerp(half, wide, clamp(gone / 9 + 0.1)), now]);
    },
    /** The pen rests where it is, and the ink pools. */
    rest(now: number) {
      const dot = pen?.stroke[pen.stroke.length - 1];
      if (!dot || dot[2] >= 2.3) return;
      dot[2] += 0.035;
      dot[3] = now;
    },
    /** The pen is lifted. A straight sweep up or down, clean off the line, was a finger on its way past: it leaves nothing. */
    end() {
      if (!pen) return;
      const { stroke } = pen;
      pen = null;
      const [first, last] = [stroke[0], stroke[stroke.length - 1]];
      const down = Math.abs(last[1] - first[1]);
      if (down > LINE.height * 1.15 && Math.abs(last[0] - first[0]) < down * 0.4) {
        drawn.splice(drawn.indexOf(stroke), 1);
        version += 1;
        return;
      }
      if (stroke.length > 3) for (let k = 1; k < 4; k += 1) stroke[stroke.length - k][2] = Math.max(0.35, stroke[stroke.length - k][2] * (0.42 + k * 0.17));
    },
    /** Takes the pen's last stroke away: what Backspace does once no typed letter is left. */
    undo() {
      if (!drawn.pop()) return;
      version += 1;
    },
    clear() {
      drawn.length = 0;
      letters = [];
      written = [];
      size = 1;
      print = null;
      typed = "";
      pen = null;
      free = DRY;
      version += 1;
    },
    /** What to keep, or null for a line with nothing on it. */
    kept: (): string | null => (drawn.length || typed ? JSON.stringify({ strokes: drawn.map((stroke) => stroke.map(([x, y, half]) => [r2(x), r2(y), r2(half)])), typed }) : null),
  };
}
