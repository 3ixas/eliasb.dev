"use client";

import { sectionLinks } from "@/components/site/sections";
import { useSectionInView } from "@/components/site/use-section-in-view";

/**
 * Calm climb prototype, variant 2 (Working sheet; docs/review/2026-12-14-calm-climb/VARIANTS.md). Both parts are drawn
 * on every page that mounts them and calm.css shows them only under `data-v="2"`.
 */

const ids = sectionLinks.map(({ id }) => id);

/**
 * The title block's one live readout: which of the homepage's sections is being read, by its existing name, with its
 * place as numerals ("1/5"). It repeats the header's own links, so assistive technology hears those instead.
 */
export function SectionReadout() {
  const current = useSectionInView(ids, true, true);
  const index = Math.max(0, ids.indexOf(current as (typeof ids)[number]));
  return (
    <span className="sheet-readout" aria-hidden="true">
      <span className="sheet-readout__n">
        {index + 1}/{ids.length}
      </span>{" "}
      {sectionLinks[index].label}
    </span>
  );
}

/**
 * The margin ruler: ticks down the right margin and a mark that keeps the place you have read to. A picture-like
 * ornament (`data-picture`), decorative; the mark follows the page's scroll through a scroll-driven animation, so no
 * script runs for it.
 */
export function SheetRuler() {
  return (
    <div className="sheet-ruler" data-picture="" aria-hidden="true">
      <i className="sheet-ruler__mark" />
    </div>
  );
}
