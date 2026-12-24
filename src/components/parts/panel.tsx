import type { CSSProperties } from "react";
import { luminance, type PanelColours } from "@/content/stretch/story";

/**
 * The next page's panel at a long-form page's end (NextPanel): its classes and its colours, kept in both themes. Without
 * colours it is paper and follows the theme. A field whose ink is darker than it is bright, and parts.css never deepens
 * its foot.
 */
export function panelSurface(colours: PanelColours | undefined) {
  const style = colours ? ({ "--field": colours.field, "--panel-ink": colours.ink } as CSSProperties) : undefined;
  const bright = colours && luminance(colours.ink) < luminance(colours.field);
  return { className: bright ? "panel panel--bright" : "panel", style };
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
