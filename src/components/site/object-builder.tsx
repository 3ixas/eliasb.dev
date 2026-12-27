"use client";

import { useEffect } from "react";
import { buildObjects } from "@/components/site/object-builds";

/** Has the drawn objects in `within`, a selector, put themselves together as they are scrolled to (object-builds.ts). */
export function ObjectBuilder({ within }: { within: string }) {
  useEffect(() => {
    const stops = [...document.querySelectorAll(within)].map(buildObjects);
    return () => stops.forEach((stop) => stop());
  }, [within]);
  return null;
}
