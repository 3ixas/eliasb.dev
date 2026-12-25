/**
 * Only pictures assemble; everything else on the ground is still, in its end state (docs/design/DESIGN.md "Motion"). A
 * picture is a field, the pass, an object, or anything marked `data-picture` (the GitHub year).
 */
const PICTURE = ".plate__pic, .field, .next-panel, .pass, .lanyard, .handle, .under, [data-picture]";

/** Whether this element sits on the ground (outside every picture): it stays still. */
export function stillOnGround(element: Element): boolean {
  return !element.closest(PICTURE);
}
