import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow, panelSurface } from "@/components/parts/panel";
import { titleLinkTypes, TitleTransition, type PanelTitleTransition } from "@/components/parts/title-transition";
import { Arrowed } from "@/components/site/long-form";
import { ZoomableImage } from "@/components/site/zoomable-image";
import type { PanelColours } from "@/content/stretch/story";

/*
 * The long-form parts a Role story and a case study share (docs/design/DESIGN.md "Long-form pages"): the back link, a
 * screenshot or archival-matted artefact with its caption, and the panel that leads to the next page. Styles are in
 * story.css.
 */

/** "← Work" or "← Things I make": the first thing on the page. */
export function StoryBack({ href, label, transitionTypes }: { href: string; label: string; transitionTypes?: string[] }) {
  return (
    <Link className="story-back" href={href} transitionTypes={transitionTypes}>
      <Arrowed label={label} />
    </Link>
  );
}

/** Desktop column widths for an image in the text column: at most 760 px, 8 of 12 columns, or the page on a phone. */
export const columnImageSizes = "(min-width: 1260px) 840px, (min-width: 720px) 64vw, 100vw";

/** A screenshot or printed artefact in the text column; with `mat`, framed on a neutral archival paper mat so printed documents separate cleanly in both themes (R-52). */
export function StoryImage({ id, src, alt, width, height, caption, mat = false }: { id?: string; src: string; alt: string; width: number; height: number; caption: ReactNode; mat?: boolean }) {
  const shot = (
    <div className="story-fig__shot">
      <ZoomableImage src={src} alt={alt} width={width} height={height} sizes={columnImageSizes} />
    </div>
  );
  return (
    <figure id={id} className={mat ? "story-fig story-fig--mat" : "story-fig"}>
      {mat ? <div className="story-fig__mat surface surface--paper">{shot}</div> : shot}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** The page's end before Say hello: the next page as a panel (in its own colour, or paper when omitted), its label and line at the left and its name large at the right. */
export function NextPanel({
  label,
  href,
  name,
  line,
  colours,
  transition,
}: {
  label: string;
  href: string;
  name: string;
  line: string;
  colours?: PanelColours;
  transition?: PanelTitleTransition;
}) {
  const surface = panelSurface(colours);
  return (
    <nav className="frame story-next" aria-label={label}>
      <Link className={`${surface.className} next-panel`} href={href} style={surface.style} transitionTypes={transition ? titleLinkTypes(transition.name) : undefined}>
        <span className="next-panel__line">
          <span>{label}</span> <span>{line}</span>
        </span>
        <span className="next-panel__name">
          {transition ? (
            <TitleTransition name={transition.name} share={transition.share}>
              <span className="vt-title">{name}</span>
            </TitleTransition>
          ) : (
            name
          )}
          <Arrow />
        </span>
      </Link>
    </nav>
  );
}
