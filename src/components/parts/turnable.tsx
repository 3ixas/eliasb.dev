"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ObjectArt, type ObjectKind } from "@/components/parts/object-art";
import { calmVariant } from "@/components/parts/calm";
import { find } from "@/components/parts/visit";
import { finds, foundLine } from "@/content/stretch/finds";
import type { ObjectNames } from "@/content/stretch/role-story-scenes";

/** How the turn eases: slow at both ends opening, quick away closing. */
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** How far a closed picture turns under a resting mouse: a hint of its back, never a turn. */
const PEEK = 0.07;

/**
 * A way to turn a picture back from outside it: a case study's sentence that sets its opening picture turns the picture
 * back first, so what the sentence sets is what shows. The Turnable inside hands its turn back to the holder.
 */
export const TurnBack = createContext<((turnBack: (() => void) | null) => void) | null>(null);

/**
 * A picture with a drawn back (DESIGN.md "Pictures", "Finds"): a small object of its own sits in the picture, and
 * pressing it turns the picture over the way its subject would. --rv runs 0 to 1 on the picture and its stylesheet
 * reads its stages from it; `data-open` is on from the first moment of the turn and `data-shown` once the back is fully
 * round, when the back performs. Opening is the deliberate move and takes `ms`; turning back takes half that, or
 * most of it for an object on the engine.
 *
 * Pressing one of the seven objects the first time finds it: the visit keeps it (visit.ts), and its line is read once;
 * a Role story's own object (Joveen's bag, Optegra's eye chart) only turns its picture, and the visit never counts it. The object's
 * name says which way it turns; while the back is open the front is inert, and the object, the back itself or Escape
 * turn it back, focus returning to the object. With reduced motion the turn is instant both ways and the back is still.
 * Under a mouse, resting on the object starts the turn a little and lets go, and the picture catches the pointer's
 * light. The front and the back are the server's drawing; this part only turns them.
 */
export function Turnable({
  className,
  under,
  object,
  names,
  ms,
  handle,
  before,
  front,
  between,
  back,
  engine = false,
}: {
  className: string;
  /** Which picture this is: its stylesheet's turn reads `data-under`. */
  under: string;
  object: ObjectKind;
  /** The object's two names: on the homepage, from whose picture it is ("Look behind the Joveen picture"). */
  names: ObjectNames;
  ms: number;
  /** Where the object sits: --x, --y and --r. */
  handle: CSSProperties;
  /** What stands before the object in reading order, and is not turned with it: an answer at its left. */
  before?: ReactNode;
  front: ReactNode;
  /** Drawn layers the turn passes through (the chip's flipping cells, the eye's lids), never inert. */
  between?: ReactNode;
  back: ReactNode;
  /**
   * Calm climb: the picture's object builds on the assembly engine (assembly-engine.ts) and turns over by a plain press on
   * itself, its button kept for the keyboard and assistive technology. Elsewhere it is like any other.
   */
  engine?: boolean;
}) {
  const picture = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const backBox = useRef<HTMLDivElement>(null);
  const backId = useId();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const turn = useRef({ rv: 0, stop: () => {} });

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
    (on: boolean) => {
      const box = picture.current;
      const object_ = button.current;
      if (!box || !object_) return;
      setOpen(on);
      box.removeAttribute("data-shown");
      if (on) {
        // The reveal starts where the object sits in the picture, before it moves aside.
        const frame = box.getBoundingClientRect();
        const at = object_.getBoundingClientRect();
        box.style.setProperty("--hx", `${Math.round(at.left + at.width / 2 - frame.left)}px`);
        box.style.setProperty("--hy", `${Math.round(at.top + at.height / 2 - frame.top)}px`);
        box.style.setProperty("--ph", `${Math.round(frame.height)}px`);
        // The calm climb has nothing to find: an object turns its picture over and no one keeps count.
        const counted = calmVariant() > 0 ? undefined : finds.find(({ key }) => key === object);
        const count = counted ? find(counted.key) : null;
        if (counted && count !== null) setSaid(foundLine(counted.name, count));
        go(1, ms, smooth, () => box.setAttribute("data-shown", ""));
      } else {
        // An object on the engine is worked back by hand the way it came; anything else snaps shut.
        if (engine && calmVariant() > 0) go(0, ms * 0.8, smooth);
        else go(0, ms * 0.5, easeOut);
      }
    },
    [engine, go, ms, object],
  );

  // A holder outside can turn this picture back.
  const holdTurnBack = useContext(TurnBack);
  useEffect(() => {
    if (!holdTurnBack) return;
    holdTurnBack(() => {
      if (button.current?.getAttribute("aria-expanded") === "true") turnTo(false);
    });
    return () => holdTurnBack(null);
  }, [holdTurnBack, turnTo]);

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

  // Under a mouse with motion: the object's hint of a turn, and the picture's light following the pointer.
  useEffect(() => {
    const box = picture.current;
    const object_ = button.current;
    const state = turn.current;
    if (!box || !object_) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // An engine's object is pressed itself, and nothing inside it is restyled as the pointer passes.
    if (engine && calmVariant() > 0) return () => state.stop();
    // Only a closed picture peeks: a turn back that is still under way (the object slides out from under the pointer as it
    // closes) runs to its end at its own pace.
    const peeking = (event: PointerEvent) =>
      event.pointerType === "mouse" && mouse.matches && !reduced.matches && object_.getAttribute("aria-expanded") === "false" && state.rv <= PEEK;
    const lean = (event: PointerEvent) => {
      if (peeking(event)) go(PEEK, 2600, easeOut);
    };
    const settle = (event: PointerEvent) => {
      if (peeking(event)) go(0, 2600, easeOut);
    };
    const light = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !mouse.matches || reduced.matches) return;
      const frame = box.getBoundingClientRect();
      box.style.setProperty("--lx", ((event.clientX - frame.left) / frame.width).toFixed(3));
      box.style.setProperty("--ly", ((event.clientY - frame.top) / frame.height).toFixed(3));
      box.setAttribute("data-lit", "");
    };
    const dark = () => box.removeAttribute("data-lit");
    object_.addEventListener("pointerenter", lean);
    object_.addEventListener("pointerleave", settle);
    box.addEventListener("pointermove", light);
    box.addEventListener("pointerleave", dark);
    return () => {
      state.stop();
      object_.removeEventListener("pointerenter", lean);
      object_.removeEventListener("pointerleave", settle);
      box.removeEventListener("pointermove", light);
      box.removeEventListener("pointerleave", dark);
    };
  }, [go, engine]);

  const ride = engine ? "ride" : undefined;
  return (
    <div ref={picture} className={className} data-asm="picture" data-drift="" data-under={under} data-engine={engine ? "" : undefined}>
      {before}
      <div className="turn__front" data-part={ride} inert={open} onClick={engine ? () => calmVariant() > 0 && turnTo(true) : undefined}>
        {front}
      </div>
      {between}
      <button ref={button} type="button" className="handle" data-part={ride} data-obj={object} aria-expanded={open} aria-controls={backId} style={handle} onClick={() => turnTo(!open)}>
        <span className="handle__obj">
          <ObjectArt kind={object} />
        </span>
        <span className="sr-only">{open ? names.back : names.look}</span>
      </button>
      <div ref={backBox} className="under" data-part={ride} id={backId} inert={!open}>
        {back}
      </div>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}
