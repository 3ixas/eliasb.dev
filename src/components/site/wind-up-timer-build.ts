import { assemble, type Track } from "@/components/parts/assembly-engine";

/*
 * Flowtime's timer, put together as it comes up the screen: in three-quarter view its layers stand a little apart along
 * its own axis, and close in working order, from the case back to the knob, as it turns to face you; the knob is wound the
 * last of its way. Every length is in the timer's units (wind-up-timer.css --u).
 */

/** Leaves slowly, arrives slowly: something with a little weight. */
const HOME = "cubic-bezier(.45,0,.25,1)";

/** Each part, from the back of the timer to the front, and how far it stands off. */
const PARTS = [
  { part: "back", out: -120 },
  { part: "shell", out: -56 },
  { part: "dial", out: 24 },
  { part: "hand", out: 70 },
  { part: "bezel", out: 118 },
  { part: "knob", out: 176 },
] as const;

const close = ({ part, out }: (typeof PARTS)[number], index: number): Track => ({
  part,
  keys: [
    { at: 0.04 + index * 0.05, transform: `translateZ(calc(var(--u) * ${out})) rotate(${part === "knob" ? -110 : 0}deg)`, ease: HOME },
    { at: 0.62 + index * 0.05, transform: "translateZ(calc(var(--u) * 0)) rotate(0deg)" },
  ],
});

export function buildTimer(row: HTMLElement, object: HTMLElement) {
  const style = getComputedStyle(object);
  const facing = (degrees: number, scale: number) => `scale(${scale}) rotate3d(${style.getPropertyValue("--lean-x")}, ${style.getPropertyValue("--lean-y")}, 0, ${degrees}deg)`;
  return assemble(row, { tracks: [{ part: "turn", keys: [{ at: 0, transform: facing(46, 0.92), ease: HOME }, { at: 1, transform: facing(0, 1) }] }, ...PARTS.map(close)] });
}
