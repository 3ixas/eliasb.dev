"use client";

import { deferred } from "@/components/parts/deferred";

/** BNP Paribas's Role story's flag switch (calm climb, run 35): its code comes as it approaches (parts/deferred.tsx). */
export const FlagSwitch = deferred(() => import("@/components/site/flag-switch").then((part) => part.FlagSwitch), ".fs__obj");

/** Run again under the records and under the phase tray: each its own, as each is found by its own root. */
export const RecordsAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".rc__again");
export const TrayAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".pt__again");
export const MeasuresAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".mr__again");

/** Run again under each of Joveen's objects (run 38), and under the rules of What changed on Joveen's and Optegra's (run 39): each its own, found by its own root. */
export const CutawayAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".st__again");
export const ProofsAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".pf__again");
export const CabinetsAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".dw__again");
export const DevicesAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".dv__again");
export const CatalogueAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".cg__again");
export const RulesAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".jr__again");
export const TallyAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".ty__again");

/** Run again under Optegra's objects (run 39): the passes, the ticket rail and the split test. */
export const PassesAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".ps__again");
export const RailAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".rl__again");
export const SplitAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".sp__again");
