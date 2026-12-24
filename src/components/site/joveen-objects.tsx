import type { CSSProperties, ReactNode } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { Lightbox } from "@/components/site/deferred-objects";
import { FilmCurl, FilmTape, GlassWords, LightboxCord, LightboxDefs, LightboxFrame, PencilRing, TapeWords } from "@/components/site/lightbox-parts";
import { PlotterDefs } from "@/components/site/plotter-parts";
import { CabinetsAgain, CatalogueAgain, CutawayAgain, DevicesAgain, ProofsAgain, RulesAgain, TallyAgain } from "@/components/site/story-deferred";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { simulationCopy } from "@/content/stretch/simulation-copy";
import { passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Joveen's Role story under the calm variant (calm climb, board 7, run 38): the homepage's lightbox at the opening, the
 * role as a cutaway of its three layers, each decision beside its object (page proofs on a steel rule, two drawer
 * cabinets, five devices, a card-catalogue drawer), What changed on steel rules, and the tally pad beside What I took
 * with me. Every object is drawn on the server and built by the scroll, both ways, from --a (`data-asm="picture"`); Run
 * again runs it once more from its own clock (story-replay.tsx). Without script or with reduced motion each rests
 * finished. Styles in joveen-objects.css; only under the variant.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const story = roleStories.joveen;
const scenes = roleStoryScenes.joveen;
const { latency } = workPictures.joveen;
const shot = story.figures?.["the-role"]?.kind === "screens" ? story.figures["the-role"].images : [];
const desktop = shot[0]?.src ?? "/work/joveen/home-desktop.webp";
const phone = shot[1]?.src ?? "/work/joveen/home-phone.webp";

function figureOf(chapter: "decisions" | "what-changed") {
  const figure = story.figures?.[chapter];
  if (figure?.kind !== "scale") throw new Error(`Role story "joveen": its ${chapter} figure should be a scale`);
  return figure;
}
const [load, retention] = figureOf("decisions").rows;
const [api, deploy] = figureOf("what-changed").rows;
/** "A change in per cent is drawn from 100.": the caption's own second sentence. */
const fromHundred = (() => {
  const said = load.description ?? "";
  return said.slice(said.indexOf(". ") + 2);
})();

/* ---- The opening: the homepage's lightbox, whole ---- */

const lightboxArt = {
  defs: <LightboxDefs />,
  cord: <LightboxCord />,
  frame: <LightboxFrame />,
  words: <GlassWords />,
  curl: <FilmCurl />,
  tape: <FilmTape />,
  ring: <PencilRing />,
  written: <TapeWords />,
};

/** The opening's lightbox: the homepage's own, the films running in as it does there, with its switch. */
export function StoryLightbox() {
  const { filmstrip } = workPictures.joveen;
  return (
    <CalmOnly>
      <div className="story-lb" data-engine="" data-picture="">
        <PlotterDefs />
        <Lightbox description={filmstrip.description} of={passRecords.joveen.short} name={passRecords.joveen.headline.label} shot={desktop} art={lightboxArt} />
      </div>
    </CalmOnly>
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
 * endpoint slots, four screws), the React front end on top (the joveen.com page under glass). Scroll lowers them onto
 * one another, bottom first, both ways.
 */
export function Cutaway() {
  const [db, apiLayer, fe] = LAYERS;
  const glassH = (SW - 18) / 2;
  return (
    <CalmOnly>
      <figure className="st" data-asm="picture" data-picture="">
        <div className="st__obj" data-replay="" role="img" aria-label={`${scenes.strata[0]}, ${scenes.strata[1]}, ${scenes.strata[2]}`}>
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
            <svg className="st__layer" viewBox="0 0 620 400" focusable="false" style={style({ "--i": 0 })}>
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
            <svg className="st__onto" viewBox="0 0 620 400" focusable="false" style={style({ "--i": 1 })}>
              <Shade on={db.t} dx={14} dy={10} />
            </svg>
            <svg className="st__layer" viewBox="0 0 620 400" focusable="false" style={style({ "--i": 1 })}>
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
            <svg className="st__onto" viewBox="0 0 620 400" focusable="false" style={style({ "--i": 2 })}>
              <Shade on={apiLayer.z + apiLayer.t} dx={12} dy={9} />
            </svg>
            <svg className="st__layer" viewBox="0 0 620 400" focusable="false" style={style({ "--i": 2 })}>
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
                <li key={layer.key} style={style({ "--x": `${(((x + 20) / 620) * 100).toFixed(1)}%`, "--y": `${((y / 400) * 100).toFixed(1)}%`, "--i": index })}>
                  {scenes.strata[2 - index]}
                </li>
              );
            })}
          </ol>
        </div>
        <CutawayAgain className="st__again" label={`${simulationCopy.again}: ${scenes.strata[2]} to ${scenes.strata[0]}`} ms={2400} />
      </figure>
    </CalmOnly>
  );
}

/* ---- Make the front end do less up front: two page proofs and a steel rule ---- */

/** The page's parts, in per cent of it: left, top, width, height. */
const PART = { header: [0, 0, 100, 16.5], photo: [0, 16.5, 100, 39.5], words: [21, 21, 35, 35], products: [0, 56, 100, 44] } as const;
type Part = keyof typeof PART;
/** When each part is laid, on the rule's 0 to 100: before, nothing until everything has loaded; after, what it needs first. */
const LAY: Record<"before" | "after", [Part, number, number][]> = {
  before: [
    ["header", 64, 72],
    ["photo", 70, 82],
    ["words", 78, 88],
    ["products", 86, 100],
  ],
  after: [
    ["header", 3, 11],
    ["words", 11, 20],
    ["photo", 20, 36],
    ["products", 42, 60],
  ],
};
const crop = ([x, y, w, h]: readonly [number, number, number, number]) =>
  style({
    left: `${x}%`,
    top: `${y}%`,
    width: `${w}%`,
    height: `${h}%`,
    backgroundSize: `${(100 / w) * 100}% ${(100 / h) * 100}%`,
    backgroundPosition: `${w < 100 ? (x / (100 - w)) * 100 : 0}% ${h < 100 ? (y / (100 - h)) * 100 : 0}%`,
  });

function Proof({ side }: { side: "before" | "after" }) {
  return (
    <div className={`pf__sheet pf__sheet--${side}`}>
      <span className="pf__key">{latency[side].name}</span>
      <div className="pf__page">
        {Object.values(PART).map((at) => (
          <i key={at.join()} className="pf__pencil" style={crop(at)} />
        ))}
        {LAY[side].map(([part, from, to]) => (
          <i key={part} className={`pf__part pf__part--${part}`} style={{ ...crop(PART[part]), backgroundImage: `url(${desktop})`, ...style({ "--from": from, "--to": to }) }} />
        ))}
      </div>
      <i className="pf__crop pf__crop--tl" />
      <i className="pf__crop pf__crop--tr" />
      <i className="pf__crop pf__crop--bl" />
      <i className="pf__crop pf__crop--br" />
    </div>
  );
}

/** Engraved graduations, 0 to `max` every `every`, the labelled marks long and every `big` a little longer. */
function Graduations({ max, every, big, labels }: { max: number; every: number; big: number; labels: readonly number[] }) {
  let marks = "";
  for (let v = 0; v <= max + 1e-9; v += every) {
    const x = (v / max) * 1000;
    const long = labels.some((n) => Math.abs(n - v) < 1e-6);
    const mid = Math.abs(v / big - Math.round(v / big)) < 1e-6;
    marks += `M${x.toFixed(1)} 0V${long ? 14 : mid ? 9.5 : 5.5}`;
  }
  return (
    <svg className="jr__ticks" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={marks} stroke="#fff" strokeOpacity=".85" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="translate(1.6 .6)" />
      <path d={marks} stroke="#24282d" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Steel({ max, every, big, labels }: { max: number; every: number; big: number; labels: readonly number[] }) {
  return (
    <div className="jr__steel">
      <Graduations max={max} every={every} big={big} labels={labels} />
      <span className="jr__nums">
        {labels.map((n) => (
          <span key={n} style={style({ "--n": n / max })}>
            {n}
          </span>
        ))}
      </span>
    </div>
  );
}

/**
 * The page loading as two page proofs of the joveen.com homepage, Before and After, each with its layout pencilled in
 * and crop marks at the corners, over a steel rule that counts the same time for each. Before, nothing comes until
 * everything has loaded; after, the page lays what it needs first, and its products last. Each proof's brass slide rides
 * the needle until its page is whole: 100 and 60, page load −40%.
 */
export function PageProofs() {
  return (
    <CalmOnly>
      <figure className="pf" data-asm="picture" data-picture="">
        <div className="pf__obj" data-replay="" role="img" aria-label={load.description}>
          <div className="pf__desk">
            <Proof side="before" />
            <Proof side="after" />
          </div>
          <div className="pf__rule">
            <Steel max={100} every={2} big={10} labels={[0, 50, 100]} />
            <div className="pf__track" aria-hidden="true">
              <span className="pf__slide pf__slide--before" style={style({ "--done": load.before.amount })}>
                <i />
                <b>{latency.before.name}</b>
              </span>
              <span className="pf__slide pf__slide--after" style={style({ "--done": load.after.amount })}>
                <i />
                <b>
                  {latency.after.name} {load.after.label}
                </b>
              </span>
              <i className="pf__needle" />
            </div>
          </div>
        </div>
        <ProofsAgain className="pf__again" label={`${simulationCopy.again}: ${load.what}`} ms={3600} />
        <figcaption className="pf__cap">{fromHundred}</figcaption>
      </figure>
    </CalmOnly>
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
    <CalmOnly>
      <figure className="dw" data-asm="picture" data-picture="">
        <div className="dw__obj" data-replay="" role="img" aria-label={`${php} to ${spring}: ${scenes.modules.of(DRAWERS)}`}>
          <div className="dw__box">
            {cabinet(php, "php")}
            {cabinet(spring, "sb")}
            {Array.from({ length: DRAWERS }, (_, i) => (
              <div key={i} className="dw__drawer" style={style({ "--i": i, "--c": i % 2, "--r": Math.floor(i / 2) })}>
                <i className="dw__face" />
                <span className="dw__card">{i + 1}</span>
                <i className="dw__pull" />
              </div>
            ))}
          </div>
          <ol className="dw__log" aria-hidden="true">
            {Array.from({ length: DRAWERS }, (_, i) => (
              <li key={i} style={style({ "--i": i })}>
                <span>{i + 1}</span>
                <svg viewBox="0 0 20 16" focusable="false">
                  <path d="M3 9l5 4.5L17 2.5" fill="none" stroke="#1c1d20" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#pl-ink)" />
                </svg>
              </li>
            ))}
          </ol>
        </div>
        <CabinetsAgain className="dw__again" label={`${simulationCopy.again}: ${scenes.modules.phrase}`} ms={4800} />
      </figure>
    </CalmOnly>
  );
}

/* ---- Test across browsers, then fix: five devices ---- */

const DEVICES = [
  { kind: "phone", w: 88, h: 178, bug: "wide" },
  { kind: "phone dv__dev--tall", w: 90, h: 194 },
  { kind: "tablet", w: 168, h: 224, bug: "menu" },
  { kind: "phone dv__dev--round", w: 94, h: 200, bug: "drop" },
  { kind: "phone dv__dev--small", w: 82, h: 166 },
] as const;

/**
 * The bugs found on real phones and browsers, then fixed: five devices stood in a row, each showing the joveen.com
 * homepage. Three are broken as phones broke it (the page wider than the screen, a menu stuck open across it, the header
 * lost off the top); the pipeline pins a manila tag to each; then each is fixed, its page drops into place and its tag
 * falls.
 */
export function Devices() {
  const decision = story.sections.decisions.points?.[2];
  let bugs = 0;
  return (
    <CalmOnly>
      <figure className="dv" data-asm="picture" data-picture="">
        <div className="dv__obj" data-replay="" role="img" aria-label={decision?.text ?? ""}>
          {DEVICES.map((device, index) => {
            const bug = "bug" in device ? device.bug : null;
            const order = bug ? bugs++ : -1;
            return (
              <div key={index} className="dv__slot" style={style({ "--w": device.w, "--h": device.h, "--i": index, "--b": order })}>
                <span className={`dv__dev dv__dev--${device.kind}`}>
                  <span className="dv__screen">
                    <span className={`dv__page${bug ? ` dv__page--${bug}` : ""}`} style={{ backgroundImage: `url(${phone})` }} />
                    {bug === "menu" && (
                      <span className="dv__menu">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </span>
                </span>
                {bug && (
                  <span className="dv__tag">
                    <svg viewBox="0 0 60 110" focusable="false">
                      <path d="M30 2C26 18 34 30 30 44" fill="none" stroke="#6b6152" strokeWidth="1.1" />
                      <g transform="translate(30 44) rotate(4)">
                        <path d="M-17 6L-9 -4H9L17 6V58H-17Z" fill="#e2cc98" />
                        <path d="M-17 6L-9 -4H9L17 6V58H-17Z" filter="url(#pl-fibre)" opacity=".5" />
                        <circle cy="3" r="3.6" fill="#f2e7c8" stroke="#b39b62" strokeWidth="1.4" />
                        <path d="M-8 24l16 16M8 24L-8 40" stroke="#b3261e" strokeWidth="2.6" strokeLinecap="round" filter="url(#pl-ink)" />
                      </g>
                      <circle cx="30" cy="2.5" r="2.6" fill="#c9ccd0" stroke="#555" strokeWidth=".5" />
                    </svg>
                  </span>
                )}
                {bug && (
                  <svg className="dv__tick" viewBox="0 0 20 16" focusable="false">
                    <path d="M3 9l5 4.5L17 2.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
        <DevicesAgain className="dv__again" label={`${simulationCopy.again}: ${decision?.lead.replace(/\.$/, "") ?? ""}`} ms={3600} />
      </figure>
    </CalmOnly>
  );
}

/* ---- Measure the database: a card-catalogue drawer ---- */

const CARDS = 30;
const TARGET = 21;
const GUIDE = 20;
const guide = (i: number) => i % 5 === 0;

/**
 * Indexes against a scan, as a card-catalogue drawer pulled open: thirty cards stand in it, a taller guide card with its
 * tab every five. Looked up by index, the hand goes to the guide's tab and the card behind it comes up at once, a real
 * catalogue card, ruled, with the key API's name typed on it and its time. Beside it, in pencil, the cards touched.
 */
export function Catalogue() {
  const decision = story.sections.decisions.points?.[3];
  return (
    <CalmOnly>
      <figure className="cg" data-asm="picture" data-picture="">
        <div className="cg__obj" data-replay="" role="img" aria-label={`${decision?.text ?? ""} ${api.description}`}>
          <div className="cg__drawer">
            <div className="cg__cards">
              {Array.from({ length: CARDS }, (_, i) => (
                <i key={i} className={`cg__card${guide(i) ? " cg__card--guide" : ""}${i === TARGET ? " cg__card--found" : ""}`} style={style({ "--i": i, "--t": Math.floor(i / 5) % 3 })} />
              ))}
            </div>
            <i className="cg__front">
              <i className="cg__holder">
                <i className="cg__label" />
              </i>
              <i className="cg__pull" />
            </i>
          </div>
          <div className="cg__lifted" style={style({ "--g": GUIDE })}>
            <span className="cg__head">{api.what}</span>
            <span className="cg__line">
              {api.before.label} <span aria-hidden="true">→</span> {api.after.label}
            </span>
          </div>
        </div>
        <CatalogueAgain className="cg__again" label={`${simulationCopy.again}: ${decision?.lead.replace(/\.$/, "") ?? ""}`} ms={2600} />
      </figure>
    </CalmOnly>
  );
}

/* ---- What changed: the two absolute measures in their units, the three changes as slides on one rule from 100 ---- */

const cloud = (() => {
  const said = story.sections["what-changed"].paragraphs?.[0] ?? "";
  const fell = said.match(/Cloud costs fell by (\d+)%/);
  if (!fell) throw new Error('Role story "joveen": What changed no longer says "Cloud costs fell by …%"');
  return { what: "Cloud costs", label: `−${fell[1]}%`, amount: 100 - Number(fell[1]) };
})();

/** A measure in its own units, on a steel rule of its own: 0 to `max`, marked every `every`, longer every `big`. */
export type OwnRule = { row: ScaleRow; max: number; every: number; big: number; labels: readonly number[] };
/** A change in per cent, carried on the rule from 100 to where it landed. */
export type Change = { what: string; label: string; amount: number };
type ScaleRow = ReturnType<typeof figureOf>["rows"][number];

/**
 * What changed, measured: each absolute measure on a steel rule of its own, a brass slide above to the before value and
 * one below to the after; then one rule drawn from 100 for the changes in per cent, a red hairline at 100 and a slide
 * each, carried from 100 to where it landed. Scroll carries them, both ways; Run again carries them by hand. Joveen's and
 * Optegra's What changed are both this instrument, each with its own rules.
 */
export function MeasureRules({ own, changes, said, again }: { own: readonly OwnRule[]; changes: readonly Change[]; said: string; again: string }) {
  const MAX = 140;
  return (
    <CalmOnly>
      <figure className="jr" data-asm="picture" data-picture="">
        <div className="jr__obj" data-replay="">
          {own.map(({ row, max, every, big, labels }, index) => (
            <div key={row.what} className="jr__row" role="img" aria-label={row.description} style={style({ "--row": index })}>
              <p className="jr__what" aria-hidden="true">
                {row.what}
              </p>
              <div className="jr__rule" aria-hidden="true">
                <Steel max={max} every={every} big={big} labels={labels} />
                <span className="jr__slide jr__slide--before" style={style({ "--to": row.before.amount / max })}>
                  <b>{row.before.label}</b>
                </span>
                <span className={`jr__slide jr__slide--after${row.after.under ? " jr__slide--under" : ""}`} style={style({ "--to": row.after.amount / max })}>
                  <b>{row.after.label}</b>
                </span>
              </div>
            </div>
          ))}
          <div className="jr__row jr__row--pct" role="img" aria-label={`${changes.map(({ what, label }) => `${what} ${label}`).join(", ")}. ${said}`} style={style({ "--row": own.length })}>
            <p className="jr__what" aria-hidden="true">
              {said}
            </p>
            <div className="jr__rule jr__rule--pct" aria-hidden="true">
              <Steel max={MAX} every={5} big={10} labels={[0, 50, 100]} />
              <i className="jr__hundred" style={style({ "--to": 100 / MAX })} />
              {changes.map(({ what, label, amount }, index) => (
                <span key={what} className="jr__slide jr__slide--pct" style={style({ "--to": amount / MAX, "--from": 100 / MAX, "--k": index })}>
                  <b>
                    {what} <em>{label}</em>
                  </b>
                </span>
              ))}
            </div>
          </div>
        </div>
        <RulesAgain className="jr__again" label={again} ms={3200} />
      </figure>
    </CalmOnly>
  );
}

/** Joveen's What changed: the key API in milliseconds and the deploy in minutes, and page load, mobile retention and cloud costs from 100. */
export function JoveenRules() {
  return (
    <MeasureRules
      own={[
        { row: api, max: 600, every: 10, big: 50, labels: [0, 200, 400, 600] },
        { row: deploy, max: 10, every: 0.5, big: 1, labels: [0, 5, 10] },
      ]}
      changes={[
        { what: load.what, label: load.after.label, amount: load.after.amount },
        { what: retention.what, label: retention.after.label, amount: retention.after.amount },
        cloud,
      ]}
      said={fromHundred}
      again={`${simulationCopy.again}: ${api.what}`}
    />
  );
}

/* ---- What I took with me: a tally pad ---- */

const T_ROWS = 20;
const T_GATES = 10;
const TX = 54;
const TY = 52;
const TGW = 27;
const TRH = 20;
/** A small, fixed jitter, so the pencil is a hand's and the same on the server and in every browser. */
function jitter(seed: number) {
  let s = seed >>> 0;
  return (amount: number) => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return (s / 4294967296 - 0.5) * amount;
  };
}
const tallyRows = (() => {
  const j = jitter(7);
  return Array.from({ length: T_ROWS }, (_, row) => {
    let d = "";
    for (let g = 0; g < T_GATES; g++) {
      const x = TX + g * TGW + j(1.2);
      const y = TY + row * TRH;
      for (let k = 0; k < 4; k++) {
        const sx = x + k * 4.6 + j(0.8);
        d += `M${sx.toFixed(1)} ${(y - 6.5 + j(1)).toFixed(1)}L${(sx + j(1.4)).toFixed(1)} ${(y + 6.5 + j(1)).toFixed(1)}`;
      }
      d += `M${(x - 3 + j(1)).toFixed(1)} ${(y + 4 + j(1.5)).toFixed(1)}L${(x + 17 + j(1)).toFixed(1)} ${(y - 4 + j(1.5)).toFixed(1)}`;
    }
    return d;
  });
})();

/** The thousand code items as a ruled pad tallied in pencil, two hundred gates of five, and the count and its precision at the foot, the precision ringed. Run again tallies it afresh. */
export function TallyPad() {
  const said = story.sections["what-i-took-with-me"].paragraphs?.[0] ?? "";
  const count = scenes.items.phrase.split(" ")[0];
  const precision = said.match(/(\d+%) QA precision/)?.[1];
  if (!precision) throw new Error('Role story "joveen": What I took with me no longer gives its QA precision');
  const fy = TY + T_ROWS * TRH + 22;
  return (
    <CalmOnly>
      <figure className="ty" data-asm="picture" data-picture="">
        <div className="ty__obj" data-replay="" role="img" aria-label={`${scenes.items.phrase}, ${precision} QA precision`}>
          <svg className="ty__art" viewBox="-30 -20 420 600" aria-hidden="true" focusable="false">
            <g>
              <rect x="6" y="10" width="340" height="536" className="ty__cast" filter="url(#pl-soft)" />
              <rect width="340" height="536" fill="#f8f6ef" />
              <rect width="340" height="536" filter="url(#pl-grain)" opacity=".22" />
              <g stroke="#8fa7c4" strokeWidth=".6" strokeOpacity=".55">
                {Array.from({ length: 26 }, (_, k) => (
                  <path key={k} d={`M14 ${TY - 6 + k * TRH}H326`} />
                ))}
              </g>
              <path d="M40 0V536" stroke="#d98585" strokeWidth=".8" strokeOpacity=".8" />
              <rect width="340" height="12" fill="#3a3b40" />
              <path d="M0 12.5H340" stroke="#000" strokeOpacity=".3" />
              <g fill="none" stroke="#3b3a37" strokeWidth="1.15" strokeLinecap="round" opacity=".88" filter="url(#pl-ink)">
                {tallyRows.map((d, row) => (
                  <path key={row} className="ty__row" d={d} style={style({ "--i": row })} />
                ))}
              </g>
              <g className="ty__words">
                <text x={TX - 2} y={fy + 24}>
                  {count}
                </text>
                <text x={TX + 150} y={fy + 24} className="ty__pc">
                  {precision}
                </text>
              </g>
              <path
                className="ty__ring"
                d={`M${TX + 196} ${fy + 4}C${TX + 184} ${fy - 4} ${TX + 140} ${fy - 2} ${TX + 138} ${fy + 16}C${TX + 136} ${fy + 36} ${TX + 196} ${fy + 38} ${TX + 206} ${fy + 20}C${TX + 212} ${fy + 8} ${TX + 196} ${fy - 2} ${TX + 180} ${fy - 1}`}
                fill="none"
                stroke="#b3261e"
                strokeWidth="2"
                strokeLinecap="round"
                filter="url(#pl-ink)"
              />
            </g>
          </svg>
        </div>
        <TallyAgain className="ty__again" label={`${simulationCopy.again}: ${precision} QA precision`} ms={2600} />
      </figure>
    </CalmOnly>
  );
}
