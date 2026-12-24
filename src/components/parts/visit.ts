"use client";

import { useSyncExternalStore } from "react";

/**
 * The visit: the paths the engine has priced and the flags flipped, kept for the browser tab's session in sessionStorage,
 * so the count carries across pages and reloads and is gone with the tab. The visitor's pass reads it.
 *
 * Without script, on the server and while hydrating, it is the empty visit. Storage that is refused (a private window,
 * blocked site data) keeps the count for the page.
 */
export type Visit = { paths: number; flags: number };

const KEY = "eb-visit";
const empty: Visit = { paths: 0, flags: 0 };
const listeners = new Set<() => void>();
let current: Visit | null = null;

/**
 * The stored visit, with a count that is not one dropped. Null when storage is refused or what it holds cannot be read.
 */
function read(): Visit | null {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Partial<Visit> | null;
    if (!stored) return empty;
    const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
    return { paths: count(stored.paths), flags: count(stored.flags) };
  } catch {
    return null;
  }
}

const snapshot = () => (current ??= read() ?? empty);

function write(next: Visit) {
  current = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Refused storage keeps the count for this page only.
  }
  listeners.forEach((listener) => listener());
}

// A page brought back by the browser's Back kept the visit it left with, and another page may have added to it since:
// read the stored visit again, so what is counted here next adds to it. With storage refused, the page's own count stays.
if (typeof window !== "undefined") {
  window.addEventListener("pageshow", (event) => {
    const stored = event.persisted ? read() : null;
    if (!stored) return;
    current = stored;
    listeners.forEach((listener) => listener());
  });
}

/** Calls `listener` whenever the visit changes; returns the way to stop. */
export function subscribeVisit(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The visit, kept current: the empty visit on the server and in the first render, then the stored one. */
export function useVisit(): Visit {
  return useSyncExternalStore(subscribeVisit, snapshot, () => empty);
}

/** Adds to the paths priced. */
export function pricePaths(count: number) {
  if (count > 0) write({ ...snapshot(), paths: snapshot().paths + Math.round(count) });
}

/** Counts one flag flipped. */
export function flipFlag() {
  write({ ...snapshot(), flags: snapshot().flags + 1 });
}

const engines = new Set<() => void>();

/** Registers an engine that New seed runs again; returns the way to stop. */
export function onNewSeed(run: () => void) {
  engines.add(run);
  return () => void engines.delete(run);
}

/** The pass's New seed: every engine on the page runs again. */
export function newSeed() {
  engines.forEach((run) => run());
}
