import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BaselineOnly } from "@/components/parts/baseline-only";
import { CalmOnly } from "@/components/parts/calm-only";
import { HeldScene } from "@/components/parts/held-scene";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { TitleTransition, employerPanelTransition, employerTitleTransition, titleLinkTypes } from "@/components/parts/title-transition";
import { Turnable } from "@/components/parts/turnable";
import { homeGlance } from "@/content/stretch/glance";
import { objectNames } from "@/content/stretch/finds";
import { AssemblyCells, BnpEngine, BnpSimulation, RunAgain } from "@/components/site/bnp-engine";
import { Drawn } from "@/components/site/drawn";
import { PlotterBack, PlotterDefs, sheetArt } from "@/components/site/plotter-parts";
import { FilmCurl, FilmTape, GlassWords, LightboxBack, LightboxCord, LightboxDefs, LightboxFrame, PencilRing, TapeWords } from "@/components/site/lightbox-parts";
import { Lightbox, PlotterSheet, TrialLens } from "@/components/site/deferred-objects";
import { GLASS, LEVER, lensArt, PhotoPrintBack } from "@/components/site/trial-lens-parts";
import { MeasureNote, ShipNote } from "@/components/site/habit-notes";
import { Clock, Iris, Lap, Lens } from "@/components/site/work-dials";
import { Calendar, Filmstrip } from "@/components/site/work-figures";
import { roleStories } from "@/content/stretch/role-stories";
import type { RoleStorySlug } from "@/content/stretch/role-story";
import { passRecords } from "@/content/stretch/staff-pass";
import { workObjects } from "@/content/stretch/work-picture-facts";
import { storyLink, workPictures } from "@/content/stretch/work-pictures";

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const { bnp, joveen, optegra } = workPictures;

/** The screenshots a picture shows: its Role story's own, with their descriptions. */
function screens(slug: RoleStorySlug) {
  const figure = roleStories[slug].figures?.["the-role"];
  return figure?.kind === "screens" ? figure.images : [];
}

/** A plate's name, role and dates (each kept whole); its name carries the title across to its Role story. */
function Head({ slug }: { slug: RoleStorySlug }) {
  const { role, dates } = roleStories[slug];
  const { name, share } = employerPanelTransition(slug);
  return (
    <>
      <TitleTransition name={name} share={share}>
        <h3 className="plate__name">{passRecords[slug].short}</h3>
      </TitleTransition>
      <p className="plate__meta" style={order(1)}>
        <span>{role}</span> · <span>{dates}</span>
      </p>
    </>
  );
}

function StoryLink({ slug, at }: { slug: RoleStorySlug; at?: number }) {
  return (
    <Link className="plate__link" href={`/work/${slug}`} style={at === undefined ? undefined : order(at)} transitionTypes={titleLinkTypes(employerTitleTransition(slug))}>
      {storyLink(passRecords[slug].short)}
    </Link>
  );
}

/** A comparison's two sides in one unit, `draw` drawing each. */
function Pair({ before, after, draw }: { before: { name: string; value: string }; after: { name: string; value: string }; draw: (side: "before" | "after") => ReactNode }) {
  return (
    <div className="pics__pair" aria-hidden="true">
      <div className="pics__one pics__one--soft">
        {draw("before")}
        <span>{before.name}</span> <b>{before.value}</b>
      </div>
      <div className="pics__one">
        {draw("after")}
        <span>{after.name}</span> <b>{after.value}</b>
      </div>
    </div>
  );
}

/** Under the calm variant, what a job changed, in one line that says it on its own (docs/design/DESIGN.md "Read at a glance"). */
function Result({ slug, at }: { slug: keyof typeof homeGlance.results; at: number }) {
  return (
    <CalmOnly>
      <p className="plate__result" style={order(at)}>
        {homeGlance.results[slug]}
      </p>
    </CalmOnly>
  );
}

/* ---- BNP Paribas ---- */

function BnpPlate() {
  const [pricer, load] = bnp.comparisons;
  return (
    <BnpEngine>
      <HeldScene>
        <article className="plate plate--a" id={bnp.slug}>
          {/* The papers' grain and shading, which the flag switch below uses too. */}
          <PlotterDefs />
          <BaselineOnly>
            <Turnable
              className="plate__pic plate__pic--bnp"
              under="bnp"
              engine
              object={workObjects["bnp-paribas"].find}
              names={objectNames(workObjects["bnp-paribas"].subject)}
              ms={1150}
              handle={{ "--x": "calc(50% - 30px)", "--y": "calc(100% - 64px)", "--r": "-12deg" } as CSSProperties}
              front={
                <>
                  <AssemblyCells />
                  <BnpSimulation description={bnp.simulation.description} />
                  <p className="readout-mark">{bnp.simulation.mark}</p>
                </>
              }
              between={<Drawn part="bnp-turn" />}
              back={<Drawn part="bnp" />}
            />
          </BaselineOnly>
          {/* Under the calm variant the picture is the plotter sheet, as its story's is. */}
          <CalmOnly>
            <Turnable
              className="plate__pic plate__pic--bnp plate__pic--crafted"
              under="bnp"
              engine
              object={workObjects["bnp-paribas"].find}
              names={objectNames(workObjects["bnp-paribas"].subject)}
              ms={1150}
              handle={{ "--x": "calc(50% - 30px)", "--y": "calc(100% - 64px)", "--r": "-12deg" } as CSSProperties}
              front={<PlotterSheet description={bnp.simulation.description} art={sheetArt} />}
              between={
                <div className="sheet__again" data-part="ride">
                  <RunAgain />
                </div>
              }
              back={<PlotterBack />}
            />
          </CalmOnly>
          <div className="plate__text" data-asm="0.55">
            <Head slug={bnp.slug} />
            <BaselineOnly>
              <p className="plate__line" style={order(2)}>
                <b>{bnp.figure.value}</b> {bnp.figure.label}
              </p>
            </BaselineOnly>
            <BaselineOnly>
              <div className="pics" style={order(3)}>
                <div className="pics__block" role="img" aria-label={pricer.description}>
                  <p className="unit-block__title" aria-hidden="true">
                    {pricer.title}
                  </p>
                  <Pair before={pricer.before} after={pricer.after} draw={(side) => <Calendar days={side === "before" ? 10 : 2} />} />
                </div>
                <div className="pics__block" role="img" aria-label={load.description}>
                  <p className="unit-block__title" aria-hidden="true">
                    {load.title}
                  </p>
                  <Pair before={load.before} after={load.after} draw={(side) => (side === "before" ? <Clock least={30} most={40} /> : <Clock least={3} most={5} />)} />
                </div>
              </div>
            </BaselineOnly>
            <Result slug={bnp.slug} at={3} />
            <div className="plate__links" style={order(4)}>
              <StoryLink slug={bnp.slug} />
              <RunAgain />
            </div>
          </div>
          <ShipNote />
        </article>
      </HeldScene>
    </BnpEngine>
  );
}

/* ---- Joveen ---- */

/** The page loading what it needs first: the menu, the line and its button, the picture, then each product. */
function Skeleton() {
  const products = [
    [25, 8],
    [33, 5],
    [37.5, 14],
    [50.5, 7],
    [57.5, 7.5],
  ];
  return (
    <div className="jl" aria-hidden="true">
      <i className="jl__nav" />
      <i className="jl__hero" />
      <i className="jl__line" />
      <i className="jl__cta" />
      {products.map(([left, width], k) => (
        <i key={k} className="jl__p" style={{ "--k": k, "--l": `${left}%`, "--w": `${width}%` } as CSSProperties} />
      ))}
    </div>
  );
}

/** The lightbox's parts, drawn here so its script carries none of them. */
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

function JoveenPlate() {
  const [desktop, phone] = screens(joveen.slug);
  const { latency, filmstrip } = joveen;
  return (
    <article className="plate plate--b" id={joveen.slug}>
      <Turnable
        className="plate__pic plate__pic--joveen plate__pic--crafted"
        under="joveen"
        engine
        object={workObjects.joveen.find}
        names={objectNames(workObjects.joveen.subject)}
        ms={1000}
        handle={{ "--x": "calc(100% - 80px)", "--y": "calc(100% - 78px)", "--r": "-14deg" } as CSSProperties}
        front={
          <>
            {desktop && <Image className="plate__shot" src={desktop.src} alt={desktop.alt} width={desktop.width} height={desktop.height} sizes="(max-width: 1024px) 92vw, 50vw" />}
            <Skeleton />
            {phone && <Image className="plate__shot plate__shot--phone" src={phone.src} alt={phone.alt} width={phone.width} height={phone.height} sizes="(max-width: 1024px) 24vw, 14vw" />}
            <div className="jt" role="img" aria-label={filmstrip.description}>
              <Filmstrip frames={10} whole={6} />
              <span className="jt__k calm-on" aria-hidden="true">
                {passRecords.joveen.headline.label}
              </span>
              <b className="jt__v" aria-hidden="true">
                {filmstrip.value}
              </b>
            </div>
            {/* Under the calm variant the picture is the lightbox, and the screens above are not shown. */}
            {desktop && <Lightbox description={filmstrip.description} of={passRecords.joveen.short} name={passRecords.joveen.headline.label} shot={desktop.src} art={lightboxArt} />}
          </>
        }
        back={
          <>
            <Drawn part="joveen" />
            <LightboxBack />
          </>
        }
      />
      <div className="plate__text" data-asm="0.55">
        <Head slug={joveen.slug} />
        <BaselineOnly>
          <div className="plate__unit lap-fig" style={order(2)} role="img" aria-label={latency.description}>
            <p className="unit-block__title" aria-hidden="true">
              {latency.title}
            </p>
            <Pair before={latency.before} after={latency.after} draw={(side) => <Lap ms={latency.ms[side]} />} />
          </div>
        </BaselineOnly>
        <Result slug={joveen.slug} at={2} />
        <StoryLink slug={joveen.slug} at={3} />
      </div>
    </article>
  );
}

/* ---- Optegra ---- */

/** The lever's two stops, as it speaks them: the words the pass rate's figure has. */
export const lensRates = {
  before: { rate: optegra.vitals.rate.before, words: optegra.vitals.before },
  after: { rate: optegra.vitals.rate.after, words: `${optegra.vitals.after.name} ${optegra.vitals.after.value}` },
};

function OptegraPlate() {
  const [home] = screens(optegra.slug);
  const { vitals } = optegra;
  return (
    <article className="plate plate--c" id={optegra.slug}>
      {/* The words come first: under the calm variant they stand at the picture's right, and are still read before it. */}
      <div className="plate__text" data-asm="0.55">
        <Head slug={optegra.slug} />
        <BaselineOnly>
          <div className="plate__unit iris-fig" style={order(2)} role="img" aria-label={vitals.description}>
            <Iris was={vitals.rate.before} now={vitals.rate.after} />
            <div aria-hidden="true">
              <p className="unit-block__title">{vitals.title}</p>
              <p className="iris-fig__v">
                <span>{vitals.before}</span>
                <span>
                  {vitals.after.name} <b>{vitals.after.value}</b>
                </span>
              </p>
            </div>
          </div>
        </BaselineOnly>
        <Result slug={optegra.slug} at={2} />
        <StoryLink slug={optegra.slug} at={3} />
      </div>
      <Turnable
        className="plate__pic plate__pic--optegra plate__pic--crafted"
        under="optegra"
        engine
        object={workObjects.optegra.find}
        names={objectNames(workObjects.optegra.subject)}
        ms={1300}
        handle={{ "--x": "calc(7% - 4px)", "--y": "calc(100% - 68px)", "--r": "-8deg" } as CSSProperties}
        front={
          home && (
            <>
              <Image className="plate__shot" src={home.src} alt={home.alt} width={home.width} height={home.height} sizes="(max-width: 1024px) 85vw, 42vw" />
              {/* The page arrives soft: the fog is the page itself, blurred, and a trial lens wipes it away. */}
              <span className="opt-fog" aria-hidden="true">
                <Image src={home.src} alt="" width={home.width} height={home.height} sizes="(max-width: 1024px) 85vw, 42vw" />
              </span>
              <span className="opt-lens" aria-hidden="true">
                <Lens />
              </span>
              {/* Under the calm variant the picture is the trial lens over its print, and the screen above is not shown. */}
              <TrialLens photo={home.src} described={home.alt} subject={passRecords.optegra.short} name={vitals.title} rates={lensRates} lever={LEVER} glass={GLASS} art={lensArt} />
            </>
          )
        }
        between={<Drawn part="optegra-turn" />}
        back={
          <>
            <Drawn part="optegra" />
            <PhotoPrintBack />
          </>
        }
      />
      <MeasureNote />
    </article>
  );
}

/**
 * Work (DESIGN.md "The homepage, in order" 3; Take D 4): its heading, then the staggered gallery of three pictures, each
 * lit, running the thing it is about, with a drawn back behind its object. BNP Paribas's is held while its engine runs
 * (wide, with motion). Each plate carries its employer's slug as its id. Styles are in work.css and objects.css; the
 * drawn backs load after the page is up (drawn.tsx).
 */
export function Work() {
  return (
    <section id="work" className="section gallery" aria-labelledby="work-heading">
      <div className="frame">
        <SectionHeading id="work-heading" mark={sectionMarks.work}>
          {workPictures.heading}
        </SectionHeading>
        <BnpPlate />
        <JoveenPlate />
        <OptegraPlate />
      </div>
    </section>
  );
}
