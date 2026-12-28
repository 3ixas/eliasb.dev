"use client";

import { deferred } from "@/components/parts/deferred";

/** Argus Risk's case-study objects (calm climb, run 42): each one's code comes as it approaches (parts/deferred.tsx), a press before it counted. */
export const EventTape = deferred(() => import("@/components/site/argus-objects").then((part) => part.EventTape), ".atp__obj");
export const ServicePlates = deferred(() => import("@/components/site/argus-objects").then((part) => part.ServicePlates), ".asr__obj");
