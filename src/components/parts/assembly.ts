/** How everything moves of itself (DESIGN.md "Motion"): slow at both ends. */
export const smooth = (value: number) => value * value * (3 - 2 * value);
