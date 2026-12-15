import { breakMinutes, focusRange } from "../../content/stretch/flowtime-break.ts";

/**
 * Flowtime's wind-up timer as a thing that keeps time, with no DOM and no clock of its own: every function takes the time
 * it is. Wound and let go, it runs by the clock, so it keeps running off screen; at nought it rings once, then sets
 * itself to what comes next (a focus earns its break, a break goes back to the focus) and waits to be wound. The drawn
 * timer reads it now, and a 3D one can. scripts/verify-timer-state.mjs holds its rules.
 */

export type Kind = "focus" | "break";

type Wound = {
  kind: Kind;
  /** The whole minutes wound on. */
  minutes: number;
  /** The focus this session is about: what its break is a fifth of. */
  focus: number;
};
export type Timer = Wound & ({ phase: "idle" | "winding" } | { phase: "running" | "ringing"; endsAt: number });

/** How long the bell shakes for. */
export const RING_MS = 1400;
const MINUTE = 60_000;

/** The minutes each kind can be wound to: the slider's for a focus, and for a break whatever the longest focus earns. */
export const limits: Readonly<Record<Kind, { min: number; max: number }>> = {
  focus: { min: focusRange.min, max: focusRange.max },
  break: { min: 1, max: breakMinutes(focusRange.max) },
};
export const within = (kind: Kind, minutes: number) => Math.min(limits[kind].max, Math.max(limits[kind].min, minutes));

/** A timer nobody has wound yet, showing `focus` minutes. */
export const idle = (focus: number): Timer => ({ phase: "idle", kind: "focus", minutes: focus, focus });

/** Winds it to `minutes`, whatever it was doing. Winding a focus earns a new break; winding a break keeps the focus. */
export function wind(timer: Timer, minutes: number, kind: Kind = timer.kind): Timer {
  const set = within(kind, Math.round(minutes));
  return { phase: "winding", kind, minutes: set, focus: kind === "focus" ? set : timer.focus };
}

/** Let go: from here it runs. Only something being wound can be let go. */
export function release(timer: Timer, now: number): Timer {
  if (timer.phase !== "winding") return timer;
  return { ...timer, phase: "running", endsAt: now + timer.minutes * MINUTE };
}

/** What it has come to by `now`: running to ringing at nought, then set to what comes next. */
export function tick(timer: Timer, now: number): Timer {
  if (timer.phase === "running" && now >= timer.endsAt) return tick({ ...timer, phase: "ringing" }, now);
  if (timer.phase === "ringing" && now >= timer.endsAt + RING_MS) {
    return timer.kind === "focus"
      ? { phase: "idle", kind: "break", minutes: breakMinutes(timer.focus), focus: timer.focus }
      : idle(timer.focus);
  }
  return timer;
}

/** The minutes left on the dial, with their fraction. */
export function left(timer: Timer, now: number): number {
  if (timer.phase === "ringing") return 0;
  return timer.phase === "running" ? Math.min(timer.minutes, Math.max(0, (timer.endsAt - now) / MINUTE)) : timer.minutes;
}

/** How long until something changes: the next beat while it runs (on the second, by its own end), or the ring's end. */
export function untilNext(timer: Timer, now: number): number | null {
  if (timer.phase === "running") return Math.max(0, timer.endsAt - now) % 1000 || 1000;
  return timer.phase === "ringing" ? Math.max(0, timer.endsAt + RING_MS - now) : null;
}

export const save = (timer: Timer): string => JSON.stringify(timer);

/** Reads a kept timer back; null for anything that is not one. One being wound when the page went is simply idle. */
export function restore(kept: string | null, now: number): Timer | null {
  let read: Partial<Record<string, unknown>> | null;
  try {
    read = JSON.parse(kept ?? "null");
  } catch {
    return null;
  }
  if (!read || typeof read !== "object") return null;
  const { phase, kind, minutes, focus, endsAt } = read;
  if (kind !== "focus" && kind !== "break") return null;
  const whole = (value: unknown, of: Kind): value is number => Number.isInteger(value) && within(of, value as number) === value;
  if (!whole(minutes, kind) || !whole(focus, "focus")) return null;
  if (phase === "idle" || phase === "winding") return { phase: "idle", kind, minutes, focus };
  if ((phase !== "running" && phase !== "ringing") || typeof endsAt !== "number" || !Number.isFinite(endsAt)) return null;
  // A clock set back cannot leave more on the dial than was wound.
  return tick({ phase, kind, minutes, focus, endsAt: Math.min(endsAt, now + minutes * MINUTE) }, now);
}
