"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { skyAt, type Sky } from "@/components/site/london-sky";
import { siteCopy } from "@/content/stretch/site-copy";

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
const MINUTE = 60_000;
const readMinute = () => Math.floor(Date.now() / MINUTE);

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(timer);
}

/** The sky as the stylesheet reads it (calm-ground.css). */
const styleOf = ({ across, night, high, low, far, near, lit }: Sky) =>
  ({ "--at": across.toFixed(3), "--moon": night ? 1 : 0, "--sky-high": high, "--sky-low": low, "--city-far": far, "--city": near, "--lit": lit.toFixed(2) }) as CSSProperties;
/** The middle of a morning, for a page whose reader's clock has not been read. */
const MORNING = styleOf(skyAt(Date.UTC(2026, 3, 1, 9)));

/**
 * London as it is now (docs/design/DESIGN.md "The end of the page"): its time, its sky, and the sun or the moon where the
 * hour has it, whichever theme the page is in. The page is cached, so the server cannot know the hour: it draws the
 * middle of a morning and says no time. It is not a live region, so the minutes are not announced.
 */
export function London({ children }: { children: ReactNode }) {
  const minute = useSyncExternalStore(subscribe, readMinute, () => null);
  const now = minute === null ? null : minute * MINUTE;
  return (
    <div className="site-foot" style={now === null ? MORNING : styleOf(skyAt(now))}>
      {children}
      <p className="frame site-foot__time">{now !== null && siteCopy.londonTime(clock.format(now))}</p>
    </div>
  );
}
