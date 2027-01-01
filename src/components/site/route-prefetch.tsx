"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { whenIdle } from "@/components/parts/when-idle";
import { EventTape, ServicePlates } from "@/components/site/argus-deferred";
import { GlassJar, Lightbox, PlotterSheet, SwingTags, TrialLens, WindUpTimer } from "@/components/site/deferred-objects";
import { CardIndex, TimeCard } from "@/components/site/flowtime-deferred";
import { FlagSwitch } from "@/components/site/story-deferred";
import { Receipts } from "@/components/site/threshold-deferred";

/**
 * Maps internal routes to the deferred dynamic chunks needed on arrival, so Next.js's route prefetch is paired with the
 * page's own deferred object chunks before a click lands.
 */
const CHUNKS: Readonly<Record<string, readonly (() => void)[]>> = {
  "/work/bnp-paribas": [PlotterSheet.preload, FlagSwitch.preload],
  "/work/joveen": [Lightbox.preload],
  "/work/optegra": [TrialLens.preload],
  "/things-i-make": [GlassJar.preload],
  "/things-i-make/threshold": [GlassJar.preload, Receipts.preload],
  "/things-i-make/argus-risk": [SwingTags.preload, EventTape.preload, ServicePlates.preload],
  "/things-i-make/flowtime": [WindUpTimer.preload, TimeCard.preload, CardIndex.preload],
};

const warmed = new Set<string>();

function warm(href: string) {
  let pathname: string;
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return;
    pathname = url.pathname;
  } catch {
    return;
  }
  if (warmed.has(pathname)) return;
  const loads = CHUNKS[pathname];
  if (!loads) return;
  warmed.add(pathname);
  for (const preload of loads) preload();
}

/**
 * Warms a destination route's deferred object chunks on hover, focus, or touchstart, and in idle time for primary
 * navigation links that scroll into view. Adds no eager object code to the initial bundle.
 */
export function RoutePrefetch() {
  const pathname = usePathname();

  useEffect(() => {
    const onIntent = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link) warm(link.href);
    };
    // Let a second click or tap interrupt an in-flight route transition immediately: per CSS View Transitions, a
    // captured root skips hit-testing its children until the transition finishes, so skip on pointerdown and forward
    // the resulting click to the control under the pointer if the browser still targeted <html>.
    let skippedAt: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => {
      const vt = (document as Document & { activeViewTransition?: ViewTransition | null }).activeViewTransition;
      if (!vt || document.documentElement.hasAttribute("data-zoom-transition")) return;
      vt.skipTransition();
      skippedAt = { x: event.clientX, y: event.clientY };
    };
    const onInterruptedClick = (event: MouseEvent) => {
      const at = skippedAt;
      skippedAt = null;
      if (!at || !event.isTrusted || event.target !== document.documentElement) return;
      if (Math.hypot(event.clientX - at.x, event.clientY - at.y) > 12) return;
      const control = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>("a[href], button, input, select, summary, [role=button], [role=switch]");
      // With Command, Control or Shift held a link still opens beside this page: WebKit ignores the keys of a click made here.
      if (control instanceof HTMLAnchorElement && (event.metaKey || event.ctrlKey || event.shiftKey)) window.open(control.href, "_blank", "noopener");
      else {
        // The same press again, so a control still tells it from the keyboard's (`detail`) and knows where it landed.
        const { detail, button, clientX, clientY } = event;
        control?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail, button, clientX, clientY }));
      }
    };
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent, { passive: true });
    document.addEventListener("touchstart", onIntent, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("click", onInterruptedClick, true);
    return () => {
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
      document.removeEventListener("touchstart", onIntent);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("click", onInterruptedClick, true);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector(".site-header");
    if (!header) {
      delete root.dataset.headerPinned;
      return;
    }
    // Pin the header across a route transition only while it is fully in view, so a scrolled page's click does not
    // stamp the incoming header over the leaving page's text on frame 0.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio > 0.99) root.dataset.headerPinned = "";
        else delete root.dataset.headerPinned;
      },
      { threshold: 1 },
    );
    observer.observe(header);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".plate__link, .next-panel, .story-back, .things__all")];
    if (!links.length) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const link = entry.target as HTMLAnchorElement;
        observer.unobserve(link);
        whenIdle(() => warm(link.href));
      }
    });
    for (const link of links) observer.observe(link);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
