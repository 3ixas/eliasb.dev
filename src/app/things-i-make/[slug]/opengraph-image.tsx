import { innerCard, Placed, shareSize, shareStill } from "@/app/share-card";
import { projects, type CaseStudySlug } from "@/content/projects";
import { caseStudyFor, caseStudySlugs } from "@/content/stretch/case-studies";
import { caseStudyOpening } from "@/content/stretch/case-study";
import { siteCopy } from "@/content/stretch/site-copy";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

export const alt = siteCopy.socialImage.caseStudyAlt;
export const size = shareSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

/** Argus Risk's ticks hang from a rail across the card at the name's height, marked as illustrative. */
const RAIL = 250;

/** Each case study's object, as its homepage picture holds it, placed by its own box to lean into the words' column. */
const objects: Record<CaseStudySlug, () => Promise<{ object: ReactNode; measure?: number }>> = {
  threshold: async () => ({ object: <Placed still={await shareStill("jar-home.png")} left={289} top={40} width={247} /> }),
  "argus-risk": async () => ({
    object: (
      <>
        <div style={{ position: "absolute", left: 0, top: RAIL, width: shareSize.width, height: 3, backgroundColor: "rgba(6, 10, 20, 0.85)" }} />
        {/* The first two ticks, their strings up to the rail. */}
        <Placed still={await shareStill("argus-stream.png")} left={66} top={RAIL + 26} width={500} />
        <div style={{ position: "absolute", left: 48, top: RAIL - 46, display: "flex", fontSize: 24, lineHeight: 1 }}>{thingsPictures.argus.mark}</div>
      </>
    ),
    measure: 350,
  }),
  flowtime: async () => ({ object: <Placed still={await shareStill("dial-flowtime.png")} left={6} top={35} width={560} /> }),
};

/** A case study's card: its project's field and ink, its object at the left, the name and its outcome at the right. */
export default async function CaseStudyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudyFor(slug);
  const panel = projects.find((entry) => entry.slug === slug)?.panel;
  if (!study || !panel) notFound();
  const { name, outcome } = caseStudyOpening(study, projects);
  const { object, measure } = await objects[study.slug]();
  return innerCard({ field: panel.field, ink: panel.ink, object, name, size: 64, line: outcome, measure });
}
