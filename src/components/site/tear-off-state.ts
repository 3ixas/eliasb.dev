/*
 * Off the clock's tear-off calendar (calm climb): which leaf is showing, what is left of those torn off, how a leaf gives
 * to a pull, and how it falls, with no DOM (scripts/verify-still-life.mjs).
 */

export type Pad = {
  /** The fact on the leaf that shows. */
  at: number;
  /** The stubs left under the strip: three at the most, as a thumb would clear them. */
  stubs: number;
  /** Whether the leaf is on its way down, with the next one showing under it. */
  falling: boolean;
};
const MOST_STUBS = 3;

export const padStart: Pad = { at: 0, stubs: 0, falling: false };
export const nextLeaf = (pad: Pad, facts: number) => (pad.at + 1) % facts;
/** The fact whose words stand beside the pad: the next one's as soon as it is uncovered. */
export const shownFact = (pad: Pad, facts: number) => (pad.falling ? nextLeaf(pad, facts) : pad.at);
/** Tears the leaf off. With one fact there is nothing under it, and one that is falling falls alone. */
export const tear = (pad: Pad, facts: number): Pad => (facts < 2 || pad.falling ? pad : { ...pad, falling: true, stubs: Math.min(MOST_STUBS, pad.stubs + 1) });
/** It has gone: the one under it is the leaf now. */
export const landed = (pad: Pad, facts: number): Pad => (pad.falling ? { ...pad, falling: false, at: nextLeaf(pad, facts) } : pad);

/** How far a leaf is pulled, in px, before it gives. */
const GIVES = 70;
const r2 = (value: number) => Math.round(value * 100) / 100;

/** A leaf with a hand on it: how far it is towards tearing, 0 to 1, and how it lies. It gives to the side and down, and not up. */
export function pulled(across: number, down: number) {
  const share = Math.min(1, Math.hypot(across, Math.max(0, down)) / GIVES);
  return { share, transform: `translate3d(${r2(Math.max(-GIVES, Math.min(GIVES, across)) * 0.06)}px, ${r2(share * 5)}px, 0) rotate(${r2(share * -3.4)}deg)` };
}

export const FALLS_MS = 1050;
/** It rips along its holes from the right, hangs by its last corner, then drops and planes away, this many px down. */
export const fall = (from: string, down: number) => [
  { transform: from, easing: "cubic-bezier(.5,0,.8,.4)" },
  { transform: "translate3d(0, 7px, 0) rotate(5deg)", offset: 0.16, easing: "cubic-bezier(.2,.7,.5,1)" },
  { transform: "translate3d(2px, 14px, 0) rotate(13deg)", offset: 0.3, easing: "cubic-bezier(.5,0,.9,.6)" },
  { transform: `translate3d(-34px, ${r2(down * 0.42)}px, 0) rotate(4deg) rotateX(28deg)`, offset: 0.66, easing: "cubic-bezier(.3,.3,.8,.8)" },
  { transform: `translate3d(-10px, ${r2(down)}px, 0) rotate(-11deg) rotateX(50deg)` },
];
