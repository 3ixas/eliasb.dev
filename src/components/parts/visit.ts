"use client";

import { useSyncExternalStore } from "react";
import { calmVariant } from "@/components/parts/calm";
import { calmFindKeys, findKeys, type FindKey } from "@/content/stretch/finds";

/**
 * The visit (DESIGN.md "Finds, objects and the receipt"): the objects found, the paths the engines have priced and the
 * flags flipped, kept for the browser tab's session in sessionStorage, so the set carries across pages and reloads and
 * is gone with the tab. The receipt, a pass's back and its pins all read this one state, so they can never disagree.
 *
 * Without script, on the server and while hydrating, it is the empty visit: nothing found and nothing counted, which is
 * what the page prints. Storage that is refused (a private window, blocked site data) keeps the count for the page.
 */
export type Visit = { found: readonly FindKey[]; paths: number; flags: number };

const KEY = "eb-visit";
const empty: Visit = { found: [], paths: 0, flags: 0 };
const listeners = new Set<() => void>();
let current: Visit | null = null;

/**
 * The stored visit, keeping only what this build knows: an object it no longer has, or a count that is not one, is
 * dropped. Null when storage is refused or what it holds cannot be read.
 */
function read(): Visit | null {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Partial<Visit> | null;
    if (!stored) return empty;
    const found = findKeys.filter((key) => stored.found?.includes(key));
    const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
    return { found, paths: count(stored.paths), flags: count(stored.flags) };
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
// read the stored visit again, so what is found here next adds to it. With storage refused, the page's own count stays.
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

const foundNow = () => snapshot().found;
const foundAtFirst = () => empty.found;

/**
 * The objects found, alone. Pricing paths and flipping flags keep the same list, so a reader of the finds (a pass's
 * back and pins) does not draw again while an engine counts its paths.
 */
export function useFound(): readonly FindKey[] {
  return useSyncExternalStore(subscribeVisit, foundNow, foundAtFirst);
}

/** Calls `listener` only when the objects found change; returns the way to stop. */
export function subscribeFinds(listener: () => void) {
  let last = snapshot().found;
  return subscribeVisit(() => {
    const found = snapshot().found;
    if (found === last) return;
    last = found;
    listener();
  });
}

/** Records an object as found; returns how many of all there are to find are found now, or null when it already was. */
export function find(key: FindKey): { count: number; all: number } | null {
  const visit = snapshot();
  if (visit.found.includes(key)) return null;
  const found = findKeys.filter((known) => known === key || visit.found.includes(known));
  write({ ...visit, found });
  const there = calmVariant() > 0 ? calmFindKeys : findKeys;
  return { count: there.filter((known) => found.includes(known)).length, all: there.length };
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

/** The receipt's New seed: every engine on the page runs again. */
export function newSeed() {
  engines.forEach((run) => run());
}
