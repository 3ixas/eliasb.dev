import { CHARCOAL } from "@/content/stretch/story";
import { DotLine } from "@/components/parts/dot-line";
import { Fragment, type ReactNode } from "react";
import { Brief, shortened } from "@/components/parts/brief";
import { projectPanelTransition, projectTitleTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { ObjectBuilder } from "@/components/site/object-builder";
import { CityFind, Cut, Deposit, Latency, Sleep, Speed, ThresholdLinkState, Wohnviertel } from "@/components/site/case-study-finds";
import { caseStudyMarks } from "@/components/site/case-study-marks";
import { ArgusStream, FocusTimer } from "@/components/site/things-plates";
import { ArgusBuilt, ArgusTape, FlowtimeCard, FlowtimeStore, LinkFolder, ThresholdReceipts } from "@/components/site/case-objects";
import { CaseJar } from "@/components/site/case-jar";
import { siteCopy } from "@/content/stretch/site-copy";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";
import { EssayChapter } from "@/components/site/essay";
import { LongForm } from "@/components/site/long-form";
import { OutLink } from "@/components/site/site-link";
import { NextPanel, StoryBack } from "@/components/site/story-parts";
import { projects, type CaseStudySlug, type Project } from "@/content/projects";
import { caseStudyCopy, caseStudySectionKeys, caseStudySectionLabels, type CaseStudy, type CaseStudySectionKey as Chapter } from "@/content/stretch/case-study";
import { caseGlance } from "@/content/stretch/glance";
import { caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { workArchive } from "@/content/stretch/site-copy";

/** A case study's project: the catalogue holds its name, type, year, links, screenshot and panel colours (`assertCatalogue` checks them). */
function projectFor(slug: string): Project & Required<Pick<Project, "panel" | "screenshot">> {
  const project = projects.find((entry) => entry.slug === slug);
  if (!project?.panel || !project.screenshot) throw new Error(`Case study "${slug}" needs its project's panel and screenshot.`);
  return project as Project & Required<Pick<Project, "panel" | "screenshot">>;
}

/** The phrases in each study's words that are finds. */
type Inline = { phrase: string; find: ReactNode };
const found = (phrase: string, find: ReactNode): Inline => ({ phrase, find });

const { threshold, "argus-risk": argus, flowtime } = caseStudyPictures;
const inlines: Record<CaseStudySlug, Inline[]> = {
  threshold: [
    found(threshold.finds.deposit.phrase, <Deposit />),
    found(threshold.finds.wohnviertel, <Wohnviertel />),
    ...(["london", "zurich", "basel"] as const).map((city) => found(threshold.finds.cities[city], <CityFind city={city} />)),
  ],
  "argus-risk": [found(argus.finds.speed, <Speed />), found(argus.finds.latency, <Latency />)],
  flowtime: [found(flowtime.finds.cut, <Cut />), found(flowtime.finds.sleep, <Sleep />)],
};

/** A sentence with each find in place of the phrase it sits on. */
function Said({ slug, text }: { slug: CaseStudySlug; text: string }) {
  const placed = inlines[slug]
    .map((inline) => ({ ...inline, at: text.indexOf(inline.phrase) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at);
  if (!placed.length) return text;
  const parts: ReactNode[] = [];
  let from = 0;
  placed.forEach(({ phrase, find, at }) => {
    parts.push(text.slice(from, at));
    parts.push(<Fragment key={phrase}>{find}</Fragment>);
    from = at + phrase.length;
  });
  parts.push(text.slice(from));
  return parts;
}

/** The line from the project's own spec, on a sheet of paper: the quote in Newsreader, then its source and date. */
function PrdSheet({ study }: { study: CaseStudy }) {
  const { lead, quote, after, date } = study.prd;
  return (
    <figure className="prd-sheet">
      {lead && <p className="prd-sheet__around">{lead}</p>}
      <blockquote className="prd-sheet__quote">“{quote}”</blockquote>
      {after && <p className="prd-sheet__around">{after}</p>}
      <figcaption>
        <DotLine facts={date ? `${caseStudyCopy.fromPrd} · ${date}` : caseStudyCopy.fromPrd} />
      </figcaption>
    </figure>
  );
}

const openings: Record<CaseStudySlug, () => ReactNode> = {
  threshold: () => <CaseJar newTab={siteCopy.newTab(thresholdLinkParts(thresholdStart).host)} />,
  "argus-risk": () => (
    <div className="case-tags plate__pic--argus" data-engine="" data-picture="">
      <ArgusStream eager />
    </div>
  ),
  flowtime: () => <FocusTimer />,
};

/** How each study is built, and its decisions, by the objects that show them: a decision without one is words. */
const objects: Record<CaseStudySlug, Partial<Record<Chapter, { object?: ReactNode; points?: readonly ReactNode[] }>>> = {
  threshold: { decisions: { points: [<ThresholdReceipts key="receipts" />] }, "how-its-built": { object: <LinkFolder /> } },
  "argus-risk": { decisions: { points: [<ArgusTape key="tape" />] }, "how-its-built": { object: <ArgusBuilt /> } },
  flowtime: { decisions: { points: [<FlowtimeCard key="card" />] }, "how-its-built": { object: <FlowtimeStore /> } },
};

/** A chapter by its short words (glance.ts); On paper has the line from the spec beside it. */
function CaseChapter({ study, chapter }: { study: CaseStudy; chapter: Chapter }) {
  const { heading, paragraphs, points } = study.sections[chapter];
  const say = (text: string) => <Said slug={study.slug} text={text} />;
  const brief = caseGlance[study.slug].sections[chapter];
  const placed = objects[study.slug][chapter];
  return (
    <EssayChapter
      id={chapter}
      label={caseStudySectionLabels[chapter]}
      mark={caseStudyMarks[study.slug][chapter]}
      lead={heading && <p className="essay__lead">{heading}</p>}
      paragraphs={paragraphs?.map((paragraph, index) => shortened(paragraph, brief?.paragraphs?.[index], say))}
      points={points?.map(({ lead, text }, index) => ({ key: lead, lead: say(lead), text: shortened(text, brief?.points?.[index], say), object: placed?.points?.[index] }))}
      object={chapter === "written-down-first" ? <PrdSheet study={study} /> : placed?.object}
    />
  );
}

/** The next project's panel is the one dark panel on every study: the projects' own colours belong to their pictures. */
const nextColours = { field: CHARCOAL, ink: "#f7f7f5" };

/**
 * A case study (GLOSSARY.md; DESIGN.md "Long-form pages"; Take D 8): "← Things I make", the project's name, its type
 * and year, its outcome, stack and links, beside its homepage
 * object; then its chapters (essay.tsx), with small finds in the words and sentences that set the object at the top; then
 * the next project, or All projects on the last. Styles are in case-study.css, with the chapters' in essay.css and
 * the finds' in story-finds.css.
 */
export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const project = projectFor(study.slug);
  const next = study.next ? projectFor(study.next) : null;
  const titleName = projectTitleTransition(study.slug);
  const opening = openings[study.slug];
  const essay = (
    <div className="essay">
      {caseStudySectionKeys.map((chapter) => (
        <CaseChapter key={chapter} study={study} chapter={chapter} />
      ))}
    </div>
  );

  return (
    <LongForm attrs={{ "data-case-study": study.slug }}>
      <article className="frame story" aria-labelledby="case-study-title">
        <header className="case-open">
          <div className="case-open__words">
            <StoryBack href="/things-i-make" label={caseStudyCopy.back} transitionTypes={titleLinkTypes(titleName)} />
            <TitleTransition name={titleName}>
              <h1 id="case-study-title" className="case-open__title">
                {project.name}
              </h1>
            </TitleTransition>
            <p className="story-open__meta case-open__meta">
              <DotLine facts={`${project.type} · ${project.year}`} />
            </p>
            <p className="case-open__lede">
              <Brief short={caseGlance[study.slug].lede} />
            </p>
            <div className="case-open__acts">
              <ul className="case-open__stack">
                {study.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {project.links.live && <OutLink href={project.links.live} label={caseStudyCopy.live} className="case-open__act case-open__act--main" />}
              {project.links.code && <OutLink href={project.links.code} label={caseStudyCopy.code} className={`case-open__act${project.links.live ? "" : " case-open__act--main"}`} />}
              {study.note && <p className="case-open__note">{study.note}</p>}
            </div>
          </div>
          {opening()}
        </header>
        {study.slug === "threshold" ? <ThresholdLinkState>{essay}</ThresholdLinkState> : essay}
      </article>
      <NextPanel
        label={next ? caseStudyCopy.nextProject : caseStudyCopy.allProjects}
        href={next ? `/things-i-make/${next.slug}` : "/things-i-make"}
        name={next ? next.name : workArchive.heading}
        line={next ? next.outcome : workArchive.note}
        colours={nextColours}
        transition={next ? projectPanelTransition(next.slug) : undefined}
      />
      <ObjectBuilder within="#main-content" />
    </LongForm>
  );
}
