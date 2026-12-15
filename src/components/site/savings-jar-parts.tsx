import type { CSSProperties, ReactNode } from "react";
import { rng } from "@/components/site/hand";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * What is behind Threshold's savings jar (calm climb, crafted objects): the page of a spiral notebook it was planned on,
 * in pencil. The jar itself is glass-jar.tsx. Drawn on the server; styles in jar.css. Shown only under the calm variant.
 */

const { back } = thingsPictures.threshold;

/** Pencil strokes with a little wobble: `marks` each a line from one point to another. */
function pencil(marks: readonly (readonly [number, number, number, number])[], seed: number) {
  const random = rng(seed);
  const w = () => (random() - 0.5) * 0.9;
  const r1 = (value: number) => Math.round(value * 10) / 10;
  return marks.map(([x1, y1, x2, y2]) => `M${r1(x1 + w())} ${r1(y1 + w())}Q${r1((x1 + x2) / 2 + w())} ${r1((y1 + y2) / 2 + w())} ${r1(x2 + w())} ${r1(y2 + w())}`).join("");
}
const [stories, slices, tests] = back.rows;
/** The stories: a ticked box each, nineteen to a line. */
const ACROSS = 19;
const boxes = Array.from({ length: stories.count }, (_, i) => ({ x: (i % ACROSS) * 15.6 + 1.5, y: Math.floor(i / ACROSS) * 13 + 2 }));
const BOXES = pencil(boxes.flatMap(({ x, y }) => [[x, y, x + 8, y], [x + 8, y, x + 8, y + 8], [x + 8, y + 8, x, y + 8], [x, y + 8, x, y]] as const), 21);
const TICKS = pencil(boxes.flatMap(({ x, y }) => [[x + 1.8, y + 4, x + 3.8, y + 6.6], [x + 3.8, y + 6.6, x + 9.6, y - 1.4]] as const), 5);
/** The tests: tallies in fives, thirteen gates to a line. */
const GATES = 13;
const TALLIES = pencil(
  Array.from({ length: tests.count }, (_, i) => {
    const gate = Math.floor(i / 5);
    const x = (gate % GATES) * 23 + 3;
    const y = Math.floor(gate / GATES) * 15 + 1.5;
    const bar = i % 5;
    return bar < 4 ? ([x + bar * 4, y, x + bar * 4 - 0.6, y + 11] as const) : ([x - 3.4, y + 9, x + 15.4, y + 1.6] as const);
  }),
  8,
);
/** The day: one long bar cut into its slices, under the sun's way across. */
const CUT = 288 / slices.count;
const CUTS = pencil([[4, 15, 292, 15], [292, 15, 292, 31], [292, 31, 4, 31], [4, 31, 4, 15], ...Array.from({ length: slices.count - 1 }, (_, i) => [4 + CUT * (i + 1) + 1, 13.5, 4 + CUT * (i + 1) - 1, 32.5] as const)], 13);
const HATCH = pencil(Array.from({ length: slices.count * 3 }, (_, i) => [7 + i * (CUT / 3) + 3.4, 17.5, 7 + i * (CUT / 3) - 0.6, 28.5] as const), 31);

/** Each row's drawing, 300 wide, and how many of the page's lines it takes. */
const drawings: readonly { height: number; lines: number; art: ReactNode }[] = [
  { height: 38, lines: 3, art: <><path d={BOXES} strokeOpacity=".75" /><path d={TICKS} className="nb__copper" strokeWidth="1.5" /></> },
  { height: 34, lines: 3, art: <><path d={HATCH} strokeOpacity=".4" /><path d={CUTS} /><path d="M6 10Q148 -7 290 10" strokeDasharray="1 5" strokeOpacity=".7" /><circle cx="148" cy="3.9" r="3" className="nb__copper nb__sun" /></> },
  { height: 44, lines: 4, art: <path d={TALLIES} strokeWidth="1.25" /> },
];

/** The back: the page of the spiral notebook it was planned on, described as the back it replaces. */
export function NotebookBack() {
  return (
    <div className="tj tj--back">
      <div className="nb" role="img" aria-label={back.description}>
        <div className="nb__page" aria-hidden="true">
          <p className="nb__h">{back.heading}</p>
          {back.rows.map(({ label }, index) => (
            <div key={label} className="nb__row">
              <p>{label}</p>
              <svg viewBox={`0 0 300 ${drawings[index].height}`} preserveAspectRatio="xMinYMid" style={{ "--lines": drawings[index].lines } as CSSProperties} fill="none" strokeLinecap="round" focusable="false">
                {drawings[index].art}
              </svg>
            </div>
          ))}
          <dl className="nb__labels">
            {back.labels.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span className="nb__wire" aria-hidden="true" />
      </div>
    </div>
  );
}
