import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/story.css";
import { HeldScene } from "@/components/parts/held-scene";
import { Count, OnView } from "@/components/parts/on-view";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { sectionLinks } from "@/components/site/sections";
import { Arrow } from "@/components/parts/panel";
import { NextPanel } from "@/components/site/story-parts";
import { featuredSlugs, projects } from "@/content/projects";
import { caseStudyCopy } from "@/content/stretch/case-study";
import { roleStoryCopy } from "@/content/stretch/role-story";
import { roleStories, roleStorySlugs } from "@/content/stretch/role-stories";
import { passRecords } from "@/content/stretch/staff-pass";
import { workArchive } from "@/content/stretch/site-copy";
import { HeldReadout } from "./held-readout";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const featured = featuredSlugs.map((slug) => projects.find((project) => project.slug === slug)!);
const others = projects.filter((project) => !(featuredSlugs as readonly string[]).includes(project.slug));

/**
 * The shared parts (parts.css and ground.css; DESIGN.md "Section headings", "Controls" and "Motion") for the end-to-end
 * suite and its pictures. Its groups carry `data-shot` for e2e/materials.spec.ts: the section headings, which sit in the
 * first screen so no scroll changes which is marked, the controls and the rows on the page. The next-page panel is shown
 * in every employer's and project's field and on paper, as the long-form pages end. Below the fold it holds a figure that
 * counts and bars that grow, then scroll assembly (a picture and words) and a held scene, which ScrollAssembly and
 * HeldScene drive. It exists on Vercel previews, for Elias to judge (#476), and when the server is started with
 * BOARD_FIXTURES=1, never in production.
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
          <h2 id="controls">Controls</h2>
          <div data-shot="controls" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 16px", marginTop: 32, padding: 16, background: "var(--page)" }}>
            <button className="button" type="button">
              Copy
            </button>
            <a className="button" href="#controls">
              Download PDF
            </a>
            <a className="pill" href="#controls">
              Work <Arrow />
            </a>
            <a className="pill pill--outline" href="#controls">
              Code <Arrow out />
            </a>
            <a className="text-link" href="#controls">
              Everything I’ve built ({String(projects.length).padStart(2, "0")})
              <Arrow />
            </a>
          </div>
        </section>

        <section className="section" aria-labelledby="panels">
          <h2 id="panels">Next-page panels</h2>
          {roleStorySlugs.map((slug) => {
            const story = roleStories[slug];
            return (
              <div key={slug} data-panel={slug}>
                <NextPanel label={roleStoryCopy.nextRole} href={`#${slug}`} name={passRecords[slug].short} line={`${story.role} · ${story.dates}`} colours={story.panel} />
              </div>
            );
          })}
          {featured.map((project) => (
            <div key={project.slug} data-panel={project.slug}>
              <NextPanel label={caseStudyCopy.nextProject} href={`#${project.slug}`} name={project.name} line={project.outcome} colours={project.panel} />
            </div>
          ))}
          <div data-panel="paper">
            <NextPanel label={caseStudyCopy.allProjects} href="#panels" name={workArchive.heading} line={workArchive.note} />
          </div>
        </section>

        <section className="section" aria-labelledby="rows">
          <h2 id="rows">Rows</h2>
          <div data-shot="rows" style={{ marginTop: 32, padding: 16, background: "var(--page)" }}>
            <ul className="rows">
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
          </div>
        </section>

        {/* Below the fold on every screen this fixture is tested at, so each arrival is armed and plays once. */}
        <section className="section" aria-labelledby="arrivals" style={{ paddingTop: "max(144px, 110vh)" }}>
          <h2 id="arrivals">Arrivals</h2>
          <p data-count style={{ marginTop: 40, fontFamily: "var(--serif)", fontWeight: 500, fontSize: "var(--type-figure)", lineHeight: 1, fontVariantNumeric: "lining-nums tabular-nums" }}>
            <Count value="−40%" />
          </p>
          <p style={{ fontFamily: "var(--serif)", fontSize: "var(--type-prose)" }}>page load</p>
          <OnView>
            <dl data-bars style={{ display: "grid", gap: 8, maxWidth: 480, marginTop: 32, fontSize: "var(--type-small)" }}>
              <dt>Key API p95</dt>
              <dd style={{ margin: 0, display: "grid", gap: 6 }}>
                <span>520 ms → 230 ms</span>
                <i className="bar" style={{ display: "block", width: "100%", height: 6, borderRadius: 3, background: "var(--hair)" }} />
                <i className="bar bar--after" style={{ display: "block", width: `${(230 / 520) * 100}%`, height: 12, borderRadius: 6, background: "var(--ink)" }} />
              </dd>
            </dl>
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
