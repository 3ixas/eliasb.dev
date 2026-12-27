import { assemble, type Key, type Track } from "@/components/parts/assembly-engine";
import { FILM, PITCH, u } from "@/components/site/jar-geometry";

/*
 * Threshold's savings jar stands whole, and as it comes up the screen its lid screws down the last of its thread and the
 * tag on its neck comes to hang straight. Every length is in the jar's millimetres.
 */

const FROM = 0.1;
const TO = 0.9;
/** How many knurls pass as the lid goes home. */
const PASSES = 7;

/** The lid's turn, told by the knurls that pass as it goes: each frame of the film in its turn. */
function screw(): Track[] {
  const steps = PASSES * FILM;
  const film = Array.from({ length: FILM }, (_, frame): Track => {
    const keys: Key[] = [{ at: 0, opacity: frame === 0 ? 1 : 0, ease: "step-end" }];
    for (let step = 1; step <= steps; step++) {
      const shown = (steps - step) % FILM === frame ? 1 : 0;
      if (shown !== keys[keys.length - 1].opacity) keys.push({ at: FROM + ((TO - FROM) * step) / steps, opacity: shown, ease: "step-end" });
    }
    return { part: `film-${frame}`, keys };
  });
  return [{ part: "spin", keys: [{ at: FROM, transform: `rotate(${-PASSES * PITCH}deg)` }, { at: TO, transform: "rotate(0deg)" }] }, ...film];
}

const tracks: Track[] = [
  ...screw(),
  { part: "lid", keys: [{ at: FROM, transform: `translate(0, ${u(-1.6)})` }, { at: TO, transform: "translate(0, 0)" }] },
  { part: "tag", keys: [{ at: 0, transform: "rotate(9deg)", ease: "cubic-bezier(.45,0,.25,1)" }, { at: 1, transform: "rotate(0deg)" }] },
];

export const buildJar = (row: HTMLElement) => assemble(row, { tracks });
