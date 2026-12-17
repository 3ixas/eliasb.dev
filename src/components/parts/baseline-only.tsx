"use client";

import type { ReactNode } from "react";
import { useCalmVariant } from "@/components/parts/calm";

/** What only `main`'s page shows (calm climb): the stylesheet hides it under the variant, and then it leaves the page and says nothing. */
export function BaselineOnly({ children }: { children: ReactNode }) {
  return useCalmVariant() > 0 ? null : children;
}
