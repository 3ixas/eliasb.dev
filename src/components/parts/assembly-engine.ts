/**
 * What moves the crafted objects as the page scrolls (DESIGN.md "Motion"). An object stands whole, and has one small
 * movement of its own: it declares the parts that make it and, for each, where in the scroll they move and how. Each part
 * is one native animation of `transform` or `opacity`, held still and set to its place, so a frame moves layers and
 * paints nothing. The movement does not copy the scroll: it follows it, a little behind and never faster than `MOST`, so
 * a thumb's stops and starts and a wheel's steps don't show, and what is on its way glides home after the page has
 * stopped. Out of sight there is nothing to follow, and it is simply where the scroll says. Every object is read before
 * any is moved, once a frame, and only while one has somewhere to go.
 *
 * At rest, without script and with reduced motion, nothing is written: every part's own style is the object whole.
 * Keyboard focus inside the object brings it whole, on top of the scroll's animations, until focus leaves; so does a hand
 * on it, through `hold`.
 *
 * An object to give a movement: put `data-engine` on its picture, `data-part` on each moving part, and call `assemble`
 * with its tracks (wind-up-timer-build.ts is the shortest).
 */

export type Pose = { transform?: string; opacity?: number };
/** One moment in a part's movement: its place in the scroll, 0 to 1, and how it eases on to the next. */
export type Key = Pose & { at: number; ease?: string };
/** Every element with this `data-part`, and its movement. Its last pose is its own style: whole. */
export type Track = { part: string; keys: readonly Key[] };

export type Build = {
  tracks: readonly Track[];
  /** The scroll the build has, in px: where it starts, from the row's top reaching the foot of the screen, and its length. */
  range?: () => { start: number; length: number };
  /** For what is painted and not moved: hears how far the build is, as it changes; held whole, 1. */
  paint?: (progress: number) => void;
  /** Keeps to the scroll exactly: for what follows it in a way of its own (scarf-state.ts). */
  exact?: boolean;
};

/** A laid build: brought whole and let go by hand, told new movements (what is held whole stays whole), and taken away. */
export type Assembly = { hold: () => void; letGo: () => void; retell: (tracks: readonly Track[]) => void; stop: () => void };

/** How fast the build catches up with the scroll, per second, and the most of the page it goes through in one, in px. */
const FOLLOWS = 7;
const MOST = 850;
/** Nearer than this, in px of scroll, it is there. */
const THERE = 0.4;
/** The length of an animation that is set and not run: any number, since only its place matters. */
const SPAN = 1000;
/** How near the window a row is, in windows, when its animations are laid; further off they are taken away. */
const NEAR = 1.5;
/** How long focus takes to bring the object whole, in ms. */
const HOLD_MS = 320;
/** An animation of the build's, the stretch of the build it moves in, and where it was last put: outside its stretch it is left alone. */
type Moved = { animation: Animation; from: number; to: number; put: number };

type Follower = { /** Reads the page and says whether there is still somewhere to go. */ read: (seconds: number) => boolean; write: () => void };
const following = new Set<Follower>();
let ticking = 0;
let ticked = 0;
/** One frame for every object that is on its way: all read first, then all moved, so the page is laid out once. */
function tick(now: number) {
  const seconds = ticked ? Math.min(0.034, (now - ticked) / 1000) : 1 / 60;
  const all = [...following];
  const going = all.filter((follower) => follower.read(seconds));
  all.forEach((follower) => follower.write());
  all.forEach((follower) => !going.includes(follower) && following.delete(follower));
  ticked = following.size ? now : 0;
  ticking = following.size ? requestAnimationFrame(tick) : 0;
}
function follow(follower: Follower) {
  following.add(follower);
  ticking ||= requestAnimationFrame(tick);
}

/** The movement as keyframes, held at its first pose before it starts and its last once it is done. */
function keyframes({ keys }: Track): Keyframe[] {
  const frames = keys.map(({ at, ease, ...pose }) => ({ ...pose, offset: at, ...(ease && { easing: ease }) }));
  const first = frames[0];
  const last = frames[frames.length - 1];
  return [...(first.offset > 0 ? [{ ...first, offset: 0, easing: "linear" }] : []), ...frames, ...(last.offset < 1 ? [{ ...last, offset: 1 }] : [])];
}

/** The scroll an object's movement has: from a little of it showing to its middle standing over the window's. */
function crossing(row: HTMLElement) {
  const start = row.offsetHeight * 0.15;
  return { start, length: window.innerHeight * 0.6 + row.offsetHeight / 2 - start };
}

/**
 * Builds `row`'s object as the row crosses the screen; returns how to stop. `row` is the whole stretch of page the object
 * has to itself.
 */
export function assemble(row: HTMLElement, { tracks, range = () => crossing(row), paint, exact = false }: Build): Assembly {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduced.matches;
  const cast = (told: readonly Track[]) => told.map((track) => ({ keys: track.keys, frames: keyframes(track), elements: [...row.querySelectorAll<HTMLElement>(`[data-part="${track.part}"]`)] }));
  let parts = cast(tracks);
  let running: Moved[] = [];
  let holds: Animation[] = [];
  let at = { start: 0, length: 1 };

  // Every animation laid is stepped on every frame, wherever its object is, so only an object near the window has any.
  const box = row.getBoundingClientRect();
  let near = box.top < window.innerHeight * (1 + NEAR) && box.bottom > -window.innerHeight * NEAR;

  const drop = (animations: Animation[]) => animations.forEach((animation) => animation.cancel());

  /** How far the build is by the scroll, how far it has got, and whether any of it can be seen. */
  let asked = 0;
  let shown = 0;
  const look = () => {
    const { top, bottom } = row.getBoundingClientRect();
    asked = Math.min(1, Math.max(0, (window.innerHeight - top - at.start) / at.length));
    return top < window.innerHeight && bottom > 0;
  };
  const place = () => {
    running.forEach((moved) => {
      const put = Math.min(moved.to, Math.max(moved.from, shown));
      if (put === moved.put) return;
      moved.put = put;
      moved.animation.currentTime = put * SPAN;
    });
  };
  const repaint = () => paint?.(still() || holds.length ? 1 : shown);
  /** Straight to where the scroll says. */
  const catchUp = () => {
    look();
    shown = asked;
    place();
    repaint();
  };

  let wrote = -1;
  const follower: Follower = {
    read: (seconds) => {
      const seen = look();
      const left = asked - shown;
      if (exact || !seen || Math.abs(left) * at.length < THERE) shown = asked;
      else {
        const most = (MOST / at.length) * seconds;
        shown += Math.min(most, Math.max(-most, left * (1 - Math.exp(-FOLLOWS * seconds))));
      }
      return shown !== asked;
    },
    write: () => {
      if (shown === wrote) return;
      wrote = shown;
      place();
      repaint();
    },
  };

  let turn = 0;
  const lead = (element: HTMLElement, { keys, frames }: (typeof parts)[number]) => {
    const animation = element.animate(frames, { fill: "both", duration: SPAN });
    animation.pause();
    animation.currentTime = shown * SPAN;
    running.push({ animation, from: keys[0].at, to: keys[keys.length - 1].at, put: -1 });
    // Set and not run, a part keeps a layer of its own only by asking for one.
    if (frames.some((frame) => frame.transform)) element.style.willChange = "transform";
  };
  const flatten = () => parts.forEach(({ elements }) => elements.forEach((element) => element.style.removeProperty("will-change")));
  const lay = () => {
    turn++;
    drop(running.map(({ animation }) => animation));
    running = [];
    flatten();
    if (still()) return repaint();
    at = range();
    if (!near && !holds.length) return catchUp();
    look();
    // Laid again on the way there, it goes on from where it was.
    if (!following.has(follower)) shown = asked;
    parts.forEach((part) => part.elements.forEach((element) => lead(element, part)));
    repaint();
    // The newest animation wins, so what is held whole is held again over the new lot, at once.
    if (!holds.length) return;
    drop(holds);
    holds = [];
    hold();
    holds.forEach((animation) => animation.finish());
  };

  /**
   * The same, for a row that has come near or gone: the scroll is on another object then, so its animations are laid or
   * taken away a few at a time, in what each frame has left over.
   */
  const layAside = () => {
    if (typeof requestIdleCallback !== "function" || still() || holds.length) return lay();
    const mine = ++turn;
    const old = running.map(({ animation }) => animation);
    running = [];
    const jobs = old.map((animation) => () => animation.cancel());
    if (near) {
      at = range();
      look();
      shown = asked;
      jobs.push(...parts.flatMap((part) => part.elements.map((element) => () => lead(element, part))));
    } else jobs.push(flatten);
    const some = (left: IdleDeadline) => {
      // Laid again meanwhile, by a new size or a focus: only the old lot is still to go.
      if (mine !== turn) return drop(old);
      const until = performance.now() + (left.didTimeout ? 3 : Math.min(4, left.timeRemaining()));
      while (jobs.length && performance.now() < until) jobs.shift()!();
      if (jobs.length) requestIdleCallback(some, { timeout: 120 });
      else follow(follower);
    };
    requestIdleCallback(some, { timeout: 120 });
  };

  // Focus: one more animation over each part, from wherever the scroll has it to its own style, and back when it leaves.
  const hold = () => {
    if (still() || holds.length) return;
    holds = parts.flatMap(({ frames, elements }) =>
      elements.map((element) => element.animate([{ ...frames[frames.length - 1], offset: 1 }], { duration: HOLD_MS, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" })),
    );
    repaint();
  };
  const focused = () => row.querySelector(":focus-visible") !== null;
  const letGo = () => {
    if (focused()) return;
    const leaving = holds;
    holds = [];
    leaving.forEach((animation) => {
      animation.reverse();
      animation.onfinish = () => animation.cancel();
    });
    if (leaving.length) repaint();
  };

  const onFocusIn = () => {
    if (focused()) hold();
  };
  // Focus has landed, if it is landing anywhere, a frame after it leaves.
  const onFocusOut = () => requestAnimationFrame(letGo);

  const onScroll = () => {
    if (near && !still()) follow(follower);
  };

  // The row's own size sets the range, so a changed width, a turned phone or late faces lay the build again.
  const resized = new ResizeObserver(lay);
  resized.observe(row);
  const nearing = new IntersectionObserver(
    (entries) => {
      const comes = entries[entries.length - 1].isIntersecting;
      if (comes === near) return;
      near = comes;
      layAside();
    },
    { rootMargin: `${NEAR * 100}% 0px` },
  );
  nearing.observe(row);
  reduced.addEventListener("change", lay);
  row.addEventListener("focusin", onFocusIn);
  row.addEventListener("focusout", onFocusOut);
  window.addEventListener("scroll", onScroll, { passive: true });
  onFocusIn();
  const stop = () => {
    turn++;
    resized.disconnect();
    nearing.disconnect();
    reduced.removeEventListener("change", lay);
    row.removeEventListener("focusin", onFocusIn);
    row.removeEventListener("focusout", onFocusOut);
    window.removeEventListener("scroll", onScroll);
    following.delete(follower);
    drop([...running.map(({ animation }) => animation), ...holds]);
    flatten();
  };
  const retell: Assembly["retell"] = (told) => {
    parts = cast(told);
    lay();
  };
  return { hold, letGo, retell, stop };
}
