import type { CSSProperties, ReactNode } from "react";
import { Engraved } from "@/components/site/engraved";
import { Hand, rng } from "@/components/site/hand";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";

/*
 * Threshold's savings jar, the drawn parts (calm climb, crafted objects): a clear glass jar with a heavy base, a knurled
 * lid in copper enamel, a kraft label written by hand, three folded notes inside (what is saved, then the surplus
 * twice), and a kraft tag on a string from its neck with the link the three choices build; and, behind it, the page of a
 * spiral notebook it was planned on. All drawn in SVG and CSS at the jar's own millimetres (it is 100 × 172). Styles and
 * the build in jar.css, which also works the notes and the lid. Shown only under the calm variant.
 */

const { jar, back } = thingsPictures.threshold;
const { host, parts } = thresholdLinkParts(thresholdStart);
const r2 = (value: number) => Math.round(value * 100) / 100;
const MID = 50;

/** The glass: its outline, and the hollow inside it, whose walls are 3.6 mm and whose base is 11. */
const GLASS = "M18 18V29C18 37 5 37 5 51V149C5 158 9 162 17 163.2Q50 167.6 83 163.2C91 162 95 158 95 149V51C95 37 82 37 82 29V18Z";
const HOLLOW_FOOT = "V30C21.4 38.6 8.6 38.4 8.6 52V142C8.6 149 12 151.4 19 152.2Q50 155.8 81 152.2C88 151.4 91.4 149 91.4 142V52C91.4 38.6 78.6 38.6 78.6 30V";
const HOLLOW = `M21.4 18${HOLLOW_FOOT}18Z`;
/** Where a note can show: the hollow, and the air over the mouth it falls through. */
const REACH = `M21.4 -80${HOLLOW_FOOT}-80Z`;
const BASE = "M6 146C6.6 149 12 151.4 19 152.2Q50 155.8 81 152.2C88 151.4 93.4 149 94 146L95 149C95 158 91 162 83 163.2Q50 167.6 17 163.2C9 162 5 158 5 149Z";
const LABEL = "M4.7 54Q50 60 95.3 54V79.6Q50 85.6 4.7 79.6Z";

/* ---- The notes ---- */

/** A note lying folded once and opened again: its left leaf flat, its right leaf lifting from the crease. In mm. */
const NOTE = { w: 82, h: 31 };
const LEFT_LEAF = "M.6 .9Q20 .2 41 0V31Q20 31.3 .2 30.6Z";
const RIGHT_LEAF = "M41 0Q62 -1.5 81.2 -2.6Q82.2 13 81.5 28.2Q62 29.6 41 31Z";

/** A closed engine-turned line about (0, 0): `lobes` waves of `depth` round a circle of `radius`. */
function rosette(radius: number, depth: number, lobes: number) {
  const steps = lobes * 8;
  let d = "";
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = radius + depth * Math.sin(a * lobes);
    d += `${i ? "L" : "M"}${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`;
  }
  return `${d}Z`;
}
const ROSE = rosette(6.6, 2.5, 9);
const HEART = rosette(3.1, 1.2, 7);
/** Interlaced waves the width of the note, the ground its sum is printed on. */
const WAVES = Array.from({ length: 9 }, (_, k) => {
  const y = r2(4.4 + k * 2.7);
  return `M3 ${y}${Array.from({ length: 13 }, (_, i) => `q1.45 ${(i + k) % 2 ? 1.9 : -1.9} 2.9 0`).join("")}`;
}).join("");

const NOTES = [
  { sum: jar.saved.label, ink: "#70401a", tint: "#f0d9b8", shade: "#8a5a2c" },
  { sum: jar.surplus.label, ink: "#34512f", tint: "#dbe5cb", shade: "#4f6b45" },
] as const;

/** One note's own drawing, about its middle: paper, engine-turned ground, frame, rosette, sum, creases and a worn corner. */
function NoteArt({ id, sum, ink, tint, shade }: (typeof NOTES)[number] & { id: string }) {
  return (
    <g id={id}>
      <g transform={`translate(${-NOTE.w / 2} ${-NOTE.h / 2})`}>
        <path d="M0 2.6L82 -1V31.6L41 34L0 33.4Z" fill="#1d1408" opacity=".13" />
        <path d="M.4 1.4L82 -1V30L41 32.4L0 32Z" fill="#1d1408" opacity=".2" />
        <path d={LEFT_LEAF} fill={tint} />
        <path d={RIGHT_LEAF} fill={tint} />
        <g fill="none" stroke={ink}>
          <path d={WAVES} strokeOpacity=".3" strokeWidth=".2" />
          <path d="M2.4 2.6Q20 1.9 39.2 1.7V29.3Q20 29.6 2 29Z" strokeOpacity=".62" strokeWidth=".32" />
          <path d="M3.3 3.5Q20 2.8 38.4 2.6V28.4Q20 28.7 2.9 28.1Z" strokeOpacity=".4" strokeWidth=".16" />
          <path d="M43 1.6Q62 .3 79.4 -.8Q80.2 13 79.6 26.6Q62 27.8 43 29.1Z" strokeOpacity=".5" strokeWidth=".32" />
          <g transform="translate(58.6 13.8) scale(1.02 1) rotate(-3)" strokeWidth=".2">
            {[0, 13.3, 26.6].map((turn) => (
              <path key={turn} d={ROSE} transform={`rotate(${turn})`} strokeOpacity=".72" />
            ))}
            <path d={HEART} strokeOpacity=".9" />
            <path d={HEART} transform="rotate(25)" strokeOpacity=".7" />
            <circle r="10.2" strokeOpacity=".5" />
            <circle r="10.8" strokeOpacity=".3" />
          </g>
          {/* A woven thread, in and out of the paper. */}
          <path d="M73.6 -2L73.9 28.6" strokeOpacity=".55" strokeWidth=".9" strokeDasharray="2.6 2" />
        </g>
        {/* The sum at a pen's width. Its strokes inherit from here: a copy drawn by <use> keeps no stylesheet rule that
            starts outside it. */}
        <g fill="none" stroke={ink} strokeWidth="1.22" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="13.6" width="31.6" height="12.8" rx="1" fill={tint} fillOpacity=".8" stroke="none" />
          <Engraved text={sum} x={7.4} y={24.4} size={8.8} />
        </g>
        {/* The fold: the near leaf falls into shade at the crease, the far leaf catches the light, then both wear white along it. */}
        <path d={LEFT_LEAF} fill="url(#tj-leaf-l)" />
        <path d={RIGHT_LEAF} fill="url(#tj-leaf-r)" />
        <path d="M.8 15.9Q20 14.6 41 15.4Q62 14.8 81.8 12.6" fill="none" stroke={shade} strokeOpacity=".24" strokeWidth=".5" />
        <path d="M.8 16.4Q20 15.1 41 15.9Q62 15.3 81.8 13.1" fill="none" stroke="#fff" strokeOpacity=".42" strokeWidth=".3" />
        <path d="M41 0V31" stroke={shade} strokeOpacity=".55" strokeWidth=".4" />
        <path d="M41.4 0V31" stroke="#fff" strokeOpacity=".7" strokeWidth=".34" />
        <path d="M81.2 -2.6L81.4 2.2L76.2 -2.3Z" fill={shade} fillOpacity=".5" />
        <path d="M81.4 2.2L76.2 -2.3L77.4 1.6Z" fill="#fffdf6" fillOpacity=".85" />
        <path d="M.6 .9Q20 .2 41 0Q62 -1.5 76.2 -2.3" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth=".3" />
      </g>
    </g>
  );
}

/** The three notes in the order they drop, each at the place it comes to rest (jar.css works its fall from these). */
const STACK = [
  { art: "tj-saved", x: 50, y: 133.5, r: -2.5 },
  { art: "tj-surplus", x: 50.6, y: 113, r: 3.5 },
  { art: "tj-surplus", x: 49.4, y: 92.5, r: -4 },
];
function Stack() {
  return STACK.map(({ art, x, y, r }, k) => (
    <g key={k} className="tj__note" data-note={k} style={{ "--k": k, "--nx": x, "--ny": y, "--nr": `${r}deg` } as CSSProperties}>
      <use href={`#${art}`} />
    </g>
  ));
}

/**
 * The wall's bend: from 27 mm out, the glass squeezes more and more of what is behind it into each band towards the
 * edge, and the last band turns it round, as a jar's side does. Each band runs [from, to] on the glass and shows
 * [from, to] of the notes, in mm from the middle.
 */
const BENDS = [
  [27, 29, 27, 29.2],
  [29, 31, 29.2, 31.8],
  [31, 33, 31.8, 34.9],
  [33, 35, 34.9, 38.6],
  [35, 37, 38.6, 43],
  [37, 39.4, 43, 49],
  [39.4, 41.6, 40, 29],
] as const;
const bands = [
  { id: "mid", x: MID - 27, w: 54, place: undefined as string | undefined },
  ...[-1, 1].flatMap((side) =>
    BENDS.map(([from, to, a, b], index) => {
      const k = r2(((to - from) / (b - a)) * 100) / 100;
      return {
        id: `${side < 0 ? "l" : "r"}${index}`,
        // A hair wider than its band, so no seam shows between one and the next.
        x: r2((side < 0 ? MID - to : MID + from) - 0.08),
        w: r2(to - from + 0.16),
        place: `translate(${r2(MID + side * from)} 0) scale(${k} 1) translate(${r2(-MID - side * a)} 0)`,
      };
    }),
  ),
];

/* ---- The lid ---- */

/** The lid's knurls: enough round the side to show the front half through a quarter turn. */
const KNURLS = Array.from({ length: 57 }, (_, index) => -180 + index * 5);
const LID_SIDE = "M14.6 9.5C14.6 7.6 15.4 6.8 17 6.4H83C84.6 6.8 85.4 7.6 85.4 9.5V21.4C85.4 22.6 84.8 23.2 84 23.6Q50 29.4 16 23.6C15.2 23.2 14.6 22.6 14.6 21.4Z";

function Lid() {
  return (
    <g className="tj__lid">
      <path d="M17 24.6Q50 30.4 83 24.6L82 28Q50 33 18 28Z" fill="#0c1d17" opacity=".28" filter="url(#tj-near)" />
      <path d={LID_SIDE} fill="url(#tj-copper)" />
      <g className="tj__knurls">
        {KNURLS.map((t) => (
          <use key={t} href="#tj-knurl" className="tj__knurl" style={{ "--t": `${t}deg` } as CSSProperties} />
        ))}
      </g>
      {/* The band the knurls are rolled in, and the bead at the foot. */}
      <path d="M14.7 11.2Q50 17.4 85.3 11.2" fill="none" stroke="#5b3619" strokeOpacity=".55" strokeWidth=".4" />
      <path d="M14.7 10.6Q50 16.8 85.3 10.6" fill="none" stroke="#ffe7c9" strokeOpacity=".6" strokeWidth=".4" />
      <path d="M14.6 19.6Q50 25.6 85.4 19.6V21.4C85.4 22.6 84.8 23.2 84 23.6Q50 29.4 16 23.6C15.2 23.2 14.6 22.6 14.6 21.4Z" fill="url(#tj-copper)" />
      <path d="M14.7 19.7Q50 25.7 85.3 19.7" fill="none" stroke="#5b3619" strokeOpacity=".7" strokeWidth=".45" />
      <path d="M15 20.7Q50 26.7 85 20.7" fill="none" stroke="#fff0dc" strokeOpacity=".65" strokeWidth=".5" />
      <path d="M16 23.5Q50 29.3 84 23.5" fill="none" stroke="#3d2310" strokeOpacity=".6" strokeWidth=".4" />
      <path d={LID_SIDE} fill="url(#tj-round)" />
      {/* The top, seen from a little above: a rolled edge, then a panel pressed into it. */}
      <ellipse cx={MID} cy="7" rx="34.4" ry="4.9" fill="url(#tj-top)" />
      <ellipse cx={MID} cy="7" rx="34.2" ry="4.7" fill="none" stroke="#fff1de" strokeOpacity=".75" strokeWidth=".35" />
      <ellipse cx={MID} cy="7.2" rx="29.4" ry="3.7" fill="url(#tj-panel)" />
      <path d="M20.6 7.2A29.4 3.7 0 0 1 79.4 7.2" fill="none" stroke="#5b3619" strokeOpacity=".38" strokeWidth=".35" />
      <path d="M20.6 7.4A29.4 3.7 0 0 0 79.4 7.4" fill="none" stroke="#fff1de" strokeOpacity=".7" strokeWidth=".35" />
      {/* Enamel's hard highlight, and the one that follows the pointer. */}
      <path d="M25.2 12Q28 13.2 31.6 13.8V23.4Q28 23.1 25.2 22.4Z" fill="#fff" opacity=".62" filter="url(#tj-soft)" />
      <g clipPath="url(#tj-lid)">
        <rect className="tj__gleam" x="-9" y="2" width="18" height="28" fill="url(#tj-gleam)" />
      </g>
    </g>
  );
}

/* ---- The glass ---- */

/** Behind the notes: the far wall, the neck's far rim, and the label's paper seen through it and faintly mirrored on it. */
function FarWall() {
  return (
    <>
      <path d={GLASS} className="tj__body" />
      <g clipPath="url(#tj-hollow)">
        <path className="tj__label-far" d="M8 54Q50 47.4 92 54V64H8Z" fill="#b99766" filter="url(#tj-hair)" />
        <g className="tj__mirror" filter="url(#tj-soft)">
          <path d="M14 89Q50 84 86 89V111Q50 106 14 111Z" fill="#c9a877" />
          <g transform="translate(100 0) scale(-1 1)" stroke="#3a2413" strokeWidth="1.8">
            <Hand text="Threshold" x={22} y={103} size={6.8} seed={3} />
          </g>
        </g>
      </g>
      <path d="M21 19.4Q50 14.6 79 19.4" fill="none" className="tj__line" strokeWidth=".5" />
    </>
  );
}

/** In front of the notes: tint, thick green walls, the base that gathers the light, the thread and the reflections. */
function NearWall() {
  return (
    <>
      <path d={HOLLOW} fill="url(#tj-tint)" />
      {/* The base: what stands on it shows again in it, upside down and flattened. */}
      <g clipPath="url(#tj-base)">
        <path d={BASE} fill="url(#tj-basefill)" />
        <g className="tj__under" transform="translate(0 223) scale(1 -.46)" filter="url(#tj-hair)">
          <Stack />
        </g>
        <path d="M8 152Q50 158.6 92 152" fill="none" stroke="#0f3a2c" strokeOpacity=".42" strokeWidth="2.2" filter="url(#tj-hair)" />
        <path d="M16 160.6Q50 165.4 84 160.6" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" filter="url(#tj-hair)" />
        <path d="M22 157.2Q33 159.6 44 159.9" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.1" strokeLinecap="round" filter="url(#tj-hair)" />
        <path d="M66 159.2Q75 158.4 82 156.6" fill="none" stroke="#e7fff4" strokeOpacity=".75" strokeWidth=".8" strokeLinecap="round" filter="url(#tj-hair)" />
      </g>
      <path d={`${GLASS}${HOLLOW}`} fillRule="evenodd" fill="url(#tj-wall)" />
      <path d="M10.4 146.4C13 149.6 16 150.6 20 151Q50 154.4 80 151C84 150.6 87 149.6 89.6 146.4" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".55" />
      <path d="M12 147Q50 140.6 88 147" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth=".4" />
      <path d={HOLLOW} fill="none" className="tj__line" strokeWidth=".35" />
      {/* The outline's own thickness, following the shoulder and the foot. */}
      <g clipPath="url(#tj-glass)" fill="none">
        <path d={GLASS} className="tj__edge" strokeWidth="5.2" strokeOpacity=".34" filter="url(#tj-soft)" />
        <path d={GLASS} className="tj__edge" strokeWidth="1.1" strokeOpacity=".62" filter="url(#tj-hair)" />
      </g>
      <path d="M6.1 52V149C6.1 156 9.4 160.4 15 161.8" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".4" />
      <path d="M93.9 52V149C93.9 156 90.6 160.4 85 161.8" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".4" />
      {/* The thread the lid turns on. */}
      {[20.4, 23.6, 26.8].map((y) => (
        <g key={y} fill="none">
          <path d={`M17.4 ${y}Q50 ${y + 5.6} 82.6 ${y - 0.9}`} className="tj__edge" strokeWidth=".9" strokeOpacity=".4" />
          <path d={`M17.4 ${y - 0.5}Q50 ${y + 5.1} 82.6 ${y - 1.4}`} stroke="#fff" strokeOpacity=".75" strokeWidth=".4" />
        </g>
      ))}
    </>
  );
}

/** The light on the glass: a tall highlight down each side, the shoulder's, and one soft window. */
function Reflections() {
  return (
    <g clipPath="url(#tj-glass)">
      <path d="M11.4 62C11.2 88 11.2 116 11.8 143C12.4 145 14.8 145.4 15.4 143C14.6 116 14.6 88 15 62Z" fill="url(#tj-tall)" filter="url(#tj-hair)" />
      <path d="M88 62C88.3 84 88.3 116 87.7 141" fill="none" stroke="url(#tj-tall)" strokeWidth="1.1" strokeLinecap="round" filter="url(#tj-hair)" />
      <path d="M22.4 35.4C18.6 39.4 13.4 41 11.4 48" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.7" strokeLinecap="round" filter="url(#tj-hair)" />
      <path d="M78.6 36.6C82 40 86.4 41.6 88.4 47" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".9" strokeLinecap="round" filter="url(#tj-hair)" />
      <g fill="url(#tj-window)" filter="url(#tj-hair)">
        <path d="M19.4 90.4Q24 91.4 28.6 92V108.6Q24 108 19.2 107Z" />
        <path d="M30.2 92.2Q35.4 92.9 41 93.2V109.6Q35.4 109.3 30.2 108.8Z" />
        <path d="M19.2 108.8Q24 109.8 28.6 110.4V127.4Q24 126.9 19.4 126Z" />
        <path d="M30.2 110.6Q35.4 111.2 41 111.4V127.9Q35.4 127.8 30.2 127.5Z" />
      </g>
      <rect className="tj__sheen" x="-16" y="30" width="32" height="136" fill="url(#tj-sheen)" />
    </g>
  );
}

const stops = (list: readonly (readonly [offset: number | string, color: string, opacity?: number | string])[]) => list.map(([offset, color, opacity]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);

function Defs() {
  return (
    <defs>
      {NOTES.map((note, index) => (
        <NoteArt key={note.sum} id={index ? "tj-surplus" : "tj-saved"} {...note} />
      ))}
      <g id="tj-knurl" strokeWidth=".85">
        <path d="M-.55 10.4V19.2" stroke="#4d2d13" strokeOpacity=".62" />
        <path d="M.5 10.4V19.2" stroke="#ffe9cf" strokeOpacity=".5" />
      </g>
      {Object.entries({ "tj-glass": GLASS, "tj-hollow": HOLLOW, "tj-reach": REACH, "tj-base": BASE, "tj-lid": LID_SIDE, "tj-paper": LABEL }).map(([id, d]) => (
        <clipPath key={id} id={id}>
          <path d={d} />
        </clipPath>
      ))}
      {bands.map(({ id, x, w }) => (
        <clipPath key={id} id={`tj-band-${id}`}>
          <rect x={x} y="-90" width={w} height="250" />
        </clipPath>
      ))}
      <linearGradient id="tj-leaf-l">{stops([[0, "#fff", 0.2], [0.5, "#fff", 0], [0.82, "#2a1a08", 0.08], [1, "#2a1a08", 0.36]])}</linearGradient>
      <linearGradient id="tj-leaf-r">{stops([[0, "#fff", 0.5], [0.22, "#fff", 0.1], [0.7, "#2a1a08", 0.05], [1, "#2a1a08", 0.22]])}</linearGradient>
      <linearGradient id="tj-copper">
        {stops([[0, "#5f3a1b"], [0.06, "#93602f"], [0.17, "#dba977"], [0.26, "#f1cfa6"], [0.36, "#c58f5e"], [0.62, "#b17a49"], [0.82, "#94602f"], [0.92, "#d19f6e"], [1, "#54310f"]])}
      </linearGradient>
      <linearGradient id="tj-round" x1="0" y1="0" x2="0" y2="1">{stops([[0, "#fff", 0.3], [0.16, "#fff", 0.02], [0.7, "#2a1505", 0], [1, "#2a1505", 0.34]])}</linearGradient>
      <linearGradient id="tj-top" x1="0" y1="0" x2="1" y2=".25">{stops([[0, "#f7dcb9"], [0.3, "#d9a673"], [0.7, "#b9814f"], [1, "#e3b688"]])}</linearGradient>
      <linearGradient id="tj-panel" x1="0" y1="0" x2="1" y2=".2">{stops([[0, "#c08957"], [0.34, "#d3a06f"], [0.56, "#f3d6b0"], [0.7, "#cd9868"], [1, "#b88150"]])}</linearGradient>
      <linearGradient id="tj-gleam">{stops([[0, "#fff", 0], [0.5, "#fff8ec", 0.85], [1, "#fff", 0]])}</linearGradient>
      <linearGradient id="tj-sheen">{stops([[0, "#fff", 0], [0.5, "#fff", 0.42], [1, "#fff", 0]])}</linearGradient>
      <linearGradient id="tj-tint">{stops([[0, "#1f5c46", 0.3], [0.08, "#4d8a73", 0.16], [0.24, "#cfe6da", 0.07], [0.76, "#cfe6da", 0.07], [0.92, "#4d8a73", 0.16], [1, "#1f5c46", 0.34]])}</linearGradient>
      <linearGradient id="tj-wall" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="95" y2="0">
        {[
          [0, "--g-deep", 0.85],
          [0.012, "--g-mid", 0.7],
          [0.024, "--g-lit", 0.75],
          [0.04, "--g-mid", 0.6],
          [0.12, "--g-mid", 0.2],
          [0.3, "--g-mid", 0.06],
          [0.7, "--g-mid", 0.06],
          [0.88, "--g-mid", 0.22],
          [0.96, "--g-mid", 0.65],
          [0.976, "--g-lit", 0.6],
          [0.988, "--g-mid", 0.75],
          [1, "--g-deep", 0.9],
        ].map(([offset, color, opacity]) => (
          <stop key={offset} offset={offset} style={{ stopColor: `var(${color})`, stopOpacity: opacity }} />
        ))}
      </linearGradient>
      <linearGradient id="tj-basefill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style={{ stopColor: "var(--g-mid)", stopOpacity: 0.28 }} />
        <stop offset=".55" style={{ stopColor: "var(--g-lit)", stopOpacity: 0.4 }} />
        <stop offset="1" style={{ stopColor: "var(--g-deep)", stopOpacity: 0.6 }} />
      </linearGradient>
      <linearGradient id="tj-tall" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="145">{stops([[0, "#fff", 0.95], [0.5, "#fff", 0.7], [1, "#fff", 0.25]])}</linearGradient>
      <linearGradient id="tj-window" gradientUnits="userSpaceOnUse" x1="19" y1="90" x2="41" y2="128">{stops([[0, "#fff", 0.72], [0.55, "#fff", 0.4], [1, "#fff", 0.16]])}</linearGradient>
      <linearGradient id="tj-kraft" x1="0" y1="0" x2="0" y2="1">{stops([[0, "#d9bb8d"], [1, "#cbaa78"]])}</linearGradient>
      <linearGradient id="tj-wrap">{stops([[0, "#2b1a08", 0.52], [0.07, "#2b1a08", 0.24], [0.2, "#fff", 0.1], [0.34, "#fff", 0.16], [0.7, "#2b1a08", 0.02], [0.92, "#2b1a08", 0.2], [1, "#2b1a08", 0.5]])}</linearGradient>
      <filter id="tj-hair" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation=".35" />
      </filter>
      <filter id="tj-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation=".8" />
      </filter>
      <filter id="tj-near" x="-20%" y="-80%" width="140%" height="260%">
        <feGaussianBlur stdDeviation="1.5" />
      </filter>
      <filter id="tj-far" x="-30%" y="-150%" width="160%" height="400%">
        <feGaussianBlur stdDeviation="4.5" />
      </filter>
      {/* Kraft paper: long brown fibres and a few pale ones. */}
      <filter id="tj-fibre" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".5 1.1" numOctaves="3" seed="9" />
        <feColorMatrix values="0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .07  0 0 0 -2.6 1.35" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
    </defs>
  );
}

/** The kraft label round the jar: fibre, a ruled frame, its edges turning away into shade, and the name in pen. */
function Label() {
  return (
    <g className="tj__label">
      <path d={LABEL} fill="#120c04" opacity=".35" transform="translate(0 1.1)" filter="url(#tj-hair)" />
      <path d={LABEL} fill="url(#tj-kraft)" />
      <path d={LABEL} filter="url(#tj-fibre)" opacity=".34" />
      <path d="M4.7 56.4Q50 62.4 95.3 56.4M4.7 77.2Q50 83.2 95.3 77.2" fill="none" stroke="#5d3c1c" strokeOpacity=".5" strokeWidth=".4" />
      <g className="tj__name" stroke="#2a180a" strokeWidth="1.6">
        <Hand text="Threshold" x={16.4} y={75.6} size={8.5} rotate={-1.6} seed={3} />
      </g>
      <path d={LABEL} fill="url(#tj-wrap)" />
      <path d="M4.7 54.2Q50 60.2 95.3 54.2" fill="none" stroke="#fff3dc" strokeOpacity=".7" strokeWidth=".35" />
      <path d="M4.7 79.4Q50 85.4 95.3 79.4" fill="none" stroke="#4b2f13" strokeOpacity=".6" strokeWidth=".35" />
      <g clipPath="url(#tj-paper)">
        <rect className="tj__gleam tj__gleam--paper" x="-12" y="50" width="24" height="38" fill="url(#tj-sheen)" />
      </g>
    </g>
  );
}

/** Two turns of twine round the neck, under the lid, and the knot the tag's string leaves from. */
function Twine() {
  return (
    <g className="tj__twine" fill="none" strokeLinecap="round">
      <path d="M17.6 33Q50 39 82.4 33" stroke="#1d1408" strokeOpacity=".4" strokeWidth="1.8" filter="url(#tj-hair)" />
      {[29.6, 31.2].map((y) => (
        <g key={y}>
          <path d={`M17.7 ${y}Q50 ${y + 6} 82.3 ${y}`} stroke="#a98550" strokeWidth="1.5" />
          <path d={`M17.7 ${y}Q50 ${y + 6} 82.3 ${y}`} stroke="#6b4c25" strokeOpacity=".75" strokeWidth="1.4" strokeLinecap="butt" strokeDasharray=".35 .8" />
          <path d={`M18 ${y - 0.45}Q50 ${y + 5.5} 82 ${y - 0.45}`} stroke="#f6e2bd" strokeOpacity=".6" strokeWidth=".28" />
        </g>
      ))}
      {/* The knot, and the twine's two cut ends. */}
      <path d="M80.4 31.6Q79.6 36 81 39.6M81.6 31.8Q83.4 35 83.2 37.8" stroke="#8d6a39" strokeWidth="1" />
      <ellipse cx="81.6" cy="30.8" rx="1.9" ry="1.6" fill="#b08b55" stroke="#6b4c25" strokeWidth=".35" />
      <path d="M80.4 30.2Q81.8 31.4 82.8 30.2" stroke="#6b4c25" strokeWidth=".35" />
    </g>
  );
}

/** The link on its tag: the host, then a part for each choice, so the tag always joins back into it. */
function Tag() {
  const words: ReactNode[] = host.split(".").flatMap((piece, index, all) => (index < all.length - 1 ? [`${piece}.`, <wbr key={piece} />] : [piece]));
  return (
    <div className="tj__hang" aria-hidden="true">
      <svg className="tj__string" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <path d="M0 0C34 2 92 22 100 100" />
        <path d="M0 0C34 2 92 22 100 100" />
      </svg>
      <div className="tj__tag">
        <svg className="tj__stock" preserveAspectRatio="none" viewBox="0 0 100 100" focusable="false">
          <rect width="100" height="100" fill="url(#tj-kraft)" />
          <rect width="100" height="100" filter="url(#tj-fibre)" opacity=".3" />
          <path d="M0 99.6H100" stroke="#6b4621" strokeOpacity=".5" strokeWidth=".8" />
        </svg>
        <i className="tj__hole" />
        <p>
          <span>{words}</span>
          {parts.map((part, index) => (
            <span key={part} className="tj__part" data-part={index}>
              {part}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/** The front: the jar on the ground, read by the picture's existing description. */
export function GlassJar() {
  return (
    <div className="tj tj--front" role="img" aria-label={jar.description}>
      <div className="tj__stand" aria-hidden="true">
        <svg className="tj__art" viewBox="0 0 100 172" focusable="false">
          <Defs />
          {/* Glass casts a thin shadow with the light it gathers in the middle of it. */}
          <g className="tj__settle">
            <ellipse className="tj__cast" cx="55" cy="165" rx="56" ry="6.5" filter="url(#tj-far)" />
            <ellipse className="tj__contact" cx={MID} cy="163.6" rx="41" ry="2.8" filter="url(#tj-near)" />
            <path className="tj__caustic" d="M30 167.4Q62 163.4 112 169.6Q70 172.6 30 167.4Z" filter="url(#tj-near)" />
            <FarWall />
          </g>
          <g clipPath="url(#tj-reach)">
            {bands.map(({ id, place }) => (
              <g key={id} clipPath={`url(#tj-band-${id})`}>
                <g transform={place}>
                  <Stack />
                </g>
              </g>
            ))}
          </g>
          <g className="tj__settle">
            <NearWall />
            <Reflections />
          </g>
          <Twine />
          <Lid />
          <Label />
        </svg>
      </div>
      <Tag />
    </div>
  );
}

/* ---- The back: the notebook's page ---- */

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
