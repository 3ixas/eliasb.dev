"use client";

import { useEffect, useState } from "react";

/** How far down the window a section's top may be and still count as the one in view: a third of the way. */
const READING_LINE = 1 / 3;

/**
 * Which of several sections, given their tops on the screen in page order, is the one being read: the last whose top has
 * passed the reading line, or -1 above the first. At the foot of the page the last counts, since a short one never
 * reaches the line. The header's links and the section headings (ScrollAssembly) both mark by it, so they agree. It reads
 * nothing itself: the caller passes what it measured, so a frame that reads first and writes after stays that way.
 */
export function readingIndex(tops: readonly (number | undefined)[], screen: { height: number; rest: number }): number {
  // At the foot: no more than 2 px left to scroll.
  if (screen.rest <= 2) return tops.length - 1;
  const line = screen.height * READING_LINE;
  return tops.findLastIndex((top) => top !== undefined && top <= line);
}

/** The id of the section being read, or `ids[0]` (when `fallbackFirst`) / `null` above the first. */
function sectionInView(ids: readonly string[], fallbackFirst = false): string | null {
  const height = window.innerHeight;
  const rest = document.documentElement.scrollHeight - height - window.scrollY;
  const index = readingIndex(
    ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top),
    { height, rest },
  );
  return index === -1 ? (fallbackFirst ? (ids[0] ?? null) : null) : ids[index];
}

/** Tracks which section id is currently in view across scroll, resize, and hash navigation; stays `null` on SSR. */
export function useSectionInView(ids: readonly string[], track = true, fallbackFirst = false) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!track || ids.length === 0) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCurrent(sectionInView(ids, fallbackFirst)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, [ids, track, fallbackFirst]);
  return current;
}
