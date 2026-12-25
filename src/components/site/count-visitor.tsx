"use client";

import { useEffect } from "react";
import { countThisVisitor } from "@/components/site/visitor-count";

/** Counts this browser, once, from whichever page it lands on (visitor-count.ts). Only: `main` counts nobody. */
export function CountVisitor() {
  useEffect(() => countThisVisitor(), []);
  return null;
}
