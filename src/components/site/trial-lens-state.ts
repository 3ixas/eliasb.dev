/**
 * Optegra's trial lens as a thing that works, with no DOM: where the glass lies on its print, and where its lever stands
 * between its two stops. The glass follows a hand with a little weight and settles where it is let go. The lever rests
 * only at a stop, because the two rates are the only measurements there are: let go anywhere, it clicks into the nearer.
 * The lens draws it (trial-lens.tsx). scripts/verify-trial-lens-state.mjs holds its rules.
 */

/** The print, in its own millimetres; every place here is the middle of the glass on it. */
export const PRINT = { wide: 110, high: 72.5 } as const;

export type Stop = "before" | "after";
/** Where the lever stands at each stop, along its swing. */
export const STOPS: Record<Stop, number> = { before: 0, after: 1 };

/** How far the glass may go: the furthest its middle gets each way. */
export type Reach = { x: readonly [number, number]; y: readonly [number, number] };

export type Lens = {
  x: number;
  y: number;
  /** How fast it is going, in mm a second. */
  vx: number;
  vy: number;
  /** Where it is going. */
  to: { x: number; y: number };
  held: boolean;
  /** The lever, 0 at Before and 1 at After, and how fast it is going. */
  swing: number;
  turning: number;
  /** The stop it is at or going to, or null while a hand has it. */
  stop: Stop | null;
};

/** At rest over the page's own headline, all of it in the even middle of the glass, in focus. */
export const REST = { x: 36.9, y: 34.8 } as const;
export const lensStart: Lens = { ...REST, vx: 0, vy: 0, to: REST, held: false, swing: STOPS.after, turning: 0, stop: "after" };

/** A hand's glass keeps close behind it; let go, it takes a moment more to lie still. Neither passes its place. */
const HELD = 1500;
const FREE = 260;
/** How far it slides on when let go, in seconds of its speed. */
const SLIDE = 0.07;
/** The lever's spring, loose enough to knock once at its stop. */
const CLICK = { pull: 620, drag: 29 } as const;
/** How far past a stop the lever gives. */
export const GIVE = 0.05;
/** How far a thrown lever runs on, in seconds of the speed it was let go at. */
const THROW = 0.12;
const NEAR = 0.01;
const SLOW = 0.1;

const within = (value: number, [least, most]: readonly [number, number]) => Math.min(most, Math.max(least, value));
const give = (over: number) => GIVE * (1 - 1 / (1 + over / GIVE));

/** Sent to a place, as far as it reaches. */
export const moveTo = (lens: Lens, x: number, y: number, reach: Reach): Lens => ({ ...lens, to: { x: within(x, reach.x), y: within(y, reach.y) } });
export const take = (lens: Lens): Lens => ({ ...lens, held: true, to: { x: lens.x, y: lens.y } });
/** Let go: it slides on a little the way it was going, and settles. */
export const letGo = (lens: Lens, reach: Reach): Lens => ({ ...moveTo(lens, lens.to.x + lens.vx * SLIDE, lens.to.y + lens.vy * SLIDE, reach), held: false });

/** The lever under a hand: anywhere between its stops, and giving a little past them. */
export const swingTo = (lens: Lens, to: number): Lens => ({ ...lens, stop: null, turning: 0, swing: to < 0 ? -give(-to) : to > 1 ? 1 + give(to - 1) : to });
/** Let go at a speed, in swings a second: it goes to the stop it is nearer, or was thrown at. */
export const letSwing = (lens: Lens, speed = 0): Lens => ({ ...lens, turning: speed, stop: lens.swing + speed * THROW < 0.5 ? "before" : "after" });
export const setStop = (lens: Lens, stop: Stop): Lens => ({ ...lens, stop });
export const flip = (lens: Lens): Lens => setStop(lens, lens.stop === "after" ? "before" : "after");

const still = (lens: Lens) => lens.x === lens.to.x && lens.y === lens.to.y && lens.vx === 0 && lens.vy === 0;
const clicked = (lens: Lens) => lens.stop === null || (lens.swing === STOPS[lens.stop] && lens.turning === 0);
export const resting = (lens: Lens) => still(lens) && clicked(lens);

/** There at once, for someone who asks for less motion. */
export const put = (lens: Lens): Lens => ({ ...lens, ...lens.to, vx: 0, vy: 0, turning: 0, swing: lens.stop === null ? lens.swing : STOPS[lens.stop] });

/** The lens a moment later. In short steps, so a slow frame never throws it. */
export function step(lens: Lens, seconds: number): Lens {
  if (resting(lens)) return lens;
  let { x, y, vx, vy, swing, turning } = lens;
  const { to, stop } = lens;
  const pull = lens.held ? HELD : FREE;
  const drag = 2 * Math.sqrt(pull);
  const parts = Math.max(1, Math.ceil(seconds / 0.004));
  const dt = seconds / parts;
  for (let k = 0; k < parts; k++) {
    vx += (pull * (to.x - x) - drag * vx) * dt;
    vy += (pull * (to.y - y) - drag * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    if (stop === null) continue;
    turning += (CLICK.pull * (STOPS[stop] - swing) - CLICK.drag * turning) * dt;
    swing += turning * dt;
  }
  const next: Lens = { ...lens, x, y, vx, vy, swing, turning };
  if (Math.hypot(to.x - x, to.y - y) < NEAR && Math.hypot(vx, vy) < SLOW) Object.assign(next, { ...to, vx: 0, vy: 0 });
  if (stop !== null && Math.abs(STOPS[stop] - swing) < 0.001 && Math.abs(turning) < 0.02) Object.assign(next, { swing: STOPS[stop], turning: 0 });
  return next;
}

/** How far the page has come into focus for the lever's place: none until it is well on its way, all just before its stop. */
export function focusAt(swing: number) {
  const t = within((swing - 0.2) / 0.75, [0, 1]);
  return t * t * (3 - 2 * t);
}

/**
 * How out of focus each picture of the page is, as a share of the first. They lie one on the next, and each comes in only
 * over the one before it: two that near the same never read as two, so the page sharpens in place as one picture.
 */
export const BLURS = [1, 0.62, 0.36, 0.17, 0] as const;
/** How much of one of them shows at a focus, over the one before it. */
export const shownAt = (focus: number, page: number) => (page === 0 ? 1 : within(focus * (BLURS.length - 1) - (page - 1), [0, 1]));
