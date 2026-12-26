import { SIM, type Simulation } from "@/components/site/simulation-model";
import { opened, placeOf, type Reading } from "@/components/site/sheet-state";

/*
 * What is painted on BNP Paribas's plotter sheet and over it (plotter-sheet.tsx): the run in ink, its ends, and the same
 * walks as wires, in layers, with the shadow each layer throws and the wall of pins they end at. Each is painted once
 * for a run and an opening, in its canvas's own colour; the build only moves the canvases (plotter-sheet-build.ts).
 */

/** The share of the plot past the horizon, where the ends stack and the calliper's jaws reach. */
const GUTTER = 0.17;
/** Walks the pen draws heavier, besides the 10th, 50th and 90th: a hand-picked few, the same on every run. */
const PENS = [11, 233, 517];
/** Where the pen rests long enough to leave a blot: [pen, step]. */
const BLOTS = [
  [1, 37],
  [4, 71],
] as const;
/** How many of the thousand are drawn one by one in ink; more than this only fills the paper in. */
const DRAWN = 250;
/** A plot narrower than this, in px, is a phone's: finer lines, and fewer wires. */
const SMALL = 480;
/** The room an edge leaves for a pen's own width, in px. */
const EDGE = 3;

export type Plot = { run: Simulation; reading: Reading };
type Stage = { context: CanvasRenderingContext2D; w: number; h: number; plotW: number; x: (step: number) => number; y: (height: number) => number };

/** The canvas cleared and in its own px, or nothing if it is not laid out. `share` paints it coarser than the screen. */
function stage(canvas: HTMLCanvasElement, share = 1, clear = true): Stage | null {
  const context = canvas.getContext("2d");
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  if (!context || w < 1 || h < 1) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2) * share;
  if (clear) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const ink = getComputedStyle(canvas).color;
  context.strokeStyle = ink;
  context.fillStyle = ink;
  context.lineCap = "round";
  context.lineJoin = "round";
  const plotW = Math.round(w * (1 - GUTTER));
  return { context, w, h, plotW, x: (step) => (step / SIM.steps) * plotW, y: (height) => EDGE + placeOf(height) * (h - EDGE * 2) };
}

/** How heavily the pen presses at a step, 0.7 to 1.3: slow swells along the line, different for each pen. */
const pressure = (pen: number, step: number) => 1 + 0.3 * Math.sin(step * 0.09 + pen * 1.7) * Math.cos(step * 0.031 + pen);

const pensOf = ({ reading }: Plot) => [...reading.featured, ...PENS];

/** Part of one pen line, from one point along it to another (in steps), with its blots. */
function penLine({ context, plotW, x, y }: Stage, { run, reading }: Plot, pen: number, from: number, to: number) {
  const path = run.walks[pensOf({ run, reading })[pen]];
  const at = (step: number) => y(opened(path[step], reading.scale));
  const between = (along: number) => {
    const step = Math.min(SIM.steps - 1, Math.floor(along));
    return [x(along), at(step) + (at(step + 1) - at(step)) * (along - step)] as const;
  };
  context.globalAlpha = 0.88;
  for (let along = from; along < to; ) {
    const next = Math.min(to, Math.floor(along) + 1);
    context.lineWidth = (plotW < SMALL ? 0.8 : 1) * (pen < 3 ? 1.7 : 1.2) * pressure(pen, along);
    context.beginPath();
    context.moveTo(...between(along));
    context.lineTo(...between(next));
    context.stroke();
    along = next;
  }
  const blots: number[] = BLOTS.filter(([owner]) => owner === pen).map(([, step]) => step);
  if (pen === 0) blots.push(0);
  context.globalAlpha = 0.8;
  for (const step of blots) {
    if (step < from || step >= to) continue;
    context.beginPath();
    context.ellipse(x(step), at(step), 2.5, 2, step * 0.7, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  return between(to);
}

/** The many, from one step to another: each walk its own faint line, so they gather where most of them go. */
function many({ context, plotW, x, y }: Stage, { run, reading }: Plot, from: number, to: number) {
  const stride = run.walks.length / DRAWN;
  // The smaller the plot, the closer they lie, and the fainter each has to be.
  context.globalAlpha = 0.13 * Math.min(1, 0.4 + plotW / 1000);
  context.lineWidth = 0.75;
  context.globalCompositeOperation = "destination-over";
  for (let k = 0; k < DRAWN; k++) {
    const path = run.walks[Math.floor(k * stride)];
    context.beginPath();
    for (let step = from; step <= to; step++) {
      const at = y(opened(path[step], reading.scale));
      if (step === from) context.moveTo(x(step), at);
      else context.lineTo(x(step), at);
    }
    context.stroke();
  }
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = 1;
}

/** One price, dashed, from today to part of the way across, with the paper left clear about it so it leads. */
function price({ context, plotW, y }: Stage, { reading }: Plot, from: number, to: number) {
  const ink = context.strokeStyle;
  context.globalCompositeOperation = "destination-out";
  context.globalAlpha = 0.82;
  context.lineWidth = 5.5;
  context.beginPath();
  context.moveTo(from * plotW, y(reading.meanHeight));
  context.lineTo(to * plotW, y(reading.meanHeight));
  context.stroke();
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = 1;
  context.strokeStyle = "#08301f";
  context.lineWidth = 2;
  context.setLineDash([7, 5]);
  context.lineDashOffset = from * plotW;
  context.lineCap = "butt";
  context.beginPath();
  context.moveTo(from * plotW, y(reading.meanHeight));
  context.lineTo(to * plotW, y(reading.meanHeight));
  context.stroke();
  context.setLineDash([]);
  context.lineCap = "round";
  context.strokeStyle = ink;
}

/** The whole run in ink. */
export function paintInk(canvas: HTMLCanvasElement, plot: Plot) {
  const on = stage(canvas);
  if (!on) return;
  pensOf(plot).forEach((_, pen) => penLine(on, plot, pen, 0, SIM.steps));
  many(on, plot, 0, SIM.steps);
  price(on, plot, 0, 1);
}

/** The ends, a dot for each ten walks, stacked from the horizon: `share` of them, as a new run comes in. */
export function paintEnds(canvas: HTMLCanvasElement, bands: readonly number[], share = 1) {
  const on = stage(canvas);
  if (!on) return;
  const { context, w, h } = on;
  const band = (h - EDGE * 2) / SIM.bins;
  const most = Math.ceil(Math.max(...bands) / 10);
  const full = Math.max(0.9, Math.min(1.75, band / 2 - 0.8));
  const apart = Math.min(full * 2 + 1.1, (w - full * 2) / most);
  // Crowded on a phone, the dots are finer, and still dots.
  const radius = Math.min(full, Math.max(0.75, (apart - 0.9) / 2));
  context.globalAlpha = 0.9;
  context.beginPath();
  bands.forEach((walks, k) => {
    const dots = Math.ceil((walks / 10) * share);
    for (let dot = 0; dot < dots; dot++) {
      const x = radius + dot * apart;
      const y = EDGE + (k + 0.5) * band;
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    }
  });
  context.fill();
  context.globalAlpha = 1;
}

/* ---- The run lifted off the paper ---- */

/** The three layers that lift, the lowest first: how many wires each has, and how heavy they are. */
const LAYERS = [
  { wires: 34, wide: 0.9, dense: 0.6 },
  { wires: 18, wide: 1.35, dense: 0.9 },
  { wires: 0, wide: 2.6, dense: 1 },
] as const;

/** On a small plot each wire is a little finer, and there are half as many, or they tangle. */
const finer = ({ plotW }: Stage) => (plotW < SMALL ? 0.68 : 1);

/** The walks a layer lifts: spread evenly through the ends from lowest to highest, and on top the pen's own. */
function wiresOf({ plotW }: Stage, plot: Plot, layer: number): number[] {
  const wires = Math.round(LAYERS[layer].wires * (plotW < SMALL ? 0.5 : 1));
  if (!wires) return pensOf(plot);
  const order = plot.run.ends.map((end, walk) => [end, walk] as const).sort((a, b) => a[0] - b[0]);
  return Array.from({ length: wires }, (_, k) => order[Math.floor(((k + 0.5) / wires) * order.length)][1]);
}

function trace({ context, x, y }: Stage, { run, reading }: Plot, walk: number, shift = 0) {
  const path = run.walks[walk];
  context.beginPath();
  context.moveTo(x(0), y(opened(path[0], reading.scale)) + shift);
  for (let step = 2; step <= SIM.steps; step += 2) context.lineTo(x(step), y(opened(path[step], reading.scale)) + shift);
  context.stroke();
}

/** One layer as wires: each with its lit side, the heavier the higher it hangs. */
export function paintWires(canvas: HTMLCanvasElement, plot: Plot, layer: number) {
  const on = stage(canvas);
  if (!on) return;
  const { context } = on;
  const { dense } = LAYERS[layer];
  const wide = LAYERS[layer].wide * finer(on);
  const lit = getComputedStyle(canvas).getPropertyValue("--lit") || "#fff";
  const ink = context.strokeStyle;
  for (const walk of wiresOf(on, plot, layer)) {
    context.globalAlpha = dense;
    context.strokeStyle = ink;
    context.lineWidth = wide;
    trace(on, plot, walk);
    if (layer === 0) continue;
    context.globalAlpha = dense * 0.7;
    context.strokeStyle = lit;
    context.lineWidth = wide * 0.34;
    trace(on, plot, walk, -wide * 0.26);
  }
  context.globalAlpha = 1;
}

/** The shadow a layer throws on the paper, painted coarse so it lies soft. */
export function paintShadow(canvas: HTMLCanvasElement, plot: Plot, layer: number) {
  const on = stage(canvas, 0.3 - layer * 0.06);
  if (!on) return;
  on.context.globalAlpha = [0.1, 0.17, 0.5][layer];
  on.context.lineWidth = [2.4, 3.2, 4.6][layer] * finer(on);
  for (const walk of wiresOf(on, plot, layer)) trace(on, plot, walk);
  on.context.globalAlpha = 1;
}

/** The wall at the horizon, lying on its side: a steel pin for each band, threaded with a bead for every ten walks that end there. */
export function paintPins(canvas: HTMLCanvasElement, bands: readonly number[]) {
  const on = stage(canvas);
  if (!on) return;
  const { context, w, h } = on;
  const bead = context.fillStyle;
  const band = (h - EDGE * 2) / SIM.bins;
  const most = Math.ceil(Math.max(...bands) / 10);
  const apart = Math.min(w * 0.04, (w * 0.8) / most);
  const half = Math.min(band * 0.36, 7);
  const foot = 7;
  bands.forEach((walks, k) => {
    const y = EDGE + (k + 0.5) * band;
    context.strokeStyle = "#6d7278";
    context.lineWidth = 1.7;
    context.beginPath();
    context.moveTo(foot, y);
    context.lineTo(w - 4, y);
    context.stroke();
    context.strokeStyle = "#f3f5f6";
    context.lineWidth = 0.6;
    context.beginPath();
    context.moveTo(foot, y - 0.4);
    context.lineTo(w - 4, y - 0.4);
    context.stroke();
    context.fillStyle = "#8b9096";
    context.beginPath();
    context.arc(w - 4, y, 2.6, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff";
    context.beginPath();
    context.arc(w - 4.6, y - 0.9, 0.9, 0, Math.PI * 2);
    context.fill();
    for (let at = 0; at < Math.ceil(walks / 10); at++) {
      const x = foot + 2 + at * apart;
      const wide = Math.max(1.2, apart - 1.1);
      context.fillStyle = bead;
      context.beginPath();
      context.roundRect(x, y - half, wide, half * 2, Math.min(2.4, wide / 2));
      context.fill();
      context.fillStyle = "rgb(255 255 255 / 0.42)";
      context.beginPath();
      context.roundRect(x + wide * 0.2, y - half + 1, wide * 0.6, half * 0.5, 1);
      context.fill();
      context.fillStyle = "rgb(0 30 18 / 0.28)";
      context.beginPath();
      context.roundRect(x, y + half * 0.42, wide, half * 0.58, 1);
      context.fill();
    }
  });
  // The bar the pins stand in.
  const bar = context.createLinearGradient(0, 0, foot, 0);
  bar.addColorStop(0, "#7d8288");
  bar.addColorStop(0.45, "#eceef0");
  bar.addColorStop(1, "#8f949a");
  context.fillStyle = bar;
  context.beginPath();
  context.roundRect(0, 0, foot, h, 2);
  context.fill();
}

/* ---- Run again: the plotter draws the run ---- */

/** A pen line takes this long, the pen this long to come back for the next, the many one sweep, and one price its own line. */
const LINE_MS = 300;
const BACK_MS = 85;
const SWEEP_MS = 1250;
const PRICE_MS = 380;
const PEN_COUNT = 3 + PENS.length;
export const PLOT_MS = PEN_COUNT * (LINE_MS + BACK_MS) + SWEEP_MS + PRICE_MS;

const easeInOut = (t: number) => t * t * (3 - 2 * t);
/** Along a line in three pulls, slowing between them without quite stopping. */
const pulls = (t: number) => easeInOut(t) * 0.55 + 0.45 * (t - (Math.sin(t * 6 * Math.PI) / (6 * Math.PI)) * 0.85);

/** Where the plotter is: its carriage along the sheet and the pen on it, in the plot's px; how many walks are down; whether its pen is. */
export type Plotting = { x: number; y: number; down: boolean; walks: number; ends: number; priced: number };

/**
 * Plots a run afresh: returns what draws it up to `ms` after it starts, adding only what is new since the last time, so a
 * frame costs a few lines and never the whole run.
 */
export function plotAgain(canvas: HTMLCanvasElement, plot: Plot): (ms: number) => Plotting {
  const on = stage(canvas);
  const drawn = Array<number>(PEN_COUNT).fill(0);
  let swept = 0;
  let lined = 0;
  let tip: readonly [number, number] = [0, 0];
  const today = on ? on.y(opened(SIM.height / 2, 1)) : 0;
  return (ms) => {
    if (!on) return { x: 0, y: 0, down: false, walks: 1000, ends: 1, priced: 1 };
    let [x, y] = tip;
    let down = false;
    let walks = 0;
    for (let pen = 0; pen < PEN_COUNT; pen++) {
      const since = ms - pen * (LINE_MS + BACK_MS);
      if (since <= 0) break;
      const to = pulls(Math.min(1, since / LINE_MS)) * SIM.steps;
      const reaches = since >= LINE_MS ? SIM.steps : to;
      if (reaches > drawn[pen]) {
        [x, y] = tip = penLine(on, plot, pen, drawn[pen], reaches);
        drawn[pen] = reaches;
      }
      walks = pen + 1;
      down = since < LINE_MS;
      if (!down) {
        // Back along the sheet for the next line.
        const back = easeInOut(Math.min(1, (since - LINE_MS) / BACK_MS));
        x = on.plotW * (1 - back);
        y = today;
      }
    }
    const sweeping = ms - PEN_COUNT * (LINE_MS + BACK_MS);
    const sweep = easeInOut(Math.min(1, Math.max(0, sweeping / SWEEP_MS)));
    if (sweeping > 0) {
      const to = Math.round(sweep * SIM.steps);
      if (to > swept) many(on, plot, swept, to);
      swept = Math.max(swept, to);
      walks = Math.max(walks, Math.round(plot.run.walks.length * sweep));
      x = on.plotW * sweep;
      y = today + (on.y(plot.reading.meanHeight) - today) * sweep;
      down = sweep < 1;
    }
    const priced = easeInOut(Math.min(1, Math.max(0, (sweeping - SWEEP_MS) / PRICE_MS)));
    if (priced > lined) {
      price(on, plot, lined, priced);
      lined = priced;
    }
    return { x, y, down, walks, ends: Math.max(0, (sweep - 0.72) / 0.28), priced };
  };
}
