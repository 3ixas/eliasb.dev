import { useSyncExternalStore } from "react";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { londonWeekday } from "@/integrations/london-time";

/* The training week both of Off the clock's drawings share: which day today is, and how the keyboard goes along it. */

const { days } = offTheClock.training;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/**
 * Today's weekday in London, counting from Monday (0). The page is cached, so the server never knows which day a visitor
 * sees it on: the server and the first browser render know nothing, and today is filled in after. `fixed` pins the moment
 * for the fixtures route, so server and browser agree and nothing waits.
 */
export function useWeekday(fixed?: string) {
  return useSyncExternalStore(
    subscribe,
    () => londonWeekday(fixed ? new Date(fixed) : undefined),
    () => (fixed ? londonWeekday(new Date(fixed)) : null),
  );
}

/** The key that moves the choice, and where to: the next or previous day, or the week's first or last. */
export const weekSteps: Record<string, (at: number) => number> = {
  ArrowRight: (at) => (at + 1) % days.length,
  ArrowDown: (at) => (at + 1) % days.length,
  ArrowLeft: (at) => (at + days.length - 1) % days.length,
  ArrowUp: (at) => (at + days.length - 1) % days.length,
  Home: () => 0,
  End: () => days.length - 1,
};
