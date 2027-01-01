"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { ObjectNames } from "@/content/stretch/role-story-scenes";

/** How the turn eases: slow at both ends. */
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A picture with a drawn back (DESIGN.md "Pictures", "Finds"): a press on its
 * object turns the picture over the way its subject would. --rv runs 0 to 1 on the picture and its stylesheet
 * reads its stages from it; `data-open` is on from the first moment of the turn and `data-shown` once the back is fully
 * round, when the back performs. Opening is the deliberate move and takes `ms`; turning back takes most of it, worked back
 * the way it came.
 *
 * The picture's object builds on the assembly engine (assembly-engine.ts) and turns over by a plain press on itself; its
 * button is kept for the keyboard and assistive technology, and its name says which way it turns. While the back is open
 * the front is inert, and the button, the back itself or Escape turn it back, focus returning to the button. With reduced
 * motion the turn is instant both ways and the back is still. The front and the back are the server's drawing; this part
 * only turns them.
 */
export function Turnable({
  className,
  under,
  names,
  ms,
  before,
  front,
  between,
  back,
}: {
  className: string;
  /** Which picture this is: its stylesheet's turn reads `data-under`. */
  under: string;
  /** The object's two names: on the homepage, from whose picture it is ("Look behind the Joveen picture"). */
  names: ObjectNames;
  ms: number;
  /** What stands before the object in reading order, and is not turned with it: an answer at its left. */
  before?: ReactNode;
  front: ReactNode;
  /** Drawn layers the turn passes through (the chip's flipping cells, the eye's lids), never inert. */
  between?: ReactNode;
  back: ReactNode;
}) {
  const picture = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const backBox = useRef<HTMLDivElement>(null);
  const backId = useId();
  const [open, setOpen] = useState(false);
  const turn = useRef({ rv: 0, stop: () => {} });
  const coming = useRef<MutationObserver>(null);

  /** Tweens --rv to `to` over `duration` ms for a full turn (less for part of one); `done` runs at the end. */
  const go = useCallback((to: number, duration: number, curve: (t: number) => number, done?: () => void) => {
    const box = picture.current;
    if (!box) return;
    turn.current.stop();
    const set = (value: number) => {
      turn.current.rv = value;
      box.style.setProperty("--rv", value.toFixed(3));
      box.toggleAttribute("data-open", value > 0);
    };
    const from = turn.current.rv;
    const span = Math.max(1, duration * Math.abs(to - from));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(to);
      done?.();
      return;
    }
    let frame = 0;
    let start = -1;
    const step = (now: number) => {
      if (start < 0) start = now;
      const t = Math.min(1, (now - start) / span);
      set(from + (to - from) * curve(t));
      if (t < 1) frame = requestAnimationFrame(step);
      else done?.();
    };
    frame = requestAnimationFrame(step);
    turn.current.stop = () => cancelAnimationFrame(frame);
  }, []);

  const turnTo = useCallback(
    function turnTo(on: boolean) {
      const box = picture.current;
      const object_ = button.current;
      if (!box || !object_) return;
      coming.current?.disconnect();
      // A back whose code is still on its way (deferred.tsx) is turned to as soon as it is drawn, never shown empty.
      const under = backBox.current;
      if (on && under && !under.firstElementChild?.firstElementChild) {
        coming.current = new MutationObserver(() => turnTo(true));
        coming.current.observe(under, { childList: true, subtree: true });
        return;
      }
      setOpen(on);
      box.removeAttribute("data-shown");
      if (on) {
        // The reveal starts where the object sits in the picture, before it moves aside.
        const frame = box.getBoundingClientRect();
        const at = object_.getBoundingClientRect();
        box.style.setProperty("--hx", `${Math.round(at.left + at.width / 2 - frame.left)}px`);
        box.style.setProperty("--hy", `${Math.round(at.top + at.height / 2 - frame.top)}px`);
        box.style.setProperty("--ph", `${Math.round(frame.height)}px`);
        go(1, ms, smooth, () => box.setAttribute("data-shown", ""));
      } else {
        go(0, ms * 0.8, smooth);
      }
    },
    [go, ms],
  );

  // While open: Escape, or a press on the back, turns it back; focus returns to the object when it was inside.
  useEffect(() => {
    if (!open) return;
    const box = picture.current;
    const backElement = backBox.current;
    const close = (refocus: boolean) => {
      turnTo(false);
      if (refocus) button.current?.focus({ preventScroll: true });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(!!box?.contains(document.activeElement));
    };
    const onBack = () => close(true);
    document.addEventListener("keydown", onKey);
    backElement?.addEventListener("click", onBack);
    return () => {
      document.removeEventListener("keydown", onKey);
      backElement?.removeEventListener("click", onBack);
    };
  }, [open, turnTo]);

  useEffect(() => {
    const state = turn.current;
    return () => {
      state.stop();
      coming.current?.disconnect();
    };
  }, []);

  return (
    <div ref={picture} className={className} data-under={under} data-engine="">
      {before}
      <div className="turn__front" inert={open} onClick={() => turnTo(true)}>
        {front}
      </div>
      {between}
      <button ref={button} type="button" className="handle" aria-expanded={open} aria-controls={backId} onClick={() => turnTo(!open)}>
        <span className="sr-only">{open ? names.back : names.look}</span>
      </button>
      <div ref={backBox} className="under" id={backId} inert={!open}>
        {back}
      </div>
    </div>
  );
}
