import { hangingPass, innerCard, shareSize } from "@/app/share-card";
import { roleStoryFor, roleStorySlugs } from "@/content/stretch/role-stories";
import { hasLongEmployer } from "@/content/stretch/role-story";
import { siteCopy } from "@/content/stretch/site-copy";
import { notFound } from "next/navigation";

export const alt = siteCopy.socialImage.roleStoryAlt;
export const size = shareSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return roleStorySlugs.map((slug) => ({ slug }));
}

/** A Role story's card: its employer's field and ink, its pass hanging at the left, the employer and role at the right. */
export default async function RoleStoryImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = roleStoryFor(slug);
  if (!story) notFound();
  return innerCard({
    ...story.panel,
    object: await hangingPass(slug, -2),
    name: story.employer,
    // A long employer breaks over three lines in the column's measure.
    size: hasLongEmployer(story) ? 52 : 56,
    line: story.role,
  });
}
