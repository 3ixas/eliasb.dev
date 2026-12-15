import { useCallback, useEffect, useRef, useState } from "react";
import { useCalmVariant } from "@/components/parts/calm";
import { idle, left, release as letGo, restore, RING_MS, save, tick, wind as windTo, type Kind, type Timer } from "@/components/site/timer-state";
import { breakMinutes, flowtimeBreakCopy as copy } from "@/content/stretch/flowtime-break";

const KEPT = "flowtime-timer";
/** Wound by keys, it is let go this long after the last one. */
const KEYS_REST = 700;
const MINUTE = 60_000;

/** What a timer says when it is let go, and what it offers once it has rung: the copy's own words. */
const said = (timer: Timer) => (timer.kind === "focus" ? copy.valueText(timer.minutes, breakMinutes(timer.focus)) : `${copy.break} ${copy.minutes(timer.minutes)}`);

/**
 * Flowtime's timer on the page (calm climb): timer-state.ts by this page's clock, kept for the visit. It wakes once a
 * minute, for the words beside it, and at its end; the drawing keeps its own second (wind-up-timer.tsx). `live` is false
 * until the variant is known, and stays so outside it.
 */
export function useTimer(session: number) {
  const live = useCalmVariant() > 0;
  const [timer, setTimer] = useState<Timer>(() => idle(session));
  const [now, setNow] = useState(0);
  const [words, setWords] = useState("");
  const latest = useRef(timer);
  const held = useRef(false);
  const keys = useRef(0);

  const put = useCallback((next: Timer) => {
    // It rings: what it says is what it offers next, even if it was out of sight and has offered it already.
    if (latest.current.phase === "running" && next.phase !== "running" && next.phase !== "winding") setWords(said(tick(next, Date.now() + RING_MS)));
    latest.current = next;
    setTimer(next);
    setNow(Date.now());
    try {
      sessionStorage.setItem(KEPT, save(next));
    } catch {
      // Without storage it still runs; it is only not kept.
    }
  }, []);

  const release = useCallback(() => {
    held.current = false;
    window.clearTimeout(keys.current);
    const next = letGo(latest.current, Date.now());
    if (next === latest.current) return;
    put(next);
    setWords(said(next));
  }, [put]);

  /** Winds it; unless a hand has hold of it (`grab`), it is let go once the keys have rested. */
  const wind = useCallback(
    (minutes: number, kind?: Kind) => {
      setWords("");
      put(windTo(latest.current, minutes, kind));
      window.clearTimeout(keys.current);
      if (!held.current) keys.current = window.setTimeout(release, KEYS_REST);
    },
    [put, release],
  );
  const grab = useCallback(() => {
    held.current = true;
  }, []);

  // The visit's timer, where it has got to by now.
  useEffect(() => {
    if (!live) return;
    const read = requestAnimationFrame(() => {
      let kept: string | null = null;
      try {
        kept = sessionStorage.getItem(KEPT);
      } catch {}
      const found = restore(kept, Date.now());
      if (found) put(found);
    });
    return () => cancelAnimationFrame(read);
  }, [live, put]);

  useEffect(() => {
    if (!live || (timer.phase !== "running" && timer.phase !== "ringing")) return;
    const wake = () => {
      const next = tick(latest.current, Date.now());
      if (next !== latest.current) put(next);
      else setNow(Date.now());
    };
    const remains = timer.endsAt - Date.now();
    const until = timer.phase === "ringing" ? remains + RING_MS : remains % MINUTE || MINUTE;
    const alarm = window.setTimeout(wake, Math.max(0, until) + 5);
    // A tab brought back, or a laptop opened, is put right at once.
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.clearTimeout(alarm);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [live, timer, now, put]);
  useEffect(() => () => window.clearTimeout(keys.current), []);

  return { live, timer, minutesLeft: Math.ceil(left(timer, now)), said: words, wind, grab, release };
}
