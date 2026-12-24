import type { ReactNode } from "react";
import { Brief, noticed, shortened } from "@/components/parts/brief";
import { CalmOnly } from "@/components/parts/calm-only";
import { ObjectDefs } from "@/components/parts/object-art";
import { PassLight } from "@/components/parts/pass-light";
import { SectionHeading } from "@/components/parts/section-heading";
import { StaffPass } from "@/components/parts/staff-pass";
import { employerPanelTransition, employerTitleStyle, employerTitleTransition, titleLinkTypes, TitleTransition } from "@/components/parts/title-transition";
import { LongForm } from "@/components/site/long-form";
import { chapterMarks } from "@/components/site/role-story-marks";
import {
  AmdScene,
  BackEndScene,
  CertificateScene,
  FlagScene,
  FrontScene,
  HomepageScene,
  ResultsScene,
  ShopScene,
  SimulationScene,
  SixScene,
} from "@/components/site/role-story-scenes";
import { Cloud, Code, Items, Modules, Phased, Runs, Split, Ticket } from "@/components/site/story-finds";
import { EnginePiece, LoadersPiece, RunsPiece, StaleFilePiece } from "@/components/site/price-line";
import { FlagObject, StorySheet, TakenPrint } from "@/components/site/story-objects";
import { PhaseTray, RecordCards, SteelRules } from "@/components/site/story-decisions";
import { Cabinets, Catalogue, Cutaway, Devices, JoveenRules, PageProofs, StoryLightbox, TallyPad } from "@/components/site/joveen-objects";
import { OptegraRules, Passes, SplitTest, StoryLens, TicketRail } from "@/components/site/optegra-objects";
import { NextPanel, StoryBack } from "@/components/site/story-parts";
import { roleGlance } from "@/content/stretch/glance";
import { roleStories } from "@/content/stretch/role-stories";
import { hasLongEmployer, roleStoryBack, roleStoryCopy, roleStorySectionLabels, type RoleStory, type RoleStoryChapter as Chapter, type RoleStorySlug } from "@/content/stretch/role-story";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";
import { passRecords } from "@/content/stretch/staff-pass";

/** The page in reading order: a chapter's prose, set off-centre to the left or right, or a scene between them. */
type Step = { chapter: Chapter; side: "l" | "r" } | { scene: () => ReactNode };

const prose = (chapter: Chapter, side: "l" | "r"): Step => ({ chapter, side });
const scene = (draw: () => ReactNode): Step => ({ scene: draw });

/** Each story's chapters and scenes, as the prototypes lay them out. */
const pages: Record<RoleStorySlug, Step[]> = {
  "bnp-paribas": [
    // Under the calm variant each problem and each decision is beside its object; under `main`'s page, the scenes are after them.
    prose("the-role", "l"),
    scene(SimulationScene),
    prose("the-problems", "r"),
    prose("decisions", "l"),
    scene(FlagScene),
    prose("what-changed", "r"),
    scene(SixScene),
    prose("what-i-took-with-me", "l"),
    scene(CertificateScene),
  ],
  joveen: [
    // Under the calm variant the cutaway beside the role's words (board 7, run 38); under `main`'s page, the shop.
    prose("the-role", "l"),
    scene(Cutaway),
    scene(ShopScene),
    prose("the-problems", "r"),
    prose("decisions", "l"),
    scene(FrontScene),
    prose("what-changed", "r"),
    scene(BackEndScene),
    prose("what-i-took-with-me", "l"),
  ],
  optegra: [
    // Under the calm variant the two passes beside the role's words (board 7, run 39); under `main`'s page, the homepage.
    prose("the-role", "l"),
    scene(Passes),
    scene(HomepageScene),
    prose("the-problems", "r"),
    prose("decisions", "l"),
    scene(AmdScene),
    prose("what-changed", "r"),
    scene(ResultsScene),
    prose("what-i-took-with-me", "l"),
  ],
};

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

/**
 * Under the calm variant BNP Paribas's decisions each sit in a row of their own beside their object (board 6, run 36):
 * the flag's switch, the records and the phase tray. Its problems stand along one line, from the market data to a price. `main`'s page hides the objects, and they leave it once it hydrates.
 */
const pointObjects: Partial<Record<RoleStorySlug, Partial<Record<Chapter, (() => ReactNode)[]>>>> = {
  "bnp-paribas": { "the-problems": [LoadersPiece, StaleFilePiece, EnginePiece, RunsPiece], decisions: [FlagObject, RecordCards, PhaseTray] },
  joveen: { decisions: [PageProofs, Cabinets, Devices, Catalogue] },
  optegra: { decisions: [TicketRail, SplitTest] },
};

/**
 * Under the calm variant two more of BNP Paribas's chapters hold their object (run 37): What changed measured on two
 * steel rules beside its words, and the certificate a pinned print beside What I took with me, its closing habit large.
 */
const chapterObjects: Partial<Record<RoleStorySlug, Partial<Record<Chapter, () => ReactNode>>>> = {
  "bnp-paribas": { "what-changed": SteelRules, "what-i-took-with-me": TakenPrint },
  joveen: { "what-changed": JoveenRules, "what-i-took-with-me": TallyPad },
  optegra: { "what-changed": OptegraRules },
};

/** A chapter: its heading beside its own drawing, then its paragraphs or its points, each opening with its lead. */
function ChapterProse({ story, chapter, side }: { story: RoleStory; chapter: Chapter; side: "l" | "r" }) {
  const { paragraphs, points } = story.sections[chapter];
  const brief = roleGlance[story.slug].sections[chapter];
  const say = (text: string) => <Said slug={story.slug} text={text} />;
  const objects = pointObjects[story.slug]?.[chapter];
  const Held = chapterObjects[story.slug]?.[chapter];
  const modifier = objects ? (chapter === "decisions" ? " essay__prose--decisions" : " essay__prose--line") : Held ? " essay__prose--beside" : "";
  return (
    <section className={`essay__prose essay__prose--${side}${modifier}`} id={chapter} aria-labelledby={`${chapter}-heading`} data-asm="0.55" tabIndex={-1}>
      <SectionHeading id={`${chapter}-heading`} mark={chapterMarks[story.slug][chapter]}>
        {roleStorySectionLabels[chapter]}
      </SectionHeading>
      {brief?.lead && (
        <CalmOnly>
          <p className="brief-short">{noticed(brief.lead)}</p>
        </CalmOnly>
      )}
      {paragraphs?.map((paragraph, index) => (
        <p key={paragraph}>{shortened(paragraph, brief?.paragraphs?.[index], say)}</p>
      ))}
      {Held && <Held />}
      {points && (
        <ul>
          {points.map(({ lead, text }, index) => {
            const Beside = objects?.[index];
            const said = shortened(text, brief?.points?.[index], say);
            return Beside ? (
              <li key={lead} className="essay__decision">
                <span className="essay__words">
                  <strong>{lead}</strong> {said}
                </span>
                <Beside />
              </li>
            ) : (
              <li key={lead}>
                <strong>{lead}</strong> {said}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/**
 * A Role story (GLOSSARY.md; DESIGN.md "Long-form pages"; Take D 7): "← Work", the employer's name, its meta line and
 * lede on the open ground beside that employer's hanging Staff pass; then the essay, the chapters' prose set off-centre
 * between drawn scenes (role-story-scenes.tsx), with small finds in the words; then the next role, or "← Work" on the
 * last. Styles are in story.css (the opening) and role-story.css.
 */
export function RoleStoryPage({ story }: { story: RoleStory }) {
  const next = story.next ? roleStories[story.next] : null;
  // A setting of two facts ("Risk division · London") is two parts, so the stylesheet spaces every dot alike.
  const meta = [story.role, story.dates, ...(story.setting?.split(" · ") ?? [])];
  const titleName = employerTitleTransition(story.slug);
  const glance = roleGlance[story.slug];

  return (
    <LongForm attrs={{ "data-role-story": story.slug }}>
      <ObjectDefs />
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
              {meta.map((part) => (
                <span key={part} className="story-open__part">
                  {part}
                </span>
              ))}
            </p>
            <p className="story-open__lede">
              <Brief full={story.sections.summary.paragraphs?.[0]} short={glance.lede} />
            </p>
            <CalmOnly>
              <dl className="results">
                {glance.results.map(({ value, label }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </CalmOnly>
          </div>
          <PassLight className="story-open__rail">
            <StaffPass slug={story.slug} lead priority />
          </PassLight>
          {/* Under the calm variant BNP Paribas's story opens on the homepage's plotter sheet, and its pass is not shown. */}
          {story.slug === "bnp-paribas" && <StorySheet />}
          {/* And Joveen's on the homepage's lightbox (board 7, run 38). */}
          {story.slug === "joveen" && <StoryLightbox />}
          {/* And Optegra's on the homepage's trial lens over its print (board 7, run 39). */}
          {story.slug === "optegra" && <StoryLens />}
        </header>
        <div className="essay">
          {pages[story.slug].map((step, index) =>
            "chapter" in step ? <ChapterProse key={step.chapter} story={story} chapter={step.chapter} side={step.side} /> : <step.scene key={index} />,
          )}
        </div>
      </article>
      {next ? (
        <NextPanel label={roleStoryCopy.nextRole} href={`/work/${next.slug}`} name={passRecords[next.slug].short} line={`${next.role} · ${next.dates}`} colours={next.panel} transition={employerPanelTransition(next.slug)} />
      ) : (
        <nav className="frame story-next" aria-label={roleStoryCopy.backToWork}>
          <StoryBack href={roleStoryBack.href} label={roleStoryBack.label} transitionTypes={titleLinkTypes(titleName)} />
        </nav>
      )}
    </LongForm>
  );
}
