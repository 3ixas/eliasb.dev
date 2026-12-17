"use client";

import { useSyncExternalStore } from "react";
import { counted } from "@/components/site/visitor-number";

/**
 * This browser's number (calm climb): asked for once, kept in localStorage, and never asked for again. Tabs take turns at
 * asking, through one lock, so two opened together are one visitor. Where the browser refuses storage, or has no locks,
 * it is not asked at all: it could not be kept, and every page would count again.
 */
const KEY = "eb-visitor";
/** Set when the asking came to nothing, so that this tab's other pages leave it be. */
const ASKED = "eb-visitor-asked";
/** How long the lock is kept after the number is written, for the write to reach the other tabs, in ms. */
const SETTLE_MS = 100;

const listeners = new Set<() => void>();

function read(): number | null {
  try {
    return counted(Number(window.localStorage.getItem(KEY)));
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** This browser's number, or null while it has none. */
export const useVisitorNumber = () => useSyncExternalStore(subscribe, read, () => null);

/** Whether both stores take a write, and nothing has been asked for yet. */
function mayAsk(): boolean {
  try {
    if (read() || window.sessionStorage.getItem(ASKED) !== null) return false;
    window.localStorage.setItem(KEY, "");
    window.sessionStorage.setItem(ASKED, "");
    return true;
  } catch {
    return false;
  }
}

async function ask() {
  if (read() || !navigator.locks) return;
  await navigator.locks.request(KEY, async () => {
    if (!mayAsk()) return;
    const response = await fetch("/api/visitor", { method: "POST" });
    const number = response.ok ? counted(((await response.json()) as { visitor?: unknown }).visitor) : null;
    if (!number) return;
    window.localStorage.setItem(KEY, String(number));
    listeners.forEach((listener) => listener());
    await new Promise((done) => setTimeout(done, SETTLE_MS));
  });
}

/** Asks for the number once the page is idle and someone is looking at it; returns how to stop waiting. */
export function countThisVisitor(): () => void {
  // A browser driven by a script says so.
  if (navigator.webdriver || read()) return () => {};
  const waiting = new AbortController();
  const watched = () => !(document as Document & { prerendering?: boolean }).prerendering && document.visibilityState === "visible";
  const idle = (run: () => void) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(run, { timeout: 5000 }) : window.setTimeout(run, 1500));
  const look = () => {
    if (!watched()) return;
    idle(() => {
      if (waiting.signal.aborted || !watched()) return;
      waiting.abort();
      // Offline, or the page left while it was asking: there is no number, and nothing to say about it.
      ask().catch(() => {});
    });
  };
  document.addEventListener("visibilitychange", look, { signal: waiting.signal });
  document.addEventListener("prerenderingchange", look, { signal: waiting.signal });
  look();
  return () => waiting.abort();
}
