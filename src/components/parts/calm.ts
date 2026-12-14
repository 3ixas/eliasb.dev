/**
 * Calm climb prototype (docs/review/2026-12-14-calm-climb/VARIANTS.md): the boot script sets `data-v` on the root for
 * `?v=1|2|3`. Under a variant only pictures assemble; everything else on the ground is still, in its end state.
 */
const PICTURE = ".plate__pic, .field, .next-panel, .pass, .lanyard, .handle, .under";

/** The variant showing, 0 for the baseline. */
export function calmVariant(): number {
  const v = Number(document.documentElement.dataset.v);
  return v > 0 ? v : 0;
}

/** Whether this element sits on the ground (outside every picture) while a calm variant shows: it stays still. */
export function stillOnCalmGround(element: Element): boolean {
  if (calmVariant() === 0 || element.closest(PICTURE)) return false;
  // `?assemble=1`: Where I'm headed's strands and Off the clock assemble as they do on `main`.
  return !("assemble" in document.documentElement.dataset && element.closest(".headed, #off-the-clock"));
}
