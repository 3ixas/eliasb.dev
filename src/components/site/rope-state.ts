/*
 * Where I'm headed's rope in the hand (calm climb), with no DOM in it (checked by scripts/verify-rope.mjs): how far it is
 * laid, which follows the scroll with a little weight so a wheel's steps don't show, and how far each cord is drawn out,
 * on a spring. At most one cord is wanted out; the others lay back in.
 */

export type Drawn = { out: number; speed: number; /** Where along the rope it leaves it; null while it is in. */ at: number | null; side: number; hand: readonly [number, number] };
export type Held = { cord: number; at: number; side: number; by: readonly [number, number] };
export type RopeState = { laid: number; cords: readonly Drawn[] };
/** What is asked of it: how far the scroll has laid it, the cord wanted out, the one in the hand, and where one leaves. */
export type Asked = { laid: number; out: number | null; held: Held | null; leaves: (cord: number) => number };

const IN: Drawn = { out: 0, speed: 0, at: null, side: 0, hand: [0, 0] };
export const ropeStart = (laid: number): RopeState => ({ laid, cords: [IN, IN, IN] });

/** How fast the lay catches up with the scroll, and a cord with the hand, per second. */
const FOLLOWS = { lay: 11, hand: 20 } as const;
/** The most of it laid in a second, however fast the page goes by: a flick is not a reason to miss it. */
const PACE = 0.4;
/** A cord's spring, out and back in: it goes out a little past and settles. */
const SPRING = { out: { stiff: 120, damp: 17 }, in: { stiff: 95, damp: 14 } } as const;
/** Under this much out, a cord is in: it may leave from somewhere else next time. */
const NEARLY = 0.02;

const toward = (from: number, to: number, share: number, near: number) => (Math.abs(to - from) < near ? to : from + (to - from) * share);

function drawn(cord: Drawn, index: number, { out, held, leaves }: Asked, dt: number): Drawn {
  const mine = held?.cord === index ? held : null;
  const wanted = out === index || mine !== null;
  if (!wanted && cord.out === 0 && cord.speed === 0) return cord.at === null ? cord : IN;
  const { stiff, damp } = wanted ? SPRING.out : SPRING.in;
  const goal = wanted ? 1 : 0;
  let speed = cord.speed + ((goal - cord.out) * stiff - cord.speed * damp) * dt;
  let at = cord.out + speed * dt;
  if (Math.abs(goal - at) < 0.002 && Math.abs(speed) < 0.02) {
    at = goal;
    speed = 0;
  }
  if (!wanted && at === 0) return IN;
  const share = 1 - Math.exp(-dt * FOLLOWS.hand);
  const by = mine?.by ?? [0, 0];
  // Let go altogether, it keeps the shape the hand gave it as it goes in.
  const hand = wanted || at < NEARLY ? ([toward(cord.hand[0], by[0], share, 0.05), toward(cord.hand[1], by[1], share, 0.05)] as const) : cord.hand;
  return { out: at, speed, at: mine?.at ?? cord.at ?? leaves(index), side: mine?.side ?? cord.side, hand };
}

const paced = (from: number, to: number, most: number) => Math.max(from - most, Math.min(from + most, to));

/** The rope `dt` seconds on. */
export function step(rope: RopeState, asked: Asked, dt: number): RopeState {
  return {
    laid: paced(rope.laid, toward(rope.laid, asked.laid, 1 - Math.exp(-dt * FOLLOWS.lay), 0.0004), PACE * dt),
    cords: rope.cords.map((cord, index) => drawn(cord, index, asked, dt)),
  };
}

/** Where it will come to rest, at once: for reduced motion. */
export function settled(rope: RopeState, { laid, out, held, leaves }: Asked): RopeState {
  return {
    laid,
    cords: rope.cords.map((cord, index) => {
      if (held?.cord === index) return { out: 1, speed: 0, at: held.at, side: held.side, hand: held.by };
      return out === index ? { out: 1, speed: 0, at: cord.at ?? leaves(index), side: cord.side, hand: [0, 0] } : IN;
    }),
  };
}

/** Whether another step would change nothing. */
export function resting(rope: RopeState, { laid, out, held }: Asked): boolean {
  return (
    rope.laid === laid &&
    rope.cords.every((cord, index) => {
      const by = held?.cord === index ? held.by : [0, 0];
      const goal = out === index || held?.cord === index ? 1 : 0;
      return cord.out === goal && cord.speed === 0 && (goal === 0 || (cord.hand[0] === by[0] && cord.hand[1] === by[1]));
    })
  );
}
