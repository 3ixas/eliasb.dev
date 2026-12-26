import { rng } from "@/components/site/hand";

/*
 * The engine on the back of BNP Paribas's sheet (calm climb, crafted objects): the same pen's plan of its seventy projects,
 * small boxes in ranks with each joined to what it stands on in the next, and the one new box a pricer adds, inked solid
 * where the route from the fifth stamp comes in. Drawn once on the server, the same on every visit, in the paper's own
 * millimetres; plotter.css places it so that its new box lies on the route.
 */

type Plan = {
  w: number;
  h: number;
  /** How many projects each rank has, from the one the route reaches. They come to seventy. */
  ranks: readonly number[];
  box: { w: number; h: number };
  /** Where a rank stands across the paper, and how far apart its boxes are. */
  across: (rank: number) => number;
  apart: number;
  /** Where the new box is, in its own rank. */
  fresh: { x: number; y: number };
  /** Which way the ranks run from the route: right across the sheet, or left along its foot on a phone. */
  way: 1 | -1;
};

const WIDE: Plan = { w: 128, h: 148, ranks: [5, 9, 12, 14, 13, 10, 7], box: { w: 9.6, h: 6 }, across: (rank) => 1 + rank * 19.2, apart: 10.4, fresh: { x: 1, y: 94.7 }, way: 1 };
const NARROW: Plan = { w: 190, h: 46, ranks: Array.from({ length: 14 }, () => 5), box: { w: 7.4, h: 5 }, across: (rank) => 165 - rank * 12.6, apart: 9.4, fresh: { x: 180, y: 1.2 }, way: -1 };

type Box = { x: number; y: number; rank: number; at: number };
const r2 = (value: number) => Math.round(value * 100) / 100;

function lay({ h, ranks, box, across, apart, fresh, way }: Plan) {
  const random = rng(70);
  const near = () => (random() - 0.5) * 0.3;
  const projects: Box[] = ranks.flatMap((count, rank) => {
    // On the wide plan the first rank keeps the new box's place open.
    const open = way === 1 && rank === 0;
    return Array.from({ length: count }, (_, k) => {
      const y = open ? fresh.y + [-4, -3, -2, -1, 1][k] * (apart + 2.6) : h / 2 + (k - (count - 1) / 2) * apart - box.h / 2;
      return { x: across(rank) + near(), y: y + near(), rank, at: count > 1 ? k / (count - 1) : 0.5 };
    });
  });
  const middle = ({ y }: { y: number }) => y + box.h / 2;
  /** A line from one box to one in the next rank, turning in a lane of its own between them. */
  const join = (from: { x: number; y: number }, to: Box, lane: number) => {
    const [out, into] = way === 1 ? [from.x + box.w, to.x] : [from.x, to.x + box.w];
    const turn = out + (into - out) * lane;
    const [a, b] = [middle(from), middle(to)];
    const bend = Math.min(0.9, Math.abs(b - a) / 2) * Math.sign(b - a);
    return `M${r2(out)} ${r2(a)}H${r2(turn - way * Math.abs(bend))}L${r2(turn)} ${r2(a + bend)}V${r2(b - bend)}L${r2(turn + way * Math.abs(bend))} ${r2(b)}H${r2(into)}`;
  };
  const links = projects.flatMap((from) => {
    const next = projects.filter(({ rank }) => rank === from.rank + 1);
    if (!next.length) return [];
    const order = [...next].sort((a, b) => Math.abs(middle(a) - middle(from)) - Math.abs(middle(b) - middle(from)));
    const wanted = random() < 0.5 ? [order[0]] : [order[0], order[1 + Math.floor(random() * Math.min(3, order.length - 1))]];
    const own = ranks[from.rank] > 1 ? from.at : 0.5;
    return wanted.map((to) => join(from, to, 0.2 + own * 0.6));
  });
  const first = projects.filter(({ rank }) => rank === (way === 1 ? 1 : 0)).sort((a, b) => Math.abs(middle(a) - middle(fresh)) - Math.abs(middle(b) - middle(fresh)));
  const added = (way === 1 ? first.slice(0, 2) : first.slice(0, 2)).map((to, k) => join(fresh, to, 0.4 + k * 0.2));
  /** A box as a draughtsman leaves it: each side run on a hair past its corners. */
  const outline = ({ x, y }: { x: number; y: number }, past = 0.45) =>
    `M${r2(x - past)} ${r2(y)}H${r2(x + box.w + past)}M${r2(x + box.w)} ${r2(y - past)}V${r2(y + box.h + past)}M${r2(x + box.w + past)} ${r2(y + box.h)}H${r2(x - past)}M${r2(x)} ${r2(y + box.h + past)}V${r2(y - past)}`;
  // A few, the ones the most stands on, are hatched; the rest have a line or two on them.
  const hatched = projects.filter(() => random() < 0.16);
  const plain = projects.filter((project) => !hatched.includes(project));
  const hatch = hatched.map(({ x, y }) => Array.from({ length: 6 }, (_, k) => k + 1).map((k) => `M${r2(x + (box.w * k) / 6)} ${r2(y)}L${r2(x + (box.w * (k - 1)) / 6)} ${r2(y + box.h)}`).join("")).join("");
  const lines = plain.map(({ x, y }) => `M${r2(x + 1.5)} ${r2(y + box.h * 0.36)}h${r2(box.w * (0.35 + random() * 0.3))}M${r2(x + 1.5)} ${r2(y + box.h * 0.66)}h${r2(box.w * (0.2 + random() * 0.35))}`).join("");
  return { links: links.join(""), boxes: projects.map((project) => outline(project)).join(""), hatch, lines, added: added.join(""), fresh: outline(fresh, 0.9) };
}

function Plan({ plan, cut }: { plan: Plan; cut: "wide" | "narrow" }) {
  const { links, boxes, hatch, lines, added, fresh } = lay(plan);
  const { w, h, box } = plan;
  const { x, y } = plan.fresh;
  return (
    <svg className={`plan__drawing plan__drawing--${cut}`} viewBox={`0 0 ${w} ${h}`} focusable="false">
      <path d={links} className="plan__link" />
      <path d={boxes} className="plan__box" />
      <path d={hatch} className="plan__fine" />
      <path d={lines} className="plan__fine" />
      <path d={added} className="plan__added" />
      <rect x={x} y={y} width={box.w} height={box.h} className="plan__new" />
      <path d={fresh} className="plan__added" />
    </svg>
  );
}

/** The plan in both its cuts, as the paper has (plotter-parts.tsx). */
export function EnginePlan() {
  return (
    <>
      <Plan plan={WIDE} cut="wide" />
      <Plan plan={NARROW} cut="narrow" />
    </>
  );
}
