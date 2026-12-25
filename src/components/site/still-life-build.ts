import type { Key, Track } from "@/components/parts/assembly-engine";
import { DAYS, plateTop } from "./weight-stack-state.ts";

/*
 * How Off the clock's still life is set down (calm climb; board-5/clock.js), with no DOM (scripts/verify-still-life.mjs).
 * The weight stack comes first: its plates glide in one after another on one long curve, each well on its way as the next
 * sets off, Sunday's first; then the beam and the cable the same way, and the pin goes in. What today's workout is stands beside it from the
 * first plates, so the rods never stand in an empty window. The book, the ticket, the calendar and the print
 * come in from the side on the same kind of curve, coming down and leaning as they slow. Nothing stops on the way or drops. Wide, all of it is one stretch of scroll while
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
/** How far over its place a plate sets off, never higher than the beam, and the beam over the rods. */
const PLATE_OVER = 58;
const OVER = 12;
const BEAM_OVER = 40;
/** When each plate sets off after the one under it, and how long each is on its way: four or five are, at any moment. */
const FOLLOWS = 0.07;
const TAKES = 0.36;
/** How far off the ground a thing is carried. */
const CARRIED = 26;

/** The order they are set down in, each starting before the last is still. */
const TURNS: Record<Thing, Window> = { book: [0.36, 0.66], ticket: [0.46, 0.76], calendar: [0.56, 0.86], print: [0.66, 0.96] };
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
  /** 1 hanging from its cord, 0 in its plate. */ hangs: 1 - ease(span(t, BEAM_DOWN, 0.98)),
});
/** When the beam is down, and the stem under it is out of sight behind the plates. */
export const BEAM_DOWN = 0.8;

function stackTracks(window: Window, u: number, left: number): Track[] {
  const plates = Array.from({ length: DAYS }, (_, day): Track => {
    const leaves = (DAYS - 1 - day) * FOLLOWS;
    const over = Math.min(PLATE_OVER, plateTop(day) - OVER);
    return {
      part: `plate-${day}`,
      keys: keys(window, [leaves, leaves + TAKES], (t) => {
        const own = span(t, leaves, leaves + TAKES);
        return { transform: `translate3d(${r2(-(1 - settle(own)) * (left + (PLATE_WIDE + 40) * u))}px, ${r2(-(1 - ease(own)) * over * u)}px, 0)` };
      }),
    };
  });
  const beam: Track = {
    part: "beam",
    keys: keys(window, [BEAM_DOWN - TAKES, BEAM_DOWN], (t) => {
      const own = span(t, BEAM_DOWN - TAKES, BEAM_DOWN);
      return { transform: `translate3d(${r2(-(1 - settle(own)) * (left + STACK_WIDE * u))}px, ${r2(-(1 - ease(own)) * BEAM_OVER * u)}px, 0)` };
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
  const across = (t: number) => (1 - settle(t)) * far;
  const down = (t: number) => ease(t);
  return [
    { part: thing, keys: keys(window, [0, 1], (t) => ({ transform: `translate3d(${r2(across(t))}px, ${r2((down(t) - 1) * CARRIED * u)}px, 0) rotate(${r2(lean * ease(span(t, 0.25, 1)))}deg)` })) },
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
