/*
 * The ink of Argus Risk's strings (calm climb): each tag hangs on one length of waxed cotton looped over the rail, so two
 * strands come down to its knot. Twisted, they wind round each other. Every stage of that twist is painted once, side by
 * side in one strip, and a small window on to the strip shows one of them: letting the string go only moves the strip.
 */

/** The cord's colours, which the drawn knot and the loop through the card share (swing-tags-parts.tsx). */
export const CORD = { edge: "#6a5833", body: "#d8c497", ply: "#96804f", light: "#fff5da" } as const;

/** How many stages the strip holds for the build, from loose to wound tight, and a few more for a hand's half turn. */
export const STAGES = 72;
export const SPARE = 14;
/** How many times the strands of a string `long` px go round each other, wound tight: as tightly on a long one. */
const wound = (long: number) => long / 20;
/** The stage a half turn of the card shows on that string: its two strands crossed once. */
export const halfTurn = (long: number) => STAGES / wound(long) / 2;

/** The window on the strip, in px: its width, and how far it reaches over the rail's middle. */
export const WINDOW = { wide: 26, over: 11 } as const;

type Point = { x: number; y: number };

/** One length of cord along `points`: its edge, its body, its plies and the light down its left. */
function cord(on: CanvasRenderingContext2D, points: readonly Point[], wide: number) {
  if (points.length < 2) return;
  const trace = (dx = 0) => {
    on.beginPath();
    points.forEach(({ x, y }, index) => (index ? on.lineTo(x + dx, y) : on.moveTo(x + dx, y)));
  };
  const stroke = (colour: string, width: number, dx = 0) => {
    trace(dx);
    on.strokeStyle = colour;
    on.lineWidth = width;
    on.stroke();
  };
  stroke(CORD.edge, wide + 0.9);
  stroke(CORD.body, wide);
  on.strokeStyle = CORD.ply;
  on.lineWidth = 0.6;
  on.globalAlpha = 0.8;
  on.beginPath();
  for (let k = 1; k < points.length - 1; k++) {
    const { x, y } = points[k];
    on.moveTo(x - wide * 0.42, y + 0.8);
    on.lineTo(x + wide * 0.42, y - 0.8);
  }
  on.stroke();
  on.globalAlpha = 0.85;
  stroke(CORD.light, wide * 0.24, -wide * 0.24);
  on.globalAlpha = 1;
}

/** Paints every stage of one string, `long` px from the rail's middle to its knot, over a rail `rail` px thick. */
export function paintString(canvas: HTMLCanvasElement, long: number, rail: number, scale: number) {
  const stages = STAGES + SPARE + 1;
  const high = long + WINDOW.over;
  canvas.width = Math.round(stages * WINDOW.wide * scale);
  canvas.height = Math.round(high * scale);
  const on = canvas.getContext("2d")!;
  on.lineJoin = "round";
  on.lineCap = "butt";
  const wide = Math.max(2.1, rail * 0.18);
  const from = rail / 2 + 0.5;
  for (let stage = 0; stage < stages; stage++) {
    const wind = (stage / STAGES) * wound(long);
    const tight = Math.min(1, wind / 1.6);
    on.setTransform(scale, 0, 0, scale, (stage + 0.5) * WINDOW.wide * scale, WINDOW.over * scale);
    const strand = (side: 1 | -1) => {
      const runs: { near: boolean; points: Point[] }[] = [];
      for (let y = from; y <= long; y += 1.8) {
        const along = (y - from) / (long - from);
        // Wound, the twist gathers evenly; loose, the two strands just draw together to the knot.
        const round = along * wind * Math.PI * 2;
        const open = rail * 0.3 * (1 - along) + wide * 0.34 * along;
        const shut = rail * 0.3 + (wide * 0.5 - rail * 0.3) * Math.min(1, along / 0.12);
        const reach = open + (shut - open) * tight;
        const near = Math.sin(round) * side >= 0;
        const point = { x: Math.cos(round) * reach * side, y };
        const last = runs.at(-1);
        if (last?.near === near) last.points.push(point);
        else runs.push({ near, points: [...(last ? [last.points.at(-1)!] : []), point] });
      }
      return runs;
    };
    const runs = [...strand(1), ...strand(-1)];
    // Behind the rail one strand shows only from under it; the other comes over its top and down its front.
    runs.filter(({ near }) => !near).forEach(({ points }) => cord(on, points, wide));
    runs.filter(({ near }) => near).forEach(({ points }) => cord(on, points, wide));
    const over = rail * 0.3;
    const front = Array.from({ length: 9 }, (_, k) => {
      const t = k / 8;
      return { x: over - t * t * over * 1.5, y: from + 1 - t * (from + rail / 2 + 1 + wide * 0.4) - Math.sin(t * Math.PI) * 0.6 };
    });
    cord(on, front, wide);
  }
}
