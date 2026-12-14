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
  /**
   * Calm climb prototype (a variant showing): a picture reads its place alone, 0 while its top is below the fold and 1
   * once its top is 40% of the way up the screen, so its parts build where it is read and come apart the same way back.
   */
  calm?: boolean;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** How far an element has assembled, 0 to 1, from its box's top and height on the screen right now. */
export function assemblyProgress(box: { top: number; height: number }, kind: AssemblyKind, screen: Screen): number {
  if (kind.picture && screen.calm) {
    // Whatever sits too near the page's end to get there finishes at the page's foot.
    const until = Math.min(screen.height - 80, Math.max(screen.height * 0.4, box.top - screen.rest + 8));
    return clamp01((screen.height - box.top) / (screen.height - until));
  }
  const start = screen.height * ASSEMBLY_START;
  let end = kind.picture
    ? screen.height * (screen.phone ? 0.46 : 0.52) - Math.min(box.height, screen.height * 0.7) / 2
    : screen.height * (ASSEMBLY_START - kind.k * 0.82);
  // Finish by the page's foot, and never over less than 80 px of scroll.
  end = Math.min(start - 80, Math.max(end, box.top - screen.rest + 8));
  return clamp01((start - box.top) / (start - end));
}

/** The eased value the stylesheets read as --a: slow at both ends. */
export const smooth = (value: number) => value * value * (3 - 2 * value);
