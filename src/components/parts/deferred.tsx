"use client";

import { Suspense, use, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ComponentType } from "react";
import { calmVariant } from "@/components/parts/calm";

/** An object this near the window fetches its code at once, though the page has not moved. */
const NEAR = "100% 0px";
/**
 * Once the page moves, an object this near fetches its code: six screens, so that on a fling of 5,000 px/s it is whole
 * and working before any of it enters (two and four screens left Things I make's jar and tags still waiting at 1432).
 */
const AHEAD = "600% 0px";

/**
 * An object whose code comes as it approaches (calm climb, run 32). The server renders it whole; while hydrating, React
 * keeps that markup as it is inside a suspended boundary, so nothing moves or blanks. The code is fetched when the
 * object (found by `at`, its root's selector in the server markup) is within a screen, or within six once the page
 * scrolls, or on focus or a press inside it, and the object then hydrates in place. A part the stylesheet hides (`display: none`, as under `main`'s
 * page) never comes near, so its code never loads.
 *
 * A boundary still waiting must receive no update, or React drops its markup and draws it blank until the code comes.
 * So the boundary is one element made once, and the props reach the object through a small store: the object hydrates
 * with the props it was rendered with on the server, and takes any that came since straight after.
 */
export function deferred<P extends object>(load: () => Promise<ComponentType<P>>, at: string): ComponentType<P> {
  let shown: ComponentType<P> | null = null;
  let fetching: Promise<ComponentType<P>> | null = null;
  const fetch = () => (fetching ??= load().then((part) => (shown = part)));
  let release = () => {};
  let spot: Element | null = null;
  const asked = new Promise<void>((done) => (release = done));
  // A press on a control inside the object before its code has come (run 36): kept, and made once the object is live.
  let pressed: HTMLElement | null = null;
  let alive = false;
  const live = () => {
    alive = true;
    const control = pressed;
    pressed = null;
    if (control?.isConnected) control.click();
  };
  // Once its code has come, the object hydrates in its turn: one object a quiet moment, nearest the window first.
  const ready = asked.then(fetch).then((part) => new Promise<ComponentType<P>>((show) => inTurn(() => spot, () => show(part))));

  function Part({ store, later }: { store: Store<P>; later: boolean }) {
    const props = useSyncExternalStore(store.subscribe, store.now, store.first);
    // The server waits for the code and renders the object; the browser, while hydrating, waits until it is asked for
    // and its turn comes; on a page drawn in the browser (a client navigation) it waits for the code before the page shows.
    const Shown = shown ?? use(typeof window === "undefined" || !later ? fetch() : ready);
    useEffect(live, []);
    return <Shown {...props} />;
  }

  return function Deferred(props: P) {
    const [store] = useState(() => storeOf(props));
    const hydrating = useSyncExternalStore(never, () => false, () => true);
    // Hydrating, the boundary keeps the server's markup while the object waits. Drawn in the browser, there is no
    // boundary of its own: the object suspends the navigation, which keeps the last page shown until the code has come.
    // Drawn in the browser under `main`'s page, which hides the objects, there is nothing to draw or wait for (run 34).
    const [boundary] = useState(() =>
      hydrating ? (
        <Suspense>
          <Part store={store} later />
        </Suspense>
      ) : calmVariant() > 0 ? (
        <Part store={store} later={false} />
      ) : null,
    );
    useLayoutEffect(() => store.put(props));
    useEffect(() => {
      if (shown) return;
      const here = (spot = document.querySelector(at));
      // Not in the server markup (a page that mounted it in the browser): fetch at once, unless `main`'s page hides it.
      if (!here) return calmVariant() > 0 ? release() : undefined;
      const now = () => {
        release();
        stop();
      };
      let ahead = false;
      let moved = window.scrollY > 0;
      const near = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && now(), { rootMargin: NEAR });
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
      // An object on the assembly engine reports how far its build is on a hidden mark (`data-asm="engine"`), which reads
      // as whole until the engine writes it. Waiting below the window, its build has not begun: the mark says 0, as the
      // engine will once laid, so the same place on the page reads the same before and after the code comes (run 34).
      const marks = here.querySelectorAll<HTMLElement>('[data-asm="engine"]');
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const below = new IntersectionObserver(([entry]) => {
        const waiting = !reduced.matches && !entry.isIntersecting && entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? innerHeight);
        marks.forEach((mark) => (waiting ? mark.style.setProperty("--a", "0") : mark.style.removeProperty("--a")));
      });
      if (marks.length) below.observe(here);
      near.observe(here);
      far.observe(here);
      window.addEventListener("scroll", scrolled, { passive: true });
      // A click (a press, or Space or Enter on a focused control) lands on markup with no handlers yet: keep it for later.
      const keep = (event: Event) => {
        const control = event.target instanceof Element ? event.target.closest<HTMLElement>("button, [role=switch]") : null;
        if (alive || !control || !here.contains(control)) return;
        pressed = control;
        now();
      };
      // Heard on the window as it captures, before React's root: React stops a discrete event aimed at markup it has
      // not hydrated yet, so a listener on the object itself never hears the press (run 36).
      const inside = (event: Event) => event.target instanceof Node && here.contains(event.target) && now();
      window.addEventListener("focusin", inside, true);
      window.addEventListener("pointerdown", inside, true);
      window.addEventListener("click", keep, true);
      function stop() {
        near.disconnect();
        far.disconnect();
        below.disconnect();
        window.removeEventListener("scroll", scrolled);
        window.removeEventListener("focusin", inside, true);
        window.removeEventListener("pointerdown", inside, true);
      }
      // The click is kept until the object is live, whatever stops the others.
      const unkeep = () => window.removeEventListener("click", keep, true);
      return () => {
        stop();
        unkeep();
      };
    }, []);
    return boundary;
  };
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
