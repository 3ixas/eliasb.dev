import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/story.css";
import { MeasurePair, MeasureSide } from "@/components/parts/measure";
import { HeldScene } from "@/components/parts/held-scene";
import { Count, OnView } from "@/components/parts/on-view";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { sectionLinks } from "@/components/site/sections";
import { Arrow, Panel, PanelHead } from "@/components/parts/panel";
import { featuredSlugs, projects } from "@/content/projects";
import { caseStudies } from "@/content/stretch/case-studies";
import { roleStories, roleStorySlugs } from "@/content/stretch/role-stories";
import { workPairs, type Pair } from "@/content/stretch/work-picture-facts";
import { HeldReadout } from "./held-readout";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const featured = featuredSlugs.map((slug) => projects.find((project) => project.slug === slug)!);
const bnpScale = roleStories["bnp-paribas"].figures?.["what-changed"];
const bnpRows = bnpScale?.kind === "scale" ? bnpScale.rows : [];
// One pair of each unit a comparison draws: a latency, minutes with a bound (Joveen's deploys, from its Role story), a rate and a change.
const deploys: Pair = { slug: "joveen", what: "Time to deploy", value: "10 min → under 2", unit: "minutes", before: { amount: 10 }, after: { amount: 2, under: true } };
const pairs = [workPairs[0], deploys, workPairs[1], workPairs[2]];
const others = projects.filter((project) => !(featuredSlugs as readonly string[]).includes(project.slug));

/**
 * The shared parts (parts.css and ground.css; DESIGN.md "Section headings", "Controls" and "Motion") on the page and on
 * every panel field, for the end-to-end suite and its pictures. Its groups carry `data-shot` for e2e/materials.spec.ts:
 * the section headings, which sit in the first screen so no scroll changes which is marked, the controls and rows on
 * paper. Panels retire with the surfaces that draw them, so they are shown here without a picture of their own.
 * Comparisons shows one of each unit's drawing (#456). Below the fold it holds a panel that rises, a figure that counts
 * and bars that grow, then scroll assembly (a picture and words) and a held scene, which ScrollAssembly and HeldScene drive.
 * It exists on Vercel previews, for Elias to judge (#476), and when the server is started with BOARD_FIXTURES=1, never in production.
 */
export default async function PartsFixtures() {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1" && process.env.VERCEL_ENV !== "preview") notFound();

  return (
    <main id="main-content" tabIndex={-1} style={{ minHeight: "100vh", background: "var(--page)", color: "var(--ink)", fontFamily: "var(--sans)", paddingBottom: 144 }}>
      <div className="frame">
        <h1 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: "var(--type-title)", lineHeight: 0.95, letterSpacing: "-0.04em", paddingBlock: "96px 0" }}>Parts</h1>

        <section aria-label="Section headings" style={{ paddingTop: 48 }}>
          <div data-shot="headings" style={{ display: "flex", flexWrap: "wrap", gap: "24px 48px", padding: 16, background: "var(--page)" }}>
            {sectionLinks.map(({ id, label }) => (
              <SectionHeading key={id} id={`heading-${id}`} mark={sectionMarks[id]}>
                {label}
              </SectionHeading>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="controls" style={{ paddingTop: 64 }}>
          <h2 id="controls" className="section__title">
            Controls
          </h2>
          <div data-shot="controls" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 16px", padding: 16, background: "var(--page)" }}>
            <button className="button" type="button">
              Copy
            </button>
            <a className="button" href="#controls">
              Download PDF
            </a>
            <div role="group" aria-label="Filter projects" style={{ display: "flex", gap: 8 }}>
              <button className="button" type="button" aria-pressed="true">
                All
              </button>
              <button className="button" type="button" aria-pressed="false">
                Products
              </button>
            </div>
            <a className="text-link" href="#controls">
              Everything I’ve built ({String(projects.length).padStart(2, "0")})
              <Arrow />
            </a>
            <ul className="chips" aria-label="Stack">
              {caseStudies.threshold.stack.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
            <span className="chip chip--source" style={{ ["--source" as string]: "var(--green)" }}>
              BNP Paribas
            </span>
          </div>
        </section>

        <section className="section" aria-labelledby="panels">
          <h2 id="panels" className="section__title">
            Panels
          </h2>
          <div className="panels panels--three" style={{ background: "var(--page)" }}>
            {roleStorySlugs.map((slug) => {
              const story = roleStories[slug];
              return (
                <Panel key={slug} as="article" colours={story.panel} data-panel={slug}>
                  <PanelHead name={story.employer} meta={[story.role, story.dates]} />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>
                    <a className="pill" href={`#${slug}`}>
                      The {story.employer} story <Arrow />
                    </a>
                    <a className="pill pill--outline" href={`#${slug}`}>
                      Code <Arrow out />
                    </a>
                  </div>
                </Panel>
              );
            })}
            {featured.map((project) => (
              <Panel key={project.slug} as="article" colours={project.panel} data-panel={project.slug}>
                <PanelHead name={project.name} meta={[project.type, String(project.year)]} />
                <ul className="chips" aria-label="Stack" style={{ marginTop: 24 }}>
                  {caseStudies[project.slug as keyof typeof caseStudies]?.stack.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
                  <a className="pill" href={`#${project.slug}`}>
                    Live site <Arrow out />
                  </a>
                  <a className="pill pill--outline" href={`#${project.slug}`}>
                    Code <Arrow out />
                  </a>
                </div>
              </Panel>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="rows">
          <h2 id="rows" className="section__title">
            Rows on paper
          </h2>
          <div data-shot="rows" style={{ background: "var(--page)" }}>
            <Panel as="div" data-panel="paper">
              <PanelHead name="Things I make" />
              <ul className="rows" style={{ marginTop: 24 }}>
                {others.map((project) => (
                  <li key={project.slug}>
                    <a className="row" href={`#${project.slug}`}>
                      <span className="row__name">{project.name}</span>
                      <span className="row__line">{project.outcome}</span>
                      <span className="row__meta">
                        {project.year} <Arrow />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </section>

        <section className="section" aria-labelledby="comparisons">
          <h2 id="comparisons" className="section__title">
            Comparisons
          </h2>
          <div className="panels panels--two">
            <Panel colours={roleStories["bnp-paribas"].panel} className="story-fig__panel" data-shot="comparisons-sides">
              <ul className="cmps">
                {bnpRows.map((row) => (
                  <li key={row.what} data-unit={row.unit}>
                    <h3>{row.what}</h3>
                    <p className="cmp">
                      <span>Before</span>
                      <b>{row.before.label}</b>
                      <MeasureSide measure={row} side="before" />
                    </p>
                    <p className="cmp cmp--after">
                      <span>After</span>
                      <b>{row.after.label}</b>
                      <MeasureSide measure={row} side="after" />
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel colours={roleStories.optegra.panel} className="story-fig__panel" data-shot="comparisons-pairs">
              <ul style={{ display: "grid", gap: 24, margin: 0, padding: 0, listStyle: "none", fontSize: "var(--type-small)" }}>
                {pairs.map((pair) => (
                  <li key={pair.what} data-unit={pair.unit} style={{ display: "grid", gap: 8 }}>
                    <span>
                      {pair.what} · <b>{pair.value}</b>
                    </span>
                    <MeasurePair measure={pair} />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </section>

        {/* Below the fold on every screen this fixture is tested at, so each arrival is armed and plays once. */}
        <section className="section" aria-labelledby="arrivals" style={{ paddingTop: "max(144px, 110vh)" }}>
          <h2 id="arrivals" className="section__title">
            Arrivals
          </h2>
          <OnView motion="rise">
            <Panel colours={roleStories.joveen.panel} data-panel="rise">
              <PanelHead name={roleStories.joveen.employer} meta={[roleStories.joveen.role, roleStories.joveen.dates]} />
              <p data-count style={{ marginTop: 40, fontFamily: "var(--serif)", fontWeight: 500, fontSize: "var(--type-figure)", lineHeight: 1, fontVariantNumeric: "lining-nums tabular-nums" }}>
                <Count value="−40%" />
              </p>
              <p style={{ fontFamily: "var(--serif)", fontSize: "var(--type-prose)" }}>page load</p>
              <OnView motion="grow">
                <dl data-bars style={{ display: "grid", gap: 8, marginTop: 32, fontSize: "var(--type-small)" }}>
                  <dt>Key API p95</dt>
                  <dd style={{ margin: 0, display: "grid", gap: 6 }}>
                    <span>520 ms → 230 ms</span>
                    <i className="bar" style={{ display: "block", width: "100%", height: 6, borderRadius: 3, background: "var(--line)" }} />
                    <i className="bar bar--after" style={{ display: "block", width: `${(230 / 520) * 100}%`, height: 12, borderRadius: 6, background: "var(--panel-ink)" }} />
                  </dd>
                </dl>
              </OnView>
            </Panel>
          </OnView>
        </section>

        {/* Scroll assembly: a picture finishes near the middle of the screen, words sooner. Below the fold, so both assemble. */}
        <section className="section" aria-label="Scroll assembly" style={{ paddingTop: "max(144px, 110vh)" }}>
          <SectionHeading id="assembly" mark={sectionMarks.work}>
            Scroll assembly
          </SectionHeading>
          <div style={{ display: "grid", gap: 32, marginTop: 32 }}>
            <div
              data-asm="picture"
              data-part="assembly-picture"
              style={{ aspectRatio: "16 / 9", maxWidth: 720, borderRadius: 28, background: "#00965e", opacity: "var(--a, 1)", transform: "scale(calc(0.9 + var(--a, 1) * 0.1))" }}
            />
            <p data-asm="0.55" data-part="assembly-words" style={{ maxWidth: "var(--measure)", fontFamily: "var(--serif)", fontSize: "var(--type-prose)", opacity: "var(--a, 1)", transform: "translateY(calc((1 - var(--a, 1)) * 16px))" }}>
              {roleStories["bnp-paribas"].sections.summary.paragraphs[0]}
            </p>
          </div>
        </section>

        {/* The held scene: from 1025 px with motion, the field stays put while the page scrolls 0.8 of a screen. */}
        <section className="section" aria-label="Held scene" style={{ paddingBottom: "100vh" }}>
          <SectionHeading id="held" mark={sectionMarks["things-i-make"]}>
            Held scene
          </SectionHeading>
          <HeldScene className="held-fixture">
            <div data-part="held-field" style={{ display: "grid", gap: 16, marginTop: 32, padding: 32, maxWidth: 720, minHeight: 360, borderRadius: 28, background: "#00965e", color: "#04140d" }}>
              <HeldReadout />
            </div>
          </HeldScene>
        </section>
      </div>
      <ScrollAssembly />
    </main>
  );
}
