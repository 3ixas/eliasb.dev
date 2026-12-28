import type { CSSProperties } from "react";
import type { PanelColours } from "@/content/stretch/story";

/** The one neutral field (Joveen's, and the next project's). On the dark page, which is a very dark blue, it takes the page's own raised paper. */
export const CHARCOAL = "#1a1a1f";

/**
 * The next page's panel at a long-form page's end (NextPanel): its classes and its colours, kept in both themes but for the
 * charcoal. Without colours it is paper and follows the theme.
 */
export function panelSurface(colours: PanelColours | undefined) {
  const field = colours?.field === CHARCOAL ? `light-dark(${CHARCOAL}, var(--paper))` : colours?.field;
  const style = colours ? ({ "--field": field, "--panel-ink": colours.ink } as CSSProperties) : undefined;
  return { className: "panel", style };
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
