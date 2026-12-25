/**
 * Argus Risk's swing tags as things that hang, with no DOM: each tag's swing on its string, how its card trails that
 * swing, how far it is pulled down and which of its sides faces out. A tag is a real pendulum, so one on a longer string
 * swings slower; two cards that meet knock each other; and a string pulled hard enough brings its number the next price,
 * which prints at the top of the swing that follows. The tags draw it (swing-tags.tsx).
 * scripts/verify-swing-tags-state.mjs holds its rules.
 */

/** Angles are in radians, to the right above nought; lengths are px and times seconds. */
export type Tag = {
  /** The string's angle from straight down, and how fast it swings. */
  swing: number;
  swinging: number;
  /** The card's own angle on its string, which trails the swing. */
  lean: number;
  leaning: number;
  /** How far the string is stretched. */
  drop: number;
  dropping: number;
  /** How far round the card has turned, in half turns, and where it is going: 0 its front, 1 its source. */
  turn: number;
  turning: number;
  side: 0 | 1;
  /** Where the hand has it, or null when it hangs free. */
  hand: { swing: number; drop: number } | null;
  /** The string has been pulled hard enough for a new price while this hand has it. */
  tugged: boolean;
  /** How long a new price has waited for the top of a swing, or null when none does. */
  due: number | null;
  /** How many prices have been printed. */
  prints: number;
};

/** Where the tags hang: each string's place on the rail, the length to its card's middle, and the row its card is in. */
export type Rig = { hangs: readonly { at: number; long: number; row: number }[]; wide: number; high: number; thick: number };

export const still: Tag = { swing: 0, swinging: 0, lean: 0, leaning: 0, drop: 0, dropping: 0, turn: 0, turning: 0, side: 0, hand: null, tugged: false, due: null, prints: 0 };
export const tagsStart = (count: number): readonly Tag[] => Array.from({ length: count }, () => still);

/** Every step is this long, however long a frame was. */
export const STEP = 1 / 240;
/** What the tags weigh by, in px a second a second: a string of 290 px swings once in 1.3 s. */
const GRAVITY = 6800;
const AIR = 1.2;
/** The string's grip on the rail, which is what stops a small swing. */
const RUB = 0.07;
/** The card on its eyelet: a short stiff pendulum of its own, carried along by the string. */
const CARD = { pull: 210, drag: 8, carried: 0.42 };
const STRING = { pull: 520, drag: 17 };
/** The string's twist, which turns the card: loose enough to go a touch past square and come back. */
const TWIST = { pull: 46, drag: 8.2 };
const HAND = { pull: 1500, drag: 70 };
/** How much of their speed two cards keep when they knock. */
const BOUNCE = 0.5;

/** How far a string stretches at most, and how far it must for a new price. */
export const STRETCH = 26;
export const TUG = 11;
/** The furthest a hand takes a tag, and how fast a flick may leave it. */
export const REACH = 0.95;
const FASTEST = 7;
/** A new price's flick: the speed that takes a tag about 14 degrees out. */
const FLICK = 1.2;
/** How long a price waits for the top of a swing that never comes. */
const PATIENCE = 1.1;

const clamp = (value: number, most: number) => Math.min(most, Math.max(-most, value));
const change = (tags: readonly Tag[], index: number, to: (tag: Tag) => Tag) => tags.map((tag, at) => (at === index ? to(tag) : tag));

/** A hand takes a tag, where it is. */
export const take = (tags: readonly Tag[], index: number) => change(tags, index, (tag) => ({ ...tag, hand: { swing: tag.swing, drop: tag.drop }, tugged: false }));

/**
 * The hand moves: `across` and `down` are where it would have the card's middle, from the string's place on the rail. Pulled
 * past its length in any direction the string stretches, less and less; it never pushes.
 */
export function pull(tags: readonly Tag[], index: number, across: number, down: number, long: number) {
  return change(tags, index, (tag) => {
    const past = Math.hypot(across, down) - long;
    const drop = past > 0 ? STRETCH * (1 - Math.exp(-past / STRETCH)) : 0;
    const swing = clamp(Math.atan2(across, Math.max(down, 1)), REACH);
    return { ...tag, hand: { swing, drop }, tugged: tag.tugged || drop >= TUG };
  });
}

/** The hand lets go. A string that was tugged springs up, swings if it was pulled straight down, and has a price due. */
export const letGo = (tags: readonly Tag[], index: number) =>
  change(tags, index, (tag) => {
    const swinging = clamp(tag.swinging, FASTEST);
    const free = { ...tag, hand: null, swinging };
    if (!tag.tugged) return free;
    const away = Math.abs(tag.swing) < 0.2 ? FLICK * (tag.swing < 0 ? -1 : 1) : 0;
    return { ...free, tugged: false, due: 0, swinging: swinging + away };
  });

/** A new price with no hand on it: the tag is flicked, `way` to the right (1) or the left (-1). */
export const flick = (tags: readonly Tag[], index: number, way: 1 | -1) => change(tags, index, (tag) => ({ ...tag, due: tag.due ?? 0, swinging: clamp(tag.swinging + FLICK * way, FASTEST) }));

/** The card turns on its string to its other side. */
export const turnOver = (tags: readonly Tag[], index: number) => change(tags, index, (tag) => ({ ...tag, side: tag.side ? 0 : 1, swinging: tag.swinging + (tag.side ? 0.12 : -0.12) }));

/** Something is pressed on the card, off its middle: the stamp. */
export const knock = (tags: readonly Tag[], index: number) => change(tags, index, (tag) => ({ ...tag, dropping: tag.dropping + 90, leaning: tag.leaning - 0.9 }));

const sway = (tag: Tag, long: number): Tag => {
  const { hand } = tag;
  const push = hand ? (hand.swing - tag.swing) * HAND.pull - tag.swinging * HAND.drag : (-GRAVITY / long) * Math.sin(tag.swing) - tag.swinging * AIR - clamp(tag.swinging * 12, RUB);
  const fall = hand ? (hand.drop - tag.drop) * HAND.pull - tag.dropping * HAND.drag : -tag.drop * STRING.pull - tag.dropping * STRING.drag;
  const swinging = tag.swinging + push * STEP;
  const dropping = tag.dropping + fall * STEP;
  const leaning = tag.leaning + (-tag.lean * CARD.pull - tag.leaning * CARD.drag - clamp(push, 60) * CARD.carried) * STEP;
  const turning = tag.turning + ((tag.side - tag.turn) * TWIST.pull - tag.turning * TWIST.drag) * STEP;
  const swing = tag.swing + swinging * STEP;
  const due = tag.due === null ? null : tag.due + STEP;
  // The top of a swing: where it stops to come back.
  const top = due !== null && !hand && ((tag.swinging * swinging <= 0 && Math.abs(swing) > 0.04) || due > PATIENCE);
  return {
    ...tag,
    swing,
    swinging,
    drop: tag.drop + dropping * STEP,
    dropping,
    lean: tag.lean + leaning * STEP,
    leaning,
    turn: tag.turn + turning * STEP,
    turning,
    due: top ? null : due,
    prints: top ? tag.prints + 1 : tag.prints,
  };
};

/** How wide a card is from the front, however it is turned. */
const breadth = (tag: Tag, { wide, thick }: Rig) => Math.max(thick, wide * Math.abs(Math.cos(tag.turn * Math.PI)));

/** Cards of one row that have met, by an edge or a corner, are set apart and share out their speed. */
function meet(tags: Tag[], rig: Rig) {
  rig.hangs.forEach((left, a) =>
    rig.hangs.forEach((right, b) => {
      if (left.row !== right.row || right.at <= left.at) return;
      const [one, two] = [tags[a], tags[b]];
      const gap = right.at + right.long * Math.sin(two.swing) - left.at - left.long * Math.sin(one.swing) - (breadth(one, rig) + breadth(two, rig)) / 2 - (Math.abs(one.swing - two.swing) * rig.high) / 2;
      if (gap >= 0) return;
      const closing = one.swinging * left.long - two.swinging * right.long;
      // A held card gives no ground; two free ones share it.
      const share = one.hand ? 0 : two.hand ? 1 : 0.5;
      const hit = Math.max(0, closing) * (1 + BOUNCE);
      tags[a] = { ...one, swing: one.swing + (gap * share) / left.long, swinging: one.swinging - (hit * share) / left.long, leaning: one.leaning + (hit * share * 0.5) / left.long };
      tags[b] = { ...two, swing: two.swing - (gap * (1 - share)) / right.long, swinging: two.swinging + (hit * (1 - share)) / right.long, leaning: two.leaning - (hit * (1 - share) * 0.5) / right.long };
    }),
  );
}

const quiet = (tag: Tag) =>
  !tag.hand && tag.due === null && Math.abs(tag.swing) < 0.0012 && Math.abs(tag.swinging) < 0.006 && Math.abs(tag.lean) < 0.002 && Math.abs(tag.leaning) < 0.02 && Math.abs(tag.drop) < 0.15 && Math.abs(tag.dropping) < 2 && Math.abs(tag.turn - tag.side) < 0.002 && Math.abs(tag.turning) < 0.02;
/** Where a tag comes to rest: straight down, its price printed, its side square on. */
const rested = (tag: Tag): Tag => ({ ...still, turn: tag.side, side: tag.side, prints: tag.prints + (tag.due === null ? 0 : 1) });

export const resting = (tags: readonly Tag[]) => tags.every((tag) => !tag.hand && tag.due === null && tag.swing === 0 && tag.swinging === 0 && tag.drop === 0 && tag.dropping === 0 && tag.lean === 0 && tag.leaning === 0 && tag.turn === tag.side && tag.turning === 0);
/** All of them at rest at once, as reduced motion has it. A held one stays in the hand. */
export const settle = (tags: readonly Tag[]): readonly Tag[] => tags.map((tag) => (tag.hand ? { ...tag, swing: tag.hand.swing, drop: tag.hand.drop, turn: tag.side } : rested(tag)));

/** The tags `seconds` on, in whole steps; what is left over is handed back for the next time. */
export function run(tags: readonly Tag[], rig: Rig, seconds: number): { tags: readonly Tag[]; left: number } {
  let left = seconds;
  let now = [...tags];
  for (; left >= STEP; left -= STEP) {
    now = now.map((tag, index) => sway(tag, rig.hangs[index].long));
    meet(now, rig);
  }
  return { tags: now.every(quiet) ? now.map(rested) : now, left };
}
