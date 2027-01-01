"use client";

import { deferred } from "@/components/parts/deferred";

/**
 * The pages' objects, each of whose code comes as it approaches (parts/deferred.tsx). Each crafted object has an explicit
 * CSS box size (aspect-ratio or fixed height), so on client navigations off-screen instances mount a 1-node placeholder
 * first (0 CLS, exact Back scroll restoration) and fill in via `inTurn`; story opening heroes pass `eager`.
 */
export const PlotterSheet = deferred(() => import("@/components/site/plotter-sheet").then((part) => part.PlotterSheet), ".sheet--front", {
  placeholder: () => <div className="sheet sheet--front" aria-hidden="true" />,
});
export const Lightbox = deferred(() => import("@/components/site/lightbox").then((part) => part.Lightbox), ".lb--front", {
  placeholder: () => <div className="lb lb--front" aria-hidden="true" />,
});
export const TrialLens = deferred(() => import("@/components/site/trial-lens").then((part) => part.TrialLens), ".tl--front", {
  placeholder: () => <div className="tl tl--front" aria-hidden="true" />,
});
export const GlassJar = deferred(() => import("@/components/site/glass-jar").then((part) => part.GlassJar), ".gj--front", {
  placeholder: () => <div className="gj gj--front" aria-hidden="true" />,
});
export const SwingTags = deferred(() => import("@/components/site/swing-tags").then((part) => part.SwingTags), ".sw--front", {
  placeholder: () => <div className="sw sw--front" aria-hidden="true" />,
});
export const WindUpTimer = deferred(() => import("@/components/site/wind-up-timer").then((part) => part.WindUpTimer), ".wt--front", {
  placeholder: () => <div className="wt wt--front" aria-hidden="true" />,
});
/** GitHub's year, at the homepage's foot. */
export const ScarfScene = deferred(() => import("@/components/site/scarf-scene").then((part) => part.ScarfScene), ".scarf");

/*
 * The pictures' drawn backs. Each sits inside `position: absolute; inset: 0` `.under` (inert until turned), so on client
 * navigations they stay unmounted during the route commit and fill in on idle or first interaction with the picture.
 */
export const LightboxBack = deferred(() => import("@/components/site/lightbox-parts").then((part) => part.LightboxBack), ".lb--back", { hidden: true });
export const PhotoPrintBack = deferred(() => import("@/components/site/trial-lens-parts").then((part) => part.PhotoPrintBack), ".tl--back", { hidden: true });
export const NotebookBack = deferred(() => import("@/components/site/savings-jar-parts").then((part) => part.NotebookBack), ".tj--back", { hidden: true });
export const WiringCard = deferred(() => import("@/components/site/swing-tags-parts").then((part) => part.WiringCard), ".sw--back", { hidden: true });
export const BasePlate = deferred(() => import("@/components/site/wind-up-timer-parts").then((part) => part.BasePlate), ".wt--back", { hidden: true });
