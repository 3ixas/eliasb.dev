"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { DrawnPart } from "@/components/site/work-backs";

let loading: Promise<typeof import("@/components/site/work-backs")> | undefined;
const load = () => (loading ??= import("@/components/site/work-backs"));

/**
 * One of Work's drawn parts (work-backs.tsx): nothing until the page is up and the browser is idle, then the drawing,
 * from its own chunk with its stylesheet. A picture turned before then shows the back's frame, and its drawing as it
 * arrives; every picture shares the one load.
 */
export function Drawn({ part }: { part: DrawnPart }) {
  const [Part, setPart] = useState<ComponentType | null>(null);
  useEffect(() => {
    let gone = false;
    const start = () =>
      load().then(({ drawn }) => {
        if (!gone) setPart(() => drawn[part]);
      });
    // Safari has no idle callback; a short wait after hydration does the same job there.
    const idle = typeof requestIdleCallback === "function";
    const handle = idle ? requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 200);
    return () => {
      gone = true;
      if (idle) cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [part]);
  return Part ? <Part /> : null;
}
