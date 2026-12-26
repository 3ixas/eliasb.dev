/**
 * Joveen's lightbox as a thing that works, with no DOM: where its two films stand under the light, in frames, how fast
 * they are going, and whether the light is on. Both films are one length on one pair of rollers, so one number places
 * both. Held, they are where the hand has them; let go, they run on and come to rest with a frame in register; past
 * either end there is only a little give. The films draw it (lightbox.tsx). scripts/verify-lightbox-state.mjs holds its rules.
 */

/** A frame for each tenth of the old load time. */
export const FRAMES = 10;
/** The frame each film's page is whole by: the old load took all ten, and the new one is done at the sixth. */
export const WHOLE = { before: 10, after: 6 } as const;

export type Films = {
  /** The frame in register, and whatever part of the next is. */
  at: number;
  /** Frames a second. */
  speed: number;
  /** Where they are coming to rest, or null while a hand has them. */
  to: number | null;
  lit: boolean;
};

/** At rest on the frame that makes the point, with the light on. */
export const filmsStart: Films = { at: WHOLE.after, speed: 0, to: WHOLE.after, lit: true };

/** How far past an end the film gives, in frames, however hard it is pulled. */
export const GIVE = 0.42;
/** How far a thrown film runs on, in seconds of the speed it was let go at. */
const THROW = 0.32;
/** What brings a film to rest: firm enough to stop in register, loose enough to pass it once. */
const PULL = 120;
const DRAG = 17;
/** Closer than this, in frames, and slower, in frames a second, is there. */
const NEAR = 0.002;
const SLOW = 0.03;

const within = (frame: number) => Math.min(FRAMES, Math.max(1, frame));
const give = (over: number) => GIVE * (1 - 1 / (1 + over / GIVE));

/** The frame in register: the nearest, while the films are between two. */
export const frameAt = ({ at }: Pick<Films, "at">) => within(Math.round(at));
export const resting = ({ to, at, speed }: Films) => to !== null && to === at && speed === 0;

/** Taken hold of: they stop where they are. */
export const grab = (films: Films): Films => ({ ...films, speed: 0, to: null });

/** Pulled to a place, in frames: under the hand between the ends, and giving a little past them. */
export function pull(films: Films, to: number): Films {
  const at = to < 1 ? 1 - give(1 - to) : to > FRAMES ? FRAMES + give(to - FRAMES) : to;
  return { ...films, at, speed: 0, to: null };
}

/** Let go at a speed, in frames a second: they run on, and come to rest on a whole frame. */
export const letGo = (films: Films, speed = 0): Films => ({ ...films, speed, to: within(Math.round(films.at + speed * THROW)) });

/** Sent to a frame. */
export const sendTo = (films: Films, frame: number): Films => ({ ...films, to: within(Math.round(frame)) });

/** Put in register at once, with no run: for someone who asks for less motion. */
export const put = (films: Films): Films => (films.to === null ? films : { ...films, at: films.to, speed: 0 });

/** The films a moment later. In short steps, so a slow frame never throws them. */
export function step(films: Films, seconds: number): Films {
  const { to } = films;
  if (to === null || resting(films)) return films;
  let { at, speed } = films;
  const parts = Math.max(1, Math.ceil(seconds / 0.004));
  for (let k = 0; k < parts; k++) {
    speed += (PULL * (to - at) - DRAG * speed) * (seconds / parts);
    at += speed * (seconds / parts);
  }
  if (Math.abs(to - at) < NEAR && Math.abs(speed) < SLOW) return { ...films, at: to, speed: 0 };
  return { ...films, at, speed };
}

/** Where the films show for a place: slow to leave each frame and quick to the next, which is the soft catch at the gate. */
export const caught = (at: number, catching = 0.045) => at - Math.sin(at * 2 * Math.PI) * catching;

export const switchLight = (films: Films): Films => ({ ...films, lit: !films.lit });
