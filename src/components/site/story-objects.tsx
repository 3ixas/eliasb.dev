import { CalmOnly } from "@/components/parts/calm-only";
import { RunAgain, BnpEngine } from "@/components/site/bnp-engine";
import { PlotterSheet } from "@/components/site/deferred-objects";
import { FlagSwitch } from "@/components/site/story-deferred";
import { PlotterDefs, sheetArt } from "@/components/site/plotter-parts";
import { columnImageSizes } from "@/components/site/story-parts";
import { ZoomableImage } from "@/components/site/zoomable-image";
import { SIM, simulate } from "@/components/site/simulation-model";
import { howIWork } from "@/content/stretch/how-i-work";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * BNP Paribas's Role story under the calm variant (calm climb, board 6 "Take it apart", run 35): the homepage's plotter
 * sheet at the opening, the role as a strip torn from it, and the flag as a switch on a steel plate beside the strip it
 * switches. Only under the variant; `main`'s page hides them all (role-story-objects.css) and shows its own scenes.
 */

/** The opening's plotter sheet: the homepage's own, whole on its clip from the first frame, and Run again under it. */
export function StorySheet() {
  return (
    <CalmOnly>
      <BnpEngine>
        <div className="story-sheet" data-engine="" data-picture="">
          <PlotterDefs />
          <div className="story-sheet__paper">
            <PlotterSheet
              description={workPictures.bnp.simulation.description}
              art={sheetArt}
              still
            />
          </div>
          <div className="story-sheet__again">
            <RunAgain />
          </div>
        </div>
      </BnpEngine>
    </CalmOnly>
  );
}

/* ---- The role: a strip torn from the sheet ---- */

/** The strip in the sheet's millimetres, drawn at 2.6 units a millimetre. */
const W = 230;
const H = 115;
const MM = 2.6;
const X0 = 26;
const X1 = 220;
const LANES = [
  { y0: 12, y1: 46 },
  { y0: 54, y1: 88 },
] as const;
const TICKS = 70;
/** Its torn outline: no edge quite square. */
const OUTLINE = `M1.5 3.2L${W - 2.4} .6L${W} ${H - 1.6}L.6 ${H}Z`;

/** One walk through a lane, every `every` steps, in millimetres to a tenth. */
function trace(
  walk: readonly number[],
  lane: (typeof LANES)[number],
  every: number,
) {
  const y = (height: number) =>
    lane.y0 +
    Math.min(1, Math.max(0, height / SIM.height)) * (lane.y1 - lane.y0);
  let d = "";
  for (let step = 0; step <= SIM.steps; step += every)
    d += `${step ? "L" : "M"}${(X0 + ((X1 - X0) * step) / SIM.steps).toFixed(1)} ${y(walk[step]).toFixed(1)}`;
  return d;
}

const run = simulate(SIM.seed, 40);
/** The same run in each lane: the faint walks as one stroke, and the three that show its spread over them. */
const lanes = LANES.map((lane) => ({
  faint: run.walks.map((walk) => trace(walk, lane, 4)).join(""),
  bold: run.featured.map((walk) => trace(run.walks[walk], lane, 2)),
}));
const ticks = Array.from(
  { length: TICKS },
  (_, k) => `M${(X0 + 1 + k * 1.9).toFixed(1)} 95V${k % 10 === 0 ? 101 : 98.6}`,
).join("");

function Strip({
  layer,
  children,
}: {
  layer: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      className={`rs__${layer}`}
      viewBox={`0 0 ${W * MM} ${H * MM}`}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={`scale(${MM})`}>{children}</g>
    </svg>
  );
}

/**
 * The role, as the sheet's own paths: the same run plotted in two lanes, CPU and GPU, for the engines that run on both,
 * and under them a tick for each of the codebase's projects, around 70. The scroll lays the strip down and draws the paths
 * and the ticks across, both ways (`data-asm`, role-story-objects.css); without script or with reduced motion it rests drawn.
 */
export function RoleStrip() {
  const [cpu, gpu] = roleStoryScenes["bnp-paribas"].runs.paths;
  const story =
    roleStories["bnp-paribas"].sections["the-role"].paragraphs?.[0] ?? "";
  const projects = story.match(/around 70 projects/)?.[0];
  return (
    <figure
      className="rs"
      data-asm="picture"
      data-picture=""
      role="img"
      aria-label={`${cpu}, ${gpu}${projects ? `, ${projects}` : ""}`}
    >
      <div className="rs__strip">
        <Strip layer="paper">
          <path d={OUTLINE} fill="#f7f5ee" />
          <path d={OUTLINE} filter="url(#pl-grain)" opacity=".26" />
          <path d={OUTLINE} filter="url(#pl-fibre)" opacity=".1" />
          <clipPath id="rs-cut">
            <path d={OUTLINE} />
          </clipPath>
          <g clipPath="url(#rs-cut)">
            <rect
              x="-2"
              y="-2"
              width={W + 4}
              height={H + 4}
              fill="url(#pl-grid)"
            />
            <rect
              x="-2"
              y="-2"
              width={W + 4}
              height={H + 4}
              fill="url(#pl-grid25)"
            />
          </g>
          <path
            d={`M1.5 3.4L${W - 2.4} .8`}
            stroke="#fff"
            strokeOpacity=".85"
            strokeWidth=".5"
          />
          <g fill="none" stroke="#0b6a45" strokeOpacity=".8" strokeWidth=".4">
            <path
              d={`M${X0} ${LANES[0].y1 + 2}H${X1}M${X0} ${LANES[1].y1 + 2}H${X1}M${X0} ${LANES[0].y0 - 2}V${LANES[1].y1 + 2}`}
            />
          </g>
        </Strip>
        <Strip layer="ink">
          {lanes.map((lane, index) => (
            <g
              key={index}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path
                d={lane.faint}
                stroke="#007a4c"
                strokeOpacity=".16"
                strokeWidth=".45"
              />
              {lane.bold.map((d) => (
                <path
                  key={d}
                  d={d}
                  stroke="#06603c"
                  strokeOpacity=".9"
                  strokeWidth=".95"
                />
              ))}
            </g>
          ))}
        </Strip>
        <Strip layer="ticks">
          <path d={ticks} fill="none" stroke="#0b6a45" strokeWidth=".55" />
        </Strip>
        <span className="rs__lab rs__lab--cpu" aria-hidden="true">
          {cpu}
        </span>
        <span className="rs__lab rs__lab--gpu" aria-hidden="true">
          {gpu}
        </span>
        {projects && (
          <span className="rs__lab rs__lab--count" aria-hidden="true">
            {projects}
          </span>
        )}
      </div>
    </figure>
  );
}

/* ---- The flag ---- */

/** The flag beside Decisions: its switch on a steel plate, off by default, beside a strip with both paths drawn on it. */
export function FlagObject() {
  const flag = roleStories["bnp-paribas"].figures?.decisions;
  if (flag?.kind !== "flag")
    throw new Error(
      'Role story "bnp-paribas": its decisions figure should be a flag',
    );
  return (
    <CalmOnly>
      <figure className="fs" data-asm="picture" data-picture="">
        <FlagSwitch
          live={flag.live}
          toggled={flag.toggled}
          state={flag.state}
          on={roleStoryScenes["bnp-paribas"].flagOn}
          said={howIWork.flag.said}
        />
        <figcaption className="fs__cap">{flag.caption}</figcaption>
      </figure>
    </CalmOnly>
  );
}

/**
 * The Take Ownership certificate as a print held to the ground by one drawing pin, its lower corners lifting off, under
 * the homepage's light (board 6, run 37). The print is the site's zoomable image: pressing it opens it large in place
 * and back, Escape too. Scroll lays the print and then the pin (`data-asm="picture"`); reduced motion rests it.
 */
export function TakenPrint() {
  const certificate = roleStories["bnp-paribas"].figures?.["what-i-took-with-me"];
  if (certificate?.kind !== "certificate") throw new Error('Role story "bnp-paribas": what I took with me should be a certificate');
  return (
    <CalmOnly>
      <figure className="tp" data-asm="picture" data-picture="">
        <div className="tp__obj">
          <div className="tp__paper">
            <ZoomableImage src={certificate.src} alt={certificate.alt} width={certificate.width} height={certificate.height} sizes={columnImageSizes} />
          </div>
          <svg className="tp__pin" viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="tp-pin" cx=".36" cy=".32" r=".75">
                <stop offset="0" stopColor="#5fd3a1" />
                <stop offset=".45" stopColor="#0f8a5c" />
                <stop offset="1" stopColor="#024a30" />
              </radialGradient>
            </defs>
            <ellipse cx="7" cy="9" rx="9" ry="6" fill="#000" opacity=".35" filter="url(#pl-soft)" />
            <path d="M2 3L12 15" stroke="#000" strokeOpacity=".3" strokeWidth="1.4" filter="url(#pl-soft)" />
            <circle r="9.5" fill="url(#tp-pin)" />
            <circle r="9.5" fill="none" stroke="#023322" strokeWidth=".6" />
            <ellipse cx="-3.4" cy="-3.8" rx="3.4" ry="2.4" fill="#fff" opacity=".75" transform="rotate(-30 -3.4 -3.8)" />
          </svg>
        </div>
        <figcaption className="tp__cap">{certificate.caption}</figcaption>
      </figure>
    </CalmOnly>
  );
}
