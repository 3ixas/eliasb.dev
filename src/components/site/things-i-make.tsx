import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow, OUT } from "@/components/parts/panel";
import { projectHref } from "@/components/parts/project-panel";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { projectPanelTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { Turnable } from "@/components/parts/turnable";
import { objectNames } from "@/content/stretch/finds";
import { ThresholdNotes } from "@/components/site/habit-notes";
import { Drawn } from "@/components/site/drawn";
import { hostLabel } from "@/components/site/host-label";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { ArgusStream, FlowtimeDial, FlowtimeFrame, FocusSlider, LinkKeys, ThresholdFrame, ThresholdShots } from "@/components/site/things-plates";
import { HOMEPAGE_INDEX_ROWS, featuredSlugs, projectIndex, projects, type CaseStudySlug, type Project } from "@/content/projects";
import { siteCopy, thingsIMake } from "@/content/stretch/site-copy";
import { caseStudyLink, thingsPictures } from "@/content/stretch/things-pictures";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** A row's line: the shorter one the homepage gives a project, else its own outcome. */
const rowOutcomes: Readonly<Partial<Record<string, string>>> = thingsIMake.rowOutcomes;
const rowLine = (project: Project) => rowOutcomes[project.slug] ?? project.outcome;

const project = (slug: CaseStudySlug) => projects.find((entry) => entry.slug === slug)!;

/** A plate's name, its title carried across to its case study, and its line. */
function Head({ slug }: { slug: CaseStudySlug }) {
  const entry = project(slug);
  const transition = projectPanelTransition(slug);
  return (
    <>
      <TitleTransition name={transition?.name} share={transition?.share}>
        <h3 className="plate__name">{entry.name}</h3>
      </TitleTransition>
      <p className="plate__line" style={order(1)}>
        {rowLine(entry)}
      </p>
    </>
  );
}

function CaseStudyLink({ slug, at }: { slug: CaseStudySlug; at: number }) {
  const entry = project(slug);
  const transition = projectPanelTransition(slug);
  return (
    <Link className="plate__link" href={entry.links.caseStudy!} style={order(at)} transitionTypes={transition && titleLinkTypes(transition.name)}>
      {caseStudyLink(entry.name)}
    </Link>
  );
}

/* ---- Threshold ---- */

function ThresholdPlate() {
  const { screens, jar } = thingsPictures.threshold;
  const answer = project("threshold").screenshot!;
  const [calculator] = screens;
  // Thirteen slices of the first screenshot, each set down in turn under the sun as the picture assembles.
  const slice = getImageProps({ src: calculator.src, alt: "", width: 640, height: Math.round((640 * calculator.height) / calculator.width) }).props.src;
  const { host, parts } = thresholdLinkParts(thresholdStart);
  // What is saved, then a month's surplus at a time, each stacked on what came before, to scale against the whole.
  const fills = [jar.saved, ...Array.from({ length: jar.months }, () => jar.surplus)];
  const whole = fills.reduce((sum, { amount }) => sum + amount, 0);
  const below = (k: number) => fills.slice(0, k).reduce((sum, { amount }) => sum + amount, 0);
  const share = (amount: number) => `${((amount / whole) * 100).toFixed(2)}%`;
  return (
    <ThresholdFrame className="plate plate--d" id="threshold">
      <Turnable
        className="plate__pic plate__pic--threshold"
        under="threshold"
        object="key"
        names={objectNames(project("threshold").name)}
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
            <ThresholdShots shots={[...screens, answer]} sizes="(max-width: 720px) 60vw, (max-width: 1024px) 56vw, 420px" />
            <div className="jar" role="img" aria-label={jar.description}>
              <span className="jar__lid" aria-hidden="true" />
              <span className="jar__glass" aria-hidden="true">
                <i className="jar__line" />
                {fills.map((fill, k) => (
                  <i key={k} className={k === 0 ? "jar__fill jar__fill--saved" : "jar__fill"} style={{ "--h": share(fill.amount), "--o": share(below(k)), "--k": k } as CSSProperties}>
                    <s>{fill.label}</s>
                  </i>
                ))}
              </span>
            </div>
          </>
        }
        back={<Drawn part="threshold" />}
      />
      <div className="plate__text" data-asm="0.55">
        <Head slug="threshold" />
        <div className="link__bar" style={order(2)}>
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
        <CaseStudyLink slug="threshold" at={3} />
      </div>
      <ThresholdNotes />
    </ThresholdFrame>
  );
}

/* ---- Argus Risk ---- */

function ArgusPlate() {
  const shot = project("argus-risk").screenshot!;
  return (
    <article className="plate plate--e" id="argus-risk">
      <Turnable
        className="plate__pic plate__pic--argus"
        under="argus"
        object="hourglass"
        names={objectNames(project("argus-risk").name)}
        ms={1000}
        handle={{ "--x": "calc(4% - 2px)", "--y": "calc(8% - 4px)", "--r": "14deg" } as CSSProperties}
        front={
          <>
            <Image className="plate__shot" src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 720px) 80vw, (max-width: 1024px) 84vw, 400px" />
            <ArgusStream />
          </>
        }
        back={<Drawn part="argus" />}
      />
      <div className="plate__text" data-asm="0.55">
        <Head slug="argus-risk" />
        <CaseStudyLink slug="argus-risk" at={2} />
      </div>
    </article>
  );
}

/* ---- Flowtime ---- */

function FlowtimePlate() {
  const shot = project("flowtime").screenshot!;
  return (
    <FlowtimeFrame className="plate plate--f" id="flowtime">
      <Turnable
        className="plate__pic plate__pic--flowtime"
        under="flowtime"
        object="tomato"
        names={objectNames(project("flowtime").name)}
        ms={1100}
        handle={{ "--x": "calc(5% - 4px)", "--y": "calc(100% - 74px)", "--r": "-10deg" } as CSSProperties}
        front={
          <>
            <Image className="plate__shot" src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 720px) 52vw, (max-width: 1024px) 56vw, 320px" />
            <FlowtimeDial />
            <span className="asm-sweep" aria-hidden="true" />
          </>
        }
        back={<Drawn part="flowtime" />}
      />
      <div className="plate__text" data-asm="0.55">
        <Head slug="flowtime" />
        <FocusSlider style={order(2)} />
        <CaseStudyLink slug="flowtime" at={3} />
      </div>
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
        <ThresholdPlate />
        <ArgusPlate />
        <FlowtimePlate />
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
