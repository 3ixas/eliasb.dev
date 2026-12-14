"use client";

import { useEffect } from "react";
import { calmVariant } from "@/components/parts/calm";

/**
 * Calm climb prototype (VARIANTS.md, variant 3): Where I'm headed is drawn twice, after the opening and in its usual
 * place, and calm.css shows one. Only the usual one carries `#how-i-work`, so `main` and variants 1 and 2 keep a single
 * anchor; under variant 3 this hands the anchor to the copy that shows, and honours a `#how-i-work` the visit opened on.
 */
export function CalmAnchors() {
  useEffect(() => {
    if (calmVariant() !== 3) return;
    const down = document.querySelector<HTMLElement>(".headed.calm-down");
    const up = document.querySelector<HTMLElement>(".headed.calm-up");
    if (!down || !up) return;
    down.removeAttribute("id");
    up.id = "how-i-work";
    if (location.hash === "#how-i-work") up.scrollIntoView();
  }, []);
  return null;
}
