import { useSyncExternalStore } from "react";

/**
 * Calm climb prototype (docs/review/2026-12-14-calm-climb/VARIANTS.md): the boot script sets `data-v` on the root for
 * `?v=1`. Under a variant only pictures assemble; everything else on the ground is still, in its end state. A
 * picture is a field, the pass, an object, or anything marked `data-picture` (Where I'm headed's strands, Off the clock's
 * photos, covers, week, day and year).
 */
const PICTURE = ".plate__pic, .field, .next-panel, .pass, .lanyard, .handle, .under, [data-picture]";

/** The variant showing, 0 for the baseline. */
export function calmVariant(): number {
  const v = Number(document.documentElement.dataset.v);
  return v > 0 ? v : 0;
}

const never = () => () => {};

/**
 * The variant showing, for rendering: -1 on the server and while hydrating (both variants' parts are in the page, the
 * stylesheet showing one), then the variant, so a part the variant hides can leave the page and say nothing.
 */
export function useCalmVariant(): number {
  return useSyncExternalStore(never, calmVariant, () => -1);
}

/** Whether this element sits on the ground (outside every picture) while a calm variant shows: it stays still. */
export function stillOnCalmGround(element: Element): boolean {
  return calmVariant() > 0 && !element.closest(PICTURE);
}
