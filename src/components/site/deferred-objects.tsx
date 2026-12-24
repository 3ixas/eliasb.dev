"use client";

import { deferred } from "@/components/parts/deferred";

/**
 * The pages' objects, each of whose code comes as it approaches (parts/deferred.tsx). Things I make's jar, tags and timer
 * stay in the homepage's first load: their plates hand them new props as they hydrate, which would make React drop a
 * waiting object's server markup and draw it blank until its code came.
 */
export const PlotterSheet = deferred(() => import("@/components/site/plotter-sheet").then((part) => part.PlotterSheet), ".sheet--front");
export const Lightbox = deferred(() => import("@/components/site/lightbox").then((part) => part.Lightbox), ".lb--front");
export const TrialLens = deferred(() => import("@/components/site/trial-lens").then((part) => part.TrialLens), ".tl--front");
export const GlassJar = deferred(() => import("@/components/site/glass-jar").then((part) => part.GlassJar), ".gj--front");
export const SwingTags = deferred(() => import("@/components/site/swing-tags").then((part) => part.SwingTags), ".sw--front");
export const WindUpTimer = deferred(() => import("@/components/site/wind-up-timer").then((part) => part.WindUpTimer), ".wt--front");
/** The homepage's path, under its opening. */
export const PathStory = deferred(() => import("@/components/site/path-story").then((part) => part.PathStory), ".path__pin");
/** Where I'm headed's three cords and the lead that draws them out. */
export const HeadedScene = deferred(() => import("@/components/site/headed-scene").then((part) => part.HeadedScene), ".headed__stage");
/** Off the clock's two scenes, at the homepage's foot. */
export const StillLifeScene = deferred(() => import("@/components/site/still-life-scene").then((part) => part.StillLifeScene), ".still");
export const ScarfScene = deferred(() => import("@/components/site/scarf-scene").then((part) => part.ScarfScene), ".scarf");
