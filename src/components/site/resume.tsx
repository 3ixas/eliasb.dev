import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { PassPicture } from "@/components/parts/staff-pass";
import { PriceTick } from "@/components/site/price-tick";
import { SavingsJar } from "@/components/site/savings-jar";
import { SayHello } from "@/components/site/say-hello";
import { SiteHeader } from "@/components/site/site-header";
import { SiteLink } from "@/components/site/site-link";
import { FocusDial } from "@/components/site/work-dials";
import { resumeCopy, resumePdf, resumeSheet } from "@/content/resume";
import { argusPositions } from "@/content/stretch/argus-provenance";
import { breakMinutes, focusRange } from "@/content/stretch/flowtime-break";
import { dateEnds } from "@/content/stretch/staff-pass";
import { thingsPictures } from "@/content/stretch/things-pictures";

/**
 * The Résumé (GLOSSARY.md; DESIGN.md "The Résumé"), from its final prototype (docs/review/2026-12-07-resume/final): an A4
 * sheet of white paper set down on the desk, with Download PDF on its top edge, or beside it from 1100 px. The sheet holds
 * only what the PDF holds, and each subject's own object in its rail, on screen only: the employers' passes hang from
 * the strand under their date tags, and Threshold's jar, Argus Risk's tag and Flowtime's dial stand by their projects.
 * Each object is a link to its story, named by its subject and out of the Tab order: the text link is the keyboard's
 * stop, and answers for it. The objects are the live components (resume.css sizes them down). The sheet arrives as it is
 * put down, on its own clock (resume.css); the projects, the awards and Say hello assemble as they are scrolled to.
 */
export function ResumePage() {
  const sheet = resumeSheet();
  return (
    <div data-site data-resume>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="resume__desk">
        <div className="resume__frame">
          <div className="resume__side">
            <a className="button resume__download" href={resumePdf.href} download>
              {resumeCopy.download}
            </a>
          </div>
          <div className="resume__set">
            <span className="resume__lift" aria-hidden="true" />
            <article className="resume__sheet" aria-labelledby="resume-name">
              <header className="resume__head">
                <h1 id="resume-name" className="resume__name">
                  <span className="resume__pen">{sheet.name}</span>
                </h1>
                <p className="resume__role">
                  <span>{sheet.role}</span> <span className="resume__place">{sheet.location}</span>
                </p>
                <ul className="resume__contacts">
                  {sheet.contacts.map(({ label, href }) => (
                    <li key={href}>
                      <SiteLink href={href}>
                        {label}
                        {href.startsWith("http") && (
                          <span className="resume__away" aria-hidden="true">
                            {" "}
                            ↗
                          </span>
                        )}
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </header>
              <p className="resume__summary">{sheet.summary}</p>

              <div className="resume__cols">
                <section className="resume__section resume__section--exp" aria-labelledby="resume-experience">
                  <Heading id="resume-experience" mark="exp">
                    {resumeCopy.sections.experience}
                  </Heading>
                  <div className="resume__strand">
                    {sheet.experience.map((entry, i) => {
                      const [from, to] = dateEnds(entry.dates);
                      return (
                        <div key={entry.slug} className="resume__entry" data-resume-entry data-subject={entry.slug} style={{ "--i": i } as CSSProperties}>
                          <i className="resume__knot" aria-hidden="true" />
                          <h3 className="resume__line">
                            <span className="resume__who">
                              <strong data-resume="role">{entry.role}</strong>
                              <span className="resume__sep">, </span>
                              <span className="resume__employer" data-resume="employer">
                                {entry.employer}
                              </span>
                            </span>
                            <span className="resume__dates" data-resume="dates">
                              <span className="resume__nw">{from} –</span> <span className="resume__nw">{to}</span>
                            </span>
                          </h3>
                          <SubjectObject kind="pass" name={entry.object} href={entry.story.href}>
                            <PassPicture slug={entry.slug} />
                          </SubjectObject>
                          <ul className="resume__results">
                            {entry.results.map((result) => (
                              <li key={result}>{result}</li>
                            ))}
                          </ul>
                          <p className="resume__link">
                            <Link href={entry.story.href}>{entry.story.label}</Link>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="resume__section resume__section--proj" aria-labelledby="resume-projects">
                  <Heading id="resume-projects" mark="proj">
                    {resumeCopy.sections.projects}
                  </Heading>
                  <ul className="resume__projects" data-asm="0.45">
                    {sheet.projects.map((project, i) => (
                      <li key={project.slug} className="resume__project" data-subject={project.slug} style={{ "--i": i } as CSSProperties}>
                        <i className="resume__knot" aria-hidden="true" />
                        <p className="resume__project-head">
                          <strong>{project.name}</strong> <span className="resume__outcome">{project.outcome}</span>
                        </p>
                        {projectObjects[project.slug] && (
                          <SubjectObject kind={projectObjects[project.slug].kind} name={project.object} href={project.study.href} mark={projectObjects[project.slug].mark}>
                            {projectObjects[project.slug].art}
                          </SubjectObject>
                        )}
                        <p className="resume__link">
                          <span className="resume__meta">{project.meta}</span> <Link href={project.study.href}>{project.study.label}</Link>
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="resume__section resume__section--awards" aria-labelledby="resume-awards">
                  <Heading id="resume-awards" mark="awards">
                    {resumeCopy.sections.awards}
                  </Heading>
                  <ul className="resume__awards" data-asm="0.4">
                    {sheet.awards.map(({ label, detail }, i) => (
                      <li key={label} style={{ "--i": i } as CSSProperties}>
                        <i className="resume__pin" aria-hidden="true" />
                        <strong>{label}</strong> <span className="resume__award-detail">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="resume__section resume__section--skills" aria-labelledby="resume-skills">
                  <Heading id="resume-skills" mark="skills">
                    {resumeCopy.sections.skills}
                  </Heading>
                  <dl className="resume__skills">
                    {sheet.skills.map(({ group, items }) => (
                      <div key={group}>
                        <dt>{group}</dt>
                        <dd>{items}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="resume__section resume__section--edu" aria-labelledby="resume-education">
                  <Heading id="resume-education" mark="edu">
                    {resumeCopy.sections.education}
                  </Heading>
                  <ul className="resume__education">
                    {sheet.education.map(({ school, course, dates }) => (
                      <li key={school}>
                        <strong>{school}</strong>
                        <span className="resume__sep">, </span>
                        <span className="resume__course">{course}</span> <span className="resume__when">{dates}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </article>
          </div>
        </div>
      </main>
      <SayHello includeResume={false} />
      <ScrollAssembly />
    </div>
  );
}

/** A section's title, led by its small drawn mark. */
function Heading({ id, mark, children }: { id: string; mark: string; children: ReactNode }) {
  return (
    <h2 id={id} className="resume__heading">
      <span className={`resume__mark resume__mark--${mark}`} aria-hidden="true" />
      <span>{children}</span>
    </h2>
  );
}

type ObjectKind = "pass" | "jar" | "tag" | "dial";

/**
 * A subject's object in its rail: a link to the subject's story, named by the subject and out of the Tab order, holding
 * the live component as a drawing. `mark` sits under it, on screen only and hidden from assistive technology.
 */
function SubjectObject({ kind, name, href, mark, children }: { kind: ObjectKind; name: string; href: string; mark?: string; children: ReactNode }) {
  return (
    <div className={`resume__rail resume__rail--${kind}`}>
      <Link className="resume__obj" href={href} aria-label={name} tabIndex={-1} draggable={false}>
        <span className="resume__obj-in">
          <span className="resume__art" aria-hidden="true">
            {children}
          </span>
        </span>
      </Link>
      {mark && (
        <span className="resume__ill" aria-hidden="true">
          {mark}
        </span>
      )}
    </div>
  );
}

const [firstTick] = argusPositions;
const { session } = thingsPictures.flowtime;

/** The projects' objects: Threshold's jar with its answer, Argus Risk's first price tick, Flowtime's dial at its session. */
const projectObjects: Record<string, { kind: ObjectKind; art: ReactNode; mark?: string }> = {
  threshold: { kind: "jar", art: <SavingsJar /> },
  "argus-risk": {
    kind: "tag",
    mark: resumeCopy.illustrative,
    art: (
      <span className="tick">
        <PriceTick tick={firstTick} />
      </span>
    ),
  },
  flowtime: { kind: "dial", art: <FocusDial focus={session} rest={breakMinutes(session)} most={focusRange.max} /> },
};
