/*
 * One press on a pass, from its start to its end (DESIGN.md "The staff pass": handling). The one input module the 3D
 * scene (lanyard/scene.ts) and the flat pass (lanyard/lanyard.ts) share, so both read a press the same way:
 *
 * - Only the targets take a pointer. A touch that starts on one is the pass's from its first moment (`touch-action: none`
 *   in pass.css, and its touchstart is cancelled), so the browser never scrolls from it nor sends a click after it.
 * - With `scroll: "y"` (`touch-action: pan-y`) a swipe up or down that starts on a target still scrolls the page. Whose
 *   the touch is, is settled by its first move and never after (`swipes`): Safari on iOS asks once, on the first
 *   touchmove, and scrolls for good if that is let through, so a finger trembling as it rests must be kept from it.
 * - Lifted within the slop, it is a tap. Moved past it, it is a hold, and pulled down past PULL of the card's width
 *   (more down than sideways) it pulls the cord, once.
 * - A finger that rests on a target for REST ms first has taken hold of it, and the pass gives under it (`rest`).
 * - Nothing keeps it without a hand: a lift, a cancel, a second finger, the page scrolling under it, the tab hidden, the
 *   window losing focus, the page put away, lost capture and a held touch left still for IDLE ms all end it.
 * - The click a browser sends after a press it handled is swallowed, so the press decides alone; a click from the
 *   keyboard or assistive technology (detail 0) always goes through, however soon after a press it comes.
 * - With `skip`, a press that starts on a matching element (the Visitor pass's back's links) is not the pass's at all:
 *   the browser has it, so a link is followed, and opens its menu or drags, as any link does.
 */

/** How far a press may wander and still be a tap (px). */
const TOUCH_SLOP = 10;
const MOUSE_SLOP = 8;
/** How far down the finger travels, in card widths, before the cord clicks. */
export const PULL = 0.3;
/** How long a held touch may rest without moving before it lets go by itself (ms): a touch whose end never came. */
const IDLE = 1000;
/** How long a finger rests on a target before a move in any direction is a hold and never the page's scroll (ms). */
const REST = 170;
/** How fast a finger's first move goes up or down to be a swipe (px/ms), and how far, as one that trembles does neither. */
const SWIPE = { speed: 0.12, far: 2 } as const;
/** How long after a press the browser's own click for it may still be made (ms). */
const QUIET = { touch: 800, mouse: 400 } as const;

export type Press = {
  kind: "touch" | "mouse";
  /** The target it started on. */
  target: HTMLElement;
  /** Where it started, and how far it has gone since (px). */
  x: number;
  y: number;
  dx: number;
  dy: number;
  held: boolean;
};

export type PressHandlers = {
  /** A press starts on a target. */
  begin?: (press: Press) => void;
  /** It moved past the slop: a hold. */
  hold: (press: Press) => void;
  /** It moved while held, to (x, y) in the viewport. */
  move: (press: Press, x: number, y: number) => void;
  /** Held, it was pulled down past PULL of the card's width: once a press. */
  pull?: (press: Press) => void;
  /** Lifted within the slop. */
  tap: () => void;
  /** A touch has rested long enough to take hold. */
  rest?: (press: Press) => void;
  /** A hold ended: let go in the ordinary way (`lifted`), or lost for any other reason. */
  release: (press: Press, lifted: boolean) => void;
};

export type Presses = {
  /** Ends the press under way, if any, as if let go. */
  letGo: () => void;
  readonly pressed: boolean;
  dispose: () => void;
};

export type PressOptions = {
  /**
   * "y": a swipe up or down on a target scrolls the page; one that sets off sideways or slowly, or any move after the
   * finger has rested, is the target's. By default a target takes every touch that starts on it.
   */
  scroll?: "y";
  /** A selector for elements inside a target whose presses are left to the browser. */
  skip?: string;
  /** How long a held touch may rest before it lets go by itself (ms), where IDLE is too soon. */
  idle?: number;
};

/**
 * How anything held in the hand reads a touch (the passes, Optegra's magnifying glass): a swipe that starts on it still
 * scrolls, and a finger may hold it still for as long as it likes, within reason.
 */
export const HAND_HELD: PressOptions = { scroll: "y", idle: 8000 };

/** Whether a touch's first move, this far and this long after it landed, is the page's scroll. */
function swipes(dx: number, dy: number, ms: number) {
  if (ms >= REST || Math.abs(dy) <= Math.abs(dx) || Math.abs(dy) < SWIPE.far) return false;
  // At the very top there is nothing above to scroll to, so a pull down is always the hand's.
  if (dy > 0 && window.scrollY <= 0) return false;
  return Math.abs(dy) / Math.max(1, ms) > SWIPE.speed;
}

/** Reads presses on `targets` until disposed. `width` is the card's width in px, for the pull. */
export function handlePresses(targets: readonly HTMLElement[], width: () => number, handlers: PressHandlers, { scroll, skip, idle = IDLE }: PressOptions = {}): Presses {
  type Current = Press & { id: number; since: number; last: number; scroll: number; pulled: boolean; /** Settled as the hand's and not the page's. */ ours: boolean };
  let press: Current | null = null;
  let watchdog = 0;
  let resting = 0;
  let quiet = 0;

  const begin = (kind: Press["kind"], id: number, x: number, y: number, target: HTMLElement) => {
    // A press whose end never came gives way to the new one.
    if (press) end(false);
    const now = performance.now();
    press = { kind, id, target, x, y, dx: 0, dy: 0, held: false, pulled: false, ours: !scroll, since: now, last: now, scroll: window.scrollY };
    handlers.begin?.(press);
    const current = press;
    if (scroll && kind === "touch") resting = window.setTimeout(() => press === current && handlers.rest?.(current), REST);
  };

  const drag = (x: number, y: number) => {
    const current = press;
    if (!current) return;
    current.last = performance.now();
    current.dx = x - current.x;
    current.dy = y - current.y;
    if (!current.held && Math.hypot(current.dx, current.dy) > (current.kind === "touch" ? TOUCH_SLOP : MOUSE_SLOP)) {
      current.held = true;
      clearInterval(watchdog);
      watchdog = window.setInterval(watch, 200);
      handlers.hold(current);
    }
    if (!current.held) return;
    handlers.move(current, x, y);
    if (handlers.pull && !current.pulled && current.dy > PULL * width() && current.dy > Math.abs(current.dx)) {
      current.pulled = true;
      handlers.pull(current);
    }
  };

  /** The only way a press ends. `lifted` is a finger or button let go in the ordinary way; anything else just lets go. */
  function end(lifted: boolean) {
    const current = press;
    if (!current) return;
    press = null;
    clearInterval(watchdog);
    clearTimeout(resting);
    watchdog = 0;
    quiet = performance.now() + QUIET[current.kind];
    if (current.kind === "mouse") {
      try {
        if (current.target.hasPointerCapture(current.id)) current.target.releasePointerCapture(current.id);
      } catch {}
    }
    if (current.held) handlers.release(current, lifted);
    else if (lifted) handlers.tap();
  }
  const letGo = () => end(false);

  /** A held touch left still too long, or a mouse whose capture has gone, is let go. */
  function watch() {
    const current = press;
    if (!current?.held) return;
    if (current.kind === "touch") {
      if (performance.now() - current.last > idle) letGo();
      return;
    }
    let captured = true;
    try {
      captured = current.target.hasPointerCapture(current.id);
    } catch {}
    if (!captured) letGo();
  }

  const skipped = (event: Event) => Boolean(skip && event.target instanceof Element && event.target.closest(skip));
  const ours = (event: TouchEvent) => (press?.kind === "touch" ? [...event.changedTouches].find((touch) => touch.identifier === press!.id) : undefined);
  const touchStart = (event: TouchEvent) => {
    // A second finger is a pinch: the pass lets go, and leaves it be.
    if (event.touches.length > 1) return letGo();
    // A touch the browser has already taken (a scroll under way), or one on a skipped element, is left to it.
    if (!event.cancelable || skipped(event)) return;
    if (!scroll) event.preventDefault();
    const touch = event.changedTouches[0];
    if (touch) begin("touch", touch.identifier, touch.clientX, touch.clientY, event.currentTarget as HTMLElement);
  };
  const touchMove = (event: TouchEvent) => {
    if (event.touches.length > 1) return letGo();
    const touch = ours(event);
    if (!touch) return;
    // One the browser will not give up is its scroll already.
    if (!event.cancelable) return scroll ? letGo() : undefined;
    const current = press!;
    if (!current.ours && swipes(touch.clientX - current.x, touch.clientY - current.y, performance.now() - current.since)) return letGo();
    current.ours = true;
    event.preventDefault();
    drag(touch.clientX, touch.clientY);
  };
  const touchEnd = (event: TouchEvent) => {
    if (ours(event)) end(event.type === "touchend");
  };
  const anyTouch = (event: TouchEvent) => {
    if (press?.kind === "touch" && event.touches.length > 1) letGo();
  };

  // A mouse or pen is kept (captured) by the target it pressed until let go, wherever it goes.
  const pointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch" || event.button !== 0 || skipped(event)) return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    begin("mouse", event.pointerId, event.clientX, event.clientY, target);
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      letGo();
    }
  };
  const pointerMove = (event: PointerEvent) => {
    if (press?.kind !== "mouse" || press.id !== event.pointerId) return;
    // The button came up where the page could not see it: the press is over, but that was no tap.
    if (!(event.buttons & 1)) return letGo();
    drag(event.clientX, event.clientY);
  };
  const pointerUp = (event: PointerEvent) => {
    if (press?.kind === "mouse" && press.id === event.pointerId) end(event.type === "pointerup");
  };
  const lostCapture = (event: PointerEvent) => {
    if (press?.kind === "mouse" && press.id === event.pointerId) letGo();
  };
  const swallow = (event: MouseEvent) => {
    // A click from a key or assistive technology (detail 0) is never a press's own, however soon after one it comes.
    // The press's own is known by when the hand made it: a slow page can deliver it long after.
    if (event.detail === 0 || (!press && event.timeStamp > quiet) || skipped(event)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const noMenu = (event: Event) => skipped(event) || event.preventDefault();
  // A press cannot scroll the page (its touch is the pass's), so a page that scrolls under one (a script, a key) ends it.
  const scrolled = () => press && Math.abs(window.scrollY - press.scroll) > 2 && letGo();
  const hidden = () => document.hidden && letGo();

  const on: [string, EventListener, AddEventListenerOptions?][] = [
    // Never passive, even where it cancels nothing: Safari on iOS sends a passive touch as one that cannot be cancelled,
    // which is how a touch it has already taken for a scroll reads, so nothing could be held.
    ["touchstart", touchStart as EventListener, { passive: false }],
    ["touchmove", touchMove as EventListener, { passive: false }],
    ["touchend", touchEnd as EventListener],
    ["touchcancel", touchEnd as EventListener],
    ["pointerdown", pointerDown as EventListener],
    ["lostpointercapture", lostCapture as EventListener],
    ["click", swallow as EventListener, { capture: true }],
    ["contextmenu", noMenu],
    ["dragstart", noMenu],
  ];
  for (const target of targets) for (const [type, listener, options] of on) target.addEventListener(type, listener, options);
  window.addEventListener("touchstart", anyTouch, { capture: true, passive: true });
  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerup", pointerUp);
  window.addEventListener("pointercancel", pointerUp);
  window.addEventListener("scroll", scrolled, { passive: true });
  window.addEventListener("blur", letGo);
  window.addEventListener("pagehide", letGo);
  document.addEventListener("visibilitychange", hidden);

  return {
    letGo,
    get pressed() {
      return press !== null;
    },
    dispose() {
      letGo();
      for (const target of targets) for (const [type, listener, options] of on) target.removeEventListener(type, listener, { capture: options?.capture });
      window.removeEventListener("touchstart", anyTouch, true);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointercancel", pointerUp);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("blur", letGo);
      window.removeEventListener("pagehide", letGo);
      document.removeEventListener("visibilitychange", hidden);
    },
  };
}
