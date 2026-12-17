"use client";

import { useEffect } from "react";
import { calmVariant } from "@/components/parts/calm";
import { countThisVisitor } from "@/components/site/visitor-count";

/** Counts this browser, once, from whichever page it lands on (visitor-count.ts). Only under the calm variant: `main` counts nobody. */
export function CountVisitor() {
  useEffect(() => (calmVariant() > 0 ? countThisVisitor() : undefined), []);
  return null;
}
