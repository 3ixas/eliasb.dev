import { Fragment, type ReactNode } from "react";
import { Brief, shortened } from "@/components/parts/brief";
import { ObjectDefs } from "@/components/parts/object-art";
import { SectionHeading } from "@/components/parts/section-heading";
import { projectPanelTransition, projectTitleTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { ArgusPicture } from "@/components/site/case-study-argus";
import { CityFind, Cut, Deposit, Latency, Sleep, Speed, ThresholdLinkState, Wohnviertel } from "@/components/site/case-study-finds";
import { FlowtimePicture } from "@/components/site/case-study-flowtime";
import { caseStudyMarks } from "@/components/site/case-study-marks";
import { CaseStudyPicture, OpeningFigure, ReferBack, type PictureCommand } from "@/components/site/case-study-picture";
import { LinkScene, ShotScene, TotalsScene } from "@/components/site/case-study-scenes";
import { ThresholdPicture } from "@/components/site/case-study-threshold";
import { thresholdDecisions } from "@/components/site/threshold-rows";
import { flowtimeDecisions, FlowtimeStore } from "@/components/site/flowtime-rows";
import type { CaseRowObject } from "@/components/site/case-rows";
import { ArgusStream, FocusTimer } from "@/components/site/things-plates";
import { swingTagArt } from "@/components/site/things-i-make";
import { argusDecisions, ArgusBuilt } from "@/components/site/argus-rows";
import { timerArt } from "@/components/site/timer-layers";
import { CalmOnly } from "@/components/parts/calm-only";
import { CaseJar } from "@/components/site/case-jar";
import { jarArt } from "@/components/site/jar-layers";
import { siteCopy } from "@/content/stretch/site-copy";
import { thresholdLinkParts, thresholdStart } from "@/content/stretch/threshold-link";
import { LongForm } from "@/components/site/long-form";
import { OutLink } from "@/components/site/site-link";
import { NextPanel, StoryBack } from "@/components/site/story-parts";
import { projects, type CaseStudySlug, type Project } from "@/content/projects";
import { argusProvenanceCopy } from "@/content/stretch/argus-provenance";
import { caseStudies } from "@/content/stretch/case-studies";
import { caseStudyCopy, caseStudySectionLabels, type CaseStudy, type CaseStudySectionKey as Chapter } from "@/content/stretch/case-study";
import { caseGlance } from "@/content/stretch/glance";
import { caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { flowtimeBreakCopy } from "@/content/stretch/flowtime-break";
import { workArchive } from "@/content/stretch/site-copy";

/** A case study's project: the catalogue holds its name, type, year, links, screenshot and panel colours (`assertCatalogue` checks them). */
function projectFor(slug: string): Project & Required<Pick<Project, "panel" | "screenshot">> {
  const project = projects.find((entry) => entry.slug === slug);
  if (!project?.panel || !project.screenshot) throw new Error(`Case study "${slug}" needs its project's panel and screenshot.`);
  return project as Project & Required<Pick<Project, "panel" | "screenshot">>;
}

/** The page in reading order: a chapter's prose, set off-centre to the left or right, or a scene between them. */
type Step = { chapter: Chapter; side: "l" | "r" } | { scene: () => ReactNode };
const prose = (chapter: Chapter, side: "l" | "r"): Step => ({ chapter, side });
const scene = (draw: () => ReactNode): Step => ({ scene: draw });

const argusShot = () => {
  const { figure } = caseStudies["argus-risk"].sections.decisions;
  if (!figure) throw new Error("Argus Risk's Decisions needs its positions screenshot.");
  return <ShotScene field="argus" image={figure} caption={figure.caption} />;
};
const flowtimeShot = () => <ShotScene field="flowtime" image={projectFor("flowtime").screenshot} />;

/** Each study's chapters and scenes, as the prototypes lay them out. */
const pages: Record<CaseStudySlug, Step[]> = {
  threshold: [
    prose("where-it-started", "l"),
    prose("written-down-first", "r"),
    prose("decisions", "l"),
    scene(TotalsScene),
    prose("how-its-built", "r"),
    scene(LinkScene),
    prose("where-it-stands", "l"),
    prose("whats-next", "r"),
  ],
  "argus-risk": [
    prose("where-it-started", "l"),
    prose("written-down-first", "r"),
    prose("decisions", "l"),
    scene(argusShot),
    prose("how-its-built", "r"),
    scene(ArgusBuilt),
    prose("where-it-stands", "l"),
    prose("whats-next", "r"),
  ],
  flowtime: [
    prose("where-it-started", "l"),
    prose("written-down-first", "r"),
    prose("decisions", "l"),
    prose("how-its-built", "r"),
    scene(FlowtimeStore),
    prose("where-it-stands", "l"),
    scene(flowtimeShot),
    prose("whats-next", "r"),
  ],
};

/** Each study's opening picture and its caption. */
const openings: Record<CaseStudySlug, { picture: () => ReactNode; caption?: string }> = {
  threshold: { picture: () => <ThresholdPicture /> },
  "argus-risk": { picture: () => <ArgusPicture shot={projectFor("argus-risk").screenshot} />, caption: argusProvenanceCopy.caption },
  flowtime: { picture: () => <FlowtimePicture />, caption: flowtimeBreakCopy.caption },
};

/** The phrases in each study's words that are finds, or sentences that set the opening picture. */
type Inline = { phrase: string; draw: (chapter: Chapter) => ReactNode };
const refer = (command: PictureCommand, phrase: string, pressable?: boolean): Inline => ({
  phrase,
  draw: (chapter) => (
    <ReferBack command={command} chapter={caseStudySectionLabels[chapter]} section={chapter} pressable={pressable}>
      {phrase}
    </ReferBack>
  ),
});
const found = (phrase: string, find: ReactNode): Inline => ({ phrase, draw: () => find });

const { threshold, "argus-risk": argus, flowtime } = caseStudyPictures;
const inlines: Record<CaseStudySlug, Inline[]> = {
  threshold: [
    refer("apart", threshold.sets.apart),
    ...threshold.sets.answers.map(({ phrase }, index) => refer(`answer-${index}` as PictureCommand, phrase, true)),
    found(threshold.finds.deposit.phrase, <Deposit />),
    found(threshold.finds.wohnviertel, <Wohnviertel />),
    ...(["london", "zurich", "basel"] as const).map((city) => found(threshold.finds.cities[city], <CityFind city={city} />)),
  ],
  "argus-risk": [refer("event", argus.sets.event), refer("fresh", argus.sets.fresh), found(argus.finds.speed, <Speed />), found(argus.finds.latency, <Latency />)],
  flowtime: [refer("follows", flowtime.sets.follows), found(flowtime.finds.cut, <Cut />), found(flowtime.finds.sleep, <Sleep />)],
};

/** A sentence with each find or sentence-that-sets-the-picture in place of the phrase it sits on. */
function Said({ slug, chapter, text }: { slug: CaseStudySlug; chapter: Chapter; text: string }) {
  const placed = inlines[slug]
    .map((inline) => ({ ...inline, at: text.indexOf(inline.phrase) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at);
  if (!placed.length) return text;
  const parts: ReactNode[] = [];
  let from = 0;
  placed.forEach(({ phrase, draw, at }) => {
    parts.push(text.slice(from, at));
    parts.push(<Fragment key={phrase}>{draw(chapter)}</Fragment>);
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
      <blockquote className="prd-sheet__quote">
        <span className="prd-sheet__mark" aria-hidden="true">
          “
        </span>
        {quote}”
      </blockquote>
      {after && <p className="prd-sheet__around">{after}</p>}
      <figcaption>{date ? `${caseStudyCopy.fromPrd} · ${date}` : caseStudyCopy.fromPrd}</figcaption>
    </figure>
  );
}

/**
 * The studies built under the calm variant (board 8, runs 40 to 42): each decision in a row of its own beside its object,
 * or set as type across its row when it has none; the opening's object from the homepage; the next project a plain line.
 */
const decisionObjects: Record<CaseStudySlug, CaseRowObject[]> = { threshold: thresholdDecisions, "argus-risk": argusDecisions, flowtime: flowtimeDecisions };
const calmOpenings: Record<CaseStudySlug, () => ReactNode> = {
  threshold: () => <CaseJar art={jarArt} newTab={siteCopy.newTab(thresholdLinkParts(thresholdStart).host)} />,
  "argus-risk": () => (
    <div className="case-tags plate__pic--argus" data-engine="" data-picture="">
      <ArgusStream art={swingTagArt} />
    </div>
  ),
  flowtime: () => <FocusTimer art={timerArt} />,
};

/** A chapter: its heading beside its own drawing, its lead line, then its paragraphs or its points (On paper: the sheet). */
function ChapterProse({ study, chapter, side }: { study: CaseStudy; chapter: Chapter; side: "l" | "r" }) {
  const { heading, paragraphs, points } = study.sections[chapter];
  const said = (text: string) => <Said slug={study.slug} chapter={chapter} text={text} />;
  const brief = caseGlance[study.slug].sections[chapter];
  const objects = chapter === "decisions" ? decisionObjects[study.slug] : undefined;
  return (
    <section className={`essay__prose essay__prose--${side}`} id={chapter} aria-labelledby={`${chapter}-heading`} data-asm="0.55" tabIndex={-1}>
      <SectionHeading id={`${chapter}-heading`} mark={caseStudyMarks[study.slug][chapter]}>
        {caseStudySectionLabels[chapter]}
      </SectionHeading>
      {heading && <p className="essay__lead">{heading}</p>}
      {paragraphs?.map((paragraph, index) => <p key={paragraph}>{shortened(paragraph, brief?.paragraphs?.[index], said)}</p>)}
      {points && (
        <ul>
          {points.map(({ lead, text }, index) => {
            const Beside = objects?.[index];
            return objects ? (
              <li key={lead} className={Beside ? "case-row" : "case-row case-row--type"}>
                <span className="case-row__words">
                  <strong>{said(lead)}</strong> {said(text)}
                </span>
                {Beside && <Beside />}
              </li>
            ) : (
              <li key={lead}>
                <strong>{said(lead)}</strong> {shortened(text, brief?.points?.[index], said)}
              </li>
            );
          })}
        </ul>
      )}
      {chapter === "written-down-first" && <PrdSheet study={study} />}
    </section>
  );
}

/**
 * A case study (GLOSSARY.md; DESIGN.md "Long-form pages"; Take D 8): "← Things I make", the project's name, its type
 * and year, its outcome, stack and links, above its homepage picture grown and working, with an object of its own that
 * turns it over; then the essay, the chapters' prose set off-centre between drawn scenes, with small finds in the words
 * and sentences that set the picture at the top; then the next project, or All projects on the last. Styles are in
 * case-study.css, with the essay's in role-story.css and the finds' in story-finds.css.
 */
export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const project = projectFor(study.slug);
  const next = study.next ? projectFor(study.next) : null;
  const titleName = projectTitleTransition(study.slug);
  const opening = openings[study.slug];
  const calmOpening = calmOpenings[study.slug];
  const essay = (
    <div className="essay">
      {pages[study.slug].map((step, index) =>
        "chapter" in step ? <ChapterProse key={step.chapter} study={study} chapter={step.chapter} side={step.side} /> : <step.scene key={index} />,
      )}
    </div>
  );

  return (
    <LongForm attrs={{ "data-case-study": study.slug, "data-calm-case": "" }}>
      <ObjectDefs />
      <CaseStudyPicture>
        <article className="frame story" aria-labelledby="case-study-title">
          <header className="case-open">
            <div className="case-open__words">
              <StoryBack href="/things-i-make" label={caseStudyCopy.back} transitionTypes={titleLinkTypes(titleName)} />
              <TitleTransition name={titleName}>
                <h1 id="case-study-title" className="case-open__title">
                  {project.name}
                </h1>
              </TitleTransition>
              <div className="case-open__side">
                <p className="story-open__meta case-open__meta">
                  {[...project.type.split(" · "), String(project.year)].map((part) => (
                    <span key={part} className="story-open__part">
                      {part}
                    </span>
                  ))}
                </p>
                <p className="case-open__lede">
                  <Brief full={study.description} short={caseGlance[study.slug].lede} />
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
            </div>
            <OpeningFigure caption={opening.caption}>{opening.picture()}</OpeningFigure>
            {/* Under the calm variant a built study opens on the homepage's own object, and its old picture is not shown (runs 40 to 42). */}
            <CalmOnly>{calmOpening()}</CalmOnly>
          </header>
          {study.slug === "threshold" ? <ThresholdLinkState>{essay}</ThresholdLinkState> : essay}
        </article>
      </CaseStudyPicture>
      {/* Under the calm variant the next project, or All projects on the last, is a plain line on the ground (board 8). */}
      <CalmOnly>
        <nav className="frame case-next" aria-label={next ? caseStudyCopy.nextProject : caseStudyCopy.allProjects}>
          <a className="case-next__link" href={next ? `/things-i-make/${next.slug}` : "/things-i-make"}>
            <span className="case-next__label">{next ? caseStudyCopy.nextProject : caseStudyCopy.allProjects}</span>
            <span className="case-next__name">{next ? next.name : workArchive.heading}</span>
            <span className="case-next__line">{next ? next.outcome : workArchive.note}</span>
          </a>
        </nav>
      </CalmOnly>
      {next ? (
        <NextPanel label={caseStudyCopy.nextProject} href={`/things-i-make/${next.slug}`} name={next.name} line={next.outcome} colours={next.panel} transition={projectPanelTransition(next.slug)} />
      ) : (
        <NextPanel label={caseStudyCopy.allProjects} href="/things-i-make" name={workArchive.heading} line={workArchive.note} />
      )}
    </LongForm>
  );
}
