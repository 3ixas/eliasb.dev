import type { CSSProperties, ReactNode } from "react";
import { Lightbox } from "@/components/site/deferred-objects";
import { PlotterDefs } from "@/components/site/plotter-parts";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Joveen's Role story: the homepage's lightbox at the opening, the role as a cutaway of its three layers, and two of its
 * decisions as two drawer cabinets and five devices. Every object is drawn on the server, finished. Styles in
 * joveen-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const story = roleStories.joveen;
const scenes = roleStoryScenes.joveen;
const shot = story.figures?.["the-role"]?.kind === "screens" ? story.figures["the-role"].images : [];
const desktop = shot[0]?.src ?? "/work/joveen/home-desktop.webp";
const phone = shot[1]?.src ?? "/work/joveen/home-phone.webp";

/* ---- The opening: the homepage's lightbox, whole ---- */

/** The opening's lightbox: the homepage's own, the films running in as it does there, with its switch. */
export function StoryLightbox() {
  const { filmstrip } = workPictures.joveen;
  return (
    <div className="story-lb" data-engine="" data-picture="">
      <PlotterDefs />
      <Lightbox description={filmstrip.description} of={passRecords.joveen.short} name={passRecords.joveen.headline.label} shot={desktop} eager />
    </div>
  );
}

/* ---- The role: a cutaway of the three layers ---- */

const SW = 236;
const SD = 150;
const CX = 170;
const CY = 150;
const C = 0.866;
const LAYERS = [
  { key: "db", z: 0, t: 30 },
  { key: "api", z: 72, t: 16 },
  { key: "fe", z: 130, t: 9 },
] as const;
const iso = (x: number, y: number, z: number) => [CX + (x - y) * C, CY + (x + y) * 0.5 - z] as const;
const pts = (...points: (readonly [number, number])[]) => points.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
const face = (z: number) => `matrix(${C} .5 ${-C} .5 ${CX} ${CY - z})`;

function Slab({ z, t, top, left, right, children, strata }: { z: number; t: number; top: string; left: string; right: string; children: ReactNode; strata?: boolean }) {
  const h = z + t;
  return (
    <>
      <polygon points={pts(iso(0, SD, h), iso(SW, SD, h), iso(SW, SD, z), iso(0, SD, z))} fill={left} />
      <polygon points={pts(iso(SW, 0, h), iso(SW, SD, h), iso(SW, SD, z), iso(SW, 0, z))} fill={right} />
      <polygon points={pts(iso(0, 0, h), iso(SW, 0, h), iso(SW, SD, h), iso(0, SD, h))} fill={top} />
      <g transform={face(h)}>{children}</g>
      {strata &&
        [6, 13, 20, 26].map((k) => (
          <path key={k} d={`M${iso(0, SD, k).join(" ")}L${iso(SW, SD, k).join(" ")}L${iso(SW, 0, k).join(" ")}`} fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth=".8" />
        ))}
      <path d={`M${iso(0, SD, h).join(" ")}L${iso(SW, SD, h).join(" ")}`} stroke="#fff" strokeOpacity=".55" strokeWidth=".9" />
      <path d={`M${iso(SW, SD, h).join(" ")}L${iso(SW, 0, h).join(" ")}`} stroke="#fff" strokeOpacity=".22" strokeWidth=".7" />
    </>
  );
}

const TABLES = [
  [14, 14, 92, 56, 5],
  [122, 14, 100, 40, 3],
  [14, 84, 70, 52, 4],
  [100, 70, 122, 66, 6],
] as const;

function Shade({ on, dx, dy }: { on: number; dx: number; dy: number }) {
  return <polygon className="st__shade" points={pts(iso(4, 4, on), iso(SW - 4, 4, on), iso(SW - 4, SD - 4, on), iso(4, SD - 4, on))} transform={`translate(${dx} ${dy})`} filter="url(#pl-soft)" />;
}

/**
 * The role, as the three layers it spanned in one cutaway, pulled a little apart so each is seen: the MySQL database
 * underneath (a graphite block, its tables cut into the top), the Java API behind the front end (a steel plate of
 * endpoint slots, four screws), the React front end on top (the joveen.com page under glass).
 */
export function Cutaway() {
  const [db, apiLayer, fe] = LAYERS;
  const glassH = (SW - 18) / 2;
  return (
    <figure className="st" data-picture="">
      <div className="st__obj" role="img" aria-label={`${scenes.strata[0]}, ${scenes.strata[1]}, ${scenes.strata[2]}`}>
        <div className="st__art" aria-hidden="true">
          <svg className="st__ground" viewBox="0 0 620 400" focusable="false">
            <defs>
              <linearGradient id="st-plate" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f4f5f6" />
                <stop offset=".35" stopColor="#c9ccd0" />
                <stop offset=".7" stopColor="#dfe1e4" />
                <stop offset="1" stopColor="#9ea3a8" />
              </linearGradient>
              <radialGradient id="st-dome" cx=".36" cy=".32" r=".75">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".25" stopColor="#e3e5e8" />
                <stop offset=".7" stopColor="#8f949a" />
                <stop offset="1" stopColor="#4e5258" />
              </radialGradient>
            </defs>
            <Shade on={0} dx={10} dy={8} />
          </svg>
          <svg className="st__layer" viewBox="0 0 620 400" focusable="false">
            <Slab z={db.z} t={db.t} top="#34363b" left="#4a4c52" right="#1f2024" strata>
              <rect width={SW} height={SD} filter="url(#pl-grain)" opacity=".35" />
              {TABLES.map(([x, y, w, h, n]) => (
                <g key={`${x}-${y}`}>
                  <rect x={x} y={y} width={w} height={h} rx="2" fill="#1c1d20" stroke="#57595f" strokeWidth=".8" />
                  <rect x={x} y={y} width={w} height="9" rx="2" fill="#3a3c41" />
                  <path
                    d={
                      Array.from({ length: n - 1 }, (_, i) => `M${x + 3} ${(y + 9 + ((i + 1) * (h - 9)) / n).toFixed(1)}H${x + w - 3}`).join("") + `M${(x + w * 0.38).toFixed(1)} ${y + 9}V${y + h - 2}`
                    }
                    stroke="#6d7075"
                    strokeWidth=".5"
                  />
                </g>
              ))}
            </Slab>
          </svg>
          <svg className="st__onto" viewBox="0 0 620 400" focusable="false">
            <Shade on={db.t} dx={14} dy={10} />
          </svg>
          <svg className="st__layer" viewBox="0 0 620 400" focusable="false">
            <Slab z={apiLayer.z} t={apiLayer.t} top="url(#st-plate)" left="#d3d6da" right="#8f949a">
              <rect width={SW} height={SD} filter="url(#pl-fibre)" opacity=".55" />
              {Array.from({ length: 30 }, (_, k) => {
                const x = 30 + (k % 6) * 31;
                const y = 28 + Math.floor(k / 6) * 21;
                return (
                  <g key={k}>
                    <rect x={x} y={y} width="20" height="7" rx="3.5" fill="#55595f" />
                    <rect x={x} y={y + 1.3} width="20" height="5.7" rx="2.85" fill="#24272b" />
                  </g>
                );
              })}
              {[
                [11, 11],
                [SW - 11, 11],
                [11, SD - 11],
                [SW - 11, SD - 11],
              ].map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <circle cx={x} cy={y} r="5" fill="url(#st-dome)" stroke="#5a5f65" strokeWidth=".6" />
                  <path d={`M${x - 3.4} ${y}H${x + 3.4}`} stroke="#454a50" strokeWidth="1.2" transform={`rotate(${(x * 7) % 90} ${x} ${y})`} />
                </g>
              ))}
            </Slab>
          </svg>
          <svg className="st__onto" viewBox="0 0 620 400" focusable="false">
            <Shade on={apiLayer.z + apiLayer.t} dx={12} dy={9} />
          </svg>
          <svg className="st__layer" viewBox="0 0 620 400" focusable="false">
            <Slab z={fe.z} t={fe.t} top="#0b0b0d" left="#2b2c30" right="#050506">
              <image href={desktop} x="9" y={(SD - glassH) / 2} width={SW - 18} height={glassH} preserveAspectRatio="xMidYMid slice" />
              <path d={`M0 0H${SW}L${SW * 0.42} ${SD}H0Z`} fill="#fff" opacity=".07" />
              <rect x="9" y={(SD - glassH) / 2} width={SW - 18} height={glassH} fill="none" stroke="#000" strokeWidth="1.2" />
            </Slab>
          </svg>
        </div>
        <ol className="st__names" aria-hidden="true">
          {[...LAYERS].reverse().map((layer) => {
            const [x, y] = iso(SW, 0, layer.z + layer.t * 0.5);
            const index = LAYERS.indexOf(layer);
            return (
              <li key={layer.key} style={style({ "--x": `${(((x + 20) / 620) * 100).toFixed(1)}%`, "--y": `${((y / 400) * 100).toFixed(1)}%` })}>
                {scenes.strata[2 - index]}
              </li>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}

/* ---- Move PHP to Spring Boot in pieces: two drawer cabinets ---- */

const DRAWERS = 8;
const [php, spring] = ["PHP", "Spring Boot"].map((name) => {
  const said = story.sections.decisions.points?.[1].lead ?? "";
  if (!said.includes(name)) throw new Error(`Role story "joveen": its second decision no longer names ${name}`);
  return name;
});

/**
 * PHP to Spring Boot as two steel drawer cabinets of one make, PHP's with its eight modules, Spring Boot's with eight
 * empty bays. The drawers go across one at a time, lifted, carried and slid home into the same bay, and each is ticked
 * in the release log under the new cabinet before the next goes. Eight is drawn, not a count.
 */
export function Cabinets() {
  const cabinet = (name: string, side: "php" | "sb") => (
    <div className={`dw__cab dw__cab--${side}`}>
      <span className="dw__plate">{name}</span>
      {Array.from({ length: DRAWERS }, (_, i) => (
        <i key={i} className="dw__bay" />
      ))}
    </div>
  );
  return (
    <figure className="dw" data-picture="" data-column="">
      <div className="dw__obj" role="img" aria-label={`${php} to ${spring}: ${scenes.modules.of(DRAWERS)}`}>
        <div className="dw__box">
          {cabinet(php, "php")}
          {cabinet(spring, "sb")}
          {Array.from({ length: DRAWERS }, (_, i) => (
            <div key={i} className="dw__drawer" style={style({ "--c": i % 2, "--r": Math.floor(i / 2) })}>
              <i className="dw__face" />
              <span className="dw__card">{i + 1}</span>
              <i className="dw__pull" />
            </div>
          ))}
        </div>
        <ol className="dw__log" aria-hidden="true">
          {Array.from({ length: DRAWERS }, (_, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              <svg viewBox="0 0 20 16" focusable="false">
                <path d="M3 9l5 4.5L17 2.5" fill="none" stroke="#1c1d20" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#pl-ink)" />
              </svg>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

/* ---- Test across browsers, then fix: five devices ---- */

const DEVICES = [
  { kind: "phone", w: 88, h: 178, fixed: true },
  { kind: "phone dv__dev--tall", w: 90, h: 194 },
  { kind: "tablet", w: 168, h: 224, fixed: true },
  { kind: "phone dv__dev--round", w: 94, h: 200, fixed: true },
  { kind: "phone dv__dev--small", w: 82, h: 166 },
] as const;

/**
 * The bugs found on real phones and browsers, then fixed: five devices stood in a row, each showing the joveen.com
 * homepage, and the three it was broken on ticked.
 */
export function Devices() {
  const decision = story.sections.decisions.points?.[2];
  return (
    <figure className="dv" data-picture="" data-column="">
      <div className="dv__obj" role="img" aria-label={decision?.text ?? ""}>
        {DEVICES.map((device) => (
          <div key={device.kind + device.w} className="dv__slot" style={style({ "--w": device.w, "--h": device.h })}>
            <span className={`dv__dev dv__dev--${device.kind}`}>
              <span className="dv__screen">
                <span className="dv__page" style={{ backgroundImage: `url(${phone})` }} />
              </span>
            </span>
            {"fixed" in device && (
              <svg className="dv__tick" viewBox="0 0 20 16" focusable="false">
                <path d="M3 9l5 4.5L17 2.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </figure>
  );
}
