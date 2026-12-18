"use client";

import { deferred } from "@/components/parts/deferred";

/** BNP Paribas's Role story's flag switch (calm climb, run 35): its code comes as it approaches (parts/deferred.tsx). */
export const FlagSwitch = deferred(() => import("@/components/site/flag-switch").then((part) => part.FlagSwitch), ".fs__obj");

/** Run again under the records and under the phase tray: each its own, as each is found by its own root. */
export const RecordsAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".rc__again");
export const TrayAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".pt__again");
export const MeasuresAgain = deferred(() => import("@/components/site/story-replay").then((part) => part.Replay), ".mr__again");
