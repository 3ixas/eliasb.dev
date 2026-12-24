import type { ReactNode } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { SIM, simulate } from "@/components/site/simulation-model";
import { problemsLine as copy } from "@/content/stretch/glance";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { simulationCopy } from "@/content/stretch/simulation-copy";

/*
 * BNP Paribas's problems under the calm variant (docs/design/DESIGN.md "The price line"): one line from the market data to
 * a price, with each thing he worked on standing where it belongs along it. Every piece starts where the one above it
 * ended, so four drawings read as one. They are drawn once on the server and never move: price-line.css uncovers them as the
 * page scrolls. A wide cut runs beside the words, an upright one between them, each in its own px.
 */

type Cut = { w: number; h: number; name: "wide" | "tall" };
const wide = (h: number): Cut => ({ w: 1216, h, name: "wide" });
const tall = (h: number): Cut => ({ w: 350, h, name: "tall" });
/** Where the line crosses from one piece to the next, across each cut. */
const AT = { wide: 640, tall: 14 } as const;

const r1 = (value: number) => Math.round(value * 10) / 10;
/** A line from one point down to another, upright at both ends. */
const down = (x0: number, y0: number, x1: number, y1: number) => `M${r1(x0)} ${r1(y0)}C${r1(x0)} ${r1((y0 + y1) / 2)} ${r1(x1)} ${r1((y0 + y1) / 2)} ${r1(x1)} ${r1(y1)}`;
const box = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${w}v${h}h${-w}z`;
const each = <T,>(count: number, draw: (k: number) => T) => Array.from({ length: count }, (_, k) => draw(k));

function Piece({ label, cuts }: { label: string; cuts: readonly (readonly [Cut, ReactNode])[] }) {
  return (
    <CalmOnly>
      <figure className="price-line" role="img" aria-label={label}>
        {cuts.map(([{ w, h, name }, drawing]) => (
          <svg key={name} className={`price-line__cut price-line__cut--${name}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
            {drawing}
          </svg>
        ))}
      </figure>
    </CalmOnly>
  );
}

/* ---- The market data: ten kinds of file, through the loaders he ported ---- */

const FILES = 10;
function files({ h, name }: Cut) {
  const from = name === "wide" ? { x: 690, step: 50, y: 8, w: 32, h: 42 } : { x: 38, step: 31.5, y: 4, w: 21, h: 28 };
  const loader = name === "wide" ? { x: 915, y: 168 } : { x: 180, y: 104 };
  const half = { w: 66, h: 21 };
  const sheets = each(FILES, (k) => ({ x: from.x + k * from.step, y: from.y + ((k * 7) % 5) * 2.4 }));
  return (
    <>
      <path className="price-line__faint" d={sheets.map(({ x, y }) => `${box(x, y, from.w, from.h)}${each(3, (k) => `M${r1(x + 5)} ${r1(y + from.h * (0.3 + k * 0.2))}h${r1(from.w - 10 - k * 3)}`).join("")}`).join("")} />
      <path className="price-line__strand" d={sheets.map(({ x, y }, k) => down(x + from.w / 2, y + from.h, loader.x + (k - 4.5) * 9, loader.y - half.h)).join("")} />
      <path className="price-line__line" d={down(loader.x, loader.y + half.h, AT[name], h)} />
      <rect className="price-line__plate" x={loader.x - half.w} y={loader.y - half.h} width={half.w * 2} height={half.h * 2} rx="6" />
      <text className="price-line__label price-line__label--was" x={loader.x - 32} y={loader.y + 6}>
        {copy.loaders.from}
      </text>
      <text className="price-line__label price-line__label--mine" x={loader.x + 32} y={loader.y + 6}>
        {copy.loaders.to}
      </text>
      <path className="price-line__faint" d={`M${loader.x - 5} ${loader.y}h9m-4 -4l4 4l-4 4`} />
    </>
  );
}
export const LoadersPiece = () => <Piece label={`${copy.loaders.from}, ${copy.loaders.to}`} cuts={[wide(300), tall(200)].map((cut) => [cut, files(cut)] as const)} />;

/* ---- The stale file: the old way round went through it, and the line no longer does ---- */

function stale({ h, name }: Cut) {
  const file = name === "wide" ? { x: 330, y: 74, w: 92, h: 118 } : { x: 190, y: 34, w: 74, h: 96 };
  const [middle, line] = [file.x + file.w / 2, AT[name]];
  const fold = file.w * 0.24;
  return (
    <>
      <path className="price-line__gone" d={`${down(line, 0, middle, file.y)}M${middle} ${file.y + file.h}C${middle} ${h - 10} ${line} ${file.y + file.h - 10} ${line} ${h}`} />
      <path className="price-line__gone" d={`M${file.x} ${file.y}h${file.w - fold}l${fold} ${fold}v${file.h - fold}h${-file.w}zm${file.w - fold} 0v${fold}h${fold}`} />
      <path className="price-line__line" d={`M${line} 0V${h}`} />
    </>
  );
}
export const StaleFilePiece = () => <Piece label={copy.stale} cuts={[wide(280), tall(170)].map((cut) => [cut, stale(cut)] as const)} />;

/* ---- The engine: around seventy projects, and the quantitative developers' code going in as one of them ---- */

const projects = roleStories["bnp-paribas"].sections["the-role"].paragraphs?.[0].match(/around 70 projects/)?.[0] ?? "";
function engine({ h, name }: Cut) {
  const grid = name === "wide" ? { x: 730, y: 22, dx: 46, dy: 31, w: 34, h: 20, fresh: [0, 3] } : { x: 62, y: 12, dx: 28.6, dy: 20, w: 21, h: 13, fresh: [0, 3] };
  const place = (column: number, row: number) => ({ x: grid.x + column * grid.dx, y: grid.y + row * grid.dy });
  const all = each(70, (k) => [k % 10, Math.floor(k / 10)] as const);
  const [column, row] = grid.fresh;
  const fresh = place(column, row);
  const middle = { x: fresh.x + grid.w / 2, y: fresh.y + grid.h / 2 };
  const line = AT[name];
  return (
    <>
      <path className="price-line__faint" d={all.filter(([c, r]) => c !== column || r !== row).map(([c, r]) => box(place(c, r).x, place(c, r).y, grid.w, grid.h)).join("")} />
      <path className="price-line__line" d={`M${line} 0C${line} ${r1(middle.y)} ${r1((line + middle.x) / 2)} ${r1(middle.y)} ${r1(middle.x)} ${r1(middle.y)}C${r1((line + middle.x) / 2)} ${r1(middle.y)} ${line} ${r1(middle.y)} ${line} ${h}`} />
      <rect className="price-line__mine" x={fresh.x - 3} y={fresh.y - 3} width={grid.w + 6} height={grid.h + 6} rx="3" />
      <text className="price-line__label price-line__label--soft" x={grid.x + 9 * grid.dx + grid.w} y={grid.y + 7 * grid.dy + 16}>
        {projects}
      </text>
    </>
  );
}
export const EnginePiece = () => <Piece label={projects} cuts={[wide(300), tall(190)].map((cut) => [cut, engine(cut)] as const)} />;

/* ---- Both ways to run it, the same paths on each, and the one price they come to ---- */

const paths = roleStoryScenes["bnp-paribas"].runs.paths;
const run = simulate(SIM.seed, 34);
function runs({ name }: Cut) {
  const at = name === "wide" ? { lanes: [190, 520], reach: 150, from: 64, to: 290, dot: { x: 355, y: 392 } } : { lanes: [92, 262], reach: 80, from: 52, to: 226, dot: { x: 177, y: 300 } };
  /** One simulated path running down its lane, then in to the price. */
  const path = (lane: number, walk: number) => {
    const steps = each(SIM.steps / 2 + 1, (k) => {
      const across = Math.max(-1, Math.min(1, (run.walks[walk][k * 2] / SIM.height) * 2 - 1));
      return [lane + across * at.reach, at.from + ((at.to - at.from) * k * 2) / SIM.steps] as const;
    });
    const [x, y] = steps[steps.length - 1];
    return `${steps.map(([px, py], k) => `${k ? "L" : "M"}${r1(px)} ${r1(py)}`).join("")}C${r1(x)} ${r1(y + (at.dot.y - y) * 0.55)} ${at.dot.x} ${r1(y + (at.dot.y - y) * 0.35)} ${at.dot.x} ${at.dot.y}`;
  };
  return (
    <>
      <path className="price-line__run" d={at.lanes.map((lane) => run.walks.map((_, walk) => path(lane, walk)).join("")).join("")} />
      <path className="price-line__strand" d={at.lanes.map((lane) => run.featured.map((walk) => path(lane, walk)).join("")).join("")} />
      <path className="price-line__line" d={at.lanes.map((lane) => down(AT[name], 0, lane, at.from)).join("")} />
      {at.lanes.map((lane, k) => (
        <text key={paths[k]} className="price-line__label price-line__label--mine" x={lane - (name === "wide" ? 48 : 38)} y={at.from + 8}>
          {paths[k]}
        </text>
      ))}
      <circle className="price-line__mine" cx={at.dot.x} cy={at.dot.y} r={name === "wide" ? 9 : 7} />
      <text className="price-line__price" x={at.dot.x} y={at.dot.y + (name === "wide" ? 58 : 46)}>
        {simulationCopy.price}
      </text>
    </>
  );
}
export const RunsPiece = () => <Piece label={`${paths.join(", ")}: ${simulationCopy.price}`} cuts={[wide(470), tall(356)].map((cut) => [cut, runs(cut)] as const)} />;
