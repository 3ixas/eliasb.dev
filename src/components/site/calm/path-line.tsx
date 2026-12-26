"use client";

import { useEffect, useRef } from "react";
import { ease, mix, monthOf, placeOf, shotAt } from "@/components/site/path-model";
import { drawPath, layTracks, type Inks } from "@/components/site/path-scene";
import { pathCopy as copy, pathLines } from "@/content/stretch/path-copy";

/** How long the line takes to be drawn, once, in ms. */
const DRAWN_IN = 2600;
/** Room for the line's round ends, in px. */
const EDGE = 4;
/** How far each name stands over the line, in px: upright, then wide. */
const LIFTS = [
  [24, 34],
  [58, 70],
  [34, 34],
  [48, 70],
] as const;

/**
 * The path as one drawing (the calmer versions): Elias's working life to scale, whole on one screen. It is drawn once, as
 * it is first seen, and is still from then on; with reduced motion it is there from the start.
 */
export function PathLineDrawing() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    const canvas = element?.querySelector("canvas");
    const pen = canvas?.getContext("2d");
    if (!element || !canvas || !pen) return;
    const marks = [...element.querySelectorAll<HTMLElement>(".path__mark")];
    const now = monthOf(Date.now());
    const tracks = layTracks(pathLines, now);
    let inks: Inks;
    let drawn = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
    let frame = 0;
    let relitUntil = 0;

    const readInks = () => {
      const ink = (name: string) => {
        canvas.style.color = `var(${name})`;
        return getComputedStyle(canvas).color;
      };
      inks = { page: ink("--page"), ink: ink("--ink"), soft: ink("--path-soft"), before: ink("--path-soft"), joveen: ink("--ink"), bank: ink("--path-green"), own: ink("--path-brown"), family: getComputedStyle(canvas).fontFamily };
      canvas.style.color = "";
    };
    /** The still drawing, drawn out to both edges of its box: the line starts and ends on the page's own margins. */
    const laid = () => {
      const whole = shotAt(1, { width: canvas.clientWidth, height: canvas.clientHeight }, now, true);
      const from = whole.place(0, 0).x;
      const stretch = (whole.W - 2 * EDGE) / (whole.place(now, 0).x - from);
      const place: typeof whole.place = (x, y) => {
        const at = whole.place(x, y);
        return { ...at, x: EDGE + (at.x - from) * stretch };
      };
      return { ...whole, place, month: mix(0.5, now, ease(0, 1, drawn)) };
    };
    const paint = () => {
      const shot = laid();
      drawPath(pen, shot, tracks, inks);
      const starts = marks.map((_, k) => shot.place(copy.marks[k].at, placeOf(pathLines[k ? 1 : 0], copy.marks[k].at)));
      marks.forEach((mark, k) => {
        const from = starts[k];
        const next = starts[k + 1]?.x ?? shot.W;
        const x = Math.min(from.x, next - mark.offsetWidth - 8);
        const lift = LIFTS[k][shot.tall ? 0 : 1];
        mark.style.transform = `translate(${x.toFixed(1)}px, ${(from.y - lift - 20).toFixed(1)}px)`;
        mark.style.setProperty("--stem-at", `${(from.x - x).toFixed(1)}px`);
        mark.style.setProperty("--stem", `${(lift - 7).toFixed(1)}px`);
        mark.style.opacity = shot.month >= copy.marks[k].at ? "1" : "0";
      });
    };
    const fit = () => {
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * sharp;
      canvas.height = canvas.clientHeight * sharp;
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      paint();
    };
    let began = 0;
    const draw = (time: number) => {
      began ||= time;
      drawn = Math.min(1, (time - began) / DRAWN_IN);
      paint();
      frame = drawn < 1 ? requestAnimationFrame(draw) : 0;
    };
    const relight = (time: number) => {
      readInks();
      paint();
      if (time < relitUntil) requestAnimationFrame(relight);
    };

    readInks();
    fit();
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (drawn < 1) frame = requestAnimationFrame(draw);
      },
      { threshold: 0.6 },
    );
    seen.observe(element);
    const resized = new ResizeObserver(fit);
    resized.observe(element);
    const relighting = new MutationObserver(() => {
      relitUntil = performance.now() + 450;
      requestAnimationFrame(relight);
    });
    relighting.observe(document.documentElement, { attributeFilter: ["data-theme", "data-lights"] });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      relighting.disconnect();
    };
  }, []);

  return (
    <div ref={box} className="line__drawing">
      <canvas role="img" aria-label={copy.description} />
      <div aria-hidden="true">
        {copy.marks.map(({ name }) => (
          <span key={name} className="path__mark">
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
