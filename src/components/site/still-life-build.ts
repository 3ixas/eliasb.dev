import type { Key, Track } from "@/components/parts/assembly-engine";
import { DAYS, plateTop } from "./weight-stack-state.ts";

/*
 * How Off the clock's still life is set down (calm climb; board-5/clock.js), with no DOM (scripts/verify-still-life.mjs).
 * The weight stack comes first: each plate comes in over the tops of the rods, so nothing crosses a word, and is let down
 * them, Sunday's first; then the beam and the cable, and the pin goes in. What today's workout is stands beside it from the
 * first plates, so the rods never stand in an empty window. The book, the ticket, the calendar and the print
 * come in from the side, a little off the ground, are set down, and lean. Wide, all of it is one stretch of scroll while
 * the window stands still; narrower, each is set down as it comes up the window. Lengths are in px unless they say units.
 */

export const THINGS = ["book", "ticket", "calendar", "print"] as const;
export type Thing = (typeof THINGS)[number];
/** Where a thing stands at rest, unleaned, from the top of the row and the window's left edge. */
export type Place = {
  top: number;
  height: number;
  left: number;
  right: number;
  /** In degrees. */ lean: number;
  /** The window's edge it comes in from. */ from: "left" | "right";
  /** Whether its shadow is drawn the other way round, and so moves the other way. */ flips: boolean;
};
export type Room = {
  /** One unit of the scene. */
  u: number;
  wide: number;
  high: number;
  row: number;
  /** Set when the window stands still: how far down it the scene is held, and the scroll it is held for. */
  held: { top: number; scroll: number } | null;
  /** Whether everything stands on one line, set down in turn. */
  together: boolean;
  stack: {
    top: number;
    left: number;
    /** Set when the stack and the words over it stand still while it is built: from where, how far down the window, and for how much scroll. */ held?: {
      from: number;
      top: number;
      scroll: number;
      height: number;
    };
  };
  things: Partial<Record<Thing, Place>>;
};
export type Still = { start: number; length: number; /** The stack's own part of the build. */ stack: Window; tracks: Track[] };
type Window = readonly [from: number, to: number];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Where `p` is between two places, 0 to 1. */
export const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const settle = (t: number) => 1 - (1 - t) ** 3;
const ease = (t: number) => t * t * (3 - 2 * t);
const r2 = (value: number) => Math.round(value * 100) / 100;

/** The stack's size in units: the plates' width, and the whole of it. */
const PLATE_WIDE = 320;
const STACK_WIDE = 372;
/** Where the plates are let go of, over the beam's height, and how far the beam comes down on to its rods. */
const OVER = 12;
const BEAM_DROPS = 44;
/** How far off the ground a thing is carried. */
const CARRIED = 26;

/** The order they are set down in, each starting before the last is still. */
const TURNS: Record<Thing, Window> = { book: [0.42, 0.62], ticket: [0.55, 0.72], calendar: [0.66, 0.84], print: [0.79, 0.95] };
const STACK_TURN: Window = [0, 0.48];

/** How many straight steps a movement is drawn in. */
const STEPS = 20;
const keys = (window: Window, within: Window, pose: (t: number) => Omit<Key, "at">): Key[] =>
  Array.from({ length: STEPS + 1 }, (_, n) => {
    const t = between(within, n / STEPS);
    return { at: between(window, t), ...pose(t) };
  });
const between = ([from, to]: Window, t: number) => from + (to - from) * t;

/** What the scroll does to the pin and the plates it holds, at `t` of the stack's own build. */
export const pinning = (t: number) => ({
  /** 1 hanging from its cord, 0 in its plate. */ hangs: 1 - ease(span(t, 0.84, 0.945)),
  /** The stack tried once, in units. */ lift: Math.sin(span(t, 0.945, 1) * Math.PI) * 16,
});
/** When the beam is down, and the stem under it is out of sight behind the plates. */
export const BEAM_DOWN = 0.85;

function stackTracks(window: Window, u: number, left: number): Track[] {
  const plates = Array.from({ length: DAYS }, (_, day): Track => {
    const turn = (DAYS - 1 - day) * 0.085;
    return {
      part: `plate-${day}`,
      keys: keys(window, [turn, turn + 0.2], (t) => {
        const own = span(t, turn, turn + 0.2);
        const x = (1 - settle(span(own, 0, 0.55))) * (left + (PLATE_WIDE + 40) * u);
        const y = (1 - ease(span(own, 0.46, 1))) * (plateTop(day) - OVER) * u;
        return { transform: `translate3d(${r2(-x)}px, ${r2(-y)}px, 0)` };
      }),
    };
  });
  const beam: Track = {
    part: "beam",
    keys: keys(window, [0.67, BEAM_DOWN], (t) => {
      const own = span(t, 0.67, BEAM_DOWN);
      const x = (1 - settle(span(own, 0, 0.66))) * (left + STACK_WIDE * u);
      return { transform: `translate3d(${r2(-x)}px, ${r2((ease(span(own, 0.6, 1)) - 1) * BEAM_DROPS * u)}px, 0)` };
    }),
  };
  return [
    ...plates,
    beam,
    {
      part: "workout",
      keys: [
        { at: between(window, 0.12), opacity: 0 },
        { at: between(window, 0.26), opacity: 1 },
      ],
    },
  ];
}

function thingTracks(thing: Thing, window: Window, { left, right, lean, from, flips }: Place, { u, wide }: Room): Track[] {
  const far = from === "left" ? -(right + 60) : wide - left + 60;
  const across = (t: number) => (1 - settle(span(t, 0, 0.72))) * far;
  const down = (t: number) => ease(span(t, 0.6, 0.84));
  return [
    { part: thing, keys: keys(window, [0, 1], (t) => ({ transform: `translate3d(${r2(across(t))}px, ${r2((down(t) - 1) * CARRIED * u)}px, 0) rotate(${r2(lean * ease(span(t, 0.8, 1)))}deg)` })) },
    { part: `${thing}-shade`, keys: keys(window, [0, 1], (t) => ({ transform: `translate3d(${r2(flips ? -across(t) : across(t))}px, 0, 0)`, opacity: r2(0.25 + 0.75 * down(t)) })) },
    {
      part: `${thing}-words`,
      keys: [
        { at: between(window, 0.6), opacity: 0 },
        { at: window[1], opacity: 1 },
      ],
    },
  ];
}

/** The whole build for this room. Progress runs from the row's top being `start` px up the window. */
export function buildStill(room: Room): Still {
  const { u, high, row, held, together, stack, things } = room;
  const placed = THINGS.flatMap((thing) => (things[thing] ? [[thing, things[thing]] as const] : []));
  const still = (start: number, length: number, windows: Record<Thing, Window>, own: Window): Still => ({
    start,
    length,
    stack: own,
    tracks: [...stackTracks(own, u, stack.left), ...placed.flatMap(([thing, place]) => thingTracks(thing, windows[thing], place, room))],
  });
  if (together) {
    // It starts while the scene is still coming up the window, and is done a little before the window moves on.
    if (held) return still(high * 0.6 - held.top, high * 0.4 + held.scroll * 0.92, TURNS, STACK_TURN);
    return still(high * 0.3, row * 0.8, TURNS, STACK_TURN);
  }
  // Each as it comes up the window: the scroll since the row's top was at its foot.
  const length = row + high;
  const share = (from: number, over: number): Window => [from / length, (from + over) / length];
  const windows = Object.fromEntries(placed.map(([thing, { top, height }]) => [thing, share(high * 0.04 + top + height * 0.15, high * 0.56)])) as Record<Thing, Window>;
  // The stack starts as its base comes up the window, and stands still until its pin is in; or, where it can't, takes its time.
  const { held: stays } = stack;
  const begins = stack.top + (stays ? Math.min(stays.height, high) * 0.35 : high * 0.2);
  return still(0, length, windows, share(begins, stays ? stays.from + high - stays.top + stays.scroll * 0.9 - begins : high * 0.75));
}
