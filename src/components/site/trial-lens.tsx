"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** The ground the object takes, its lens's resting place (trial-lens.css's --x and --y) and how far it can go, in mm. */
const WIDTH = 126;
const REST = { x: 44.5, y: 40.2 };
const REACH = { x: [17, 100], y: [14, 76] } as const;
/** How far an arrow key moves it, and with Shift. */
const STEP = 2;
const STRIDE = 8;
const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const within = (value: number, [least, most]: readonly [number, number]) => Math.min(most, Math.max(least, value));

/**
 * Optegra's trial lens over its print (calm climb, crafted objects): the print is sharp where the glass is. The lens
 * follows a drag, by mouse, pen or finger (a finger that starts up or down scrolls the page instead; one that starts
 * sideways holds the lens), and the arrow keys once it has focus (Shift for longer steps); its place is two numbers on the object, --x and --y, which the stylesheet reads for the lens and for what shows through it. The
 * print and the lens are the server's drawing (trial-lens-parts.tsx); this only moves one over the other.
 */
export function TrialLens({ name, describedBy, print, children }: { name: string; describedBy: string; print: ReactNode; children: ReactNode }) {
  const object = useRef<HTMLDivElement>(null);
  const place = useRef(REST);
  const held = useRef<{ x: number; y: number; scale: number; from: { x: number; y: number } } | null>(null);

  const move = (x: number, y: number) => {
    place.current = { x: within(x, REACH.x), y: within(y, REACH.y) };
    object.current?.style.setProperty("--x", place.current.x.toFixed(2));
    object.current?.style.setProperty("--y", place.current.y.toFixed(2));
  };

  const lift = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !object.current) return;
    const scale = WIDTH / object.current.getBoundingClientRect().width;
    held.current = { x: place.current.x - event.clientX * scale, y: place.current.y - event.clientY * scale, scale, from: place.current };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-held", "");
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (held.current) move(held.current.x + event.clientX * held.current.scale, held.current.y + event.clientY * held.current.scale);
  };
  // The browser took the finger to scroll the page (touch-action: pan-y): the lens goes back where it lay.
  const yieldToScroll = (event: PointerEvent<HTMLDivElement>) => {
    if (held.current) move(held.current.from.x, held.current.from.y);
    rest(event);
  };
  const rest = (event: PointerEvent<HTMLDivElement>) => {
    held.current = null;
    event.currentTarget.removeAttribute("data-held");
  };
  const nudge = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const by = event.shiftKey ? STRIDE : STEP;
    move(place.current.x + arrow[0] * by, place.current.y + arrow[1] * by);
  };

  return (
    <div ref={object} className="tl tl--front">
      {print}
      <div className="tl__lens" onPointerDown={lift} onPointerMove={drag} onPointerUp={rest} onPointerCancel={yieldToScroll}>
        {children}
        <span className="tl__sheen" aria-hidden="true" />
        <span className="tl__tab" aria-hidden="true" />
        <button type="button" className="tl__grip" aria-label={name} aria-describedby={describedBy} aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" onKeyDown={nudge} />
      </div>
    </div>
  );
}
