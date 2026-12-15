/*
 * Where Threshold's jar keeps its parts (calm climb), in its own millimetres, shared by its drawing (jar-layers.tsx) and
 * its build (glass-jar-build.ts). The stand is 100 × 172 with the jar's axis at x 50 and the middle of its foot at
 * y 158. It is looked at from a little above, with no perspective: a ring `h` up the jar is an ellipse `s` as deep as it
 * is wide, `h * c` up the screen, and a wall through the axis is `c` as tall. So a tilt is two numbers, and one part's
 * tilt agrees with the next's all the way from one tilt to another.
 */

export type Tilt = { s: number; c: number };
/** How it stands, and how far it leans to show its mouth, its thread and its base. */
export const STANDS: Tilt = { s: 0.26, c: 0.966 };
export const LEANS: Tilt = { s: 0.5, c: 0.866 };

export const AXIS = 50;
export const FOOT = 158;

/** The glass's rings, from its foot up: how high each is. */
export const RINGS = { foot: 1.4, floor: 11, thread1: 138.6, thread2: 142.8, thread3: 147, rim: 151 } as const;
export type Ring = keyof typeof RINGS;

/** The body's radius, the lid's and the label's. */
export const BODY = 45;
export const LID = { r: 39, deep: 16.6, y: 10.4 } as const;

const r3 = (value: number) => Math.round(value * 1000) / 1000;
export const u = (mm: number) => `calc(var(--u) * ${r3(mm)})`;

/** A ring's place and shape at a tilt, about the middle of the foot. */
export const ringPose = (ring: Ring, { s, c }: Tilt) => `translateY(${u(-RINGS[ring] * c)}) scaleY(${r3(s)})`;
export const wallPose = ({ c }: Tilt) => `scaleY(${r3(c)})`;

/* ---- The lid: a line on its top for every district, and two knurls to each, so it comes to rest with them where they were ---- */

export const DISTRICTS = 33;
export const STEP = 360 / DISTRICTS;
export const PITCH = STEP / 2;
/** How many places between one knurl and the next the side is drawn at: as the lid turns, each shows in turn. */
export const FILM = 6;

/* ---- The label: strips of paper round the body, each a little turned from the next ---- */

export const LABEL = { strips: 13, arc: 2.36, h: 92, deep: 21 } as const;
/** One strip's width, laid flat. */
export const STRIP = (LABEL.arc * (BODY + 0.3)) / LABEL.strips;
/** Where a strip's middle is round the jar, in radians from the front. */
export const stripAt = (k: number) => ((k + 0.5) / LABEL.strips - 0.5) * LABEL.arc;

/** A strip with the label `flat` of the way from round the jar (0) to laid out (1), from its place on the flat label. */
export function stripPose(k: number, flat: number) {
  const at = stripAt(k);
  const r = BODY + 0.3;
  const bend = Math.max(0.0001, 1 - flat);
  const angle = at * bend;
  const x = (r / bend) * Math.sin(angle) - r * at;
  const y = (r / bend) * (Math.cos(angle) - 1) * STANDS.s;
  return `translate(${u(x)}, ${u(y)}) matrix(${r3(Math.cos(angle))}, ${r3(-Math.sin(angle) * STANDS.s)}, 0, 1, 0, 0)`;
}

/* ---- The notes ---- */

/** A note in the air, open: its size in millimetres. Folded in the jar it is `small` of that, and half as tall. */
export const NOTE = { w: 100, h: 56, small: 0.67 } as const;
/** Where the first note's foot stands, how far apart they lie, and how high the last one's foot may be. */
export const PILE = { foot: 148.6, apart: 15.4, most: 46.5 } as const;
/** A small seeded lean, so no two lie quite alike. */
const lean = (k: number) => Math.sin(k * 12.9898 + 4.1) * 0.5 + Math.sin(k * 4.1414) * 0.5;

/** A note lying in the jar with its foot `up` from the first one's. */
export const lies = (k: number, up: number) =>
  `translate(${u(lean(k) * 2.2)}, ${u(PILE.foot - up - (NOTE.h / 2) * NOTE.small)}) rotate(${r3(lean(k + 7) * 2.1)}deg) scale(${NOTE.small})`;
