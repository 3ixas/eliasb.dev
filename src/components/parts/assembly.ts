/**
 * Scroll assembly's timing (DESIGN.md "Motion"), from the prototype (take-d/take.js, round 6). Every assembly starts as
 * its thing comes in at the foot of the screen. A picture finishes as its middle reaches the middle of the screen (46% of
 * its height up on a phone, 52% wider), so its main movement happens where the eye is; words finish earlier, by their
 * own `k`, before they need reading; and whatever sits too near the page's end to get there finishes at the page's foot.
 */

/** Where every assembly starts: its top at 94% of the screen's height. */
export const ASSEMBLY_START = 0.94;

/** What a `[data-asm]` element is: a picture, or words (and anything else) that finish by `k`, 0 to 1. */
export type AssemblyKind = { picture: true } | { picture: false; k: number };

/** Reads `data-asm`: "picture", or a number for how early words finish (0.55 when it is not one). */
export function assemblyKind(value: string | undefined): AssemblyKind {
  if (value === "picture") return { picture: true };
  const k = Number(value);
  return { picture: false, k: Number.isFinite(k) && k > 0 ? k : 0.55 };
}

type Screen = {
  /** The viewport's height. */
  height: number;
  /** Whether the phone breakpoint applies. */
  phone: boolean;
  /** How much further the page can scroll down. */
  rest: number;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** How far an element has assembled, 0 to 1, from its box's top and height on the screen right now. */
export function assemblyProgress(box: { top: number; height: number }, kind: AssemblyKind, screen: Screen): number {
  const start = screen.height * ASSEMBLY_START;
  let end = kind.picture
    ? screen.height * (screen.phone ? 0.46 : 0.52) - Math.min(box.height, screen.height * 0.7) / 2
    : screen.height * (ASSEMBLY_START - kind.k * 0.82);
  // Finish by the page's foot, and never over less than 80 px of scroll.
  end = Math.min(start - 80, Math.max(end, box.top - screen.rest + 8));
  return clamp01((start - box.top) / (start - end));
}

/**
 * Calm climb, variant 1 (Gallery): how present a picture still is as it leaves, 1 until its foot climbs past 45% of the
 * screen, then down to 0 as its foot reaches the top, so it drifts apart on the way out and gathers again on the way back.
 */
export function leavingPresence(box: { top: number; height: number }, screen: Screen): number {
  return clamp01((box.top + box.height) / (screen.height * 0.45));
}

/** The eased value the stylesheets read as --a: slow at both ends. */
export const smooth = (value: number) => value * value * (3 - 2 * value);
