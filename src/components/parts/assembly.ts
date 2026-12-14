/**
 * Scroll assembly's timing (DESIGN.md "Motion"), from the prototype (take-d/take.js, round 6). Every assembly starts as
 * its thing comes in at the foot of the screen. A picture finishes as its middle reaches the middle of the screen (46% of
 * its height up on a phone, 52% wider), so its main movement happens where the eye is; words finish earlier, by their
 * own `k`, before they need reading; and whatever sits too near the page's end to get there finishes at the page's foot.
 */

/** Where every assembly starts: its top at 94% of the screen's height. */
export const ASSEMBLY_START = 0.94;

/**
 * What a `[data-asm]` element is: a picture; words (and anything else) that finish by `k`, 0 to 1; or, in the calm
 * climb's variant 3 (Stage), a stage, a subject's block whose picture takes its --a.
 */
export type AssemblyKind = { picture: true } | { picture: false; k: number } | { picture: false; stage: true };

/** Reads `data-asm`: "picture", "stage", or a number for how early words finish (0.55 when it is not one). */
export function assemblyKind(value: string | undefined): AssemblyKind {
  if (value === "picture") return { picture: true };
  if (value === "stage") return { picture: false, stage: true };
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
  if ("stage" in kind) return stageProgress(box, screen);
  const start = screen.height * ASSEMBLY_START;
  let end = kind.picture
    ? screen.height * (screen.phone ? 0.46 : 0.52) - Math.min(box.height, screen.height * 0.7) / 2
    : screen.height * (ASSEMBLY_START - kind.k * 0.82);
  // Finish by the page's foot, and never over less than 80 px of scroll.
  end = Math.min(start - 80, Math.max(end, box.top - screen.rest + 8));
  return clamp01((start - box.top) / (start - end));
}

/**
 * Calm climb, variant 3 (Stage): how far a block's picture has assembled, from the block's place alone. 0 as the block's
 * top comes in at the foot of the screen, 1 by the time its top is 44% of the way up and for as long as its words are
 * read, then back to 0 as its foot climbs from 62% to 12% of the screen (45% to 5% on a phone), so the picture comes apart as its block leaves
 * and the next block's gathers. Position only, so scrolling back plays it in reverse exactly.
 */
export function stageProgress(box: { top: number; height: number }, screen: Pick<Screen, "height" | "phone">): number {
  const coming = (screen.height * ASSEMBLY_START - box.top) / (screen.height * 0.5);
  // On a phone the picture is held over the words, so it comes apart only as the block lets it go: its foot from 45%.
  const [foot, span] = screen.phone ? [0.05, 0.4] : [0.12, 0.5];
  const going = (box.top + box.height - screen.height * foot) / (screen.height * span);
  return clamp01(Math.min(coming, going));
}

/**
 * Calm climb, variant 1 (Gallery): how present a picture still is as it leaves, 1 until its foot climbs past 20% of the
 * screen, then down to 0 as its foot reaches the top, so it drifts apart on the way out and gathers again on the way back.
 */
export function leavingPresence(box: { top: number; height: number }, screen: Screen): number {
  return clamp01((box.top + box.height) / (screen.height * 0.2));
}

/** The eased value the stylesheets read as --a: slow at both ends. */
export const smooth = (value: number) => value * value * (3 - 2 * value);
