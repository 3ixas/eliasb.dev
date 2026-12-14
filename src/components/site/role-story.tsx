import type { ReactNode } from "react";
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
import { NextPanel, StoryBack } from "@/components/site/story-parts";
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
    prose("the-role", "l"),
    scene(ShopScene),
    prose("the-problems", "r"),
    prose("decisions", "l"),
    scene(FrontScene),
    prose("what-changed", "r"),
    scene(BackEndScene),
    prose("what-i-took-with-me", "l"),
  ],
  optegra: [
    prose("the-role", "l"),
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

/** A chapter: its heading beside its own drawing, then its paragraphs or its points, each opening with its lead. */
function ChapterProse({ story, chapter, side }: { story: RoleStory; chapter: Chapter; side: "l" | "r" }) {
  const { paragraphs, points } = story.sections[chapter];
  return (
    <section className={`essay__prose essay__prose--${side}`} id={chapter} aria-labelledby={`${chapter}-heading`} data-asm="0.55" tabIndex={-1}>
      <SectionHeading id={`${chapter}-heading`} mark={chapterMarks[story.slug][chapter]}>
        {roleStorySectionLabels[chapter]}
      </SectionHeading>
      {paragraphs?.map((paragraph) => (
        <p key={paragraph}>
          <Said slug={story.slug} text={paragraph} />
        </p>
      ))}
      {points && (
        <ul>
          {points.map(({ lead, text }) => (
            <li key={lead}>
              <strong>{lead}</strong> <Said slug={story.slug} text={text} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Step({ story, step }: { story: RoleStory; step: Step }) {
  return "chapter" in step ? <ChapterProse story={story} chapter={step.chapter} side={step.side} /> : <step.scene />;
}

/**
 * The steps in blocks: a chapter followed by a scene is one block, anything else a block of its own. The block is a box
 * only under the calm climb's variant 3 (calm.css); elsewhere it lays out as its children.
 */
function blocks(steps: readonly Step[]): Step[][] {
  const out: Step[][] = [];
  steps.forEach((step, index) => {
    const before = steps[index - 1];
    if ("scene" in step && before && "chapter" in before && out.at(-1)?.length === 1) out.at(-1)!.push(step);
    else out.push([step]);
  });
  return out;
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
            <p className="story-open__lede">{story.sections.summary.paragraphs?.[0]}</p>
          </div>
          <PassLight className="story-open__rail">
            <StaffPass slug={story.slug} lead priority />
          </PassLight>
        </header>
        <div className="essay">
          {blocks(pages[story.slug]).map((block, index) =>
            block.length === 1 ? (
              <Step key={index} story={story} step={block[0]} />
            ) : (
              // Calm climb prototype, variant 3: a chapter and the scene after it are one block, the scene's stage.
              <div key={index} className="essay__block" data-asm="stage">
                {block.map((step, at) => (
                  <Step key={at} story={story} step={step} />
                ))}
              </div>
            ),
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
