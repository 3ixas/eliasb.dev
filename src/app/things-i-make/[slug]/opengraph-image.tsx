import { innerCard, Placed, shareSize, shareStill } from "@/app/share-card";
import { projects, type CaseStudySlug } from "@/content/projects";
import { caseStudyFor, caseStudySlugs } from "@/content/stretch/case-studies";
import { caseStudyOpening } from "@/content/stretch/case-study";
import { siteCopy } from "@/content/stretch/site-copy";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

export const alt = siteCopy.socialImage.caseStudyAlt;
export const size = shareSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

/** Each case study's object, as it stands on its own page, placed by its own box beside the words' column. */
const objects: Record<CaseStudySlug, () => Promise<{ object: ReactNode; measure?: number }>> = {
  threshold: async () => ({ object: <Placed still={await shareStill("jar.png")} left={190} top={64} width={288} /> }),
  // The tag hangs from the card's top edge, its string cut by it.
  "argus-risk": async () => ({ object: <Placed still={await shareStill("swing-tag.png")} left={196} width={268} />, measure: 350 }),
  flowtime: async () => ({ object: <Placed still={await shareStill("timer.png")} left={64} top={76} width={470} /> }),
};

/** A case study's card: its object at the left, the name and its outcome at the right. */
export default async function CaseStudyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudyFor(slug);
  if (!study) notFound();
  const { name, outcome } = caseStudyOpening(study, projects);
  const { object, measure } = await objects[study.slug]();
  return innerCard({ object, name, size: 64, line: outcome, measure });
}
