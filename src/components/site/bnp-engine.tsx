"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { assemblyProgress, smooth } from "@/components/parts/assembly";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";
import { useHeld } from "@/components/parts/held-scene";
import { onNewSeed, pricePaths } from "@/components/parts/visit";
import { breakpoints } from "@/components/site/breakpoints";
import { SIM, simulate, statsOf, type Simulation } from "@/components/site/simulation-model";
import { simulationCopy as copy } from "@/content/stretch/simulation-copy";

/** The most walks a run holds, and how long Run again takes to arrive. */
export const MOST = 1000;
const AGAIN_MS = 1400;
/** A new seed for each run Run again asks for, a prime step away from the last. */
export const NEXT_SEED = 7919;
export const grouped = new Intl.NumberFormat("en-GB");
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

let first: Simulation | undefined;
/** The run the page opens with: the same thousand walks on the server and in every browser. */
export const opening = () => (first ??= simulate(SIM.seed, MOST));

type Stats = ReturnType<typeof statsOf>;
/** Where Run again finds the engine: the canvas registers its run, the button calls it. */
type Engine = { register: (again: (() => void) | null) => void; again: () => void };
export const EngineContext = createContext<Engine | null>(null);

/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};

/**
 * The engine's projects, 14 by 5, landing scattered and drifting Today to Horizon as the picture assembles. Drawn once
 * the page is up: seventy cells, each with its own scatter, would otherwise travel twice on the first load (in the
 * HTML and in the page's data); the frame they sit in holds its size, so nothing moves when they arrive.
 */
export function AssemblyCells() {
  const drawn = useSyncExternalStore(never, () => true, () => false);
  return (
    <div className="asm-cells" aria-hidden="true">
      {drawn &&
        Array.from({ length: 70 }, (_, index) => {
          const row = Math.floor(index / 14);
          const column = index % 14;
          const s = 0.02 + (column / 13) * 0.14 + (((column * 37 + row * 61) % 23) / 22) * 0.24;
          return <i key={index} style={{ "--k": index, "--s": s.toFixed(3), "--c": (column / 13).toFixed(3) } as CSSProperties} />;
        })}
    </div>
  );
}

/**
 * BNP Paribas's picture's engine (DESIGN.md "Pictures"; Take D 4): its canvas and readout in the picture, and Run again
 * beside it, share one run through this provider, so the plate's words stay the server's.
 */
export function BnpEngine({ children }: { children: ReactNode }) {
  const [engine] = useState<Engine>(() => {
    let run: (() => void) | null = null;
    return {
      register: (again) => {
        run = again;
      },
      again: () => run?.(),
    };
  });
  return <EngineContext value={engine}>{children}</EngineContext>;
}

/** Run again: the engine runs as many walks as it shows now, from a new seed, and its settled line is read. */
export function RunAgain() {
  const engine = useContext(EngineContext);
  return (
    <button type="button" className="plate__again" onClick={() => engine?.again()}>
      {copy.again}
    </button>
  );
}

/**
 * Paints `count` walks of `run` (a fraction draws the next walk part of the way) in the canvas's text colour: the walks
 * faint behind; from ten, the walks ending at the 10th, 50th and 90th percentiles over them; their endpoints stacked in
 * bands at the right edge; and one price, dashed, at their mean, with Today and Horizon under the plot.
 */
function paint(canvas: HTMLCanvasElement, run: Simulation, count: number, stats: Stats) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas.getBoundingClientRect();
  if (!context || width < 1 || height < 1) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(width);
  const h = Math.round(height);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, w, h);
  const style = getComputedStyle(canvas);
  const ink = style.color;
  const padL = 8;
  const padR = 64;
  const padT = 16;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const x = (step: number) => padL + (step / SIM.steps) * plotW;
  const y = (at: number) => padT + clamp01(at / SIM.height) * plotH;
  const line = (alpha: number, widthPx: number, dash: number[] = []) => {
    context.strokeStyle = ink;
    context.globalAlpha = alpha;
    context.lineWidth = widthPx;
    context.setLineDash(dash);
  };
  const trace = (walk: readonly number[], upto: number, every: number) => {
    context.beginPath();
    context.moveTo(x(0), y(walk[0]));
    for (let step = every; step <= upto; step += every) context.lineTo(x(step), y(walk[step]));
    context.stroke();
  };

  // Today's level and the horizon, as hairlines.
  line(0.22, 1);
  context.beginPath();
  context.moveTo(padL, y(SIM.height / 2));
  context.lineTo(padL + plotW, y(SIM.height / 2));
  context.moveTo(padL + plotW, padT);
  context.lineTo(padL + plotW, padT + plotH);
  context.stroke();

  const whole = Math.floor(count);
  const part = count - whole;
  const shown = Math.min(run.walks.length, Math.ceil(count));
  if (shown > 0) {
    // A page may ask for fainter walks (`--walk-ink`, the calm climb's pale fields), so the price and readout lead.
    const faint = Number.parseFloat(style.getPropertyValue("--walk-ink")) || 1;
    const stride = Math.max(1, Math.ceil(shown / 220));
    line((shown <= 12 ? 0.6 : shown <= 120 ? 0.32 : 0.2) * faint, shown <= 12 ? 1.4 : 1);
    for (let walk = 0; walk < shown; walk += stride) {
      const upto = walk === whole && part > 0 ? Math.floor(part * SIM.steps) : SIM.steps;
      trace(run.walks[walk], upto, shown > 120 ? 2 : 1);
    }
    const done = Math.max(1, whole);
    const ends = run.ends.slice(0, done);
    if (whole >= 10) {
      line(0.95 * faint, 1.8);
      for (const walk of stats.featured) trace(run.walks[walk], SIM.steps, 1);
    }
    // Endpoints, a dot for every one, two or ten walks, stacked in bands at the right edge.
    const bands = 14;
    const counts = new Array<number>(bands).fill(0);
    for (const end of ends) counts[Math.min(bands - 1, Math.max(0, Math.floor(clamp01(end / SIM.height) * bands)))]++;
    const per = done > 300 ? 10 : done > 60 ? 2 : 1;
    const bandH = plotH / bands;
    // A page may ask for smaller dots (`--dot-most`, the calm climb's quiet fields); otherwise up to 3 px.
    const most = Number.parseFloat(style.getPropertyValue("--dot-most")) || 3;
    const radius = Math.max(1, Math.min(most, bandH / 2 - 1));
    context.globalAlpha = 0.85;
    context.fillStyle = ink;
    counts.forEach((inBand, band) => {
      const cy = padT + (band + 0.5) * bandH;
      for (let dot = 0; dot < Math.min(8, Math.ceil(inBand / per)); dot++) {
        context.beginPath();
        context.arc(padL + plotW + 8 + dot * (radius * 2 + 1.5), cy, radius, 0, Math.PI * 2);
        context.fill();
      }
    });
    // One price: dashed at the mean of the walks so far.
    const mean = y(stats.meanHeight);
    line(1, 2, [6, 5]);
    context.beginPath();
    context.moveTo(padL, mean);
    context.lineTo(padL + plotW, mean);
    context.stroke();
    context.globalAlpha = 1;
    context.font = `600 13px ${style.fontFamily}`;
    context.textAlign = "right";
    // A page may set the label on a backing in its field's colour (`--price-back`), clear of the walks under it.
    const back = style.getPropertyValue("--price-back").trim();
    if (back && back !== "rgba(0, 0, 0, 0)") {
      const label = context.measureText(copy.price).width;
      context.fillStyle = back;
      context.beginPath();
      context.roundRect(padL + plotW - 6 - label - 6, mean - 8 - 14, label + 12, 20, 4);
      context.fill();
      context.fillStyle = ink;
    }
    context.fillText(copy.price, padL + plotW - 6, mean - 8);
  }
  context.globalAlpha = 0.9;
  context.fillStyle = ink;
  context.font = `500 13px ${style.fontFamily}`;
  context.textAlign = "left";
  context.fillText(copy.start, padL, h - 9);
  context.textAlign = "right";
  context.fillText(copy.end, padL + plotW, h - 9);
  context.globalAlpha = 1;
  context.setLineDash([]);
}

export const readout = (stats: Stats) => [grouped.format(stats.paths), copy.formatPrice(stats.change), copy.formatSpread(stats.spread)] as const;

/**
 * The engine in BNP Paribas's picture (DESIGN.md "Pictures"; D4): the scroll runs it from ten walks to a thousand. Held
 * (from 1025 px with motion) the first ten arrive as the picture comes together and the hold runs ten to a thousand;
 * otherwise the walks run as the picture crosses the screen. Its readout follows in live units, and every walk it adds
 * counts on the visit's receipt. Run again (and the receipt's New seed) runs as many walks as it shows from a new seed,
 * and the settled line is read once it lands; the scroll says nothing. With reduced motion it shows its thousand at once.
 * Without script the readout is the server's thousand and the canvas is described by its name.
 */
export function BnpSimulation({ description }: { description: string }) {
  const engine = useContext(EngineContext);
  const canvas = useRef<HTMLCanvasElement>(null);
  const values = useRef<(HTMLElement | null)[]>([]);
  const held = useRef({ holding: false, held: 1 });
  const drive = useRef<() => void>(() => {});
  const [said, setSaid] = useState("");
  const [paths, price, spread] = readout(statsOf(opening(), MOST));
  const variant = useCalmVariant();

  useHeld((next) => {
    held.current = next;
    drive.current();
  });

  useEffect(() => {
    const element = canvas.current;
    const picture = element?.closest<HTMLElement>("[data-asm]");
    const plate = element?.closest<HTMLElement>(".plate");
    // Under the calm variant the plotter sheet runs the engine (plotter-sheet.tsx); this canvas is not shown.
    if (!element || !picture || !plate || calmVariant() === 1) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia(breakpoints.phone);
    let run = opening();
    let seed = SIM.seed;
    let shown = -1;
    let counted = 0;
    let current = MOST;
    let playing = 0;
    let saying = 0;
    let alive = true;

    const show = (count: number, force = false) => {
      if (!force && Math.abs(count - shown) < 1e-3) return;
      shown = count;
      const stats = statsOf(run, count);
      paint(element, run, count, stats);
      readout(stats).forEach((text, index) => {
        const value = values.current[index];
        if (value && value.textContent !== text) value.textContent = text;
      });
    };
    const count = (to: number) => {
      const walks = Math.round(to);
      if (walks > counted) {
        pricePaths(walks - counted);
        counted = walks;
      }
    };

    drive.current = () => {
      if (!alive || reduced.matches) return;
      const height = window.innerHeight;
      if (held.current.holding) {
        const box = picture.getBoundingClientRect();
        const approach = smooth(assemblyProgress(box, { picture: true }, { height, phone: phone.matches, rest: document.documentElement.scrollHeight - height - window.scrollY }));
        current = held.current.held > 0 ? 10 ** (1 + 2 * clamp01(held.current.held / 0.8)) : 10 * approach;
      } else {
        const box = plate.getBoundingClientRect();
        const t = clamp01(((height - box.top) / Math.max(1, box.height + height) - 0.1) / 0.42);
        current = t < 0.1 ? (t / 0.1) * 10 : 10 ** (1 + (2 * (t - 0.1)) / 0.9);
      }
      if (!playing) show(current);
      count(current);
    };

    const again = () => {
      const walks = Math.max(10, Math.round(current));
      seed = (seed + NEXT_SEED) >>> 0;
      run = simulate(seed, MOST);
      pricePaths(walks);
      const settle = () => {
        playing = 0;
        show(walks, true);
        const stats = statsOf(run, walks);
        // Emptied first, so the same line twice is still read.
        setSaid("");
        cancelAnimationFrame(saying);
        saying = requestAnimationFrame(() => setSaid(copy.settled(grouped.format(walks), stats.change, stats.spread)));
      };
      cancelAnimationFrame(playing);
      if (reduced.matches) return settle();
      let start = -1;
      const step = (now: number) => {
        if (!alive) return;
        if (start < 0) start = now;
        const t = Math.min(1, (now - start) / AGAIN_MS);
        show(walks * (1 - (1 - t) ** 2), true);
        if (t < 1) playing = requestAnimationFrame(step);
        else settle();
      };
      playing = requestAnimationFrame(step);
    };
    engine?.register(again);
    const unseed = onNewSeed(again);

    let queued = 0;
    const queue = () => {
      if (alive && !queued) queued = requestAnimationFrame(() => {
        queued = 0;
        drive.current();
      });
    };
    const resized = new ResizeObserver(() => show(shown < 0 ? current : shown, true));
    resized.observe(element);
    if (reduced.matches) {
      show(MOST, true);
      count(MOST);
    } else {
      drive.current();
    }
    // Reduced motion switched on mid-visit: the engine settles at its thousand, as it opens with reduced motion.
    const settleStill = () => {
      if (!reduced.matches) return;
      cancelAnimationFrame(playing);
      playing = 0;
      // The next run starts from the thousand on show, not from where the scroll had it.
      current = MOST;
      show(MOST, true);
      count(MOST);
    };
    reduced.addEventListener("change", settleStill);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      alive = false;
      reduced.removeEventListener("change", settleStill);
      cancelAnimationFrame(queued);
      cancelAnimationFrame(playing);
      cancelAnimationFrame(saying);
      resized.disconnect();
      unseed();
      engine?.register(null);
      drive.current = () => {};
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [engine]);

  // Under the calm variant the plotter sheet is the one engine: this one leaves the page, its live region with it.
  if (variant === 1) return null;
  return (
    <>
      <div className="plate__sim">
        <canvas ref={canvas} role="img" aria-label={description} />
      </div>
      <dl className="readout">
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
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </>
  );
}
