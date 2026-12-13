import type { CSSProperties } from "react";
import { luminance, type PanelColours } from "@/content/stretch/story";

/**
 * A panel's surface (the next page at a long-form page's end, NextPanel): its classes and its colours, kept in both
 * themes. Without colours it is paper and follows the theme. A field whose ink is darker than it is bright: parts.css
 * never deepens its foot and gives it the stronger dark rim.
 */
export function panelSurface(colours: PanelColours | undefined) {
  const style = colours ? ({ "--field": colours.field, "--panel-ink": colours.ink } as CSSProperties) : undefined;
  const kind = colours ? (luminance(colours.ink) < luminance(colours.field) ? "surface--bright" : null) : "surface--paper";
  return { className: kind ? `panel surface ${kind}` : "panel surface", style };
}

/** ↗ with the text-presentation selector: iOS draws a bare ↗ as a colour emoji when the page's font lacks it. */
export const OUT = "\u2197\uFE0E";

/** The arrow beside a control's words, hidden from assistive technology. `out` is the ↗ of a link that leaves the site. */
export function Arrow({ out = false }: { out?: boolean }) {
  return (
    <span className={out ? "arrow arrow--out" : "arrow"} aria-hidden="true">
      {out ? OUT : "→"}
    </span>
  );
}
