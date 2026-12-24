import { DotLine } from "@/components/parts/dot-line";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/parts/section-heading";
import { TitleTransition, employerPanelTransition, employerTitleTransition, titleLinkTypes } from "@/components/parts/title-transition";
import { Turnable } from "@/components/parts/turnable";
import { homeGlance } from "@/content/stretch/glance";
import { objectNames } from "@/content/stretch/finds";
import { BnpEngine, RunAgain } from "@/components/site/bnp-engine";
import { PlotterBack, PlotterDefs, sheetArt } from "@/components/site/plotter-parts";
import { FilmCurl, FilmTape, GlassWords, LightboxBack, LightboxCord, LightboxDefs, LightboxFrame, PencilRing, TapeWords } from "@/components/site/lightbox-parts";
import { Lightbox, PlotterSheet, TrialLens } from "@/components/site/deferred-objects";
import { GLASS, LEVER, lensArt, PhotoPrintBack } from "@/components/site/trial-lens-parts";
import { ShipNote } from "@/components/site/habit-notes";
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
        <DotLine facts={[role, dates]} />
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

/** What a job changed, in one line that says it on its own (docs/design/DESIGN.md "Read at a glance"). */
function Result({ slug, at }: { slug: keyof typeof homeGlance.results; at: number }) {
  return (
    <p className="plate__result" style={order(at)}>
      {homeGlance.results[slug]}
    </p>
  );
}

/* ---- BNP Paribas ---- */

function BnpPlate() {
  return (
    <BnpEngine>
      <article className="plate plate--a" id={bnp.slug}>
        {/* The papers' grain and shading, which the flag switch below uses too. */}
        <PlotterDefs />

        <Turnable
          className="plate__pic plate__pic--bnp plate__pic--crafted"
          under="bnp"
          names={objectNames(workObjects["bnp-paribas"].subject)}
          ms={1150}
          front={<PlotterSheet description={bnp.simulation.description} art={sheetArt} />}
          between={
            <div className="sheet__again" data-part="ride">
              <RunAgain />
            </div>
          }
          back={<PlotterBack />}
        />
        <div className="plate__text" data-asm="0.55">
          <Head slug={bnp.slug} />

          <Result slug={bnp.slug} at={3} />
          <div className="plate__links" style={order(4)}>
            <StoryLink slug={bnp.slug} />
          </div>
        </div>
        <ShipNote />
      </article>
    </BnpEngine>
  );
}

/* ---- Joveen ---- */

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
  const [desktop] = screens(joveen.slug);
  const { filmstrip } = joveen;
  return (
    <article className="plate plate--b" id={joveen.slug}>
      <Turnable
        className="plate__pic plate__pic--joveen plate__pic--crafted"
        under="joveen"
        names={objectNames(workObjects.joveen.subject)}
        ms={1000}
        front={desktop && <Lightbox description={filmstrip.description} of={passRecords.joveen.short} name={passRecords.joveen.headline.label} shot={desktop.src} art={lightboxArt} />}
        back={<LightboxBack />}
      />
      <div className="plate__text" data-asm="0.55">
        <Head slug={joveen.slug} />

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
      {/* The words come first: they stand at the picture's right, and are read before it. */}
      <div className="plate__text" data-asm="0.55">
        <Head slug={optegra.slug} />

        <Result slug={optegra.slug} at={2} />
        <StoryLink slug={optegra.slug} at={3} />
      </div>
      <Turnable
        className="plate__pic plate__pic--optegra plate__pic--crafted"
        under="optegra"
        names={objectNames(workObjects.optegra.subject)}
        ms={1300}
        front={home && <TrialLens photo={home.src} described={home.alt} subject={passRecords.optegra.short} name={vitals.title} rates={lensRates} lever={LEVER} glass={GLASS} art={lensArt} />}
        back={<PhotoPrintBack />}
      />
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
        <SectionHeading id="work-heading">{workPictures.heading}</SectionHeading>
        <BnpPlate />
        <JoveenPlate />
        <OptegraPlate />
      </div>
    </section>
  );
}
