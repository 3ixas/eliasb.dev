"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { smooth } from "@/components/parts/assembly";

/**
 * A new scene's own object on the Work archive (Home Secretary's Add event, Risk Event Tracker's rack, Ask Professor
 * Past's inkwell): pressing it plays the scene again, running its picture's --a from `from` to 1 over `ms` (less for
 * less of the way), the stages the stylesheet reads as the picture assembles. `data-sent` is on while it plays. With
 * reduced motion the scene is already whole, and a press leaves it so.
 */
export function SceneReplay({ className, name, from, ms, children }: { className: string; name: string; from: number; ms: number; children?: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  const play = () => {
    const picture = button.current?.closest<HTMLElement>("[data-scene]");
    if (!picture || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Focus inside a picture finishes its assembly (ScrollAssembly), so the scroll stops writing --a over the replay.
    // A click does not focus a button in Safari, so it is focused here.
    button.current?.focus({ preventScroll: true });
    stop.current();
    const span = Math.max(1, ms * (1 - from));
    let frame = 0;
    let start = -1;
    const set = (value: number) => picture.style.setProperty("--a", value.toFixed(3));
    const step = (now: number) => {
      if (start < 0) start = now;
      const t = Math.min(1, (now - start) / span);
      set(from + (1 - from) * smooth(t));
      if (t < 1) frame = requestAnimationFrame(step);
      else picture.removeAttribute("data-sent");
    };
    // A press mid-play starts the scene's own animations (the rack's lights) over: they restart once seen off.
    void picture.offsetWidth;
    picture.setAttribute("data-sent", "");
    set(from);
    frame = requestAnimationFrame(step);
    stop.current = () => {
      cancelAnimationFrame(frame);
      picture.removeAttribute("data-sent");
    };
  };

  return (
    <button ref={button} type="button" className={className} onClick={play}>
      <span className="sr-only">{name}</span>
      {children}
    </button>
  );
}
