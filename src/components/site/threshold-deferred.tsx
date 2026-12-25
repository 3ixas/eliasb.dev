"use client";

import { deferred } from "@/components/parts/deferred";

/** Threshold's case-study objects (calm climb, run 40): each one's code comes as it approaches (parts/deferred.tsx), a press before it counted. */
export const Receipts = deferred(() => import("@/components/site/threshold-objects").then((part) => part.Receipts), ".tro-rc__obj");
export const Stamps = deferred(() => import("@/components/site/threshold-objects").then((part) => part.Stamps), ".tro-st__obj");
export const Deposit = deferred(() => import("@/components/site/threshold-objects").then((part) => part.Deposit), ".tro-dp__obj");
