"use client";

import { deferred } from "@/components/parts/deferred";

/** The calm variant's objects (calm climb, run 32): each one's code comes as it approaches (parts/deferred.tsx).
 * Things I make's jar, tags and timer stay in the first load: their plates hand them new props as they hydrate, which
 * would make React drop a waiting object's server markup and draw it blank until its code came. */
export const PlotterSheet = deferred(() => import("@/components/site/plotter-sheet").then((part) => part.PlotterSheet), ".sheet--front");
export const Lightbox = deferred(() => import("@/components/site/lightbox").then((part) => part.Lightbox), ".lb--front");
export const TrialLens = deferred(() => import("@/components/site/trial-lens").then((part) => part.TrialLens), ".tl--front");
