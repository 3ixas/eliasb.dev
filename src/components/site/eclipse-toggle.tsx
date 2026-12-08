"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { flipLights, readPreference, systemTheme, watchSystemTheme } from "@/components/site/theme";
import { siteCopy } from "@/content/stretch/site-copy";

/** The page is dark when the visitor chose dark, or chose nothing and the device is dark. */
function darkIsOn() {
  const preference = readPreference();
  return (preference === "system" ? systemTheme() : preference) === "dark";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-lights"] });
  return () => observer.disconnect();
}

/** The icon turns over as it is pressed: it starts turned back and small, and springs upright. */
const TURNED_BACK = "rotate(-120deg) scale(0.6)";
const TURN_OVER_TIMING = { duration: 600, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" };

/**
 * The Eclipse, the header's theme control (DESIGN.md "The header (every page)"): a 44 px icon button with no ground of
 * its own, named "Dark theme" and pressed while the dark theme is in force: a small sun with eight rays clear of it while
 * light, the full disc bitten to a crescent moon while dark. Which icon shows comes from the theme in CSS, so
 * it is right from the first paint; the pressed state follows once script runs.
 * Pressing it also turns the whole icon over (not with reduced motion); pressed again part-way, the turn starts from
 * where the icon has reached, so nothing snaps.
 */
export function EclipseToggle() {
  const dark = useSyncExternalStore(subscribe, darkIsOn, () => null);
  const icon = useRef<SVGSVGElement>(null);
  const turn = useRef<Animation | null>(null);

  function press() {
    flipLights();
    const svg = icon.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = turn.current?.playState;
    const from = state === "running" || state === "paused" ? getComputedStyle(svg).transform : TURNED_BACK;
    turn.current?.cancel();
    turn.current = svg.animate([{ transform: from }, { transform: "none" }], TURN_OVER_TIMING);
  }

  useEffect(() => watchSystemTheme(), []);

  return (
    <button
      type="button"
      data-eclipse
      aria-label={siteCopy.header.darkTheme}
      aria-pressed={dark ?? undefined}
      onClick={press}
      className="theme-control"
    >
      <svg ref={icon} viewBox="0 0 24 24" aria-hidden="true">
        <mask id="eclipse-bite">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <circle className="eclipse__shadow" cx="12" cy="12" r="6.8" fill="#000" />
        </mask>
        <circle className="eclipse__disc" cx="12" cy="12" r="8.2" fill="currentColor" mask="url(#eclipse-bite)" />
        <g className="eclipse__rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <line x1="19" y1="12" x2="22" y2="12" />
          <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
          <line x1="12" y1="19" x2="12" y2="22" />
          <line x1="7.05" y1="16.95" x2="4.93" y2="19.07" />
          <line x1="5" y1="12" x2="2" y2="12" />
          <line x1="7.05" y1="7.05" x2="4.93" y2="4.93" />
          <line x1="12" y1="5" x2="12" y2="2" />
          <line x1="16.95" y1="7.05" x2="19.07" y2="4.93" />
        </g>
      </svg>
    </button>
  );
}
