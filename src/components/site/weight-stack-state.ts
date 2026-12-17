/*
 * Off the clock's weight stack (calm climb): its measurements, and how its pin and its plates move, with no DOM, so
 * scripts/verify-still-life.mjs can prove them. The seven plates are the training week, Monday on top; the pin is in the
 * chosen day's plate. Every length is in the scene's units (off-the-clock-scene.css --u); times are in ms.
 */

export const DAYS = 7;
/** A plate's height with the gap under it, its face, and where the lowest one rests. */
const PITCH = 44;
export const FACE = 43;
const FOOT = 508;
/** The line the holes are on, and where the pin's cord is fastened, down from the top plate's edge. */
export const MIDDLE = 186;
export const LUG = { x: 324, down: 15 } as const;
/** How far the stack goes up. */
export const LIFT = 38;

/** A plate's top edge at rest. */
export const plateTop = (day: number) => FOOT - PITCH * (DAYS - day);
/** The middle of a plate's hole, where the pin goes in. */
export const holeAt = (day: number) => plateTop(day) + FACE / 2;
/** The plate whose hole is nearest. */
export const nearest = (pin: number) => Math.min(DAYS - 1, Math.max(0, Math.round((pin - holeAt(0)) / PITCH)));

/** One change of plate: the pin drawn, taken along and pushed in, and then the lift, all from where the hand left it. */
type Move = { t: number; pin: number; pull: number; lift: number; draws: number; travels: number; enters: number; waits: number };
export type Stack = {
  /** The plate the pin is in, or going to. */
  day: number;
  /** The day the words say. */
  says: number;
  pin: number;
  /** How far the pin is drawn out, 0 to 1. */
  pull: number;
  lift: number;
  /** In the hand: where the pin was when it was taken, and whether it has moved. */
  held: { pin: number; moved: boolean } | null;
  move: Move | null;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const between = (a: number, b: number, t: number) => a + (b - a) * t;

/** At rest, the pin in this day's plate. */
export const stackAt = (day: number): Stack => ({ day, says: day, pin: holeAt(day), pull: 0, lift: 0, held: null, move: null });
export const stackRests = (stack: Stack) => stack.move === null && stack.held === null;

/** Puts the pin in this day's plate and lifts; in the plate it is in already, the stack goes up once more. */
export function choose(stack: Stack, day: number): Stack {
  const far = Math.abs(holeAt(day) - stack.pin);
  const goes = far > 1 || day !== stack.day;
  const move = {
    t: 0,
    pin: stack.pin,
    pull: stack.pull,
    lift: stack.lift,
    draws: goes && stack.pull < 0.9 ? 130 : 0,
    travels: goes ? 120 + far * 0.55 : 0,
    enters: goes || stack.pull ? 110 : 0,
    waits: stack.lift && !goes ? 150 : 40,
  };
  return { ...stack, day, held: null, move };
}

/** Takes hold of the pin, wherever it is. */
export const take = (stack: Stack): Stack => ({ ...stack, held: { pin: stack.pin, moved: false }, move: null });

/** How far a pin must be moved to be drawn and not pressed. */
const SLIP = 4;
/** The hand has moved this far, down positive: the pin comes out and goes with it, and the words say the plate beside it. */
export function drag(stack: Stack, by: number): Stack {
  if (!stack.held) return stack;
  const moved = stack.held.moved || Math.abs(by) > SLIP;
  if (!moved) return stack;
  const pin = Math.min(holeAt(DAYS - 1), Math.max(holeAt(0), stack.held.pin + by));
  return { ...stack, held: { ...stack.held, moved }, lift: 0, pull: 1, pin, says: nearest(pin) };
}

/** Lets go of it: it goes into the nearest plate, or back where it was if it was only pressed. */
export const release = (stack: Stack): Stack => (stack.held ? choose(stack, stack.held.moved ? stack.says : stack.day) : stack);

/** Up against the weight, held a moment, down under control, and the last of it drops. */
const UP = 620;
const HOLD = 110;
const DOWN = 520;
const SETTLE = 230;
export const LIFTS = UP + HOLD + DOWN + SETTLE;

/** How high the stack is this long into a lift: the cable takes the strain, then the plates run. */
export function liftAt(t: number) {
  if (t <= 0 || t >= LIFTS) return 0;
  if (t < UP) {
    const x = t / UP;
    return LIFT * (1 - (1 - x * x * (1.6 - 0.6 * x)) ** 2.2);
  }
  if (t < UP + HOLD) return LIFT + 1.2 * Math.sin(((t - UP) / HOLD) * Math.PI);
  if (t < UP + HOLD + DOWN) {
    const x = (t - UP - HOLD) / DOWN;
    return LIFT * (1 - x * x * (1.5 - 0.5 * x));
  }
  const x = (t - UP - HOLD - DOWN) / SETTLE;
  return Math.abs(Math.sin(x * Math.PI * 2)) * 2.6 * (1 - x) ** 2;
}

const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** The stack this many ms on. */
export function run(stack: Stack, ms: number): Stack {
  if (!stack.move) return stack;
  const move = { ...stack.move, t: stack.move.t + ms };
  const { t, draws, travels, enters, waits } = move;
  const home = holeAt(stack.day);
  const pinned = draws + travels + enters;
  const lifting = t - pinned - waits;
  if (lifting >= LIFTS) return stackAt(stack.day);
  let pull = 0;
  if (t < draws) pull = between(move.pull, 1, 1 - (1 - t / draws) ** 3);
  else if (t < draws + travels) pull = 1;
  else if (enters) pull = 1 - clamp((t - draws - travels) / enters) ** 2;
  return {
    ...stack,
    move,
    pull,
    pin: travels ? between(move.pin, home, inOut(clamp((t - draws) / travels))) : home,
    // What was in the air comes down first.
    lift: lifting > 0 ? liftAt(lifting) : move.lift * (1 - clamp(t / 150) ** 2),
    says: t >= draws + travels * 0.6 ? stack.day : stack.says,
  };
}

type Point = readonly [x: number, y: number];

/** Where the pin and its lug are: in its plate, drawn out, or hanging from its cord (`hangs`, 1 to 0) before it is put in. */
export function pinned({ pin, pull, lift }: Stack, hangs: number, tried: number) {
  const up = Math.max(lift, tried);
  const out = Math.max(pull, clamp(hangs * 4));
  const lug: Point = [LUG.x, plateTop(0) + LUG.down - up];
  const at: Point = [between(MIDDLE + out * 8, lug[0] + 4, hangs), between(pin - up + out * 11, lug[1] + 96, hangs)];
  return { up, out, at, lug };
}

const TURNS = 46;
const EACH = 8;
/** The coiled cord from the pin's eye to its lug: a hanging curve with the coil wound along it, as a path. */
export function cord(pin: Point, lug: Point, hangs: number) {
  const [ax, ay, bx, by] = [pin[0] + 9.4, pin[1] + 9, lug[0], lug[1]];
  const apart = Math.hypot(ax - bx, ay - by);
  const slack = Math.max(20, 150 - apart * 0.5) * (1 - hangs * 0.8);
  const [cx, cy, dx, dy] = [ax + 34 * (1 - hangs) + 6, ay + slack * 0.95 + 8, bx + 32.4 * (1 - hangs) + 4, by + slack + apart * 0.3];
  let path = "";
  for (let n = 0; n <= TURNS * EACH; n += 1) {
    const t = n / (TURNS * EACH);
    const m = 1 - t;
    const x = m ** 3 * ax + 3 * m * m * t * cx + 3 * m * t * t * dx + t ** 3 * bx;
    const y = m ** 3 * ay + 3 * m * m * t * cy + 3 * m * t * t * dy + t ** 3 * by;
    const tx = m * m * (cx - ax) + 2 * m * t * (dx - cx) + t * t * (bx - dx);
    const ty = m * m * (cy - ay) + 2 * m * t * (dy - cy) + t * t * (by - dy);
    const long = Math.hypot(tx, ty) || 1;
    const turn = (n / EACH) * 2 * Math.PI;
    const wide = Math.min(1, t * 14, m * 14) * 4.3;
    const [side, along] = [Math.sin(turn) * wide, Math.cos(turn) * wide * 0.55];
    path += `${n ? "L" : "M"}${(x + (tx * along - ty * side) / long).toFixed(1)} ${(y + (tx * side + ty * along) / long).toFixed(1)}`;
  }
  return path;
}
