"use client";

import { ahead } from "@/components/parts/ahead";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { assemble, type Assembly } from "@/components/parts/assembly-engine";
import { buildStill, span, THINGS, type Place, type Room, type Still } from "@/components/site/still-life-build";
import { WeightStack, type StackHand, type StackHandle } from "@/components/site/weight-stack";
import { StillPaints } from "@/components/site/weight-stack-parts";

/** The stylesheet's own widths and heights: everything on one line, and the window standing still for it (still-life.css). */
const TOGETHER = "(min-width: 1000px)";

/** An element's place from the top left of one it stands in, wherever either has been moved to. */
function placeIn(box: HTMLElement, element: HTMLElement) {
  let [top, left] = [0, 0];
  for (let at: HTMLElement | null = element; at && at !== box; at = at.offsetParent as HTMLElement | null) {
    top += at.offsetTop;
    left += at.offsetLeft;
  }
  return { top, left };
}

function measure(row: HTMLElement, stage: HTMLElement): Room {
  const high = window.innerHeight;
  const edge = stage.getBoundingClientRect().left;
  const stack = stage.querySelector<HTMLElement>(".stack")!;
  // Held by the window it would be measured where the scroll has it, so it is let go of for as long as that takes.
  const holds = stage.querySelector<HTMLElement>(".stack__held")!;
  const stays = getComputedStyle(holds);
  const [sticks, heldTop] = [stays.position === "sticky", parseFloat(stays.top) || 0];
  holds.style.position = sticks ? "relative" : "";
  holds.style.top = sticks ? "0" : "";
  const [at, from] = [placeIn(stage, stack), placeIn(stage, holds).top];
  holds.style.position = holds.style.top = "";
  const things: Room["things"] = {};
  for (const thing of THINGS) {
    const element = stage.querySelector<HTMLElement>(`[data-thing="${thing}"]`);
    if (!element) continue;
    const style = getComputedStyle(element);
    const { top, left } = placeIn(stage, element);
    const place: Place = {
      top,
      height: element.offsetHeight,
      left: edge + left,
      right: edge + left + element.offsetWidth,
      lean: parseFloat(style.getPropertyValue("--lean")) || 0,
      from: style.getPropertyValue("--from").trim() === "left" ? "left" : "right",
      flips: getComputedStyle(element.previousElementSibling!).scale.startsWith("-1"),
    };
    things[thing] = place;
  }
  const { position, top } = getComputedStyle(stage);
  return {
    u: stack.getBoundingClientRect().width / 372,
    wide: document.documentElement.clientWidth,
    high,
    row: row.offsetHeight,
    held: position === "sticky" ? { top: parseFloat(top) || 0, scroll: row.offsetHeight - stage.offsetHeight } : null,
    together: window.matchMedia(TOGETHER).matches,
    stack: { top: at.top, left: edge + at.left, held: sticks ? { from, top: heldTop, scroll: holds.parentElement!.clientHeight - holds.offsetHeight, height: stack.offsetHeight } : undefined },
    things,
  };
}

/** Brings the pictures in before the scroll does: they stand outside the window until it moves them, where a lazy picture would wait. */
function pictures(row: HTMLElement, stage: HTMLElement) {
  return ahead(row, "150% 0px", () => {
    for (const image of stage.querySelectorAll("img")) {
      image.loading = "eager";
      image.decode().catch(() => {});
    }
  });
}

/**
 * Off the clock's still life (calm climb): what he puts down at the end of the day, on one ground line, set down by the
 * scroll (still-life-build.ts) on the assembly engine. Its things are the server's, but for the weight stack, which the
 * scene tells how far it has been built. Off the variant it is the section's heading and nothing else.
 */
export function StillLifeScene({ heading, now, script, children }: { heading: ReactNode; /** Pins the moment, for the fixtures route. */ now?: string; script: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<StackHandle>(null);
  const build = useRef<Assembly | null>(null);
  const whole = useRef(true);
  // A hand on the stack brings the scene whole, and only a scene that isn't has to be.
  const [hand] = useState<StackHand>(() => ({ hold: () => !whole.current && build.current?.hold(), letGo: () => build.current?.letGo() }));

  useEffect(() => {
    const [here, on] = [row.current, stage.current];
    if (!here || !on) return;
    let still: Still;
    let laidAt = "";
    const coarse = window.matchMedia("(pointer: coarse)");
    // A phone's bars come and go as it scrolls: its window's height is no reason to lay it all again.
    const size = () => [document.documentElement.clientWidth, here.offsetHeight, coarse.matches ? "" : window.innerHeight].join();
    const lay = () => {
      laidAt = size();
      still = buildStill(measure(here, on));
    };
    lay();
    const assembly = assemble(here, {
      tracks: still!.tracks,
      range: () => still,
      paint: (progress) => {
        whole.current = progress >= 1;
        stack.current?.arrive(span(progress, ...still.stack));
      },
    });
    build.current = assembly;
    const resized = () => {
      if (size() === laidAt) return;
      lay();
      stack.current?.fit();
      assembly.retell(still.tracks);
    };
    const watched = new ResizeObserver(resized);
    watched.observe(here);
    const callOff = pictures(here, on);
    window.addEventListener("resize", resized);
    return () => {
      watched.disconnect();
      callOff();
      window.removeEventListener("resize", resized);
      assembly.stop();
      build.current = null;
    };
  }, []);

  return (
    <div ref={row} className="still" data-engine="">
      <div ref={stage} className="still__stage">
        <div className="still__scene">
          <StillPaints />
          <div className="still__item" data-item="stack">
            <WeightStack ref={stack} heading={heading} hand={hand} now={now} />
          </div>
          {script}
          {children}
        </div>
      </div>
    </div>
  );
}
