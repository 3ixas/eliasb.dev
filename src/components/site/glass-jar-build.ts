import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";
import { AXIS, FILM, LABEL, NOTE, PITCH, stripPose, u } from "@/components/site/jar-geometry";

/*
 * Threshold's savings jar, put together as it comes up the screen: its notes are let down into the glass one after
 * another, the label is laid on it and wraps round its curve, and the seal and the lid come over the mouth and go home,
 * the last of it the lid's turn on its thread, as the tag on its neck comes to hang straight. Every length is in the
 * jar's millimetres.
 */

/** Leaves slowly, arrives slowly: a part with some weight to it. */
const HOME = "cubic-bezier(.45,0,.25,1)";
const move = (x: number, y: number, turn = 0) => ({ transform: `translate(${u(x)}, ${u(y)}) rotate(${turn}deg)` });

/** The lid is over its thread here, and home here; and this many knurls pass between. */
const SCREWS = { from: 0.62, until: 1 };
const PASSES = 12;
/** How far up its thread the lid starts. */
const THREAD = -3.4;

/** The lid's turn, told by the knurls that pass as it goes: each frame of the film in its turn. */
function screw(): Track[] {
  const steps = PASSES * FILM;
  const film = Array.from({ length: FILM }, (_, frame): Track => {
    const keys: Key[] = [{ at: 0, opacity: frame === 0 ? 1 : 0, ease: "step-end" }];
    for (let step = 1; step <= steps; step++) {
      const shown = (steps - step) % FILM === frame ? 1 : 0;
      // It slows as it tightens.
      if (shown !== keys[keys.length - 1].opacity) keys.push({ at: SCREWS.until - (SCREWS.until - SCREWS.from) * (1 - step / steps) ** 0.6, opacity: shown, ease: "step-end" });
    }
    return { part: `film-${frame}`, keys };
  });
  return [{ part: "spin", keys: [{ at: SCREWS.from, transform: `rotate(${-PASSES * PITCH}deg)`, ease: "cubic-bezier(.3,.5,.5,1)" }, { at: SCREWS.until, transform: "rotate(0deg)" }] }, ...film];
}

/** The label goes on flat, a little to the side, and each strip of it bends on to the glass, true to the curve at every step. */
function wrap(): Track[] {
  const [from, until] = [0.26, 0.62];
  const steps = 8;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const strips = Array.from({ length: LABEL.strips }, (_, k): Track => ({
    part: `strip-${k}`,
    keys: Array.from({ length: steps + 1 }, (_, step) => ({ at: from + 0.08 + ((until - from - 0.08) * step) / steps, transform: stripPose(k, 0.94 * (1 - smooth(step / steps))) })),
  }));
  return [
    ...strips,
    { part: "label", keys: [{ at: from, ...move(-7, 3, -4), opacity: 0, ease: HOME }, { at: from + 0.12, ...move(-5, 2, -3), opacity: 1, ease: HOME }, { at: until, ...move(0, 0), opacity: 1 }] },
    { part: "curve", keys: [{ at: until - 0.08, opacity: 0 }, { at: until, opacity: 1 }] },
  ];
}

/** Down through the mouth, one after another, each to where it lies. */
function lower(notes: readonly HTMLElement[]): Track[] {
  const apart = Math.min(0.05, 0.24 / notes.length);
  return notes.map((note, k) => ({
    part: [note],
    keys: [
      { at: 0.02 + k * apart, transform: `translate(0, ${u(2 - NOTE.h * 0.5 * NOTE.small)}) rotate(0deg) scale(${NOTE.small})`, opacity: 0, ease: "cubic-bezier(.4,0,.6,.8)" },
      { at: 0.08 + k * apart, transform: `translate(0, ${u(12 - NOTE.h * 0.5 * NOTE.small)}) rotate(0deg) scale(${NOTE.small})`, opacity: 1, ease: "cubic-bezier(.3,.4,.3,1)" },
      { at: 0.32 + k * apart, transform: note.style.transform, opacity: 1 },
    ],
  }));
}

export const buildJar = (row: HTMLElement, notes: readonly HTMLElement[]) =>
  assemble(row, {
    tracks: [
      ...lower(notes),
      { part: "bent", keys: [{ at: 0.3, opacity: 0 }, { at: 0.5, opacity: 1 }] },
      ...wrap(),
      { part: "seal", keys: [{ at: 0.2, ...move(AXIS * 0.3, -15, 9), ease: HOME }, { at: SCREWS.from - 0.04, ...move(0, 0) }] },
      {
        part: "lid",
        keys: [
          { at: 0.24, ...move(AXIS * 0.36, -24, 11), ease: "cubic-bezier(.45,0,.35,1)" },
          { at: SCREWS.from, ...move(0, THREAD), ease: "cubic-bezier(.3,.5,.5,1)" },
          { at: SCREWS.until, ...move(0, 0) },
        ],
      },
      ...screw(),
      { part: "tag", keys: [{ at: 0.3, transform: "rotate(9deg)", ease: HOME }, { at: 1, transform: "rotate(0deg)" }] },
    ],
  });
