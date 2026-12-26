"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent as Key, type PointerEvent, type ReactNode } from "react";
import { ahead } from "@/components/parts/ahead";
import type { HungRope } from "@/components/site/rope";
import type { Point } from "@/components/site/where-im-headed";

/** The rope's code comes when the section is this near, so its shaders are built before it is seen. */
const NEAR = "300% 0px";
/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};

/**
 * Where I'm headed's words and its one state: which point is pressed, pointed at or in the hand. The three points are
 * three cords laid into one rope (rope.ts), and that one is drawn out of the lay while its words come forward
 * (headed.css). Each point's phrase is a button once script runs, and plain words before; pressed again, Escape, or a
 * press on the ground lays the cord back in.
 */
export function HeadedScene({ heading, line, intro, towards }: { heading: ReactNode; line: string; intro: string; towards: readonly Point[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const rope = useRef<HungRope | null>(null);
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [lit, light] = useState<number | null>(null);
  const [pointed, setPointed] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const out = held ?? pointed ?? lit;

  const press = (index: number) => {
    if (lit === index) setPointed(null);
    light(lit === index ? null : index);
  };
  /** What makes a phrase a button: a span in both renders, so it wraps with its line as running text. */
  const button = (index: number) => ({
    role: "button",
    tabIndex: 0,
    "aria-pressed": lit === index,
    onClick: () => press(index),
    onPointerEnter: (event: PointerEvent) => event.pointerType === "mouse" && setPointed(index),
    onPointerLeave: () => setPointed(null),
    onFocus: (event: FocusEvent) => event.target.matches(":focus-visible") && setPointed(index),
    onBlur: () => setPointed(null),
    onKeyDown: (event: Key) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      press(index);
    },
  });

  const latest = useRef({ out, lit, press });
  useEffect(() => {
    latest.current = { out, lit, press };
    rope.current?.show(out);
  });

  useEffect(() => {
    const here = stage.current;
    const section = here?.closest<HTMLElement>("section");
    if (!here || !section || !place.current) return;
    const on = place.current;
    let gone = false;
    const callOff = ahead(section, NEAR, () => {
      import("@/components/site/rope")
        .then(({ hangRope }) => {
          if (gone) return;
          rope.current = hangRope({ section, stage: here, place: on }, { hold: setHeld, press: (cord) => (cord === null ? latest.current.lit !== null && light(null) : latest.current.press(cord)) });
          rope.current.show(latest.current.out);
        })
        // Without its code the section is its words, each under its strand's line.
        .catch(() => {
          section.dataset.rope = "none";
        });
    });
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || latest.current.lit === null) return;
      light(null);
      setPointed(null);
    };
    document.addEventListener("keydown", escape);
    return () => {
      gone = true;
      callOff();
      document.removeEventListener("keydown", escape);
      rope.current?.stop();
      rope.current = null;
    };
  }, []);

  return (
    <div ref={stage} className="headed__stage" data-out={out ?? undefined}>
      <div className="frame">
        {heading}
        <p className="headed__lead">{line}</p>
        <div className="headed__towards">
          <p className="headed__intro" id="headed-intro">
            {intro}
          </p>
          <ul className="headed__parts" aria-labelledby="headed-intro">
            {towards.map(({ aim, rest }, index) => (
              <li key={aim} data-part={`strand-${index}`}>
                {/* The strand's line, where its cord cannot be drawn (headed.css). */}
                <span className="headed__strand" aria-hidden="true" />
                <p>
                  <span className="headed__aim" {...(ready && button(index))}>
                    {aim}
                  </span>
                  {rest}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div ref={place} className="headed__rope" aria-hidden="true" />
    </div>
  );
}
