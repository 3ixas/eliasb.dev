/** How everything assembles (DESIGN.md "Motion"): slow at both ends. */
export const smooth = (value: number) => value * value * (3 - 2 * value);

/** What a `[data-asm]` element is: a picture, or words (and anything else) that finish by `k`, 0 to 1. */
export type AssemblyKind = { picture: true } | { picture: false; k: number };

/** Reads `data-asm`: "picture", or a number for how early words finish (0.55 when it is not one). */
export function assemblyKind(value: string | undefined): AssemblyKind {
  if (value === "picture") return { picture: true };
  const k = Number(value);
  return { picture: false, k: Number.isFinite(k) && k > 0 ? k : 0.55 };
}
