"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { calmVariant } from "@/components/parts/calm";

/** How far the page may scroll, in px, before the header's parts take their pills. */
const SCROLLED = 2;
/** How far the page must move one way, in px, before the header goes away or comes back, so a tremor moves nothing. */
const TURN = 3;

/**
 * The header's bar (DESIGN.md "The header (every page)"): once the page has scrolled its parts sit on paper pills
 * (`data-scrolled`); it goes away on the way down and returns on the way up (`data-away`), never above its own height.
 * shell.css also keeps it away while the held scene holds (the root's `data-held`), and in place while the menu is open
 * or anything in it has focus. It writes the page's progress as --sp for the menu's miniature, whose cobalt line
 * follows it. One read and one write a frame; nothing measured is kept between frames, so a resize cannot leave a
 * stale answer. Without script the bar is in the page's flow and nothing here runs.
 */
export function HeaderBar({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = bar.current;
    const header = element?.parentElement;
    if (!element || !header) return;
    const root = document.documentElement;
    let lastY = window.scrollY;
    let away = false;
    /** How far the page has moved since it last changed direction: down positive, up negative. */
    let run = 0;
    let queued = 0;

    const frame = () => {
      queued = 0;
      const y = window.scrollY;
      const height = header.offsetHeight;
      const room = root.scrollHeight - window.innerHeight;
      const step = y - lastY;
      lastY = y;
      // A slow scroll moves a pixel or two a frame, so the distance adds up until the direction changes.
      run = step === 0 || Math.sign(step) === Math.sign(run) ? run + step : step;
      if (y <= height) away = false;
      else if (run > TURN) away = true;
      else if (run < -TURN) away = false;
      header.toggleAttribute("data-scrolled", y > SCROLLED);
      header.toggleAttribute("data-away", away);
      // Calm climb: in the variant the bar scrolls away with the page, so there is nothing to show how far the page has got.
      if (y > height && calmVariant() > 0) return;
      element.style.setProperty("--sp", Math.min(1, Math.max(0, y / Math.max(1, room))).toFixed(3));
    };
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(frame);
    };

    // The page can grow or shrink with no scroll or resize (a font, an image, a section laying itself out), which
    // changes how far it can scroll, so its size is watched too.
    const grows = new ResizeObserver(queue);
    frame();
    grows.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(queued);
      grows.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div ref={bar} className="site-header__bar">
      <div className="frame site-header__inner">{children}</div>
    </div>
  );
}
