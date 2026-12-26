import type { ReactNode } from "react";
import Link from "next/link";
import { Arrow } from "@/components/parts/panel";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { BnpEngine } from "@/components/site/bnp-engine";
import { Lightbox, PlotterSheet, TrialLens } from "@/components/site/deferred-objects";
import { PlotterDefs } from "@/components/site/plotter-parts";
import { TagWall } from "@/components/site/tag-wall";
import { CaseStudyLink, ProjectRow, rowLine } from "@/components/site/things-i-make";
import { ArgusStream, FlowtimeDial, FlowtimeFrame, ThresholdFrame, ThresholdJar } from "@/components/site/things-plates";
import { GLASS, LEVER } from "@/components/site/trial-lens-parts";
import { lensRates, Result, screens, StoryLink } from "@/components/site/work";
import { HOMEPAGE_INDEX_ROWS, featuredSlugs, projectIndex, projects } from "@/content/projects";
import type { RoleStorySlug } from "@/content/stretch/role-story";
import { siteCopy, thingsIMake } from "@/content/stretch/site-copy";
import { passRecords } from "@/content/stretch/staff-pass";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";
import { workPictures } from "@/content/stretch/work-pictures";

const { bnp, joveen, optegra } = workPictures;

/** An object on the shelf: its picture's own styles, without the turn to its back. */
function Stand({ of, before, children }: { of: string; before?: ReactNode; children: ReactNode }) {
  return (
    <div className={`plate__pic plate__pic--${of} plate__pic--crafted`} data-asm="picture" data-engine="">
      {before}
      <div className="turn__front" data-part="ride">
        {children}
      </div>
    </div>
  );
}

function JobWords({ slug }: { slug: Extract<RoleStorySlug, "bnp-paribas" | "joveen" | "optegra"> }) {
  return (
    <div className="plate__text">
      <h3 className="plate__name">{passRecords[slug].short}</h3>
      <Result slug={slug} at={1} />
      <StoryLink slug={slug} at={2} />
    </div>
  );
}

/** Work as a shelf: three small objects standing on one line, each with its words under it (beside it on a phone). */
export function ShelfWork() {
  const [desktop] = screens(joveen.slug);
  const [home] = screens(optegra.slug);
  return (
    <section id="work" className="section gallery" aria-labelledby="work-heading">
      <div className="frame">
        <SectionHeading id="work-heading" mark={sectionMarks.work}>
          {workPictures.heading}
        </SectionHeading>
        <div className="shelf">
          <BnpEngine>
            <article className="plate plate--a" id={bnp.slug}>
              <PlotterDefs />
              <Stand of="bnp">
                <PlotterSheet description={bnp.simulation.description} />
              </Stand>
              <JobWords slug="bnp-paribas" />
            </article>
          </BnpEngine>
          <article className="plate plate--b" id={joveen.slug}>
            <Stand of="joveen">{desktop && <Lightbox description={joveen.filmstrip.description} of={passRecords.joveen.short} name={passRecords.joveen.headline.label} shot={desktop.src} />}</Stand>
            <JobWords slug="joveen" />
          </article>
          <article className="plate plate--c" id={optegra.slug}>
            <Stand of="optegra">{home && <TrialLens photo={home.src} described={home.alt} subject={passRecords.optegra.short} name={optegra.vitals.title} rates={lensRates} lever={LEVER} glass={GLASS} />}</Stand>
            <JobWords slug="optegra" />
          </article>
        </div>
      </div>
    </section>
  );
}

const project = (slug: string) => projects.find((entry) => entry.slug === slug)!;

function ProjectWords({ slug }: { slug: string }) {
  const entry = project(slug);
  return (
    <div className="plate__text">
      <h3 className="plate__name">{entry.name}</h3>
      <p className="plate__line">{rowLine(entry)}</p>
      <CaseStudyLink project={entry} at={1} />
    </div>
  );
}

/** Things I make as the shelf under it, then the other projects as rows. */
export function ShelfThings() {
  const others = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
  const { host } = thresholdLinkParts(thresholdStart);
  return (
    <section id="things-i-make" className="section gallery things" aria-labelledby="things-i-make-heading">
      <div className="frame">
        <SectionHeading id="things-i-make-heading" mark={sectionMarks["things-i-make"]}>
          {thingsIMake.heading}
        </SectionHeading>
        <div className="shelf">
          <ThresholdFrame className="plate plate--d" id="threshold">
            <Stand of="threshold">
              <ThresholdJar newTab={siteCopy.newTab(host)} />
            </Stand>
            <ProjectWords slug="threshold" />
          </ThresholdFrame>
          <article className="plate plate--e" id="argus-risk">
            <Stand of="argus" before={<TagWall />}>
              <ArgusStream />
            </Stand>
            <ProjectWords slug="argus-risk" />
          </article>
          <FlowtimeFrame className="plate plate--f" id="flowtime">
            <Stand of="flowtime">
              <FlowtimeDial />
            </Stand>
            <ProjectWords slug="flowtime" />
          </FlowtimeFrame>
        </div>
        <ul className="rows things__rows">
          {others.map((entry, index) => (
            <ProjectRow key={entry.slug} project={entry} at={index} />
          ))}
        </ul>
        <Link className="text-link things__all" href="/things-i-make">
          {thingsIMake.allThings(projects.length)}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
