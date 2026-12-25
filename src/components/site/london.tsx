"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { siteCopy } from "@/content/stretch/site-copy";

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
const readTime = () => clock.format(new Date());

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(timer);
}

/** How far across the sky the sun is, or the moon after six: 0 as it rises and 1 as it sets. */
function across(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return ((hours + minutes / 60 + 6) % 12) / 12;
}

/**
 * London as it is now (docs/design/DESIGN.md "The end of the page"): its time, and the sun or the moon where the hour has
 * it. The page is cached, so the server cannot know the hour: it puts the sun at the middle of the morning and says no
 * time. It is not a live region, so the minutes are not announced.
 */
export function London({ children }: { children: ReactNode }) {
  const time = useSyncExternalStore(subscribe, readTime, () => null);
  return (
    <div className="site-foot" style={{ "--at": (time === null ? 0.75 : across(time)).toFixed(3) } as CSSProperties}>
      {children}
      <p className="frame site-foot__time">{time && siteCopy.londonTime(time)}</p>
    </div>
  );
}
