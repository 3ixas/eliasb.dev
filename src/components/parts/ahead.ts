import { whenIdle } from "@/components/parts/when-idle";

/** How long after the page has loaded it is taken to be settled, in ms: past its first drawing and hydration. */
const SETTLED_MS = 1200;

let settledPath = "";
let settled: Promise<void> | null = null;
/**
 * Once the current route has loaded and gone quiet: while the visitor is still at its opening, on nearly every visit.
 * Scoped per pathname so client navigations and Back do not immediately pre-paint off-screen canvases on the arrival frame.
 */
const pageSettled = () => {
  const path = window.location.pathname;
  if (settled && settledPath === path) return settled;
  settledPath = path;
  settled = new Promise<void>((done) => {
    const wait = () => window.setTimeout(done, SETTLED_MS);
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
  });
  return settled;
};

/**
 * Gets something ready before the scroll reaches it: in a quiet moment once the page has settled, or as it comes within
 * `margin` of the window if that is sooner. What an object needs (its code, its canvases, its pictures) was once fetched
 * and painted only as it came near, which is just as the one before it leaves: work in the middle of the scroll, and a
 * stutter from one object to the next. Returns how to call it off.
 */
export function ahead(element: Element, margin: string, go: () => void) {
  let waiting = true;
  const now = () => {
    if (!waiting) return;
    stop();
    go();
  };
  const near = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && now(), { rootMargin: margin });
  const stop = () => {
    waiting = false;
    near.disconnect();
  };
  near.observe(element);
  // What the stylesheet hides never comes near, and is never got ready.
  void pageSettled().then(() => whenIdle(() => waiting && element.getClientRects().length > 0 && now()));
  return stop;
}
