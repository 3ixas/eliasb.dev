"use client";

import { deferred } from "@/components/parts/deferred";

/** Flowtime's case-study objects (calm climb, run 41): each one's code comes as it approaches (parts/deferred.tsx), a press before it counted. */
export const TimeCard = deferred(() => import("@/components/site/flowtime-objects").then((part) => part.TimeCard), ".ftc__obj");
export const Breaks = deferred(() => import("@/components/site/flowtime-objects").then((part) => part.Breaks), ".fbk__obj");
export const Unfinished = deferred(() => import("@/components/site/flowtime-objects").then((part) => part.Unfinished), ".fak__obj");
export const CardIndex = deferred(() => import("@/components/site/flowtime-objects").then((part) => part.CardIndex), ".fsx__obj");
