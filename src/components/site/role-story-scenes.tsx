import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { MeasureSide } from "@/components/parts/measure";
import { OnView } from "@/components/parts/on-view";
import { OUT } from "@/components/parts/panel";
import { Turnable } from "@/components/parts/turnable";
import { FlagLanes } from "@/components/site/flag-lanes";
import { hostLabel } from "@/components/site/host-label";
import { SimulationPlot } from "@/components/site/simulation-plot";
import { SiteLink } from "@/components/site/site-link";
import { HoldSix } from "@/components/site/story-finds";
import { StoryImage } from "@/components/site/story-parts";
import { Iris, Lens } from "@/components/site/work-dials";
import { howIWork } from "@/content/stretch/how-i-work";
import { siteCopy } from "@/content/stretch/site-copy";
import { roleStories } from "@/content/stretch/role-stories";
import { roleStoryCopy, type RoleStoryFigure, type RoleStorySectionKey } from "@/content/stretch/role-story";
import { OPTEGRA_MONTHS, roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { simulationCopy } from "@/content/stretch/simulation-copy";
import { workPictures } from "@/content/stretch/work-pictures";

/*
 * The Role stories' drawn scenes (DESIGN.md "Long-form pages"; Take D 7), from the prototypes (take-d/bnp.html,
 * stories/final/joveen.html and optegra.html): full-width or offset fields between the prose, each assembling as it
 * arrives (ScrollAssembly: --a on the field, `data-asm="picture"`; under the calm climb's variant 3 the field takes the
 * --a of its block, role-story.tsx), its caption beneath. One field on each page holds an
 * object that turns it over (Turnable): BNP Paribas's data file, the seventh find, and Joveen's bag and Optegra's eye
 * chart, the pages' own, which the visit never counts. Every amount is the story's own (role-stories.ts). Styles are in
 * role-story.css.
 */

type Placement = "full" | "right" | "left";
const at = (vars: Record<string, string | number>) => vars as CSSProperties;

/** A scene: its field, drawn in the employer's colours, and its caption. */
function Scene({ place, kind, field, caption, children, ...rest }: { place: Placement; kind: string; field: string; caption?: ReactNode; children: ReactNode } & Record<`aria-${string}`, string>) {
  return (
    <figure className={`essay__scene essay__scene--${place} scene--${kind}`} {...rest}>
      <div className={`field field--${field}`} data-asm="picture" data-drift="">
        {children}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** A link to a page beyond the site, saying where it opens. */
function Source({ href, label }: { href: string; label: string }) {
  return (
    <SiteLink className="scene__source" href={href}>
      {label}
      {" "}
      <span aria-hidden="true">{OUT}</span>
      <span className="sr-only"> {siteCopy.newTab(hostLabel(href))}</span>
    </SiteLink>
  );
}

const figure = <K extends RoleStoryFigure["kind"]>(slug: keyof typeof roleStories, key: RoleStorySectionKey, kind: K) => {
  const found = roleStories[slug].figures?.[key];
  if (found?.kind !== kind) throw new Error(`Role story "${slug}": its ${key} figure should be a ${kind}`);
  return found as Extract<RoleStoryFigure, { kind: K }>;
};

/* ---- BNP Paribas ---- */

/** The commodity loader, drawn: ten file types, records linked to each other, and one orphan caught on load. */
const recordsAt = [20, 60, 100, 140, 180, 220, 260, 300, 340, 380].flatMap((x, index) => (index % 2 ? [[x, 45], [x, 100]] : [[x, 20], [x, 70]]));
const links =
  "M20 20 60 45M20 70 60 45M20 70 60 100M60 100 100 70M100 20 140 45M100 70 140 100M140 45 180 20M140 100 180 70M180 20 220 45M180 70 220 100M220 45 260 20M220 100 260 70M260 20 300 45M260 70 300 100M300 45 340 20M300 100 340 70M340 20 380 45M340 70 380 100";

function LoaderBack() {
  const { heading, labels, description } = roleStoryScenes["bnp-paribas"].back;
  return (
    <>
      <p className="under__h">{heading}</p>
      <div className="ud ud-load" role="img" aria-label={description}>
        <div className="ud-load__files" aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
        <svg className="ud-load__links" viewBox="0 0 400 130" aria-hidden="true" focusable="false">
          <path className="ud-load__lines" d={links} />
          <g className="ud-load__recs">
            {recordsAt.map(([cx, cy]) => (
              <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="5" />
            ))}
          </g>
          <circle className="ud-load__orphan" cx="262" cy="116" r="5" />
          <circle className="ud-load__catch" cx="262" cy="116" r="12" />
        </svg>
      </div>
      <dl>
        {labels.map(([term, words]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{words}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** The simulation, under The role: the paths, and the data file that turns it over to the loader beneath. */
export function SimulationScene() {
  const { title, caption, description } = simulationCopy;
  return (
    <figure className="essay__scene essay__scene--full scene--sim" aria-labelledby="sim-title" aria-describedby="sim-description">
      <Turnable
        className="field field--bnp"
        under="loader"
        object="file"
        names={roleStoryScenes["bnp-paribas"].object}
        ms={1000}
        handle={at({ "--r": "10deg" })}
        front={
          <div className="sim">
            <h3 id="sim-title" className="sim__title">
              {title}
            </h3>
            <SimulationPlot />
            <p id="sim-description" hidden>
              {description}
            </p>
          </div>
        }
        back={<LoaderBack />}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** The flag, beside Decisions: today's path, and the new one behind its switch, off; switched, it reads what Ship it's flag reads (D2, S10). */
export function FlagScene() {
  const flag = figure("bnp-paribas", "decisions", "flag");
  return (
    <Scene place="right" kind="flag" field="bnp" caption={flag.caption}>
      <FlagLanes live={flag.live} toggled={flag.toggled} state={flag.state} on={roleStoryScenes["bnp-paribas"].flagOn} said={howIWork.flag.said} />
    </Scene>
  );
}

/**
 * Six months, beside What changed: hold them; then the pricer and the data load, each in its own unit, both sides to
 * one scale, named as the homepage names them. The data load carries when the competition was won.
 */
export function SixScene() {
  const scale = figure("bnp-paribas", "what-changed", "scale");
  const [six] = roleStories["bnp-paribas"].evidence.filter(({ value }) => value === "6 months");
  return (
    <Scene place="left" kind="six" field="bnp" caption={scale.caption}>
      <HoldSix value={six.value} label={six.label} />
      <OnView>
        <div className="units">
        {scale.rows.map((row, index) => {
          const named = workPictures.bnp.comparisons[index];
          return (
            <div key={row.what} className="unit">
              <p className="unit__title">
                {row.what}
                {index === 1 && " "}
                {index === 1 && <small className="unit__when">{roleStoryScenes["bnp-paribas"].won}</small>}
              </p>
              {(["before", "after"] as const).map((side) => (
                <div key={side} className="unit__row" data-side={side}>
                  <p className="unit__top">
                    <span>{named[side].name}</span> <b>{row[side].label}</b>
                  </p>
                  <MeasureSide measure={row} side={side} />
                </div>
              ))}
            </div>
          );
        })}
        </div>
      </OnView>
    </Scene>
  );
}

/** The award's certificate, beside What I took with me: laid on its mat, opening large. */
export function CertificateScene() {
  const certificate = figure("bnp-paribas", "what-i-took-with-me", "certificate");
  return (
    <div className="essay__scene essay__scene--right scene--cert" data-asm="picture">
      <StoryImage id={certificate.id} src={certificate.src} alt={certificate.alt} width={certificate.width} height={certificate.height} caption={certificate.caption} mat />
    </div>
  );
}

/* ---- Joveen ---- */

/** The bag's back: the four decisions by their leads, each drawn, marked Illustrative. */
function ShopBack() {
  const { mark, description } = roleStoryScenes.joveen.back;
  const leads = (roleStories.joveen.sections.decisions.points ?? []).map(({ lead }) => lead);
  const drawings: ReactNode[] = [
    <div key="cards" className="ud-shop__cards">
      {Array.from({ length: 6 }, (_, index) => (
        <i key={index} style={at({ "--n": Math.max(0, index - 2) })} />
      ))}
    </div>,
    <div key="mods" className="ud-shop__mods">
      {Array.from({ length: 8 }, (_, index) => (
        <i key={index} style={at({ "--m": index })} />
      ))}
    </div>,
    <div key="devs" className="ud-shop__devs">
      {["phone", "", "phone", "tab", "", "phone"].map((device, index) => (
        <i key={index} data-device={device || undefined} />
      ))}
    </div>,
    <svg key="tree" className="ud-shop__tree" viewBox="0 0 240 60" preserveAspectRatio="xMidYMid meet" focusable="false">
      <path className="ud-shop__branches" d="M120 8 L40 30 M120 8 L200 30 M40 30 L16 54 M40 30 L40 54 M40 30 L64 54 M200 30 L176 54 M200 30 L200 54 M200 30 L224 54 M120 30 L94 54 M120 30 L146 54" />
      <path className="ud-shop__path" d="M120 8 L120 30 L120 54" />
      <g className="ud-shop__nodes">
        {[
          [120, 8, 4],
          [40, 30, 3.5],
          [120, 30, 3.5],
          [200, 30, 3.5],
          ...[16, 40, 64, 94, 146, 176, 200, 224].map((cx) => [cx, 54, 3]),
        ].map(([cx, cy, r]) => (
          <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <circle className="ud-shop__leaf" cx="120" cy="54" r="4.5" />
    </svg>,
  ];
  return (
    <>
      <div className="ud ud-shop" role="img" aria-label={description}>
        {leads.map((lead, index) => (
          <div key={lead} className="ud-shop__row" aria-hidden="true">
            <span>{lead}</span>
            {drawings[index]}
          </div>
        ))}
      </div>
      <p className="under__mark" aria-hidden="true">
        {mark}
      </p>
    </>
  );
}

/** The shop, under The role: built from the floor up, its pages on top; its bag turns it over. */
export function ShopScene() {
  const screens = figure("joveen", "the-role", "screens");
  const [desktop, phone] = screens.images;
  return (
    <figure className="essay__scene essay__scene--full scene--shop">
      <Turnable
        className="field field--joveen"
        under="shop"
        object="bag"
        names={roleStoryScenes.joveen.object}
        ms={1000}
        handle={at({ "--r": "8deg" })}
        front={
          <>
            <div className="strata" aria-hidden="true">
              {[...roleStoryScenes.joveen.strata].reverse().map((stratum, index) => (
                <span key={stratum} className="stratum" style={at({ "--s": 2 - index })}>
                  <span>{stratum}</span>
                </span>
              ))}
            </div>
            <Image className="shop__desk" src={desktop.src} alt={desktop.alt} width={desktop.width} height={desktop.height} sizes="(max-width: 1024px) 60vw, 760px" />
            {phone && <Image className="shop__phone" src={phone.src} alt={phone.alt} width={phone.width} height={phone.height} sizes="(max-width: 1024px) 18vw, 220px" />}
          </>
        }
        back={<ShopBack />}
      />
      <figcaption>
        <Source href={screens.source.href} label={screens.source.label} />
      </figcaption>
    </figure>
  );
}

/** A row's words: before, or after with its value. */
const Key = ({ side, value }: { side: "before" | "after"; value?: string }) => (
  <span className="unit__key">
    {roleStoryCopy[side]}
    {value && <b>{value}</b>}
  </span>
);

/**
 * The front end's two results, after Decisions: the same page painting a frame for each tenth of the old load, whole by
 * the sixth after; and the phones that stayed, one for every ten, the three more in cobalt.
 */
export function FrontScene() {
  const scale = figure("joveen", "decisions", "scale");
  const [load, retention] = scale.rows;
  const { src, width, height } = figure("joveen", "the-role", "screens").images[0];
  const whole = { before: 10, after: Math.round(load.after.amount / 10) };
  const phones = { before: 10, after: Math.round(retention.after.amount / 10) };
  return (
    <Scene place="full" kind="front" field="joveen" caption={scale.caption}>
      <div className="unit unit--film" role="img" aria-label={load.description}>
        <p className="unit__title" aria-hidden="true">
          {load.what}
        </p>
        {(["before", "after"] as const).map((side) => (
          <div key={side} className="film" aria-hidden="true" style={at({ "--w": whole[side] })}>
            <Key side={side} value={side === "after" ? load.after.label : undefined} />
            <span className="film__frames">
              {Array.from({ length: 10 }, (_, frame) =>
                frame < whole[side] ? (
                  <i key={frame} style={at({ "--k": frame })}>
                    <Image src={src} alt="" width={width} height={height} sizes="120px" />
                  </i>
                ) : (
                  <i key={frame} className="is-saved" style={at({ "--k": frame })} />
                ),
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="unit unit--keep" role="img" aria-label={retention.description}>
        <p className="unit__title" aria-hidden="true">
          {retention.what}
        </p>
        {(["before", "after"] as const).map((side) => (
          <div key={side} className="keep" aria-hidden="true">
            <Key side={side} value={side === "after" ? retention.after.label : undefined} />
            <span className="keep__phones">
              {Array.from({ length: phones[side] }, (_, index) => (
                <i key={index} className={index >= phones.before ? "is-new" : undefined} style={at({ "--i": index })} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </Scene>
  );
}

/** The back end's two results, after What changed: the key API on a line ticked every 100 ms, and deploys on ten-minute dials. */
export function BackEndScene() {
  const scale = figure("joveen", "what-changed", "scale");
  const [api, deploy] = scale.rows;
  return (
    <Scene place="full" kind="back-end" field="joveen" caption={scale.caption}>
      <div className="unit unit--query" role="img" aria-label={api.description}>
        <p className="unit__title" aria-hidden="true">
          {api.what}
        </p>
        <div className="query" aria-hidden="true">
          {(["before", "after"] as const).map((side) => (
            <div key={side} className="query__lane" data-side={side} style={at({ "--ms": api[side].amount })}>
              <Key side={side} />
              <span className="query__track">
                <i />
              </span>
              <b>{api[side].label}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="unit unit--deploy" role="img" aria-label={deploy.description}>
        <p className="unit__title" aria-hidden="true">
          {deploy.what}
        </p>
        <div className="dials" aria-hidden="true">
          {(["before", "after"] as const).map((side) => (
            <div key={side} className="dials__box" data-side={side}>
              <span className="ten" data-under={deploy[side].under ? "" : undefined} style={at({ "--max": deploy[side].amount })}>
                <i />
              </span>
              <Key side={side} value={deploy[side].label} />
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

/* ---- Optegra ---- */

/** The chart's back: thirty-six months, a mark a month, keyed with the story's own phrases at their months. */
function MonthsBack() {
  const { keys, description } = roleStoryScenes.optegra.back;
  // September 2021 is month 0, so January falls on every twelfth from month 4.
  return (
    <div className="ud ud-months" role="img" aria-label={description}>
      <div className="ud-months__strip" aria-hidden="true">
        {Array.from({ length: OPTEGRA_MONTHS }, (_, month) => (
          <i key={month} data-jan={(8 + month) % 12 === 0 ? "" : undefined} data-optegra={month >= keys[1].month ? "" : undefined} style={at({ "--m": month })} />
        ))}
      </div>
      <ol className="ud-months__keys" aria-hidden="true">
        {keys.map(({ month, text }) => (
          <li key={month} style={at({ "--m": month })}>
            {text}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Optegra's homepage, under The role, as the Wayback Machine kept it: it arrives soft and a trial lens clears it. */
export function HomepageScene() {
  const screens = figure("optegra", "the-role", "screens");
  const [home] = screens.images;
  return (
    <figure className="essay__scene essay__scene--full scene--homepage">
      <Turnable
        className="field field--optegra"
        under="months"
        object="chart"
        names={roleStoryScenes.optegra.object}
        ms={950}
        handle={at({ "--x": "calc(100% - 76px)", "--y": "calc(100% - 78px)", "--r": "-6deg" })}
        front={
          <>
            <Image className="homepage__shot" src={home.src} alt={home.alt} width={home.width} height={home.height} sizes="(max-width: 1024px) 90vw, 1100px" />
            <span className="homepage__fog" aria-hidden="true">
              <Image src={home.src} alt="" width={home.width} height={home.height} sizes="(max-width: 1024px) 90vw, 1100px" />
            </span>
            <span className="homepage__lens" aria-hidden="true">
              <Lens />
            </span>
          </>
        }
        back={<MonthsBack />}
      />
      <figcaption>
        <Source href={screens.source.href} label={screens.source.label} />
      </figcaption>
    </figure>
  );
}

/** The dry AMD page, beside Decisions: the page split tests shaped. */
export function AmdScene() {
  const screens = figure("optegra", "decisions", "screens");
  const [page] = screens.images;
  return (
    <Scene place="right" kind="amd" field="optegra" caption={<Source href={screens.source.href} label={screens.source.label} />}>
      <Image className="amd__shot" src={page.src} alt={page.alt} width={page.width} height={page.height} sizes="(max-width: 1024px) 90vw, 720px" />
    </Scene>
  );
}

/**
 * The three results, after What changed, each in its own unit: the pass rate as an iris of a hundred ticks; p95 page
 * load drawn from 100; consultation conversion drawn from 100, a booking for every five.
 */
export function ResultsScene() {
  const scale = figure("optegra", "what-changed", "scale");
  const [rate, load, conversion] = scale.rows;
  const bookings = { before: 20, after: Math.round(conversion.after.amount / 5) };
  return (
    <Scene place="full" kind="results" field="optegra" caption={scale.caption}>
      <div className="unit unit--rate" role="img" aria-label={rate.description}>
        <p className="unit__title" aria-hidden="true">
          {rate.what}
        </p>
        <div className="rate" aria-hidden="true">
          <Iris was={rate.before.amount} now={rate.after.amount} />
          <p className="rate__values">
            <Key side="before" value={rate.before.label} />
            <Key side="after" value={rate.after.label} />
          </p>
        </div>
      </div>
      <div className="unit unit--lanes" role="img" aria-label={load.description}>
        <p className="unit__title" aria-hidden="true">
          {load.what}
        </p>
        <div className="lanes-100" aria-hidden="true">
          {(["before", "after"] as const).map((side) => (
            <div key={side} className="lane-100" data-side={side} style={at({ "--v": load[side].amount })}>
              <Key side={side} value={side === "after" ? load.after.label : undefined} />
              <span className="lane-100__track">
                <i />
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="unit unit--books" role="img" aria-label={conversion.description}>
        <p className="unit__title" aria-hidden="true">
          {conversion.what}
        </p>
        <div className="books" aria-hidden="true">
          {(["before", "after"] as const).map((side) => (
            <div key={side} className="books__row">
              <Key side={side} value={side === "after" ? conversion.after.label : undefined} />
              <span className="books__cards">
                {Array.from({ length: bookings[side] }, (_, index) => (
                  <i key={index} className={index >= bookings.before ? "is-new" : undefined} style={at({ "--i": index })} />
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}
