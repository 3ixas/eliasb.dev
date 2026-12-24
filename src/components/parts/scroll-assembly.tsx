"use client";

import { useEffect } from "react";
import { stillOnGround } from "@/components/parts/ground";
import { bakeAssemblies } from "@/components/parts/scroll-bake";
import { readingIndex } from "@/components/site/use-section-in-view";

/**
 * The page's scroll assembly (DESIGN.md "Motion"), mounted once by a page that has `[data-asm]` elements or section
 * headings. Each `[data-asm]` picture builds as it climbs the screen and comes apart the same way back, played natively
 * by scroll-bake.ts, so nothing is written as the page scrolls; an object on the assembly engine (`data-engine`,
 * assembly-engine.ts) builds itself. Without script, before it runs and with reduced motion everything is whole.
 *
 * It also marks the section heading being read with `data-here`, by the rule the header's links use (`readingIndex`), so
 * the two always agree.
 */
export function ScrollAssembly() {
  useEffect(() => {
    const unbake = bakeAssemblies([...document.querySelectorAll<HTMLElement>("[data-asm]")].filter((element) => !stillOnGround(element) && !("engine" in element.dataset)));
    const headings = [...document.querySelectorAll<HTMLElement>("[data-section-heading]")];

    let queued = 0;
    const frame = () => {
      queued = 0;
      const height = window.innerHeight;
      const rest = document.documentElement.scrollHeight - height - window.scrollY;
      const here = readingIndex(
        headings.map((heading) => heading.getBoundingClientRect().top),
        { height, rest },
      );
      headings.forEach((heading, index) => heading.toggleAttribute("data-here", index === here));
    };
    let alive = true;
    const queue = () => {
      if (alive && !queued) queued = requestAnimationFrame(frame);
    };

    frame();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // Late faces move what follows them, so measure again once they are in.
    void document.fonts?.ready.then(queue);
    return () => {
      alive = false;
      unbake();
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return null;
}
