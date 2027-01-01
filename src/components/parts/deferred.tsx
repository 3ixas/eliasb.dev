"use client";

import { Activity, startTransition, use, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ahead as getReady } from "@/components/parts/ahead";

/** An object this near the window fetches its code at once, though the page has not moved. */
const NEAR = "100% 0px";
/**
 * Once the page moves, an object this near fetches its code: six screens, so that on a fling of 5,000 px/s it is whole
 * and working before any of it enters (two and four screens left Things I make's jar and tags still waiting at 1432).
 */
const AHEAD = "600% 0px";

export type DeferredOptions = {
  /**
   * Lightweight height-exact placeholder rendered on client navigations when the object is below the fold (`eager` is false),
   * so route commits and Back do not render thousands of off-screen SVG nodes at once while preserving scroll restoration and 0 CLS.
   */
  placeholder?: () => ReactNode;
  /** True for drawn backs inside `.under`: no placeholder box needed, mounted in idle time or on first interaction with `.plate__pic`. */
  hidden?: boolean;
};

export type DeferredComponent<P extends object> = ComponentType<P & { eager?: boolean }> & {
  /** Warms the dynamic chunk ahead of a click (hover, focus, touchstart, or visible next-panel). */
  preload: () => void;
};

/**
 * An object whose code comes as it approaches (calm climb, run 32). The server renders it whole, in its place; while
 * hydrating, React keeps that markup as it is inside a boundary that is still waiting, so nothing moves or blanks. The code is fetched when the
 * page has settled, or sooner if the object (found by `at`, its root's selector in the server markup) is within a screen,
 * or within six once the page scrolls, or on focus or a press inside it, and the object then hydrates in place. A part the stylesheet hides (`display: none`, as under `main`'s
 * page) never comes near, so its code never loads.
 *
 * The boundary is an Activity, not a Suspense. React sends a large Suspense boundary at the foot of the page, for its script
 * to put in place, so each object had to be sent twice, once as its own fallback: twice the markup to read, lay out and
 * paint before the page was usable. An Activity hydrates on its own in the same way and is sent once, where it stands.
 *
 * A boundary still waiting must receive no update, or React drops its markup and draws it blank until the code comes.
 * So the boundary is one element made once, and the props reach the object through a small store: the object hydrates
 * with the props it was rendered with on the server, and takes any that came since straight after.
 *
 * On client navigations and Back, an object with fixed CSS dimensions (`options`) mounts a height-exact placeholder (or nothing
 * for hidden backs) unless `eager` is passed for an above-the-fold hero, then fills in via `inTurn` after the route commits.
 */
export function deferred<P extends object>(load: () => Promise<ComponentType<P>>, at: string, options?: DeferredOptions): DeferredComponent<P> {
  let shown: ComponentType<P> | null = null;
  let fetching: Promise<ComponentType<P>> | null = null;
  const fetch = () => (fetching ??= load().then((part) => (shown = part)));
  let released = false;
  let resolveAsked = () => {};
  let spot: Element | null = null;
  const asked = new Promise<void>((done) => (resolveAsked = done));
  const release = () => {
    released = true;
    resolveAsked();
  };
  // A press on a control inside the object before its code has come (run 36): kept, and made once the object is live.
  // Heard from the moment the code that names the object runs, before the page hydrates: a click (a press, or Space or
  // Enter on a focused control) on markup with no handlers yet. It is heard on the window as it captures, before
  // React's root, which stops a discrete event aimed at markup it has not hydrated.
  let pressed: HTMLElement | null = null;
  const keep = (event: Event) => {
    if (!(event.target instanceof Element)) return;
    // An object of this page without a client-nav placeholder renders synchronously on browser Back, so its code comes
    // before the visitor leaves.
    if (!options && event.target.closest("a[href]") && document.querySelector(at)) void fetch();
    const control = event.target.closest<HTMLElement>("button, [role=switch]");
    if (!control?.closest(at)) return;
    pressed = control;
    release();
  };
  if (typeof window !== "undefined") window.addEventListener("click", keep, true);
  const live = () => {
    window.removeEventListener("click", keep, true);
    const control = pressed;
    pressed = null;
    if (control?.isConnected) control.click();
  };
  // Once its code has come, the object hydrates in its turn: one object a quiet moment, nearest the window first.
  const ready = asked.then(fetch).then(
    (part) =>
      new Promise<ComponentType<P>>((show) =>
        inTurn(
          () => spot,
          () => show(part),
        ),
      ),
  );

  function LivePart({ Shown, store }: { Shown: ComponentType<P>; store: Store<P> }) {
    const props = useSyncExternalStore(store.subscribe, store.now, store.first);
    useEffect(live, []);
    return <Shown {...props} />;
  }

  function Part({ store, later }: { store: Store<P>; later: boolean }) {
    const props = useSyncExternalStore(store.subscribe, store.now, store.first);
    useEffect(live, []);
    // The server waits for the code and renders the object; the browser, while hydrating, waits until it is asked for
    // and its turn comes; on a client navigation without a preloaded module it waits for the code unconditionally so
    // React 19 never sees `use()` skipped when a suspended render replays.
    const Shown = use(typeof window === "undefined" || !later ? fetch() : ready);
    return <Shown {...props} />;
  }

  function Deferred({ eager, ...rest }: P & { eager?: boolean }) {
    const props = rest as P;
    const [store] = useState(() => storeOf(props));
    const hydrating = useSyncExternalStore(
      never,
      () => false,
      () => true,
    );
    // Capture mount mode once: `hydrating` flips from true to false immediately after hydration, before effects run.
    const [initial] = useState(() => ({
      hydrating,
      deferNav: !hydrating && !eager && Boolean(options),
    }));
    const [mounted, setMounted] = useState(() => !initial.deferNav);
    const slot = useRef<HTMLSpanElement>(null);
    // Hydrating, the boundary keeps the server's markup while the object waits. Drawn in the browser, there is no
    // Activity of its own: eager or already-loaded objects render at once (`LivePart` when loaded so Back's flushSync
    // never suspends), while below-the-fold objects with fixed CSS height mount a placeholder first and fill in via `inTurn`.
    const [boundary] = useState(() =>
      initial.hydrating ? (
        <Activity>
          <Part store={store} later />
        </Activity>
      ) : shown ? (
        <LivePart Shown={shown} store={store} />
      ) : (
        <Part store={store} later={false} />
      ),
    );
    useLayoutEffect(() => store.put(props));

    // Initial SSR hydration trigger (unchanged Activity path).
    useEffect(() => {
      if (!initial.hydrating || released) return;
      const here = (spot = document.querySelector(at));
      if (!here) return release();
      const now = () => {
        release();
        stop();
      };
      let ahead = false;
      let moved = window.scrollY > 0;
      const callOff = getReady(here, NEAR, now);
      const far = new IntersectionObserver(
        (entries) => {
          ahead = entries.some((entry) => entry.isIntersecting);
          if (ahead && moved) now();
        },
        { rootMargin: AHEAD },
      );
      const scrolled = () => {
        moved = true;
        if (ahead) now();
      };
      far.observe(here);
      window.addEventListener("scroll", scrolled, { passive: true });
      // Heard on the window as it captures, before React's root, which stops an event aimed at markup not yet hydrated.
      const inside = (event: Event) => event.target instanceof Node && here.contains(event.target) && now();
      window.addEventListener("focusin", inside, true);
      window.addEventListener("pointerdown", inside, true);
      function stop() {
        callOff();
        far.disconnect();
        window.removeEventListener("scroll", scrolled);
        window.removeEventListener("focusin", inside, true);
        window.removeEventListener("pointerdown", inside, true);
      }
      return stop;
    }, [initial.hydrating]);

    // Client-navigation deferred trigger: mounts after the route commits via `inTurn`, or at once on interaction. A layout
    // effect, as React holds the others back until the page's transition has played, and a press or print may come sooner.
    useLayoutEffect(() => {
      if (mounted || !initial.deferNav) return;
      let alive = true;
      const container = slot.current;
      const here = (options?.hidden ? container?.closest(".plate__pic") : container?.firstElementChild) ?? container?.parentElement;
      const reveal = () => {
        stop();
        void fetch().then(() => alive && inTurn(() => here ?? null, () => alive && startTransition(() => setMounted(true))));
      };
      /** Wanted this moment: drawn before whatever asked for it goes on, if its code has come. */
      const now = () => {
        if (shown) flushSync(() => setMounted(true));
        else void fetch().then(() => alive && setMounted(true));
      };
      if (!here) {
        reveal();
        return () => {
          alive = false;
        };
      }
      let ahead = false;
      let moved = window.scrollY > 0;
      const callOff = getReady(here, NEAR, reveal);
      const far = new IntersectionObserver(
        (entries) => {
          ahead = entries.some((entry) => entry.isIntersecting);
          if (ahead && moved) reveal();
        },
        { rootMargin: AHEAD },
      );
      const scrolled = () => {
        moved = true;
        // Back puts the page where it was after it has mounted, and says so before that frame is painted: an object
        // standing in the window is drawn in the same frame, not seen arriving.
        const { top, bottom } = here.getBoundingClientRect();
        if (shown && !options?.hidden && top < innerHeight && bottom > 0) {
          stop();
          return now();
        }
        if (ahead) reveal();
      };
      far.observe(here);
      window.addEventListener("scroll", scrolled, { passive: true });
      function stop() {
        callOff();
        far.disconnect();
        window.removeEventListener("scroll", scrolled);
      }
      // A press, focus or print may come while it waits its turn, so these are heard until it is drawn.
      const inside = (event: Event) => event.target instanceof Node && here.contains(event.target) && now();
      const urgent = ["focusin", "pointerdown", "click"] as const;
      urgent.forEach((kind) => window.addEventListener(kind, inside, true));
      window.addEventListener("beforeprint", now);
      return () => {
        alive = false;
        stop();
        urgent.forEach((kind) => window.removeEventListener(kind, inside, true));
        window.removeEventListener("beforeprint", now);
      };
    }, [mounted, initial.deferNav]);

    if (!mounted) {
      return (
        <span ref={slot} style={{ display: "contents" }}>
          {options?.placeholder?.() ?? null}
        </span>
      );
    }
    return initial.deferNav && shown ? <LivePart Shown={shown} store={store} /> : boundary;
  }

  Deferred.preload = () => {
    void fetch();
  };

  return Deferred;
}

const never = () => () => {};

/** Objects whose code has come and that wait to hydrate, each shown when its turn comes. */
const waiting: { spot: () => Element | null; show: () => void }[] = [];
let turning = false;

/**
 * Hydrates the waiting objects one at a time, each in its own quiet moment after a frame has drawn, nearest the window
 * first, so that no two hydrate in the same frame (run 32's objects all hydrated at the first scroll, in one long
 * frame). One within a screen of the window goes at the next frame; the others wait for a quiet moment, at most a
 * twentieth of a second, so on a fling each object is still whole before it enters.
 */
function inTurn(spot: () => Element | null, show: () => void) {
  waiting.push({ spot, show });
  if (!turning) next();
}

function next() {
  turning = waiting.length > 0;
  if (!turning) return;
  requestAnimationFrame(() => {
    const away = (item: (typeof waiting)[number]) => {
      const box = item.spot()?.getBoundingClientRect();
      return box ? Math.max(0, box.top - innerHeight, -box.bottom) : 0;
    };
    const nearest = () => waiting.sort((a, b) => away(a) - away(b))[0];
    const go = () => {
      nearest();
      waiting.shift()?.show();
      next();
    };
    // One within a screen of the window (or focused, or pressed) takes this frame; the rest wait for a quiet moment.
    if (away(nearest()) < innerHeight || !("requestIdleCallback" in window)) go();
    else requestIdleCallback(go, { timeout: 50 });
  });
}

type Store<P> = { first: () => P; now: () => P; put: (next: P) => void; subscribe: (heard: () => void) => () => void };

function storeOf<P>(first: P): Store<P> {
  let now = first;
  const listeners = new Set<() => void>();
  return {
    first: () => first,
    now: () => now,
    put(next) {
      if (next === now) return;
      now = next;
      listeners.forEach((heard) => heard());
    },
    subscribe(heard) {
      listeners.add(heard);
      return () => listeners.delete(heard);
    },
  };
}
