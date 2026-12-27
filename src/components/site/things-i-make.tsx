import { DotLine } from "@/components/parts/dot-line";
import Image from "next/image";
import Link from "next/link";
import type { ComponentType, CSSProperties, ReactNode } from "react";
import { Arrow, OUT } from "@/components/parts/panel";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { projectPanelTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { Turnable } from "@/components/parts/turnable";
import { objectNames } from "@/content/stretch/finds";
import { BasePlate, NotebookBack, WiringCard } from "@/components/site/deferred-objects";
import { TagWall } from "@/components/site/tag-wall";
import { hostLabel } from "@/components/site/host-label";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { ArgusStream, FlowtimeDial, FlowtimeFrame, FocusAnswer, ThresholdAnswer, ThresholdFrame, ThresholdJar } from "@/components/site/things-plates";
import { HOMEPAGE_INDEX_ROWS, featuredSlugs, projectHref, projectIndex, projects, type Project } from "@/content/projects";
import { siteCopy, thingsIMake } from "@/content/stretch/site-copy";
import { caseStudyLink } from "@/content/stretch/things-pictures";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** A row's line: the shorter one the homepage gives a project, else its own outcome. */
const rowOutcomes: Readonly<Partial<Record<string, string>>> = thingsIMake.rowOutcomes;
export const rowLine = (project: Project) => rowOutcomes[project.slug] ?? project.outcome;

const project = (slug: string) => projects.find((entry) => entry.slug === slug)!;

/**
 * How a plate is shown: its project, the line under its name (the homepage gives some a shorter one; the archive shows
 * each its own outcome), its type on the archive, where the year is on its tag rather than here, and whether it is on the
 * first screen, so its screenshots load at once. Its id is its slug.
 */
export type PlateShow = { project: Project; line: string; meta?: string; eager?: boolean };

/** A plate's name, its title carried across to its case study, its line and, on the archive, its type. */
export function PlateHead({ project: entry, line, meta }: PlateShow) {
  const transition = projectPanelTransition(entry.slug);
  return (
    <>
      <TitleTransition name={transition?.name} share={transition?.share}>
        <h3 className="plate__name">{entry.name}</h3>
      </TitleTransition>
      <p className="plate__line" style={order(1)}>
        {line}
      </p>
      {meta && (
        <p className="plate__meta" style={order(2)}>
          <DotLine facts={meta} />
        </p>
      )}
    </>
  );
}

/** Where a plate's next part comes in its words' order: after the line, and the type when it shows. */
export const after = ({ meta }: PlateShow, at: number) => (meta ? at + 1 : at);

export function CaseStudyLink({ project: entry, at }: { project: Project; at: number }) {
  const transition = projectPanelTransition(entry.slug);
  return (
    <Link className="plate__link" href={entry.links.caseStudy!} style={order(at)} transitionTypes={transition && titleLinkTypes(transition.name)}>
      {caseStudyLink(entry.name)}
    </Link>
  );
}

/* ---- Threshold ---- */

export function ThresholdPlate(show: PlateShow) {
  const entry = show.project;
  const { host } = thresholdLinkParts(thresholdStart);
  return (
    <ThresholdFrame className="plate plate--d" id={entry.slug}>
      <Turnable
        className="plate__pic plate__pic--threshold plate__pic--crafted"
        under="threshold"
        names={objectNames(entry.name)}
        ms={1150}
        front={<ThresholdJar newTab={siteCopy.newTab(host)} />}
        between={<ThresholdAnswer />}
        back={<NotebookBack />}
      />
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <CaseStudyLink project={entry} at={after(show, 3)} />
      </div>
    </ThresholdFrame>
  );
}

/* ---- Argus Risk ---- */

export function ArgusPlate(show: PlateShow) {
  const entry = show.project;
  return (
    <article className="plate plate--e" id={entry.slug}>
      <Turnable
        className="plate__pic plate__pic--argus plate__pic--crafted"
        under="argus"
        names={objectNames(entry.name)}
        ms={1000}
        before={<TagWall />}
        front={<ArgusStream />}
        back={<WiringCard />}
      />
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <CaseStudyLink project={entry} at={after(show, 2)} />
      </div>
    </article>
  );
}

/* ---- Flowtime ---- */

/** Its words come first in the page, for reading aloud and the Tab key. */
export function FlowtimePlate(show: PlateShow) {
  const entry = show.project;
  return (
    <FlowtimeFrame className="plate plate--f" id={entry.slug}>
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <CaseStudyLink project={entry} at={after(show, 3)} />
      </div>
      <Turnable
        className="plate__pic plate__pic--flowtime plate__pic--crafted"
        under="flowtime"
        names={objectNames(entry.name)}
        ms={1100}
        before={<FocusAnswer />}
        front={<FlowtimeDial />}
        back={<BasePlate />}
      />
    </FlowtimeFrame>
  );
}

/** One of the other projects' name, line and year as one link, marked ↗ when it leaves the site; `children` go first in it. */
export function RowLink({ project: entry, children }: { project: Project; children?: ReactNode }) {
  const href = projectHref(entry);
  const external = !isInternalHref(href);
  return (
    <SiteLink href={href} className="row">
      {children}
      <span className="row__name">{entry.name}</span>
      <span className="row__line">{rowLine(entry)}</span>
      <span className="row__meta">
        {entry.year}
        {external && (
          <>
            {" "}
            <span className="arrow arrow--out" aria-hidden="true">
              {OUT}
            </span>
            <span className="sr-only"> {siteCopy.newTab(hostLabel(href))}</span>
          </>
        )}
      </span>
    </SiteLink>
  );
}

type RowShow = { project: Project; at?: number };

/** One of the other projects: a bordered paper strip with a 60 × 40 px thumbnail, name, line and year. */
export function ProjectRow({ project: entry, at = 0 }: RowShow) {
  return (
    <li style={order(at)}>
      <RowLink project={entry}>
        {entry.screenshot && (
          <span className="row__thumb" aria-hidden="true">
            <Image src={entry.screenshot.src} alt="" width={120} height={80} sizes="60px" />
          </span>
        )}
      </RowLink>
    </li>
  );
}

/**
 * Things I make (DESIGN.md "The homepage, in order" 4; Take D 5): its heading in the gallery's run, then Threshold,
 * Argus Risk and Flowtime as pictures, each doing what the product does with a drawn back behind its object; the other
 * projects as rows with a thumbnail, newest first; then the archive link with the true count. Styles are in things.css
 * and objects.css; the drawn backs load after the page is up (drawn.tsx).
 */
export function ThingsIMake({ Row = ProjectRow }: { Row?: ComponentType<RowShow> }) {
  const others = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
  return (
    <section id="things-i-make" className="section gallery things" aria-labelledby="things-i-make-heading">
      <div className="frame">
        <SectionHeading id="things-i-make-heading" mark={sectionMarks["things-i-make"]}>
          {thingsIMake.heading}
        </SectionHeading>
        <ThresholdPlate project={project("threshold")} line={rowLine(project("threshold"))} />
        <ArgusPlate project={project("argus-risk")} line={rowLine(project("argus-risk"))} />
        <FlowtimePlate project={project("flowtime")} line={rowLine(project("flowtime"))} />
        {others.length > 0 && (
          <ul className="rows things__rows" data-asm="0.55">
            {others.map((entry, index) => (
              <Row key={entry.slug} project={entry} at={index} />
            ))}
          </ul>
        )}
        <Link className="text-link things__all" href="/things-i-make" data-asm="0.55">
          {thingsIMake.allThings(projects.length)}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
