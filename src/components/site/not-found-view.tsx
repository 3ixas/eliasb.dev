import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { sectionMarks } from "@/components/parts/section-marks";
import { LongForm } from "@/components/site/long-form";
import { VisitorPass } from "@/components/site/visitor-pass";
import { headlineCard } from "@/content/share";
import { pageTitle } from "@/content/site";
import { sectionLinks } from "@/components/site/sections";
import { notFound as copy } from "@/content/stretch/site-copy";

export const notFoundMetadata: Metadata = {
  title: { absolute: pageTitle(copy.title) },
  description: null,
  alternates: { canonical: null },
  // Shared under its own title, without claiming the homepage's address.
  openGraph: { title: pageTitle(copy.title), images: [headlineCard] },
  twitter: { card: "summary_large_image", title: pageTitle(copy.title) },
  // Next.js adds its own noindex to a 404; this keeps the two aligned.
  robots: { index: false, follow: true },
};

/**
 * The 404 (docs/design/DESIGN.md "The 404", R-25): it says what didn't work, then what to try. The title and its line;
 * beside them the Visitor pass hangs, with "404" by its corner, and turns over to show the homepage's five sections. The
 * same five follow as a list, each with the menu's drawing of its section and the copy deck's line. The page reads in that
 * order, pass before list, at every width: from 900 px the pass hangs in its own column beside the words.
 */
export function NotFoundView() {
  return (
    <LongForm attrs={{ "data-not-found": "" }}>
      <section className="frame not-found" aria-labelledby="not-found-title">
        <h1 id="not-found-title" className="not-found__title">
          {copy.heading}
        </h1>
        <p className="not-found__line">{copy.line}</p>
        <VisitorPass />
        <section className="not-found__try" aria-labelledby="try-title">
          <h2 id="try-title" className="not-found__try-title">
            {copy.tryTitle}
          </h2>
          <p className="not-found__note">{copy.tryNote}</p>
          <ul className="not-found__list" data-asm="0.45">
            {sectionLinks.map(({ id, label }, row) => (
              <li key={id} style={{ "--row": row } as CSSProperties}>
                <Link href={`/#${id}`}>
                  <span className="not-found__mark" aria-hidden="true">
                    {sectionMarks[id]}
                  </span>
                  <span className="not-found__name">{label}</span>
                  <span className="not-found__row-line">{copy.tryLines[id]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </section>
    </LongForm>
  );
}
