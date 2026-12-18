"use client";

import type { ReactNode } from "react";
import { useCalmVariant } from "@/components/parts/calm";

/** What only the calm variant shows (calm climb): the stylesheet hides it on `main`'s page, and then it leaves the page, so nothing hidden can be reached. */
export function CalmOnly({ children }: { children: ReactNode }) {
  return useCalmVariant() === 0 ? null : children;
}
