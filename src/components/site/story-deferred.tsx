"use client";

import { deferred } from "@/components/parts/deferred";

/** BNP Paribas's Role story's flag switch (calm climb, run 35): its code comes as it approaches (parts/deferred.tsx). */
export const FlagSwitch = deferred(() => import("@/components/site/flag-switch").then((part) => part.FlagSwitch), ".fs__obj");
