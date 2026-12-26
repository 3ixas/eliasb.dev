import type { Metadata } from "next";
import "../jar.css";
import "../swing-tags.css";
import "../wind-up-timer.css";
import "../archive.css";
import { WorkArchivePage } from "@/components/site/work-archive-page";
import { catalogue, projectIndex } from "@/content/projects";
import { pageTitle, siteName } from "@/content/site";
import { workArchive } from "@/content/stretch/site-copy";

const title = pageTitle("Things I make");

// Its card is its own (opengraph-image.tsx), which Next adds to openGraph and twitter.
export const metadata: Metadata = {
  title: "Things I make",
  description: workArchive.description,
  alternates: { canonical: "/things-i-make" },
  openGraph: { type: "website", siteName, url: "/things-i-make", title, description: workArchive.description },
  twitter: { card: "summary_large_image", title, description: workArchive.description },
};

export default function ThingsIMakePage() {
  return <WorkArchivePage entries={projectIndex(catalogue, []).map((project) => ({ project, scene: project.slug }))} />;
}
