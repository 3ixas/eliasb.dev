import { assemble } from "@/components/parts/assembly-engine";

/*
 * Flowtime's timer stands whole, and as it comes up the screen it turns the last of the way to face you as its knob is
 * wound. The axis it turns about is its style's (wind-up-timer.css --lean).
 */

/** Leaves slowly, arrives slowly: something with a little weight. */
const HOME = "cubic-bezier(.45,0,.25,1)";

export function buildTimer(row: HTMLElement, object: HTMLElement) {
  const style = getComputedStyle(object);
  const facing = (degrees: number) => `rotate3d(${style.getPropertyValue("--lean-x")}, ${style.getPropertyValue("--lean-y")}, 0, ${degrees}deg)`;
  return assemble(row, {
    tracks: [
      { part: "turn", keys: [{ at: 0, transform: facing(22), ease: HOME }, { at: 0.9, transform: facing(0) }] },
      { part: "knob", keys: [{ at: 0.1, transform: "rotate(-70deg)", ease: HOME }, { at: 1, transform: "rotate(0deg)" }] },
    ],
  });
}
