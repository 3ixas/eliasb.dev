"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { argusPositions, isStale, priceSteps, type ArgusPosition } from "@/content/stretch/argus-provenance";

/**
 * Argus Risk's prices as they arrive, for the homepage's stream and the case study's picture. `at` is the clock when a
 * price came in and `round` the event that brought it, so the oldest is the earliest whatever age shows, and the earlier
 * event when the clock stood still (reduced motion, or every price already stale).
 */
type Held = Omit<ArgusPosition, "age"> & { at: number; round: number };
/** A price on show: its age now, and the event that brought it (0 for the prices the page opens with). */
export type ArgusTick = ArgusPosition & { round: number };

/** The prices the page opens with, at their own ages. */
const opening = (): readonly Held[] => argusPositions.map(({ age, ...position }) => ({ ...position, at: -age, round: 0 }));
const shown = ({ at, ...tick }: Held, clock: number): ArgusTick => ({ ...tick, age: clock - at });
const oldest = (held: readonly Held[]) => held.reduce((a, b) => (b.at < a.at || (b.at === a.at && b.round < a.round) ? b : a));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The prices held, ageing while `box` is on screen and an age on show still counts: a fresh price's, or the one named by
 * `open` past stale, and never before `awake`. `newEvent` brings the next price for the oldest, or for the one named, and returns
 * it; `reset` brings back the prices the page opened with, at the ages they had.
 */
export function useArgusPrices(box: RefObject<HTMLElement | null>, open: string | null = null, awake = true) {
  const [held, setHeld] = useState(opening);
  const [clock, setClock] = useState(0);
  const [seen, setSeen] = useState(false);
  const step = useRef(0);

  useEffect(() => {
    const element = box.current;
    if (!element || reduced()) return;
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [box]);

  const ticks = held.map((tick) => shown(tick, clock));

  const ageing = awake && seen && ticks.some((tick) => !isStale(tick.age) || tick.symbol === open);
  useEffect(() => {
    if (!ageing) return;
    const timer = window.setInterval(() => setClock((now) => now + 1), 1000);
    return () => window.clearInterval(timer);
  }, [ageing]);

  const newEvent = (symbol?: string): ArgusTick => {
    const last = held.find((tick) => tick.symbol === symbol) ?? oldest(held);
    const price = Math.round(last.price * (1 + priceSteps[step.current++ % priceSteps.length]) * 100) / 100;
    const next = { ...last, price, at: clock, round: step.current };
    setHeld(held.map((tick) => (tick.symbol === last.symbol ? next : tick)));
    return shown(next, clock);
  };

  const reset = () => {
    step.current = 0;
    setHeld(opening);
    setClock(0);
  };

  return { ticks, newEvent, reset, oldest: () => oldest(held).symbol };
}
