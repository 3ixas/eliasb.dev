"use client";

import { deferred } from "@/components/parts/deferred";

/** Argus Risk's case-study objects (calm climb, run 42): each one's code comes as it approaches (parts/deferred.tsx), a press before it counted. */
export const EventTape = deferred(() => import("@/components/site/argus-objects").then((part) => part.EventTape), ".atp__obj");
export const FreshTag = deferred(() => import("@/components/site/argus-objects").then((part) => part.FreshTag), ".afr__obj");
export const AddingTape = deferred(() => import("@/components/site/argus-objects").then((part) => part.AddingTape), ".asm__obj");
export const ReconSheet = deferred(() => import("@/components/site/argus-objects").then((part) => part.ReconSheet), ".arn__obj");
export const ServicePlates = deferred(() => import("@/components/site/argus-objects").then((part) => part.ServicePlates), ".asr__obj");
