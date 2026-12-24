"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { calmVariant } from "@/components/parts/calm";
import { HeadedLead, type Lead } from "@/components/site/headed-lead";
import type { HungRope } from "@/components/site/rope";

/** The rope's code comes when the section is this near, so its shaders are built before it is seen. */
const NEAR = "300% 0px";

/**
 * Where I'm headed's one state: which end is pressed, pointed at or in the hand. Under the calm variant its three parts
 * are three cords laid into one rope (rope.ts), and that one is drawn out of the lay while its words come forward
 * (headed.css); elsewhere a pressed end lights its strand, as it always has. Escape, or a press on the ground, lays a
 * pressed cord back in.
 */
export function HeadedScene({ heading, parts, titles, aims, ...lead }: Lead & { titles: readonly string[]; /** The same under the calm variant. */ aims: readonly string[]; heading: ReactNode; parts: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const rope = useRef<HungRope | null>(null);
  const [lit, setLit] = useState<number | null>(null);
  const [pointed, setPointed] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const out = held ?? pointed ?? lit;

  const light = (next: number | null) => {
    setLit(next);
    setStatus(next === null ? "" : (calmVariant() ? aims : titles)[next]);
  };
  const press = (end: number) => {
    const next = lit === end ? null : end;
    light(next);
    if (next === null) setPointed(null);
    if (next === null || calmVariant() === 0) return;
    // On a phone its words may be a screen away: they are brought up.
    const words = document.getElementById(lead.controls[end])?.getBoundingClientRect();
    if (words && (words.top < 0 || words.bottom > window.innerHeight)) window.scrollBy({ top: words.top - window.innerHeight * 0.36, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const point = (end: number | null) => {
    if (calmVariant() > 0) setPointed(end);
  };

  const latest = useRef({ out, lit, light, press });
  useEffect(() => {
    latest.current = { out, lit, light, press };
    rope.current?.show(out);
  });

  useEffect(() => {
    const here = stage.current;
    const section = here?.closest<HTMLElement>("section");
    if (!here || !section || !place.current || calmVariant() === 0) return;
    const on = place.current;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("@/components/site/rope")
          .then(({ hangRope }) => {
            if (gone) return;
            rope.current = hangRope(
              { section, stage: here, place: on },
              { hold: setHeld, press: (cord) => (cord === null ? latest.current.lit !== null && latest.current.light(null) : latest.current.press(cord)) },
            );
            rope.current.show(latest.current.out);
          })
          // Without its code the section is its words, each under its strand's line.
          .catch(() => {
            section.dataset.rope = "none";
          });
      },
      { rootMargin: NEAR },
    );
    near.observe(section);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || latest.current.lit === null) return;
      latest.current.light(null);
      setPointed(null);
    };
    document.addEventListener("keydown", escape);
    return () => {
      gone = true;
      near.disconnect();
      document.removeEventListener("keydown", escape);
      rope.current?.stop();
      rope.current = null;
    };
  }, []);

  return (
    <div ref={stage} className="headed__stage" data-out={out ?? undefined}>
      <div className="frame">
        {heading}
        <HeadedLead {...lead} lit={lit} status={status} press={press} point={point} />
        {parts}
      </div>
      <div ref={place} className="headed__rope" aria-hidden="true" />
    </div>
  );
}
