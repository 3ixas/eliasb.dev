"use client";

import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { assemblyProgress, smooth } from "@/components/parts/assembly";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";
import { onNewSeed, pricePaths } from "@/components/parts/visit";
import { breakpoints } from "@/components/site/breakpoints";
import { EngineContext, MOST, NEXT_SEED, grouped, opening, readout } from "@/components/site/bnp-engine";
import { SIM, simulate, statsOf, type Simulation } from "@/components/site/simulation-model";
import { simulationCopy as copy } from "@/content/stretch/simulation-copy";

/** How long Run again takes to plot a whole run, a pen line at a time and then the many. */
const AGAIN_MS = 3200;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
/** Where the pen starts plotting in the sheet's build (--a), and where it lifts. */
const PLOT_FROM = 0.4;
const PLOT_SPAN = 0.45;
/** Walks the pen draws heavier, besides the 10th, 50th and 90th: a hand-picked few, the same on every run. */
const PENS = [11, 233, 517];
/** Where the pen pauses long enough to leave a blot: [pen, step]. */
const BLOTS = [
  [1, 37],
  [4, 71],
] as const;

type Stats = ReturnType<typeof statsOf>;

/** How heavily the pen presses at a step, 0.7 to 1.3: slow swells along the line, different for each pen. */
const pressure = (pen: number, step: number) => 1 + 0.3 * Math.sin(step * 0.09 + pen * 1.7) * Math.cos(step * 0.031 + pen);

/**
 * Plots `run` at `p` (0 to 1) on the sheet's canvas, in the canvas's ink: first the heavy pen lines, one after another,
 * with their pressure and blots; then the faint many, ten to a thousand; then each end stacked at the horizon and the
 * dashed one price across. `ghost` paints it mirrored and faint, as the back shows it through the paper.
 */
function plot(canvas: HTMLCanvasElement, run: Simulation, stats: Stats, p: number, ghost = false) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas.getBoundingClientRect();
  if (!context || width < 1 || height < 1) return { walks: 0, price: 0, priced: 0 };
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(width);
  const h = Math.round(height);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  context.setTransform(ghost ? -ratio : ratio, 0, 0, ratio, ghost ? w * ratio : 0, 0);
  context.clearRect(0, 0, w, h);
  const ink = getComputedStyle(canvas).color;
  const fade = ghost ? 0.5 : 1;
  const gutter = Math.max(22, Math.round(w * 0.075));
  const plotW = w - gutter;
  const x = (step: number) => (step / SIM.steps) * plotW;
  const y = (at: number) => 3 + clamp01(at / SIM.height) * (h - 6);
  context.strokeStyle = ink;
  context.fillStyle = ink;
  context.lineCap = "round";
  context.lineJoin = "round";

  // The faint many: ten to a thousand once the pen lines are down.
  const many = clamp01((p - 0.3) / 0.55);
  const walks = many > 0 ? Math.round(10 ** (1 + 2 * many)) : 0;
  if (walks) {
    const stride = Math.max(1, Math.ceil(walks / 260));
    context.globalAlpha = (walks <= 100 ? 0.2 : 0.11) * fade;
    context.lineWidth = 0.7;
    context.beginPath();
    for (let walk = 0; walk < walks; walk += stride) {
      const path = run.walks[walk];
      context.moveTo(x(0), y(path[0]));
      for (let step = 2; step <= SIM.steps; step += 2) context.lineTo(x(step), y(path[step]));
    }
    context.stroke();
  }

  // The pen lines, one after another, each pressing harder and lighter as it goes.
  const pens = [...stats.featured, ...PENS];
  pens.forEach((walk, pen) => {
    const t = clamp01((p - pen * 0.055) / 0.12);
    if (t <= 0) return;
    const path = run.walks[walk];
    const upto = t * SIM.steps;
    context.globalAlpha = 0.86 * fade;
    for (let step = 1; step <= Math.ceil(upto); step++) {
      const part = Math.min(1, upto - (step - 1));
      const x0 = x(step - 1);
      const y0 = y(path[step - 1]);
      context.lineWidth = (pen < 3 ? 1.5 : 1.1) * pressure(pen, step);
      context.beginPath();
      context.moveTo(x0, y0);
      context.lineTo(x0 + (x(step) - x0) * part, y0 + (y(path[step]) - y0) * part);
      context.stroke();
    }
    // Where the pen came down, and where it rested, the ink pooled.
    const blots: number[] = BLOTS.filter(([at, step]) => at === pen && step <= upto).map(([, step]) => step);
    if (pen === 0) blots.push(0);
    for (const step of blots) {
      context.globalAlpha = 0.8 * fade;
      context.beginPath();
      context.ellipse(x(step), y(path[step]), 2.3, 1.8, step * 0.7, 0, Math.PI * 2);
      context.fill();
    }
  });

  // Every end, a dot for each ten, stacked at the horizon; then one price, dashed, across.
  const ends = clamp01((p - 0.78) / 0.17);
  if (ends > 0) {
    const bandH = (h - 6) / SIM.bins;
    const radius = Math.max(0.9, Math.min(1.6, bandH / 2 - 0.6));
    context.globalAlpha = 0.85 * fade;
    run.bins.forEach((inBand, band) => {
      const dots = Math.min(9, Math.ceil((inBand / 10) * ends));
      for (let dot = 0; dot < dots; dot++) {
        context.beginPath();
        context.arc(plotW + 5 + dot * (radius * 2 + 1.2), 3 + (band + 0.5) * bandH, radius, 0, Math.PI * 2);
        context.fill();
      }
    });
  }
  const price = clamp01((p - 0.82) / 0.14);
  const priceY = y(stats.meanHeight);
  if (price > 0) {
    context.globalAlpha = fade;
    context.lineWidth = 1.4;
    context.setLineDash([6, 4]);
    context.beginPath();
    context.moveTo(0, priceY);
    context.lineTo(plotW * price, priceY);
    context.stroke();
    context.setLineDash([]);
  }
  context.globalAlpha = 1;
  return { walks, price, priced: priceY };
}

/**
 * BNP Paribas's plotter sheet (calm climb, crafted objects): the engine's run plotted in green ink on an A4 sheet under a
 * bulldog clip, its readout a small ruled table printed on the sheet and "Illustrative" stamped on it. The sheet slides
 * up, the clip drops on, the pen plots as --a rises (scrolling up un-draws it) and the readout and stamp print last;
 * Run again plots a new run a pen line at a time and prints its own figures. With reduced motion the sheet is whole.
 * Runs only under the variant: there BnpSimulation leaves the page and this, the one engine, registers Run again.
 */
export function PlotterSheet({ description, mark, children }: { description: string; mark: string; children: ReactNode }) {
  const engine = useContext(EngineContext);
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const values = useRef<(HTMLElement | null)[]>([]);
  const [said, setSaid] = useState("");
  const [paths, price, spread] = readout(statsOf(opening(), MOST));
  const variant = useCalmVariant();

  useEffect(() => {
    const element = canvas.current;
    const paper = sheet.current;
    const picture = paper?.closest<HTMLElement>("[data-asm]");
    if (!element || !paper || !picture || calmVariant() !== 1) return;
    const ghost = picture.querySelector<HTMLCanvasElement>(".sheet__ghost");
    const table = paper.querySelector(".sheet__readout");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia(breakpoints.phone);
    let run = opening();
    let stats = statsOf(run, MOST);
    let seed = SIM.seed;
    let counted = 0;
    let shown = -1;
    let playing = 0;
    let saying = 0;
    let queued = 0;
    let alive = true;

    const draw = (p: number, force = false) => {
      if (!force && Math.abs(p - shown) < 1e-3) return;
      shown = p;
      const { walks, price, priced } = plot(element, run, stats, p);
      paper.style.setProperty("--price", price.toFixed(3));
      paper.style.setProperty("--price-y", `${Math.round(priced)}px`);
      if (walks > counted) {
        pricePaths(walks - counted);
        counted = walks;
      }
    };
    const printed = () => {
      readout(stats).forEach((text, index) => {
        const value = values.current[index];
        if (value && value.textContent !== text) value.textContent = text;
      });
      if (ghost) plot(ghost, run, stats, 1, true);
    };
    const scrolled = () => {
      if (reduced.matches) return 1;
      const height = window.innerHeight;
      const a = smooth(assemblyProgress(picture.getBoundingClientRect(), { picture: true }, { height, phone: phone.matches, rest: document.documentElement.scrollHeight - height - window.scrollY, calm: true }));
      return clamp01((a - PLOT_FROM) / PLOT_SPAN);
    };
    const follow = () => {
      queued = 0;
      if (alive && !playing) draw(scrolled());
    };
    const queue = () => {
      if (alive && !queued) queued = requestAnimationFrame(follow);
    };

    const again = () => {
      seed = (seed + NEXT_SEED) >>> 0;
      run = simulate(seed, MOST);
      stats = statsOf(run, MOST);
      counted = 0;
      const settle = () => {
        playing = 0;
        draw(1, true);
        printed();
        // Emptied first, so the same line twice is still read.
        setSaid("");
        cancelAnimationFrame(saying);
        saying = requestAnimationFrame(() => setSaid(copy.settled(grouped.format(MOST), stats.change, stats.spread)));
      };
      cancelAnimationFrame(playing);
      if (reduced.matches) return settle();
      // The last run's figures leave the readout while the new run plots; its own print when it lands.
      paper.setAttribute("data-plotting", "");
      table?.setAttribute("aria-busy", "true");
      let start = -1;
      const step = (now: number) => {
        if (!alive) return;
        if (start < 0) start = now;
        const t = Math.min(1, (now - start) / AGAIN_MS);
        draw(t, true);
        if (t < 1) playing = requestAnimationFrame(step);
        else {
          paper.removeAttribute("data-plotting");
          table?.removeAttribute("aria-busy");
          settle();
        }
      };
      playing = requestAnimationFrame(step);
    };
    engine?.register(again);
    const unseed = onNewSeed(again);
    const resized = new ResizeObserver(() => {
      draw(shown < 0 ? scrolled() : shown, true);
      if (ghost) plot(ghost, run, stats, 1, true);
    });
    resized.observe(element);
    draw(scrolled(), true);
    printed();
    const still = () => {
      if (!reduced.matches) return;
      cancelAnimationFrame(playing);
      playing = 0;
      paper.removeAttribute("data-plotting");
      table?.removeAttribute("aria-busy");
      draw(1, true);
      printed();
    };
    reduced.addEventListener("change", still);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      alive = false;
      reduced.removeEventListener("change", still);
      cancelAnimationFrame(queued);
      cancelAnimationFrame(playing);
      cancelAnimationFrame(saying);
      resized.disconnect();
      unseed();
      engine?.register(null);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [engine]);

  // Outside the variant the canvas engine runs, and the sheet leaves the page.
  if (variant === 0) return null;
  return (
    <div ref={sheet} className="sheet sheet--front">
      {children}
      <div className="sheet__print">
        <dl className="sheet__readout">
          {[copy.paths, copy.price, copy.spread].map((label, index) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd
                ref={(node) => {
                  values.current[index] = node;
                }}
              >
                {[paths, price, spread][index]}
              </dd>
            </div>
          ))}
        </dl>
        <p className="sheet__stamp">{mark}</p>
        <div className="sheet__plot">
          <canvas ref={canvas} role="img" aria-label={description} />
          <span className="sheet__price" aria-hidden="true">
            {copy.price}
          </span>
        </div>
        <p className="sheet__axis" aria-hidden="true">
          <span>{copy.start}</span>
          <span>{copy.end}</span>
        </p>
      </div>
      <span className="sheet__sheen" aria-hidden="true" />
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
