"use client";

import { useRef } from "react";
import { simulationCopy } from "@/content/stretch/simulation-copy";

/**
 * Run again under one of BNP Paribas's decision objects (calm climb, run 36): it marks the object `data-run`, and the
 * stylesheet runs it once more from its own clock (role-story-objects.css), then hands it back to the scroll, where it
 * already stands finished. With reduced motion the run ends at once: the object changes state without moving.
 */
export function Replay({ className, label, ms }: { className: string; label: string; ms: number }) {
  const timer = useRef(0);
  const again = (button: HTMLButtonElement) => {
    const object = button.parentElement?.querySelector<HTMLElement>("[data-replay]");
    if (!object) return;
    object.removeAttribute("data-run");
    void object.offsetWidth;
    object.setAttribute("data-run", "");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => object.removeAttribute("data-run"), ms);
  };
  return (
    <button type="button" className={`plate__again ${className}`} aria-label={label} onClick={(event) => again(event.currentTarget)}>
      {simulationCopy.again}
    </button>
  );
}
