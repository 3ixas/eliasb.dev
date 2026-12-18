import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Arrow, OUT } from "@/components/parts/panel";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { projectPanelTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { Turnable } from "@/components/parts/turnable";
import { objectNames } from "@/content/stretch/finds";
import { ThresholdNotes } from "@/components/site/habit-notes";
import { SavingsJar } from "@/components/site/savings-jar";
import { NotebookBack } from "@/components/site/savings-jar-parts";
import { jarArt } from "@/components/site/jar-layers";
import { CARD_EDGES, CardCast, CardFace, CardWash, SteelRail, SwingDefs, TagKnot, WiringCard } from "@/components/site/swing-tags-parts";
import { TagWall } from "@/components/site/tag-wall";
import { timerArt } from "@/components/site/timer-layers";
import { BasePlate } from "@/components/site/wind-up-timer-parts";
import { Drawn } from "@/components/site/drawn";
import { hostLabel } from "@/components/site/host-label";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { ArgusStream, FlowtimeDial, FlowtimeFrame, FocusAnswer, FocusSlider, LinkKeys, ThresholdAnswer, ThresholdFrame, ThresholdJar, ThresholdShots } from "@/components/site/things-plates";
import { HOMEPAGE_INDEX_ROWS, featuredSlugs, projectHref, projectIndex, projects, type Project } from "@/content/projects";
import { siteCopy, thingsIMake } from "@/content/stretch/site-copy";
import { caseStudyLink, thingsPictures } from "@/content/stretch/things-pictures";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** A row's line: the shorter one the homepage gives a project, else its own outcome. */
const rowOutcomes: Readonly<Partial<Record<string, string>>> = thingsIMake.rowOutcomes;
const rowLine = (project: Project) => rowOutcomes[project.slug] ?? project.outcome;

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
          {meta}
        </p>
      )}
    </>
  );
}

/** Where a plate's next part comes in its words' order: after the line, and the type when it shows. */
export const after = ({ meta }: PlateShow, at: number) => (meta ? at + 1 : at);

function CaseStudyLink({ project: entry, at }: { project: Project; at: number }) {
  const transition = projectPanelTransition(entry.slug);
  return (
    <Link className="plate__link" href={entry.links.caseStudy!} style={order(at)} transitionTypes={transition && titleLinkTypes(transition.name)}>
      {caseStudyLink(entry.name)}
    </Link>
  );
}

/* ---- Threshold ---- */

/** Threshold's plate; on the homepage its habit notes sit beside it (`notes`). */
export function ThresholdPlate({ notes, ...show }: PlateShow & { notes?: ReactNode }) {
  const { screens } = thingsPictures.threshold;
  const entry = show.project;
  const answer = entry.screenshot!;
  const [calculator] = screens;
  // Thirteen slices of the first screenshot, each set down in turn under the sun as the picture assembles. They span 64% of
  // the picture: about 510 px at 1440 and 600 px at 1024, where it takes the frame's width. Sized at 480, the src is its
  // 2x width, 1080 px (#612; 640 gave 1920).
  const slice = getImageProps({ src: calculator.src, alt: "", width: 480, height: Math.round((480 * calculator.height) / calculator.width) }).props.src;
  const { host, parts } = thresholdLinkParts(thresholdStart);
  return (
    <ThresholdFrame className="plate plate--d" id={entry.slug}>
      <Turnable
        className="plate__pic plate__pic--threshold plate__pic--crafted"
        under="threshold"
        object="key"
        engine
        names={objectNames(entry.name)}
        ms={1150}
        handle={{ "--x": "calc(4% - 4px)", "--y": "calc(100% - 72px)", "--r": "-32deg" } as CSSProperties}
        front={
          <>
            <span className="asm-sun" aria-hidden="true">
              <i />
            </span>
            <span className="thr-slices" aria-hidden="true" style={{ "--shot": `url("${slice}")` } as CSSProperties}>
              {Array.from({ length: 13 }, (_, k) => (
                <i key={k} style={{ "--k": k } as CSSProperties} />
              ))}
            </span>
            <ThresholdShots shots={[...screens, answer]} sizes="(max-width: 720px) 60vw, (max-width: 1024px) 56vw, 420px" eager={show.eager} />
            <SavingsJar named />
            {/* Under the calm variant the picture is the glass jar, and the screens and the drawn jar are not shown. */}
            <ThresholdJar art={jarArt} newTab={siteCopy.newTab(host)} />
          </>
        }
        between={<ThresholdAnswer />}
        back={
          <>
            <Drawn part="threshold" />
            <NotebookBack />
          </>
        }
      />
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <div className="link__bar" style={order(after(show, 2))}>
          <LinkKeys style={order(0)} />
          <code className="link__url">
            <span>{host}</span>
            {parts.map((part) => (
              <span key={part} className="link__part">
                <wbr />
                {part}
              </span>
            ))}
          </code>
        </div>
        <CaseStudyLink project={entry} at={after(show, 3)} />
      </div>
      {notes}
    </ThresholdFrame>
  );
}

/* ---- Argus Risk ---- */

/** The calm variant's rail and the parts of a tag, drawn here so the stream's script carries none of them. */
export const swingTagArt = {
  rail: (
    <>
      <SwingDefs />
      <SteelRail />
    </>
  ),
  front: <CardFace side="front" />,
  back: <CardFace side="back" />,
  dark: <CardWash kind="dark" />,
  lit: <CardWash kind="lit" />,
  knot: <TagKnot />,
  near: <CardCast />,
  far: <CardCast far />,
  edges: CARD_EDGES,
};

export function ArgusPlate(show: PlateShow) {
  const entry = show.project;
  const shot = entry.screenshot!;
  return (
    <article className="plate plate--e" id={entry.slug}>
      <Turnable
        className="plate__pic plate__pic--argus plate__pic--crafted"
        under="argus"
        object="hourglass"
        engine
        names={objectNames(entry.name)}
        ms={1000}
        handle={{ "--x": "calc(4% - 2px)", "--y": "calc(8% - 4px)", "--r": "14deg" } as CSSProperties}
        before={<TagWall />}
        front={
          <>
            <Image className="plate__shot" src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 720px) 80vw, (max-width: 1024px) 84vw, 400px" loading={show.eager ? "eager" : undefined} />
            <ArgusStream art={swingTagArt} />
          </>
        }
        back={
          <>
            <Drawn part="argus" />
            <WiringCard />
          </>
        }
      />
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <CaseStudyLink project={entry} at={after(show, 2)} />
      </div>
    </article>
  );
}

/* ---- Flowtime ---- */

/** Its words come first in the page, for reading aloud and the Tab key; off the calm variant its picture still shows before them. */
export function FlowtimePlate(show: PlateShow) {
  const entry = show.project;
  const shot = entry.screenshot!;
  return (
    <FlowtimeFrame className="plate plate--f" id={entry.slug}>
      <div className="plate__text" data-asm="0.55">
        <PlateHead {...show} />
        <FocusSlider style={order(after(show, 2))} />
        <CaseStudyLink project={entry} at={after(show, 3)} />
      </div>
      <Turnable
        className="plate__pic plate__pic--flowtime plate__pic--crafted"
        under="flowtime"
        object="tomato"
        engine
        names={objectNames(entry.name)}
        ms={1100}
        handle={{ "--x": "calc(5% - 4px)", "--y": "calc(100% - 74px)", "--r": "-10deg" } as CSSProperties}
        before={<FocusAnswer />}
        front={
          <>
            <Image className="plate__shot" src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 720px) 52vw, (max-width: 1024px) 56vw, 320px" loading={show.eager ? "eager" : undefined} />
            <FlowtimeDial art={timerArt} />
            <span className="asm-sweep" aria-hidden="true" />
          </>
        }
        back={
          <>
            <Drawn part="flowtime" />
            <BasePlate />
          </>
        }
      />
    </FlowtimeFrame>
  );
}

/** One of the other projects: a bordered paper strip with a 60 × 40 px thumbnail, name, line and year, marked ↗ when it leaves the site. */
export function ProjectRow({ project: entry, at = 0 }: { project: Project; at?: number }) {
  const href = projectHref(entry);
  const external = !isInternalHref(href);
  return (
    <li style={order(at)}>
      <SiteLink href={href} className="row">
        {entry.screenshot && (
          <span className="row__thumb" aria-hidden="true">
            <Image src={entry.screenshot.src} alt="" width={120} height={80} sizes="60px" />
          </span>
        )}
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
    </li>
  );
}

/**
 * Things I make (DESIGN.md "The homepage, in order" 4; Take D 5): its heading in the gallery's run, then Threshold,
 * Argus Risk and Flowtime as pictures, each doing what the product does with a drawn back behind its object; the other
 * projects as rows with a thumbnail, newest first; then the archive link with the true count. Styles are in things.css
 * and objects.css; the drawn backs load after the page is up (drawn.tsx).
 */
export function ThingsIMake() {
  const others = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
  return (
    <section id="things-i-make" className="section gallery things" aria-labelledby="things-i-make-heading">
      <div className="frame">
        <SectionHeading id="things-i-make-heading" mark={sectionMarks["things-i-make"]}>
          {thingsIMake.heading}
        </SectionHeading>
        <ThresholdPlate project={project("threshold")} line={rowLine(project("threshold"))} notes={<ThresholdNotes />} />
        <ArgusPlate project={project("argus-risk")} line={rowLine(project("argus-risk"))} />
        <FlowtimePlate project={project("flowtime")} line={rowLine(project("flowtime"))} />
        {others.length > 0 && (
          <ul className="rows things__rows" data-asm="0.55">
            {others.map((entry, index) => (
              <ProjectRow key={entry.slug} project={entry} at={index} />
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
