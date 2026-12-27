import { DotLine } from "@/components/parts/dot-line";
import type { ReactNode } from "react";
import { Brief, noticed, shortened } from "@/components/parts/brief";
import { employerPanelTransition, employerTitleStyle, employerTitleTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { ObjectBuilder } from "@/components/site/object-builder";
import { EssayChapter } from "@/components/site/essay";
import { LongForm } from "@/components/site/long-form";
import { chapterMarks } from "@/components/site/role-story-marks";
import { Cloud, Code, Items, Modules, Phased, Runs, Split, Ticket } from "@/components/site/story-finds";
import { EnginePiece, LoadersPiece, RunsPiece, StaleFilePiece } from "@/components/site/price-line";
import { FlagObject, StorySheet, TakenPrint } from "@/components/site/story-objects";
import { PhaseTray } from "@/components/site/phase-tray";
import { Cabinets, Cutaway, Devices, StoryLightbox } from "@/components/site/joveen-objects";
import { Passes, SplitTest, StoryLens, TicketRail } from "@/components/site/optegra-objects";
import { NextPanel, StoryBack } from "@/components/site/story-parts";
import { roleGlance } from "@/content/stretch/glance";
import { roleStories } from "@/content/stretch/role-stories";
import { hasLongEmployer, roleStoryBack, roleStoryCopy, roleStorySectionKeys, roleStorySectionLabels, type RoleStory, type RoleStoryChapter as Chapter, type RoleStorySlug } from "@/content/stretch/role-story";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { passRecords } from "@/content/stretch/staff-pass";

/**
 * The objects in each story, after the one it opens on: a chapter's own, and its points' by their place. Three or so to a
 * story, each showing something no other does; a point without one is words. BNP Paribas's problems stand along one line,
 * from the market data to a price.
 */
type Objects = Partial<Record<Chapter, { along?: "line"; object?: ReactNode; points?: readonly ReactNode[] }>>;
const objects: Record<RoleStorySlug, Objects> = {
  "bnp-paribas": {
    "the-problems": { along: "line", points: [<LoadersPiece key="loaders" />, <StaleFilePiece key="file" />, <EnginePiece key="engine" />, <RunsPiece key="runs" />] },
    decisions: { points: [<FlagObject key="flag" />, null, <PhaseTray key="phases" />] },
    "what-i-took-with-me": { object: <TakenPrint /> },
  },
  joveen: { "the-role": { object: <Cutaway /> }, decisions: { points: [null, <Cabinets key="cabinets" />, <Devices key="devices" />] } },
  optegra: { "the-role": { object: <Passes /> }, decisions: { points: [<TicketRail key="rail" />, <SplitTest key="test" />] } },
};

/** Every section but the summary, which is the opening's lede. */
const chapters = roleStorySectionKeys.filter((key) => key !== "summary");

/** The small finds in each story's words: the phrase each sits on, and the find. */
const { "bnp-paribas": bnp, joveen, optegra } = roleStoryScenes;
const finds: Record<RoleStorySlug, { phrase: string; find: ReactNode }[]> = {
  "bnp-paribas": [{ phrase: bnp.runs.phrase, find: <Runs /> }],
  joveen: [
    { phrase: joveen.modules.phrase, find: <Modules /> },
    { phrase: joveen.cloud.phrase, find: <Cloud /> },
    { phrase: joveen.items.phrase, find: <Items /> },
  ],
  optegra: [
    { phrase: optegra.split.phrase, find: <Split /> },
    { phrase: optegra.ticket.phrase, find: <Ticket /> },
    { phrase: optegra.code.phrase, find: <Code /> },
  ],
};

/** A sentence with its find in place of the phrase it names; "Give AI work phases" is its phases and "skipping ahead". */
function Said({ slug, text }: { slug: RoleStorySlug; text: string }) {
  if (slug === "bnp-paribas" && text.includes(bnp.skip.phrase)) return <Phased text={text} />;
  const found = finds[slug].find(({ phrase }) => text.includes(phrase));
  if (!found) return text;
  const at = text.indexOf(found.phrase);
  return (
    <>
      {text.slice(0, at)}
      {found.find}
      {text.slice(at + found.phrase.length)}
    </>
  );
}

/** A chapter by its short words (glance.ts), or nothing where the results at the top have said it all. */
function RoleChapter({ story, chapter }: { story: RoleStory; chapter: Chapter }) {
  const { paragraphs = [], points } = story.sections[chapter];
  const brief = roleGlance[story.slug].sections[chapter];
  if (!points && paragraphs.every((_, index) => brief?.paragraphs?.[index] === null)) return null;
  const say = (text: string) => <Said slug={story.slug} text={text} />;
  const placed = objects[story.slug][chapter];
  return (
    <EssayChapter
      id={chapter}
      label={roleStorySectionLabels[chapter]}
      mark={chapterMarks[story.slug][chapter]}
      lead={brief?.lead && <p className="brief-short">{noticed(brief.lead)}</p>}
      paragraphs={paragraphs.map((paragraph, index) => shortened(paragraph, brief?.paragraphs?.[index], say))}
      points={points?.map(({ lead, text }, index) => ({ key: lead, lead, text: shortened(text, brief?.points?.[index], say), object: placed?.points?.[index] }))}
      object={placed?.object}
      along={placed?.along}
    />
  );
}

/**
 * A Role story (GLOSSARY.md; DESIGN.md "Long-form pages"; Take D 7): "← Work", the employer's name, its meta line and
 * lede beside its homepage object; its results; then its chapters (essay.tsx), with small finds in the words; then the next
 * role, or "← Work" on the last. Styles are in story.css (the opening) and essay.css.
 */
export function RoleStoryPage({ story }: { story: RoleStory }) {
  const next = story.next ? roleStories[story.next] : null;
  // A setting of two facts ("Risk division · London") is two parts, so the stylesheet spaces every dot alike.
  const meta = [story.role, story.dates, ...(story.setting?.split(" · ") ?? [])];
  const titleName = employerTitleTransition(story.slug);
  const glance = roleGlance[story.slug];

  return (
    <LongForm attrs={{ "data-role-story": story.slug }}>
      <article className="frame story" aria-labelledby="role-story-title">
        <header className="story-open">
          <div className="story-open__text">
            <StoryBack href={roleStoryBack.href} label={roleStoryBack.label} transitionTypes={titleLinkTypes(titleName)} />
            <TitleTransition name={titleName} share={employerTitleStyle(story.slug)}>
              <h1 id="role-story-title" className="story-open__title" data-long={hasLongEmployer(story) ? "" : undefined}>
                {story.employer}
              </h1>
            </TitleTransition>
            <p className="story-open__meta">
              <DotLine facts={meta} />
            </p>
            <p className="story-open__lede">
              <Brief short={glance.lede} />
            </p>
          </div>
          {/* Each story opens on its homepage object. */}
          {story.slug === "bnp-paribas" && <StorySheet />}
          {story.slug === "joveen" && <StoryLightbox />}
          {story.slug === "optegra" && <StoryLens />}
        </header>
        <dl className="results">
          {glance.results.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="essay">
          {chapters.map((chapter) => (
            <RoleChapter key={chapter} story={story} chapter={chapter} />
          ))}
        </div>
      </article>
      {next ? (
        <NextPanel
          label={roleStoryCopy.nextRole}
          href={`/work/${next.slug}`}
          name={passRecords[next.slug].short}
          line={`${next.role} · ${next.dates}`}
          colours={next.panel}
          transition={employerPanelTransition(next.slug)}
        />
      ) : (
        <nav className="frame story-next" aria-label={roleStoryCopy.backToWork}>
          <StoryBack href={roleStoryBack.href} label={roleStoryBack.label} transitionTypes={titleLinkTypes(titleName)} />
        </nav>
      )}
      <ObjectBuilder within="#main-content" />
    </LongForm>
  );
}
