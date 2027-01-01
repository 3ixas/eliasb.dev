/**
 * What builds the objects as the page scrolls (DESIGN.md "Motion"). An object comes together in its own place as it comes
 * up the screen, once: it declares the parts that make it and, for each, where in the scroll they move and how. Each part
 * is one native animation of its transform or opacity, held still and set to its place, so a frame moves layers and
 * paints nothing. The build does not copy the scroll: it follows it, a little behind and never faster than `MOST`, so a
 * thumb's stops and starts and a wheel's steps don't show, and what is on its way glides home after the page has stopped.
 * What is built stays built: scrolled back, it waits where it had got to, and once whole its animations are taken away
 * and nothing is left listening. Every object is read before any is moved, once a frame, and only while one has somewhere
 * to go.
 *
 * Whole is every part's own style, so without script and with reduced motion nothing is written. An object already in
 * view when the script comes, or behind the reader, is whole from the start; keyboard focus inside it, or a hand on it
 * (`finish`), brings it whole at once.
 *
 * An object to build: `data-engine` on its row, `data-part` on each moving part (or pass the elements themselves), and
 * call `assemble` with its tracks (wind-up-timer-build.ts is the shortest).
 */

export type Pose = { transform?: string; translate?: string; rotate?: string; scale?: string; opacity?: number };
/** One moment in a part's movement: its place in the scroll, 0 to 1, and how it eases on to the next. */
export type Key = Pose & { at: number; ease?: string };
/** Every element with this `data-part`, or the ones given, and their movement. Its last pose is its own style: whole. */
export type Track = { part: string | readonly HTMLElement[]; keys: readonly Key[] };

export type Build = {
  /** Or how to tell them, asked for each time the build is laid: for pieces that are found on the page. */
  tracks: readonly Track[] | (() => readonly Track[]);
  /** The scroll the build has, in px: where it starts, from the row's top reaching the foot of the screen, and its length. */
  range?: () => { start: number; length: number };
  /** For what is painted and not moved: hears how far the build is, as it changes. */
  paint?: (progress: number) => void;
  /** Keeps to the scroll exactly, whatever is in view when it is laid, and has its own way with focus: for what is painted (scarf.ts). */
  exact?: boolean;
};

/** A laid build: brought whole at once by a hand, and taken away. */
export type Assembly = { finish: () => void; stop: () => void };

/**
 * How tightly the build is drawn to where the scroll has it, per second, and the most of the page it goes through in one,
 * in px. It is drawn as by a spring that never swings past: it gathers speed and gives it up, where a build that took a
 * share of what was left each frame set off at full speed, which shows as a jerk on every step of a wheel.
 */
const FOLLOWS = 11;
const MOST = 850;
/** Nearer than this, in px of scroll, it is there. */
const THERE = 0.4;
/** The length of an animation that is set and not run: any number, since only its place matters. */
const SPAN = 1000;
/** How near the window a row is, in windows, when its animations are laid; further off they are taken away. */
const NEAR = 0.6;
/** How long a hand or focus takes to bring the object whole, in ms. */
const FINISH_MS = 420;
/** An animation of the build's, the stretch of the build it moves in, and where it was last put: outside its stretch it is left alone. */
type Moved = { animation: Animation; from: number; to: number; put: number };

type Follower = { /** Reads the page and says whether there is still somewhere to go. */ read: (seconds: number) => boolean; write: () => void };
const following = new Set<Follower>();
let ticking = 0;
let ticked = 0;

/** Queued initial mount measurements, flushed in one read-then-write frame so navigation commits never force layout. */
type Boot = { read: (viewport: { high: number; scrollY: number; scrollHeight: number }) => void; write: () => void };
const booting = new Set<Boot>();
let bootFrame = 0;
function flushBoot() {
  bootFrame = 0;
  const all = [...booting];
  booting.clear();
  if (!all.length) return;
  const viewport = { high: window.innerHeight, scrollY: window.scrollY, scrollHeight: document.documentElement.scrollHeight };
  all.forEach((item) => item.read(viewport));
  all.forEach((item) => item.write());
}
function queueBoot(item: Boot) {
  booting.add(item);
  bootFrame ||= requestAnimationFrame(flushBoot);
}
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

/** The scroll an object's build has: from a little of it showing to its middle standing over the window's. */
function crossing(row: HTMLElement) {
  const start = row.offsetHeight * 0.15;
  return { start, length: window.innerHeight * 0.6 + row.offsetHeight / 2 - start };
}

/**
 * Builds `row`'s object as the row crosses the screen. `row` is the whole stretch of page the object has to itself.
 */
export function assemble(row: HTMLElement, { tracks, range = () => crossing(row), paint, exact = false }: Build): Assembly {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cast = () =>
    (typeof tracks === "function" ? tracks() : tracks).map((track) => ({
      keys: track.keys,
      frames: keyframes(track),
      elements: typeof track.part === "string" ? [...row.querySelectorAll<HTMLElement>(`[data-part="${track.part}"]`)] : track.part,
    }));
  let parts: ReturnType<typeof cast> = [];
  let running: Moved[] = [];
  let at = { start: 0, length: 1 };

  /** How far the scroll has ever asked the build to be, how far it has got, and whether it is over. */
  let asked = 0;
  let shown = 0;
  /** How fast it is going, in builds a second. */
  let speed = 0;
  let whole = row.hasAttribute("data-built");

  // Every animation laid is stepped on every frame, wherever its object is, so only an object near the window has any.
  // Initial geometry is read in the shared boot frame rather than synchronously on mount, avoiding forced layout during route commits.
  let near = false;

  /** Where the scroll has the build now; says whether any of it can be seen. */
  const look = () => {
    const { top, bottom } = row.getBoundingClientRect();
    asked = Math.max(asked, Math.min(1, Math.max(0, (window.innerHeight - top - at.start) / at.length)));
    return top < window.innerHeight && bottom > 0;
  };
  /** The foot of the page is as far as anyone can scroll, so an object that stands there is whole by then. */
  const measure = () => {
    at = range();
    const page = document.documentElement;
    const most = window.innerHeight - row.getBoundingClientRect().top + (page.scrollHeight - window.innerHeight - window.scrollY) - at.start;
    at.length = Math.max(1, Math.min(at.length, most));
  };
  const place = () => {
    running.forEach((moved) => {
      const put = Math.min(moved.to, Math.max(moved.from, shown));
      if (put === moved.put) return;
      moved.put = put;
      moved.animation.currentTime = put * SPAN;
    });
  };

  let turn = 0;
  const clear = () => {
    turn++;
    running.forEach(({ animation }) => animation.cancel());
    running = [];
    parts.forEach(({ elements }) => elements.forEach((element) => element.style.removeProperty("will-change")));
  };
  const lead = (element: HTMLElement, { keys, frames }: (typeof parts)[number]) => {
    const animation = element.animate(frames, { fill: "both", duration: SPAN });
    animation.pause();
    animation.currentTime = shown * SPAN;
    running.push({ animation, from: keys[0].at, to: keys[keys.length - 1].at, put: -1 });
    // Set and not run, a part keeps a layer of its own only by asking for one.
    if (keys.some((key) => key.transform || key.translate || key.rotate || key.scale)) element.style.willChange = "transform";
  };

  /** Whole, for good: every part is its own style again, and nothing listens any more but for a new size. */
  const settle = () => {
    whole = true;
    shown = asked = 1;
    row.setAttribute("data-built", "");
    clear();
    unlisten();
    paint?.(1);
  };

  let wrote = -1;
  const follower: Follower = {
    read: (seconds) => {
      const seen = look();
      const left = asked - shown;
      if (exact || !seen || left * at.length < THERE) {
        shown = asked;
        speed = 0;
      } else {
        // A critically damped spring, solved for the frame and so the same at 60 and 120 frames a second.
        const pull = speed - FOLLOWS * left;
        const gives = Math.exp(-FOLLOWS * seconds);
        const most = MOST / at.length;
        const next = asked + (pull * seconds - left) * gives;
        speed = Math.min(most, Math.max(0, (speed - FOLLOWS * pull * seconds) * gives));
        shown = Math.min(asked, next, shown + most * seconds);
      }
      return shown !== asked;
    },
    write: () => {
      if (whole || shown === wrote) return;
      wrote = shown;
      if (shown === 1) return settle();
      place();
      paint?.(shown);
    },
  };

  const lay = () => {
    measure();
    if (whole || reduced.matches) return paint?.(1);
    clear();
    look();
    if (near) {
      parts = cast();
      parts.forEach((part) => part.elements.forEach((element) => lead(element, part)));
    }
    follow(follower);
  };
  /**
   * The same, for a row that has come near or gone: the scroll is on another object then, so its animations are laid or
   * taken away a few at a time, in what each frame has left over.
   */
  const layAside = () => {
    if (typeof requestIdleCallback !== "function" || whole || reduced.matches) return lay();
    if (!near) return clear();
    clear();
    measure();
    // Come upon all at once, by a link or a search, it stands whole.
    if (look() && asked > shown && !exact) return settle();
    parts = cast();
    const mine = turn;
    const jobs = parts.flatMap((part) => part.elements.map((element) => () => lead(element, part)));
    const some = (left: IdleDeadline) => {
      // Laid again meanwhile, by a new size, or whole.
      if (mine !== turn) return;
      const until = performance.now() + (left.didTimeout ? 3 : Math.min(4, left.timeRemaining()));
      while (jobs.length && performance.now() < until) jobs.shift()!();
      if (jobs.length) requestIdleCallback(some, { timeout: 120 });
      else follow(follower);
    };
    requestIdleCallback(some, { timeout: 120 });
  };

  const finish = () => {
    if (whole) return;
    if (reduced.matches || !running.length) return settle();
    // From wherever the scroll has each part to its own style.
    const ways = parts.flatMap(({ frames, elements }) =>
      elements.map((element) => element.animate([{ ...frames[frames.length - 1], offset: 1 }], { duration: FINISH_MS, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" })),
    );
    whole = true;
    paint?.(1);
    Promise.allSettled(ways.map((way) => way.finished)).then(() => {
      settle();
      ways.forEach((way) => way.cancel());
    });
  };
  const onFocusIn = () => {
    if (!exact && row.querySelector(":focus-visible")) finish();
  };
  const onScroll = () => {
    if (near && !reduced.matches) follow(follower);
  };

  // The row's own size sets the range, so a changed width, a turned phone or late faces lay the build again.
  const resized = new ResizeObserver(lay);
  const nearing = new IntersectionObserver(
    (entries) => {
      const comes = entries[entries.length - 1].isIntersecting;
      if (comes === near) return;
      near = comes;
      layAside();
    },
    { rootMargin: `${NEAR * 100}% 0px` },
  );
  const unlisten = () => {
    booting.delete(boot);
    nearing.disconnect();
    reduced.removeEventListener("change", onReduced);
    row.removeEventListener("focusin", onFocusIn);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("beforeprint", settle);
    following.delete(follower);
  };
  const onReduced = () => {
    // Nothing still on its way may write over what is laid now, and it is all to be written again.
    following.delete(follower);
    wrote = -1;
    clear();
    lay();
  };

  let bootSettle = false;
  const boot: Boot = {
    read: ({ high, scrollY, scrollHeight }) => {
      const rect = row.getBoundingClientRect();
      near = rect.top < high * (1 + NEAR) && rect.bottom > -high * NEAR;
      at = range();
      const most = high - rect.top + (scrollHeight - high - scrollY) - at.start;
      at.length = Math.max(1, Math.min(at.length, most));
      asked = Math.max(asked, Math.min(1, Math.max(0, (high - rect.top - at.start) / at.length)));
      bootSettle = whole || (asked > 0 && !exact && !reduced.matches);
    },
    write: () => {
      if (whole && !bootSettle) return;
      nearing.observe(row);
      reduced.addEventListener("change", onReduced);
      row.addEventListener("focusin", onFocusIn);
      window.addEventListener("scroll", onScroll, { passive: true });
      // On paper everything is whole.
      window.addEventListener("beforeprint", settle);
      if (bootSettle) settle();
      resized.observe(row);
      onFocusIn();
    },
  };
  queueBoot(boot);

  return {
    finish,
    stop: () => {
      booting.delete(boot);
      resized.disconnect();
      unlisten();
      clear();
      whole = true;
    },
  };
}
