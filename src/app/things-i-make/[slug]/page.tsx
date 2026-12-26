import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../jar.css";
import "../../swing-tags.css";
import "../../wind-up-timer.css";
import "../../story.css";
import "../../objects.css";
import "../../role-story.css";
import "../../story-finds.css";
import "../../case-study.css";
import "../../case-calm.css";
import "../../threshold-objects.css";
import "../../flowtime-objects.css";
import "../../argus-objects.css";
import { CaseStudyPage } from "@/components/site/case-study";
import { pageTitle, siteName } from "@/content/site";
import { projects } from "@/content/projects";
import { caseStudyFor, caseStudySlugs } from "@/content/stretch/case-studies";
import { caseStudyOpening } from "@/content/stretch/case-study";

// Any other slug is an unmatched address, so it gets the 404 (global-not-found.tsx).
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudyFor(slug);
  if (!study) return {};
  const { name } = caseStudyOpening(study, projects);
  const { description } = study;
  return {
    title: name,
    description,
    alternates: { canonical: `/things-i-make/${slug}` },
    openGraph: {
      type: "website",
      siteName,
      url: `/things-i-make/${slug}`,
      title: pageTitle(name),
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle(name),
      description,
    },
  };
}

export default async function CaseStudyRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudyFor(slug);
  if (!study) notFound();
  return <CaseStudyPage study={study} />;
}
