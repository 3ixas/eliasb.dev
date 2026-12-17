"use client";

import { Suspense, use, useEffect, type ComponentType } from "react";

/** How far ahead of the window an object's code is fetched: about two screens, so it is whole before any of it enters. */
const AHEAD = "200% 0px";

/**
 * An object whose code comes as it approaches (calm climb, run 32). The server renders it whole; while hydrating, React
 * keeps that markup as it is inside a suspended boundary, so nothing moves or blanks. The code is fetched when the
 * object (found by `at`, its root's selector in the server markup) comes within two screens, or on focus or a press
 * inside it, and the object then hydrates in place. A part the stylesheet hides (`display: none`, as under `main`'s
 * page) never comes near, so its code never loads.
 */
export function deferred<P extends object>(load: () => Promise<ComponentType<P>>, at: string): ComponentType<P> {
  let shown: ComponentType<P> | null = null;
  let fetching: Promise<ComponentType<P>> | null = null;
  const fetch = () => (fetching ??= load().then((part) => (shown = part)));
  let release = () => {};
  const asked = new Promise<void>((done) => (release = done));
  const ready = asked.then(fetch);

  function Part(props: P) {
    // The server waits for the code and renders the object; the browser waits until it is asked for.
    const Shown = shown ?? use(typeof window === "undefined" ? fetch() : ready);
    return <Shown {...props} />;
  }

  return function Deferred(props: P) {
    useEffect(() => {
      if (shown) return;
      const here = document.querySelector(at);
      // Not in the server markup (a page that mounted it in the browser): fetch at once.
      if (!here) return release();
      const now = () => {
        release();
        stop();
      };
      const near = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && now(), { rootMargin: AHEAD });
      near.observe(here);
      here.addEventListener("focusin", now);
      here.addEventListener("pointerdown", now);
      function stop() {
        near.disconnect();
        here!.removeEventListener("focusin", now);
        here!.removeEventListener("pointerdown", now);
      }
      return stop;
    }, []);
    return (
      <Suspense>
        <Part {...props} />
      </Suspense>
    );
  };
}
