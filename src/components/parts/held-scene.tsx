"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { calmVariant } from "@/components/parts/calm";
import { breakpoints } from "@/components/site/breakpoints";

/**
 * Where a held scene is: `holding` while it can hold (from 1025 px with motion), and `held`, 0 to 1, across the hold.
 * When it cannot hold, `held` is 1, the end state, so what it drives shows its last stage.
 */
export type Held = { holding: boolean; held: number };

type Listener = (held: Held) => void;
const HeldSource = createContext<{ subscribe: (listener: Listener) => () => void } | null>(null);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const still: Held = { holding: false, held: 1 };

/**
 * The held scene (DESIGN.md "Motion"): from 1025 px with motion, its scene stays in place, centred on the screen (or
 * as near as its height allows), for 0.8 of a screen of scrolling while what it holds plays out; the page then moves on.
 * Nowhere else holds, so a page has at most one. While it holds, the root carries `data-held`, which the header reads to
 * stay away.
 *
 * Whether it can hold is decided before paint (the boot script's `data-script` and the media queries in ground.css), so
 * the room it scrolls through is in the page from the first frame and nothing shifts. Without script, narrower and with
 * reduced motion it is an ordinary block. Its parts read where it is with `useHeld`. Styles are in ground.css.
 */
export function HeldScene({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const listeners = useRef(new Set<Listener>());
  const current = useRef<Held>(still);
  const source = useMemo(
    () => ({
      subscribe(listener: Listener) {
        listeners.current.add(listener);
        listener(current.current);
        return () => void listeners.current.delete(listener);
      },
    }),
    [],
  );

  useEffect(() => {
    const hold = box.current;
    const scene = hold?.firstElementChild;
    const room = hold?.lastElementChild;
    if (!hold || !(scene instanceof HTMLElement) || !(room instanceof HTMLElement)) return;
    const root = document.documentElement;
    const wide = window.matchMedia(breakpoints.wide);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const publish = (next: Held) => {
      if (next.holding === current.current.holding && next.held === current.current.held) return;
      current.current = next;
      hold.style.setProperty("--held", next.held.toFixed(3));
      root.toggleAttribute("data-held", next.holding && next.held > 0 && next.held < 1);
      listeners.current.forEach((listener) => listener(next));
    };

    // Measured afresh on every frame, every read before any write: where the scene sticks and how long the room is
    // follow the screen's height.
    let queued = 0;
    let stuck = "";
    let alive = true;
    const frame = () => {
      queued = 0;
      // Nothing holds under the calm variant: its pictures gain their time by rising more slowly (assembly-engine.ts).
      if (!wide.matches || reduced.matches || calmVariant() > 0) return publish(still);
      const height = window.innerHeight;
      const sceneHeight = scene.offsetHeight;
      const holdTop = hold.getBoundingClientRect().top;
      const roomHeight = room.offsetHeight;
      const top = Math.round(sceneHeight < height - 32 ? (height - sceneHeight) / 2 : height - sceneHeight - 16);
      if (`${top}px` !== stuck) {
        stuck = `${top}px`;
        hold.style.setProperty("--hold-top", stuck);
      }
      publish({ holding: true, held: clamp01((top - holdTop) / Math.max(1, roomHeight)) });
    };
    const queue = () => {
      if (alive && !queued) queued = requestAnimationFrame(frame);
    };

    frame();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    wide.addEventListener("change", queue);
    reduced.addEventListener("change", queue);
    void document.fonts?.ready.then(queue);
    return () => {
      alive = false;
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      wide.removeEventListener("change", queue);
      reduced.removeEventListener("change", queue);
      root.removeAttribute("data-held");
      // A remount starts from nothing published, so its first frame writes the root and the scene afresh.
      current.current = still;
      hold.style.removeProperty("--held");
    };
  }, []);

  return (
    <HeldSource value={source}>
      <div ref={box} className={className ? `hold ${className}` : "hold"} data-hold="">
        <div className="hold__scene">{children}</div>
        <div className="hold__room" aria-hidden="true" />
      </div>
    </HeldSource>
  );
}

/** Calls `onHeld` with where the enclosing held scene is, now and on every change. Outside one, it is never called. */
export function useHeld(onHeld: Listener) {
  const source = useContext(HeldSource);
  const latest = useRef(onHeld);
  useEffect(() => {
    latest.current = onHeld;
  });
  useEffect(() => source?.subscribe((held) => latest.current(held)), [source]);
}
