/**
 * The assembly engine for crafted objects (DESIGN.md "Motion"; calm climb). An object declares its parts and, for each,
 * where in the build it moves and how. Each part is one native animation of `transform`, `translate` or `opacity` on
 * one shared ViewTimeline, so the browser can run the build off the main thread and it follows the scroll exactly, both
 * ways, with nothing in between. Where ViewTimeline is missing, the same animations are held still and set to the same
 * place from the scroll, once a frame. No custom property is written as the page scrolls: an inherited one restyles
 * everything inside the object on every frame, which is what this replaces.
 *
 * At rest, without script and with reduced motion, nothing is written: every part's own style is the object whole.
 * Keyboard focus inside the object brings it whole, on top of the scroll's animations, until focus leaves; so does a hand
 * on it, through `hold`.
 *
 * An object to convert: put `data-engine` on its picture, so ScrollAssembly leaves it alone, `data-part` on each moving
 * part, and call `assemble` with its tracks (wind-up-timer-build.ts is the first).
 */

export type Pose = { transform?: string; translate?: string; scale?: string; opacity?: number };
/** One moment in a part's movement: its place in the build, 0 to 1, and how it eases on to the next. */
export type Key = Pose & { at: number; ease?: string };
/** A part (every element with this `data-part`, or the elements themselves) and its movement. Its last pose should be its own style: whole. */
export type Track = { part: string | readonly HTMLElement[]; keys: readonly Key[]; /** Moves with the page and not the build, so focus leaves it be. */ rides?: boolean };

export type Build = {
  tracks: readonly Track[];
  /** The scroll the build has, in px: where it starts, from the row's top reaching the foot of the screen, and its length. */
  range: () => { start: number; length: number };
  /** For what is painted and not moved: hears how far the build is, once a frame as the page scrolls; held whole, 1. */
  paint?: (progress: number) => void;
};

/**
 * A laid build: brought whole and let go by hand, told new movements (what is held whole stays whole), set aside while
 * something else moves its parts, and taken away.
 */
export type Assembly = { hold: () => void; letGo: () => void; retell: (tracks: readonly Track[]) => void; setAside: (aside: boolean) => void; stop: () => void };

/** A fallback animation's length: any number, since only its place is ever set. */
const SPAN = 1000;
/** How near the window a row is, in windows, when its animations are laid; further off they are taken away. */
const NEAR = 1.5;
/** How long focus takes to bring the object whole, in ms. */
const HOLD_MS = 320;

type Ranged = KeyframeAnimationOptions & { timeline?: AnimationTimeline; rangeStart?: string; rangeEnd?: string };
type ViewTimelineClass = new (options: { subject: Element; axis: "block" }) => AnimationTimeline;

/** The movement as keyframes, held at its first pose before it starts and its last once it is done. */
function keyframes({ keys }: Track): Keyframe[] {
  const frames = keys.map(({ at, ease, ...pose }) => ({ ...pose, offset: at, ...(ease && { easing: ease }) }));
  const first = frames[0];
  const last = frames[frames.length - 1];
  return [...(first.offset > 0 ? [{ ...first, offset: 0, easing: "linear" }] : []), ...frames, ...(last.offset < 1 ? [{ ...last, offset: 1 }] : [])];
}

/**
 * Builds `row`'s object as the row crosses the screen; returns how to stop. `row` is the whole stretch of page the object
 * has to itself. `settled` hears how far the build is each time the scroll comes to rest, read off the animations.
 */
export function assemble(row: HTMLElement, { tracks, range, paint }: Build, settled?: (progress: number) => void): Assembly {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const Timeline = (window as unknown as { ViewTimeline?: ViewTimelineClass }).ViewTimeline;
  const cast = (told: readonly Track[]) => told.map((track) => ({ track, frames: keyframes(track), elements: typeof track.part === "string" ? [...row.querySelectorAll<HTMLElement>(`[data-part="${track.part}"]`)] : track.part }));
  let parts = cast(tracks);
  let running: Animation[] = [];
  let holds: Animation[] = [];
  let at = { start: 0, length: 1 };
  let aside = false;

  // Every animation laid is stepped on every frame, wherever its object is, so only an object near the window has any.
  const box = row.getBoundingClientRect();
  let near = box.top < window.innerHeight * (1 + NEAR) && box.bottom > -window.innerHeight * NEAR;

  const drop = (animations: Animation[]) => animations.forEach((animation) => animation.cancel());

  /** How far the build is, by the scroll. */
  const scrolled = () => Math.min(1, Math.max(0, (window.innerHeight - row.getBoundingClientRect().top - at.start) / at.length));
  /** Sets every animation to its place in the scroll, where no timeline does. */
  const place = () => {
    const time = scrolled() * SPAN;
    running.forEach((animation) => {
      animation.currentTime = time;
    });
  };
  const repaint = () => paint?.(reduced.matches || holds.length ? 1 : scrolled());

  let turn = 0;
  const timing = (): Ranged =>
    Timeline
      ? { fill: "both", timeline: new Timeline({ subject: row, axis: "block" }), rangeStart: `cover ${at.start}px`, rangeEnd: `cover ${at.start + at.length}px` }
      : { fill: "both", duration: SPAN };
  const lay = () => {
    turn++;
    drop(running);
    running = [];
    if (reduced.matches || aside) return repaint();
    at = range();
    if (!near && !holds.length) return repaint();
    const timed = timing();
    running = parts.flatMap(({ frames, elements }) => elements.map((element) => element.animate(frames, timed)));
    if (!Timeline) {
      running.forEach((animation) => animation.pause());
      place();
    }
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
    if (!Timeline || typeof requestIdleCallback !== "function" || reduced.matches || aside || holds.length) return lay();
    const mine = ++turn;
    const old = running;
    running = [];
    const jobs = old.map((animation) => () => animation.cancel());
    if (near) {
      at = range();
      const timed = timing();
      jobs.push(...parts.flatMap(({ frames, elements }) => elements.map((element) => () => void running.push(element.animate(frames, timed)))));
    }
    const some = (left: IdleDeadline) => {
      // Laid again meanwhile, by a new size or a focus: only the old lot is still to go.
      if (mine !== turn) return drop(old);
      const until = performance.now() + (left.didTimeout ? 3 : Math.min(4, left.timeRemaining()));
      while (jobs.length && performance.now() < until) jobs.shift()!();
      if (jobs.length) requestIdleCallback(some, { timeout: 120 });
      else repaint();
    };
    requestIdleCallback(some, { timeout: 120 });
  };

  // Focus: one more animation over each part, from wherever the scroll has it to its own style, and back when it leaves.
  const hold = () => {
    if (reduced.matches || holds.length) return;
    holds = parts
      .filter(({ track }) => !track.rides)
      .flatMap(({ track, elements }) => {
        // `at` and `ease` are ours, and a keyframe ignores names that are not CSS.
        const whole = { ...track.keys[track.keys.length - 1], offset: 1 };
        return elements.map((element) => element.animate([whole],{ duration: HOLD_MS, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }));
      });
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

  let queued = 0;
  let rest = 0;
  const report = () => {
    const progress = running[0]?.effect?.getComputedTiming().progress;
    if (progress !== null && progress !== undefined) settled?.(progress);
  };
  const onScroll = () => {
    window.clearTimeout(rest);
    rest = window.setTimeout(report, 120);
    if ((Timeline && !paint) || queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      if (!Timeline) place();
      repaint();
    });
  };

  // The row's own size sets the range, so a changed width, a turned phone or late faces lay the build again.
  const resized = new ResizeObserver(() => {
    lay();
    report();
  });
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
    window.clearTimeout(rest);
    cancelAnimationFrame(queued);
    drop(running);
    drop(holds);
  };
  const retell = (told: readonly Track[]) => {
    parts = cast(told);
    lay();
  };
  const setAside = (now: boolean) => {
    aside = now;
    drop(holds);
    holds = [];
    lay();
  };
  return { hold, letGo, retell, setAside, stop };
}

/** The room a row has over what rides in it, in px. */
export function spareRoom(row: HTMLElement) {
  const bottom = Math.max(...[...row.querySelectorAll<HTMLElement>('[data-part="ride"]')].map((part) => part.offsetTop + part.offsetHeight));
  return row.clientHeight - bottom;
}

/**
 * How far a row that rides has come up the window when its build starts, in px, so that the object and the answer with it
 * stand in the middle of the window at `at`, when `slipped` of its room is behind it. It starts with a quarter of it on
 * the screen at the soonest, and changes nothing about how far the page scrolls over the build.
 */
export function startToRestInTheMiddle(row: HTMLElement, object: HTMLElement, { at, slipped, length }: { at: number; slipped: number; length: number }) {
  const answer = row.querySelector<HTMLElement>('[data-answer]');
  const ride = answer?.closest<HTMLElement>('[data-part="ride"]');
  const bottom = Math.max(object.offsetHeight, answer && ride ? ride.offsetTop + answer.offsetTop + answer.offsetHeight : 0);
  return Math.max(object.offsetHeight / 4, (window.innerHeight + bottom) / 2 + slipped * spareRoom(row) - at * length);
}
