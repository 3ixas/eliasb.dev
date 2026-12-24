import type { CSSProperties } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { MeasuresAgain, RecordsAgain, TrayAgain } from "@/components/site/story-deferred";
import { simulationCopy } from "@/content/stretch/simulation-copy";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Two of BNP Paribas's decisions as the board draws them (calm climb, board 6 "Take it apart", run 36): the commodity
 * loader's records as index cards tied by waxed thread, and the phased workflow as a wooden tray of five bays. Both are
 * drawn on the server and built by the scroll, both ways, from --a (`data-asm="picture"`); Run again under each runs it
 * once more from its own clock (story-replay.tsx). Without script or with reduced motion they rest finished. Styles in
 * role-story-objects.css; only under the variant.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const { back, skip } = roleStoryScenes["bnp-paribas"];
const [[, linked], [, caught]] = back.labels;

/* ---- The records ---- */

const CW = 104;
const CH = 64;
/** The record the others never reach: tied to nothing. */
const ORPHAN = 6;
const LINKS = [
  [0, 1],
  [1, 2],
  [0, 5],
  [2, 3],
  [3, 4],
  [5, 7],
  [7, 8],
  [8, 9],
  [2, 7],
  [4, 9],
] as const;
/** The order the check reaches them: along the threads from the first card. */
const ORDER = (() => {
  const seen = [0];
  for (let at = 0; at < seen.length; at++)
    for (const [x, y] of LINKS) {
      const other = x === seen[at] ? y : y === seen[at] ? x : -1;
      if (other >= 0 && !seen.includes(other)) seen.push(other);
    }
  return seen;
})();
/** `from` is where the deck lies before it is dealt: the drawing's middle, so no card ever leaves its own drawing (run 37). */
type Layout = { w: number; h: number; at: (readonly [number, number, number])[]; from: readonly [number, number] };
const LAYOUTS: Record<"wide" | "narrow", Layout> = {
  wide: {
    w: 700,
    h: 370,
    at: [
      [40, 36, -3],
      [178, 22, 2],
      [318, 40, -1.5],
      [456, 26, 3],
      [586, 46, -2],
      [62, 186, 2.5],
      [196, 290, -7],
      [330, 192, -2],
      [468, 206, 1.5],
      [588, 196, -3],
    ],
    from: [350, 150],
  },
  narrow: {
    w: 350,
    h: 640,
    at: [
      [24, 20, -3],
      [208, 30, 2],
      [212, 126, -2],
      [206, 222, 1.5],
      [210, 318, -2],
      [28, 124, 2],
      [40, 512, -6],
      [22, 226, -1.5],
      [30, 326, 2.5],
      [204, 420, -1],
    ],
    from: [175, 280],
  },
};

/** A card's eyelet, where its threads tie, in the drawing's units. */
function eyelet(layout: Layout, card: number) {
  const [x, y, r] = layout.at[card];
  const a = (r * Math.PI) / 180;
  return [x + (CW / 2) * Math.cos(a) - 9 * Math.sin(a), y + (CW / 2) * Math.sin(a) + 9 * Math.cos(a)] as const;
}

function Card({ index, at, from }: { index: number; at: Layout["at"][number]; from: Layout["from"] }) {
  const [x, y, r] = at;
  return (
    <svg
      className="rc__card"
      viewBox={`0 0 ${CW} ${CH}`}
      aria-hidden="true"
      focusable="false"
      style={style({
        "--x": x,
        "--y": y,
        "--r": `${r}deg`,
        "--fx": from[0] - CW / 2,
        "--fy": from[1],
        "--cw": CW,
        "--i": index,
      })}
    >
      <rect x="2.5" y="5" width={CW} height={CH} rx="2" className="rc__cast" filter="url(#pl-soft)" />
      <rect width={CW} height={CH} rx="1.6" fill="#f6f1e1" />
      <rect width={CW} height={CH} rx="1.6" filter="url(#pl-grain)" opacity=".22" />
      <path d={`M0 .4H${CW}`} stroke="#fff" strokeOpacity=".9" strokeWidth=".8" />
      <path d={`M4 21H${CW - 4}`} stroke="#d0685a" strokeWidth=".9" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M6 ${30 + k * 8}H${CW - 6}`} stroke="#8fb3cf" strokeWidth=".7" strokeOpacity=".8" />
      ))}
      <text x="8" y="16" className="rc__n">
        {String(index + 1).padStart(2, "0")}
      </text>
      <circle cx={CW / 2} cy="9" r="4.2" fill="url(#rc-brass)" stroke="#6d4f1c" strokeWidth=".6" />
      <circle cx={CW / 2} cy="9" r="1.9" fill="#3a3326" />
      <path d={`M${CW / 2 - 2.6} 6.8a3.2 3.2 0 0 1 3.6 -1`} stroke="#fff6d8" strokeWidth=".8" fill="none" />
    </svg>
  );
}

function Records({ mode }: { mode: keyof typeof LAYOUTS }) {
  const layout = LAYOUTS[mode];
  const threads = LINKS.map(([a, b]) => {
    const [x1, y1] = eyelet(layout, a);
    const [x2, y2] = eyelet(layout, b);
    const sag = Math.max(14, Math.hypot(x2 - x1, y2 - y1) * 0.12);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }).join("");
  const [ox, oy, or] = layout.at[ORPHAN];
  const viewBox = `0 0 ${layout.w} ${layout.h}`;
  const label =
    mode === "wide"
      ? {
          left: ((ox + CW + 120) / layout.w) * 100,
          top: ((oy + CH / 2 - 8) / layout.h) * 100,
        }
      : {
          left: ((ox + CW / 2) / layout.w) * 100,
          top: ((oy + CH + 40) / layout.h) * 100,
        };
  return (
    <div className={`rc__set rc__set--${mode}`} style={style({ "--w": layout.w, "--h": layout.h })}>
      {layout.at.map((at, index) => (
        <Card key={index} index={index} at={at} from={layout.from} />
      ))}
      <svg className="rc__art rc__art--ties" viewBox={viewBox} aria-hidden="true" focusable="false">
        <g fill="none" strokeLinecap="round">
          <path d={threads} stroke="#000" strokeOpacity=".25" strokeWidth="2" transform="translate(2 3)" filter="url(#pl-soft)" />
          <path d={threads} stroke="#9c4430" strokeWidth="1.7" />
          <path d={threads} stroke="#e7a18c" strokeWidth=".5" strokeOpacity=".8" transform="translate(-.3 -.4)" />
        </g>
      </svg>
      <svg className="rc__art rc__art--ticks" viewBox={viewBox} aria-hidden="true" focusable="false">
        {ORDER.map((card, k) => {
          const [x, y, r] = layout.at[card];
          return (
            <path
              key={card}
              className="rc__tick"
              style={style({ "--k": k })}
              transform={`translate(${x} ${y}) rotate(${r})`}
              d={`M${CW - 34} 40l7 8 15 -20`}
              fill="none"
              stroke="#0b6a45"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#pl-ink)"
            />
          );
        })}
      </svg>
      <svg className="rc__art rc__art--ring" viewBox={viewBox} aria-hidden="true" focusable="false">
        <g transform={`translate(${ox + CW / 2} ${oy + CH / 2}) rotate(${or})`}>
          <path
            className="rc__ring"
            d="M-66 4C-68 -26 -30 -44 8 -42C48 -40 70 -22 68 2C66 30 30 46 -6 44C-40 42 -64 28 -66 4C-65 -8 -60 -16 -54 -22"
            fill="none"
            stroke="#c0392b"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#pl-ink)"
          />
        </g>
      </svg>
      <span
        className="rc__lab"
        aria-hidden="true"
        style={{
          left: `${label.left.toFixed(1)}%`,
          top: `${label.top.toFixed(1)}%`,
        }}
      >
        {caught}
      </span>
    </div>
  );
}

/**
 * The commodity loader's ten file types as ten index cards, ruled, a red head line, a brass eyelet, tied by waxed thread
 * where one record links to another; card 07 is tied to nothing. Scroll deals the cards, ties the threads and runs the
 * check, which ticks each card it reaches along the threads and rings 07: caught on load.
 */
export function RecordCards() {
  return (
    <CalmOnly>
      <figure className="rc" data-asm="picture" data-picture="">
        <div className="rc__obj" data-replay="" role="img" aria-label={`${back.labels[0][0]}: ${linked}. ${back.labels[1][0]}, ${caught}.`}>
          <svg className="rc__defs" aria-hidden="true" focusable="false">
            <radialGradient id="rc-brass" cx=".35" cy=".3" r=".8">
              <stop offset="0" stopColor="#fff2c4" />
              <stop offset=".35" stopColor="#d6a84a" />
              <stop offset=".8" stopColor="#8a6424" />
              <stop offset="1" stopColor="#5b3f12" />
            </radialGradient>
          </svg>
          <Records mode="wide" />
          <Records mode="narrow" />
        </div>
        <RecordsAgain className="rc__again" label={`${simulationCopy.again}: check the links`} ms={2600} />
        <figcaption className="rc__cap">{linked}</figcaption>
      </figure>
    </CalmOnly>
  );
}

/* ---- The phases ---- */

/** The stages as the tray's labels: the story's own words, without their article. */
const STAGES = skip.phases.map((phase) => phase.replace(/^a /, ""));
const TILT = [-9, 6, -3, 12, -14];

/** The stamps' numerals, drawn as strokes: marks on the slip, not text (each number is read on its label). */
const NUMERALS = [
  "M-1.6 -2.4L.4 -4V4",
  "M-2.5 -2.4C-2.5 -5 2.5 -5 2.5 -2.2C2.5 0 -2.5 1.5 -2.5 4H2.7",
  "M-2.5 -3.8H2.4L-.2 -.6C2.8 -.6 3 4.2 -.2 4.2C-1.5 4.2 -2.5 3.5 -2.7 2.8",
  "M1.2 4V-4L-2.8 1.8H3",
  "M2.4 -4H-1.9L-2.3 -.4C1.6 -1.6 3.4 1 2.4 2.8C1.4 4.6 -1.8 4.6 -2.7 3",
];

/** A stage's stamp: a ringed, milled seal with its number, drawn. */
function Stamp({ n }: { n: number }) {
  const mill = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `M${(Math.cos(a) * 8.2).toFixed(2)} ${(Math.sin(a) * 8.2).toFixed(2)}L${(Math.cos(a) * 9.6).toFixed(2)} ${(Math.sin(a) * 9.6).toFixed(2)}`;
  }).join("");
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
      <g filter="url(#pl-ink)" fill="none" stroke="currentColor">
        <circle r="10.4" strokeWidth="1.5" />
        <circle r="7.4" strokeWidth=".6" />
        <path d={mill} strokeWidth=".55" />
        <path d={NUMERALS[n - 1]} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A slip of the plotter sheet: grid, a few faint paths, the level. */
function Slip() {
  return (
    <svg className="pt__slipart" viewBox="0 0 96 150" aria-hidden="true" focusable="false">
      <rect width="96" height="150" fill="#f7f5ee" />
      <rect width="96" height="150" filter="url(#pl-grain)" opacity=".26" />
      <rect x="6" y="6" width="84" height="138" fill="url(#pl-grid)" />
      <path d="M10 40C24 34 30 46 44 30S70 40 86 22M10 40C26 44 36 34 50 48S74 44 86 56M10 40C22 40 40 36 54 40S76 36 86 38" fill="none" stroke="#0b6a45" strokeOpacity=".4" strokeWidth=".7" />
      <path d="M6 40H86" stroke="#06120d" strokeOpacity=".5" strokeWidth=".4" strokeDasharray="1.4 1" />
    </svg>
  );
}

/**
 * The phased workflow as a wooden tray of five roll-top bays, each with a brass label, and the work as a slip of the
 * plotter sheet. The slip passes through the bays in order; only the bay it is in stands open, and each stamps its
 * number on it. Scroll carries it, both ways; Run again carries it by hand.
 */
export function PhaseTray() {
  return (
    <CalmOnly>
      <figure className="pt" data-asm="picture" data-picture="">
        <div className="pt__obj" data-replay="" role="img" aria-label={skip.said}>
          <div className="pt__tray">
            {STAGES.map((stage, i) => (
              <div key={stage} className="pt__bay" style={style({ "--i": i + 1 })}>
                <div className="pt__well">
                  <div className="pt__shutter">
                    <span className="pt__pull" />
                  </div>
                </div>
                <span className="pt__label">
                  <b>{i + 1}</b> {stage}
                </span>
              </div>
            ))}
          </div>
          <div className="pt__slip">
            <Slip />
            <div className="pt__stamps">
              {STAGES.map((stage, i) => (
                <span key={stage} className="pt__stamp" style={style({ "--i": i + 1, "--r": `${TILT[i]}deg` })}>
                  <Stamp n={i + 1} />
                </span>
              ))}
            </div>
          </div>
        </div>
        <TrayAgain className="pt__again" label={`${simulationCopy.again}: ${STAGES[0]} to ${STAGES[4]}`} ms={4400} />
      </figure>
    </CalmOnly>
  );
}

/* ---- What changed: the measures on steel rules ---- */

/** Each rule's graduations: a mark every unit, labelled ones long, every fifth a little longer where there are many. */
const RULES = [
  { every: 1, labels: [0, 5, 10] },
  { every: 1, labels: [0, 10, 20, 30, 40], big: 5 },
];

/** A rule's engraved graduations: each mark cut dark with a bright edge beside it, as light catches a cut in steel. */
function Graduations({ max, labels, big }: { max: number; labels: number[]; big?: number }) {
  const marks = Array.from({ length: max + 1 }, (_, i) => {
    const x = (i / max) * 1000;
    const long = labels.includes(i);
    const mid = big !== undefined && i % big === 0;
    return `M${x.toFixed(1)} 0V${long ? 14 : mid ? 10 : 6}`;
  }).join("");
  return (
    <svg className="mr__ticks" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={marks} stroke="#fff" strokeOpacity=".85" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="translate(1.6 .6)" />
      <path d={marks} stroke="#24282d" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * What changed, measured (board 6, run 37): the pricer in working days and the data load in minutes, each on a steel
 * rule of its own, engraved to scale. A brass slide above the rule is carried by the scroll to the before value, one
 * below it to the after; 30–40 is a slide that spans its two marks, and under 5 stops at 5 with its bound cut on it.
 * Scroll carries them both ways (`data-asm="picture"`); Run again carries them by hand; reduced motion rests them set.
 */
export function SteelRules() {
  const scale = roleStories["bnp-paribas"].figures?.["what-changed"];
  if (scale?.kind !== "scale") throw new Error('Role story "bnp-paribas": what changed should be a scale');
  return (
    <CalmOnly>
      <figure className="mr" data-asm="picture" data-picture="">
        <div className="mr__obj" data-replay="">
          {scale.rows.map((row, index) => {
            const named = workPictures.bnp.comparisons[index];
            const max = Math.max(row.before.amount, row.after.amount);
            const { labels, big } = RULES[index];
            const slide = (side: "before" | "after") => {
              const { amount, least } = row[side];
              return style({ "--to": amount / max, "--from": (least ?? amount) / max });
            };
            return (
              <div key={row.what} className="mr__row" style={style({ "--row": index })}>
                <p className="mr__what">
                  {row.what}
                  {index === 1 && " "}
                  {index === 1 && <small className="mr__when">{roleStoryScenes["bnp-paribas"].won}</small>}
                </p>
                <p className="mr__say mr__say--before">
                  <span>{named.before.name}</span> <b>{row.before.label}</b>
                </p>
                <div className="mr__rule" aria-hidden="true">
                  <div className="mr__steel">
                    <Graduations max={max} labels={labels} big={big} />
                    <span className="mr__nums">
                      {labels.map((n) => (
                        <span key={n} style={style({ "--n": n / max })}>
                          {n}
                        </span>
                      ))}
                    </span>
                  </div>
                  <span className={`mr__slide mr__slide--before${row.before.least !== undefined ? " mr__slide--span" : ""}`} style={slide("before")} />
                  <span className={`mr__slide mr__slide--after${row.after.under ? " mr__slide--under" : ""}`} style={slide("after")} />
                </div>
                <p className="mr__say mr__say--after">
                  <span>{named.after.name}</span> <b>{row.after.label}</b>
                </p>
              </div>
            );
          })}
        </div>
        <MeasuresAgain className="mr__again" label={`${simulationCopy.again}: ${scale.rows[0].what}`} ms={3200} />
        <figcaption className="mr__cap">{scale.caption}</figcaption>
      </figure>
    </CalmOnly>
  );
}
