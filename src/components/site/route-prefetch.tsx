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
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent, { passive: true });
    document.addEventListener("touchstart", onIntent, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
      document.removeEventListener("touchstart", onIntent);
    };
  }, []);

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
