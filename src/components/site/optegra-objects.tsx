import type { CSSProperties } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { PassStill } from "@/components/parts/staff-pass";
import { TrialLens } from "@/components/site/deferred-objects";
import { MeasureRules } from "@/components/site/joveen-objects";
import { PlotterDefs } from "@/components/site/plotter-parts";
import { PassesAgain, RailAgain, SplitAgain } from "@/components/site/story-deferred";
import { GLASS, LEVER, lensArt } from "@/components/site/trial-lens-parts";
import { lensRates } from "@/components/site/work";
import { roleStories } from "@/content/stretch/role-stories";
import { simulationCopy } from "@/content/stretch/simulation-copy";
import { passHang, passRecords } from "@/content/stretch/staff-pass";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * Optegra's Role story under the calm variant (calm climb, board 7, run 39), in the same parts as Joveen's: the homepage's
 * trial lens over the June 2024 print at the opening, the role as its two staff passes laid one on the other, each
 * decision beside its object (the ticket rail, the split test being set up), What changed on the steel rules Joveen's
 * page measures with, and What I took with me set large, with no object. Every object is drawn on the server and built
 * by the scroll, both ways, from --a (`data-asm="picture"`); Run again runs it once more from its own clock
 * (story-replay.tsx). Without script or with reduced motion each rests finished. Styles in optegra-objects.css; only
 * under the variant.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const story = roleStories.optegra;
const { vitals } = workPictures.optegra;
const home = story.figures?.["the-role"]?.kind === "screens" ? story.figures["the-role"].images[0] : undefined;
const amd = story.figures?.decisions?.kind === "screens" ? story.figures.decisions.images[0] : undefined;
const [scope, test] = story.sections.decisions.points ?? [];
const lead = (point: typeof scope) => point?.lead.replace(/\.$/, "") ?? "";

/* ---- The opening: the homepage's trial lens over its print, whole ---- */

/** The opening's trial lens: the homepage's own, over the June 2024 print, its lever between Before and After. */
export function StoryLens() {
  if (!home) return null;
  return (
    <CalmOnly>
      <div className="story-tl" data-engine="" data-picture="">
        <PlotterDefs />
        <TrialLens photo={home.src} described={home.alt} subject={passRecords.optegra.short} name={vitals.title} rates={lensRates} lever={LEVER} glass={GLASS} art={lensArt} />
      </div>
    </CalmOnly>
  );
}

/* ---- The role: two staff passes, one laid on the other ---- */

/**
 * The two passes the role was worked under, printed as the homepage prints a staff pass: Kensington Medical's from
 * September 2021, in plain ink on white (its own colours are not in the repository), and Optegra's from October 2022,
 * in its teal, laid over it. Each prints only the month it began, which is all the story says of each.
 */
const PASSES = [
  {
    id: "kensington",
    record: { ...passRecords.optegra, short: "Kensington Medical", lanyard: "#2b2b2d" },
    panel: { field: "#ffffff", ink: "#141416" },
    dates: "Sep 2021",
    className: "ps__pass--plain",
  },
  { id: "optegra-pass", record: passRecords.optegra, panel: story.panel, dates: "Oct 2022", className: "" },
] as const;

export function Passes() {
  const said = story.sections["the-role"].paragraphs?.[0] ?? "";
  return (
    <CalmOnly>
      <figure className="ps" data-asm="picture" data-picture="">
        <div className="ps__obj" data-replay="" role="img" aria-label={said.slice(0, said.indexOf(", I did"))}>
          {PASSES.map(({ id, record, panel, dates, className }, index) => (
            <span key={id} className={`ps__at ps__at--${index}`} style={style({ "--i": index })}>
              <PassStill id={id} record={record} hang={{ ...passHang.optegra, tilt: 0 }} role={story.role} dates={dates} panel={panel} className={className} />
            </span>
          ))}
        </div>
        <PassesAgain className="ps__again" label={`${simulationCopy.again}: ${PASSES.map(({ record }) => record.short).join(", ")}`} ms={2200} />
      </figure>
    </CalmOnly>
  );
}

/* ---- Scope the fix so it can be built: tickets on a steel rail ---- */

const TICKETS = 5;
/** A small, fixed jitter, so each ticket hangs and is ruled by a hand, the same on the server and in every browser. */
const lean = [-1.6, 0.9, -0.5, 1.4, -1.1];
const RULED = [5, 4, 5, 3, 4];

/** A ticket's paper: ruled, its foot torn, two boxes at the foot to tick. */
function TicketPaper({ i }: { i: number }) {
  const foot = Array.from({ length: 12 }, (_, k) => `L${(k + 1) * 10 - 5} ${k % 2 ? 232 : 228}`).join("");
  return (
    <svg className="rl__paper" viewBox="0 0 120 236" aria-hidden="true" focusable="false">
      <path d={`M0 0H120V230${foot}L0 230Z`} fill="#fbfaf4" />
      <path d={`M0 0H120V230${foot}L0 230Z`} fill="#000" filter="url(#pl-fibre)" opacity=".16" />
      {/* Tucked under the rail: the top is in its shadow. */}
      <rect width="120" height="22" fill="url(#rl-tuck)" />
      {Array.from({ length: 9 }, (_, k) => (
        <path key={k} d={`M10 ${44 + k * 15}H110`} stroke="#9fbfd8" strokeWidth=".7" />
      ))}
      <path d="M22 30V214" stroke="#d98378" strokeWidth=".7" />
      <g fill="none" stroke="#5d5a54" strokeWidth="1.5" strokeLinecap="round" filter="url(#pl-ink)" opacity=".85">
        {Array.from({ length: RULED[i] ?? 4 }, (_, k) => {
          const w = 46 + ((i * 37 + k * 23) % 40);
          return <path key={k} d={`M28 ${41 + k * 15}q${w * 0.3} -2 ${w * 0.55} 0t${w * 0.45} -.5`} />;
        })}
      </g>
      <rect x="24" y="190" width="18" height="18" fill="none" stroke="#3b3934" strokeWidth="1.2" />
      <rect x="78" y="190" width="18" height="18" fill="none" stroke="#3b3934" strokeWidth="1.2" />
    </svg>
  );
}

/** A tick, in pencil, drawn into its box from left to right. */
function Tick({ box }: { box: 0 | 1 }) {
  return (
    <svg className={`rl__tick rl__tick--${box}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 13l5.5 5.5L21 4" fill="none" stroke="#1f1e1b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" filter="url(#pl-ink)" />
    </svg>
  );
}

/**
 * The fixes scoped and ticketed, as a kitchen's ticket rail: a steel channel screwed to the wall, its balls holding each
 * ticket by the top. The tickets slide in along the rail from its end, one at a time, each ruled and written; then each
 * is built and its first box ticked, in turn, then measured and its second.
 */
export function TicketRail() {
  return (
    <CalmOnly>
      <figure className="rl" data-asm="picture" data-picture="">
        <div className="rl__obj" data-replay="" role="img" aria-label={scope?.text ?? ""}>
          <svg className="rl__defs" width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="rl-tuck" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".32" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="rl-steel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fbfcfd" />
                <stop offset=".22" stopColor="#dfe2e6" />
                <stop offset=".5" stopColor="#b9bdc3" />
                <stop offset=".62" stopColor="#8d9298" />
                <stop offset=".8" stopColor="#c8ccd1" />
                <stop offset="1" stopColor="#6f747a" />
              </linearGradient>
              <radialGradient id="rl-ball" cx=".35" cy=".3" r=".8">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".35" stopColor="#c9ccd0" />
                <stop offset="1" stopColor="#4b4f55" />
              </radialGradient>
              <radialGradient id="rl-screw" cx=".36" cy=".32" r=".75">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".3" stopColor="#d9dbde" />
                <stop offset="1" stopColor="#5b5f65" />
              </radialGradient>
            </defs>
          </svg>
          <div className="rl__row">
            {Array.from({ length: TICKETS }, (_, i) => (
              <span key={i} className="rl__t" style={style({ "--i": i, "--lean": `${lean[i]}deg` })}>
                <TicketPaper i={i} />
                <Tick box={0} />
                <Tick box={1} />
              </span>
            ))}
          </div>
          <svg className="rl__rail" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <rect x="2" y="4" width="996" height="30" rx="5" fill="url(#rl-steel)" />
            <rect x="2" y="4" width="996" height="30" rx="5" fill="#000" filter="url(#pl-grain)" opacity=".08" />
            <path d="M8 27H992" stroke="#3a3e43" strokeWidth="2.2" />
            <path d="M8 29.4H992" stroke="#fff" strokeOpacity=".6" strokeWidth="1" />
            <path d="M8 6H992" stroke="#fff" strokeWidth="1.2" />
          </svg>
          <span className="rl__balls" aria-hidden="true">
            {Array.from({ length: TICKETS }, (_, i) => (
              <i key={i} style={style({ "--i": i })} />
            ))}
          </span>
          <span className="rl__screw rl__screw--l" aria-hidden="true" />
          <span className="rl__screw rl__screw--r" aria-hidden="true" />
        </div>
        <RailAgain className="rl__again" label={`${simulationCopy.again}: ${lead(scope)}`} ms={4200} />
      </figure>
    </CalmOnly>
  );
}

/* ---- Test, then build: the split test set up ---- */

/**
 * A split test being set up, and nothing more: the story doesn't say what was tested or which won. Two prints of the
 * dry AMD page in June 2024 laid side by side under one light, a pencilled line that splits in two, one arrow to each;
 * a pencil put down beside them; and the build pile beside them, the next tickets squared up, waiting on the result.
 */
export function SplitTest() {
  if (!amd) return null;
  return (
    <CalmOnly>
      <figure className="sp" data-asm="picture" data-picture="">
        <div className="sp__obj" data-replay="" role="img" aria-label={`${test?.text ?? ""} ${amd.alt}`}>
          <i className="sp__light" aria-hidden="true" />
          <svg className="sp__fork" viewBox="0 0 400 70" aria-hidden="true" focusable="false">
            <g fill="none" stroke="#4a4842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" filter="url(#pl-ink)">
              <path d="M200 4V24C200 34 192 38 170 40L84 46Q70 47 68 58" />
              <path d="M200 24C200 34 208 38 230 40L316 46Q330 47 332 58" />
              <path d="M61 52L68 62L75 51M325 51L332 62L339 52" />
            </g>
          </svg>
          {[0, 1].map((side) => (
            <span key={side} className={`sp__print sp__print--${side}`} style={style({ "--i": side })}>
              <span className="sp__photo" style={{ backgroundImage: `url(${amd.src})` }} />
            </span>
          ))}
          <svg className="sp__pencil" viewBox="0 0 300 22" aria-hidden="true" focusable="false">
            <path d="M40 3H262V19H40Z" fill="#e3a72a" />
            <path d="M40 3H262V8.5H40Z" fill="#f4c757" />
            <path d="M40 14H262V19H40Z" fill="#b67d14" />
            <path d="M40 8.5H262M40 14H262" stroke="#8e5f0c" strokeOpacity=".45" strokeWidth=".6" />
            <path d="M262 3H286V19H262Z" fill="#c9ccd0" />
            <path d="M262 3H286V7H262Z" fill="#f1f2f4" />
            <path d="M266 3V19M271 3V19M276 3V19M281 3V19" stroke="#8a8f95" strokeWidth=".8" />
            <path d="M286 3H296Q299 3 299 6V16Q299 19 296 19H286Z" fill="#d9767a" />
            <path d="M40 3L6 11L40 19Z" fill="#e8cfa4" />
            <path d="M40 3L6 11L40 8.5Z" fill="#f4e3c4" />
            <path d="M14 9.1L6 11L14 12.9Z" fill="#2d2c2a" />
          </svg>
          <span className="sp__pile" aria-hidden="true">
            {[0, 1, 2, 3].map((k) => (
              <i key={k} />
            ))}
          </span>
        </div>
        <SplitAgain className="sp__again" label={`${simulationCopy.again}: ${lead(test)}`} ms={3400} />
      </figure>
    </CalmOnly>
  );
}

/* ---- What changed: the pass rate on a rule in per cent, the two changes from 100 ---- */

function scaleRows() {
  const figure = story.figures?.["what-changed"];
  if (figure?.kind !== "scale") throw new Error('Role story "optegra": its what-changed figure should be a scale');
  return figure.rows;
}
const [rate, p95, conversion] = scaleRows();

/** What changed, on Joveen's instrument: the Core Web Vitals pass rate on a rule in per cent, and p95 page load and consultation conversion as two slides on one rule drawn from 100. */
export function OptegraRules() {
  const said = p95.description ?? "";
  return (
    <MeasureRules
      own={[{ row: rate, max: 100, every: 2, big: 10, labels: [0, 50, 100] }]}
      changes={[p95, conversion].map(({ what, after }) => ({ what, label: after.label, amount: after.amount }))}
      said={said.slice(said.indexOf(". ") + 2)}
      again={`${simulationCopy.again}: ${rate.what}`}
    />
  );
}
