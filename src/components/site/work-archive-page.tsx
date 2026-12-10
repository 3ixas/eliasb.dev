import type { ComponentType } from "react";
import { ObjectDefs } from "@/components/parts/object-art";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { archiveKeys } from "@/components/site/archive-layout";
import { AskProfessorPastPlate, HomeSecretaryPlate, RiskEventTrackerPlate } from "@/components/site/archive-scenes";
import { LongForm } from "@/components/site/long-form";
import { ArgusPlate, FlowtimePlate, ThresholdPlate, type PlateShow } from "@/components/site/things-i-make";
import { ArchiveTimeline } from "@/components/site/work-archive";
import type { Project, ProjectSlug } from "@/content/projects";
import { workArchive } from "@/content/stretch/site-copy";

/** Each project's picture: the homepage's three, and the archive's three new scenes. */
const plates: Record<ProjectSlug, ComponentType<PlateShow>> = {
  threshold: ThresholdPlate,
  "argus-risk": ArgusPlate,
  flowtime: FlowtimePlate,
  "home-secretary": HomeSecretaryPlate,
  "risk-event-tracker": RiskEventTrackerPlate,
  "ask-professor-past": AskProfessorPastPlate,
};

/**
 * A project on the archive and the picture it shows: its own, or, on the layout test, the project it repeats.
 * Newest first, as `projectIndex` orders them.
 */
export type ArchiveEntry = { project: Project; scene: ProjectSlug };

/**
 * The Work archive (DESIGN.md "The Work archive"; Take D 9): "Things I make" as the `h1` with its mark and its note,
 * then every project on a timeline, newest first, each as its picture with its name, its own line and its type; the year
 * is on its tag. The server renders all of it; the timeline's strand and filters are ArchiveTimeline's.
 */
export function WorkArchivePage({ entries }: { entries: readonly ArchiveEntry[] }) {
  return (
    <LongForm attrs={{ "data-work-archive": "" }}>
      <ObjectDefs />
      <section className="frame gallery arc" aria-labelledby="work-archive-title">
        <div className="arc-top">
          <SectionHeading id="work-archive-title" className="arc-h" level={1} mark={sectionMarks["things-i-make"]}>
            {workArchive.heading}
          </SectionHeading>
          <p className="arc-note" data-asm="0.45">
            {workArchive.note}
          </p>
        </div>
        <ArchiveTimeline
          items={entries.map(({ project, scene }, index) => {
            const Plate = plates[scene];
            return {
              slug: project.slug,
              key: archiveKeys[scene],
              year: project.year,
              category: project.category,
              plate: <Plate project={project} line={project.outcome} meta={project.type} eager={index === 0} />,
            };
          })}
        />
      </section>
    </LongForm>
  );
}
