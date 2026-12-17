"use client";

import { useEffect, useRef } from "react";
import { useCalmVariant } from "@/components/parts/calm";

/** The canvas's pixels to one of the page's: the pool has no detail to keep, only its grain. */
const SCALE = 0.5;
/** How bright the middle of the pool is, as white's alpha in 255ths. */
const BRIGHT = 42;
/** Where its middle lies: behind the rail's left half, as the light is high at the upper left. */
const MIDDLE = { x: 0.48, y: 0.46 };

/**
 * Paints the pool: brightest in its middle and level with nothing at its edge, with no line where it ends. A dark screen
 * shows so few greys that a smooth fall would step from one to the next in rings, so each pixel is rounded up or down by
 * chance, as often as it is near either, and the steps are gone.
 */
function paintPool(canvas: HTMLCanvasElement) {
  const wide = (canvas.width = Math.round(canvas.offsetWidth * SCALE));
  const high = (canvas.height = Math.round(canvas.offsetHeight * SCALE));
  const on = canvas.getContext("2d");
  if (!on || !wide || !high) return;
  const image = on.createImageData(wide, high);
  for (let y = 0, at = 3; y < high; y++) {
    const dy = y / high - MIDDLE.y;
    const down = (dy / (dy < 0 ? MIDDLE.y : 1 - MIDDLE.y)) ** 2;
    for (let x = 0; x < wide; x++, at += 4) {
      const dx = x / wide - MIDDLE.x;
      const near = 1 - down - (dx / (dx < 0 ? MIDDLE.x : 1 - MIDDLE.x)) ** 2;
      if (near <= 0) continue;
      image.data[at - 3] = image.data[at - 2] = image.data[at - 1] = 255;
      image.data[at] = BRIGHT * near * near * (3 - 2 * near) + Math.random() + Math.random() - 1;
    }
  }
  on.putImageData(image, 0, 0);
}

/**
 * The wall Argus Risk's tags hang before, in the dark (calm climb): a soft, still pool of light for their shadows to fall
 * on. Painted once, a screen or two before it is reached, and again only for a new width. In the light the page is the wall.
 */
export function TagWall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const variant = useCalmVariant();
  useEffect(() => {
    const wall = canvas.current;
    if (!wall || variant <= 0) return;
    let wide = 0;
    // Its size is nothing while the page is light, and something again once it is dark.
    const sized = new ResizeObserver(() => {
      if (wall.offsetWidth === wide) return;
      wide = wall.offsetWidth;
      paintPool(wall);
    });
    const nearing = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        nearing.disconnect();
        sized.observe(wall);
      },
      { rootMargin: "200% 0px" },
    );
    nearing.observe(wall.parentElement!);
    return () => {
      nearing.disconnect();
      sized.disconnect();
    };
  }, [variant]);
  return variant === 0 ? null : <canvas ref={canvas} className="sw__wall" aria-hidden="true" />;
}
