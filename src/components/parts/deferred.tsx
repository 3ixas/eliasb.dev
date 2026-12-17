"use client";

import { Suspense, use, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ComponentType } from "react";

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
  const asked = new Promise<void>((done) => (release = done));
  const ready = asked.then(fetch);

  function Part({ store }: { store: Store<P> }) {
    const props = useSyncExternalStore(store.subscribe, store.now, store.first);
    // The server waits for the code and renders the object; the browser waits until it is asked for.
    const Shown = shown ?? use(typeof window === "undefined" ? fetch() : ready);
    return <Shown {...props} />;
  }

  return function Deferred(props: P) {
    const [store] = useState(() => storeOf(props));
    const [boundary] = useState(() => (
      <Suspense>
        <Part store={store} />
      </Suspense>
    ));
    useLayoutEffect(() => store.put(props));
    useEffect(() => {
      if (shown) return;
      const here = document.querySelector(at);
      // Not in the server markup (a page that mounted it in the browser): fetch at once.
      if (!here) return release();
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
      near.observe(here);
      far.observe(here);
      window.addEventListener("scroll", scrolled, { passive: true });
      here.addEventListener("focusin", now);
      here.addEventListener("pointerdown", now);
      function stop() {
        near.disconnect();
        far.disconnect();
        window.removeEventListener("scroll", scrolled);
        here!.removeEventListener("focusin", now);
        here!.removeEventListener("pointerdown", now);
      }
      return stop;
    }, []);
    return boundary;
  };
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
