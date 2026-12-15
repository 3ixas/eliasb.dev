"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { flowtimeBreakCopy as copy, focusRange } from "@/content/stretch/flowtime-break";

/** A minute is four degrees round the face, and round the knob. */
const DEGREES = 4;
/** Nearer the knob's middle than this, in px, a pointer has no direction to turn it by. */
const DEAD = 6;
const KEYS: Record<string, (minutes: number) => number> = {
  ArrowRight: (m) => m + 1,
  ArrowUp: (m) => m + 1,
  ArrowLeft: (m) => m - 1,
  ArrowDown: (m) => m - 1,
  PageUp: (m) => m + 10,
  PageDown: (m) => m - 10,
  Home: () => focusRange.min,
  End: () => focusRange.max,
};
const within = (minutes: number) => Math.min(focusRange.max, Math.max(focusRange.min, minutes));

/**
 * Flowtime's wind-up timer (calm climb, crafted objects): the face turns under its pointer to the minutes the slider
 * holds, and its arcs paint the focus and the break. The knob winds the same minutes, clockwise for more: by mouse, pen
 * or finger (a finger that sets off up or down scrolls the page instead) and by the arrow keys once it has focus. The
 * drawing is the server's (wind-up-timer-parts.tsx); --focus and --rest are all the stylesheet needs to turn it.
 */
export function WindUpTimer({ focus, rest, wound, wind, art }: { focus: number; rest: number; wound: boolean; wind: (minutes: number) => void; art: Readonly<Record<"body" | "print" | "pointer" | "glare" | "ribs", ReactNode>> }) {
  const held = useRef<{ x: number; y: number; angle: number; minutes: number; from: number } | null>(null);
  // Always passed on: `focus` here may be a render behind a fast hand.
  const set = (minutes: number) => wind(within(Math.round(minutes)));

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    held.current = { x, y, angle: Math.atan2(event.clientY - y, event.clientX - x), minutes: focus, from: focus };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-held", "");
  };
  const turn = (event: PointerEvent<HTMLDivElement>) => {
    const grip = held.current;
    if (!grip) return;
    const dx = event.clientX - grip.x;
    const dy = event.clientY - grip.y;
    if (Math.hypot(dx, dy) < DEAD) return;
    const angle = Math.atan2(dy, dx);
    const by = Math.atan2(Math.sin(angle - grip.angle), Math.cos(angle - grip.angle));
    grip.angle = angle;
    // At either stop the knob gives no slack: turning back answers at once.
    grip.minutes = within(grip.minutes + (by * 180) / Math.PI / DEGREES);
    set(grip.minutes);
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    held.current = null;
    event.currentTarget.removeAttribute("data-held");
  };
  // The browser took the finger to scroll the page (touch-action: pan-y): the minutes go back to where they were.
  const yieldToScroll = (event: PointerEvent<HTMLDivElement>) => {
    if (held.current) set(held.current.from);
    release(event);
  };
  const nudge = (event: KeyboardEvent) => {
    const to = KEYS[event.key];
    if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    set(to(focus));
  };

  return (
    <div className="wt wt--front" data-wound={wound ? "" : undefined} style={{ "--focus": focus, "--rest": rest } as CSSProperties}>
      <div className="wt__stand">
        <div aria-hidden="true">
          {art.body}
          <div className="wt__down">
            <span className="wt__knurl" />
            <span className="wt__lip" />
            <span className="wt__face" />
            <svg className="wt__print" viewBox="-129 -129 258 258" focusable="false">
              {art.print}
            </svg>
            <span className="wt__well" />
            {art.pointer}
            <div className="wt__glass">{art.glare}</div>
            <span className="wt__knob-cast" />
          </div>
        </div>
        <div
          className="wt__knob wt__down"
          role="slider"
          tabIndex={0}
          aria-label={copy.focus}
          aria-valuemin={focusRange.min}
          aria-valuemax={focusRange.max}
          aria-valuenow={focus}
          aria-valuetext={copy.valueText(focus, rest)}
          onPointerDown={hold}
          onPointerMove={turn}
          onPointerUp={release}
          onPointerCancel={yieldToScroll}
          onKeyDown={nudge}
        >
          <span className="wt__ribs">{art.ribs}</span>
          <span className="wt__cap" />
        </div>
      </div>
    </div>
  );
}
