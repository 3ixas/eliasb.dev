import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/pass.css";
import "@/app/projects.css";
import "@/app/home.css";
import "@/app/story.css";
import "@/app/role-story.css";
import "@/app/case-study.css";
import { Panel, PanelHead } from "@/components/parts/panel";
import { PassCard } from "@/components/parts/staff-pass";
import { ProjectPanel } from "@/components/parts/project-panel";
import { NextPanel } from "@/components/site/story-parts";
import { ProjectRow } from "@/components/site/things-i-make";
import { ThresholdLinkView } from "@/components/site/threshold-link";
import { WhereImHeaded } from "@/components/site/where-im-headed";
import { projects, type Project } from "@/content/projects";
import { roleStories } from "@/content/stretch/role-stories";
import { passHang, passRecords } from "@/content/stretch/staff-pass";
import { TEXT_LIMITS } from "@/content/stretch/story";
import { thresholdLinkCopy, type ThresholdChoice } from "@/content/stretch/threshold-link";
import { work } from "@/content/stretch/work";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/*
 * The worst plausible value for each printed field, plus empty, one and huge, put through the same parts as the real
 * data (R-35). "Limit" values are the longest the content checks accept (TEXT_LIMITS); "huge" goes past them, to show the
 * layout bends before it breaks. A spaced name wraps; an unbroken one breaks anywhere.
 */
const spaced = (length: number) => "Meridian Atlantic Continental Banking and Settlement Group of Companies International".slice(0, length).trimEnd();
const unbroken = (length: number) => "Pneumonoultramicroscopicsilicovolcanoconiosis-Supercalifragilistic".slice(0, length);

const template = projects[0];
const project = (overrides: Partial<Project>): Project => ({ ...template, ...overrides });
const noShot = { screenshot: undefined };
const field = roleStories.joveen.panel;

/* The parts the refinement added (#544). No content check limits these values, so each is well past what the site prints. */
const sentence = "Reconciling intraday settlement exposure across counterparties, venues and currencies before the cut-off";
const identifier = "PricingEngineConfigurationDependencyInjection";

const bars = work.headed.bars.map((bar) => ({ ...bar, title: `${sentence}.`, soFar: { ...bar.soFar, text: `${sentence}, ${sentence.toLowerCase()}.` } }));

/** Threshold's longest real link: the choices come from Threshold's own lists. */
const longChoice: ThresholdChoice = { city: "london", district: "hammersmith-fulham", place: "studio" };

const row = (key: string, overrides: Partial<Project>) => <ProjectRow key={key} project={project({ slug: key, ...overrides })} />;

/** The pass for an employer of this name, in the current pass's colours. */
const pass = (name: string, id: string) => (
  <PassCard id={id} name={`Staff pass: ${name}`} record={{ ...passRecords["bnp-paribas"], short: name }} hang={passHang["bnp-paribas"]} role="Software Engineer" dates="Jul 2025 – now" panel={roleStories["bnp-paribas"].panel} />
);

export default async function WorstCaseFixtures() {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();

  return (
    <main id="main-content" tabIndex={-1} style={{ minHeight: "100vh", background: "var(--page)", color: "var(--ink)", fontFamily: "var(--sans)", paddingBottom: 144 }}>
      <div className="frame">
        <h1 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: "var(--type-title)", lineHeight: 0.95, letterSpacing: "-0.04em", paddingBlock: "96px 0" }}>Worst case</h1>

        <section className="section" aria-labelledby="passes" data-case="passes" style={{ paddingTop: 64 }}>
          <h2 id="passes" className="section__title">
            Passes
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
            {pass(spaced(TEXT_LIMITS.passName), "limit")}
            {pass(spaced(78), "huge")}
            {pass(unbroken(TEXT_LIMITS.name), "unbroken")}
            {pass("", "empty")}
          </div>
        </section>

        <section className="section" aria-labelledby="heads" data-case="heads">
          <h2 id="heads" className="section__title">
            Panel names
          </h2>
          <div className="panels panels--two">
            <Panel colours={field}>
              <PanelHead name={spaced(TEXT_LIMITS.name)} meta={[spaced(TEXT_LIMITS.name), "Jul 2025 – now"]} />
            </Panel>
            <Panel colours={field}>
              <PanelHead name={unbroken(TEXT_LIMITS.name)} meta={[unbroken(TEXT_LIMITS.name)]} />
            </Panel>
            <Panel colours={field}>
              <PanelHead name={spaced(78)} meta={[spaced(78), unbroken(50)]} />
            </Panel>
            <Panel colours={field}>
              <PanelHead name="" />
            </Panel>
          </div>
        </section>

        <section className="section" aria-labelledby="projects" data-case="projects">
          <h2 id="projects" className="section__title">
            Projects
          </h2>
          <div className="panels panels--two">
            <ProjectPanel project={project({ name: spaced(TEXT_LIMITS.name), outcome: spaced(78), ...noShot })} line={spaced(78)} />
            <ProjectPanel project={project({ name: unbroken(TEXT_LIMITS.name), ...noShot })} line={spaced(78)} />
            <ProjectPanel project={project({ name: spaced(78) })} line={spaced(78)} meta />
            <ProjectPanel project={project({ name: "", outcome: "", links: { live: "https://example.com" }, ...noShot, panel: undefined })} line="" />
          </div>
          <div style={{ marginTop: 32 }}>
            <ProjectPanel project={project({ name: spaced(TEXT_LIMITS.name) })} line={spaced(78)} wide />
          </div>
        </section>

        <div data-case="headed">
          <WhereImHeaded bars={bars} />
        </div>

        <section className="section essay" aria-labelledby="figures-working" data-case="working">
          <h2 id="figures-working" className="section__title" style={{ gridColumn: "1 / -1" }}>
            Threshold&apos;s link
          </h2>
          <figure className="essay__scene essay__scene--full scene--link">
            <div className="field field--threshold">
              <ThresholdLinkView choice={longChoice} />
            </div>
            <figcaption>{thresholdLinkCopy.caption}</figcaption>
          </figure>
        </section>

        <section className="section essay" aria-labelledby="cards" data-case="cards">
          <h2 id="cards" className="section__title" style={{ gridColumn: "1 / -1" }}>
            Chapter points
          </h2>
          <div className="essay__prose essay__prose--l">
            <ul>
              <li>
                <strong>{sentence}.</strong> {sentence}, {sentence.toLowerCase()}.
              </li>
              <li>
                <strong>Replace {identifier}.</strong> {identifier} resolved every dependency at start-up.
              </li>
            </ul>
          </div>
        </section>

        <section className="section" aria-labelledby="rows" data-case="rows">
          <h2 id="rows" className="section__title">
            Project rows
          </h2>
          <ul className="rows things__rows">
            {row("long", { name: spaced(TEXT_LIMITS.name), outcome: `${sentence}.`, links: { code: "https://example.com" } })}
            {row("unbroken", { name: unbroken(TEXT_LIMITS.name), outcome: `${sentence}.` })}
          </ul>
        </section>

        <div data-case="next">
          <NextPanel label="Next role" href="#next" name={spaced(TEXT_LIMITS.name)} line={spaced(78)} colours={field} />
          <NextPanel label="Next project" href="#next" name={unbroken(TEXT_LIMITS.name)} line="" colours={field} />
        </div>
      </div>
    </main>
  );
}
