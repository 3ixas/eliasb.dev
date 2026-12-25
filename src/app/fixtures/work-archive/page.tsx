import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/jar.css";
import "@/app/swing-tags.css";
import "@/app/wind-up-timer.css";
import "@/app/archive.css";
import { WorkArchivePage, type ArchiveEntry } from "@/components/site/work-archive-page";
import { catalogue, type ProjectSlug } from "@/content/projects";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * The layout test (the prototype's scale.html): fourteen entries over four years, repeating the six real projects, so
 * 2026 and 2025 are busy years with rows past their first four, 2024 sets its third project in full, and 2023 has one.
 */
const years: [number, ProjectSlug[]][] = [
  [2026, ["threshold", "argus-risk", "flowtime", "home-secretary", "risk-event-tracker", "ask-professor-past"]],
  [2025, ["threshold", "argus-risk", "flowtime", "home-secretary"]],
  [2024, ["risk-event-tracker", "ask-professor-past", "threshold"]],
  [2023, ["argus-risk"]],
];

const entries: ArchiveEntry[] = years.flatMap(([year, scenes]) =>
  scenes.map((scene) => {
    const project = catalogue.find((entry) => entry.slug === scene)!;
    // Each copy needs its own slug: it is the plate's id and its name's transition.
    return { project: { ...project, slug: `${scene}-${year}`, year }, scene };
  }),
);

/**
 * The /things-i-make archive fed the layout test, or its first `?count=` entries, so the end-to-end suite can stand on
 * either side of the filters' threshold. It exists only when the server is started with BOARD_FIXTURES=1.
 */
export default async function WorkArchiveFixtures({ searchParams }: { searchParams: Promise<{ count?: string }> }) {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();
  const count = Math.min(entries.length, Math.max(1, Number((await searchParams).count) || entries.length));
  return <WorkArchivePage entries={entries.slice(0, count)} />;
}
