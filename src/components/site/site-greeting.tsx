"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GreetingScene } from "@/components/site/greeting-scene";
import { greetingKey, greetingLine, greetingLines, isWeekend, type GreetingKey } from "@/content/stretch/greeting";
import { siteCopy } from "@/content/stretch/site-copy";

/** The greeting for the visitor's own clock; it only changes when the time of day does. */
const readGreeting = (): GreetingKey => greetingKey(new Date().getHours());
const readWeekend = () => isWeekend(new Date().getDay());

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

const londonClock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

/** The scene starts a moment after the page is up, so its resting state is seen first, and plays for this long. */
const PLAY_AFTER = 500;
const PLAY_FOR = 3000;

const longest = greetingLines.reduce((a, b) => (b.length > a.length ? b : a));

/**
 * A greeting from the visitor's time of day, with a small scene for it (DESIGN.md "The header (every page)"). The page
 * is cached, so the server cannot know the hour or the day: the server and the first browser render say "Hello" with
 * its prompt, then the browser's own clock picks the words and the scene (and, in the afternoon, whether it is a
 * weekend). The time never leaves the browser. The words are as wide as the longest greeting (shell.css sets it from
 * data-longest), so the swap moves nothing, and it is not a live region, so a change is not announced.
 *
 * It is a button. The scene plays once on every load (data-playing), and again on hover or focus; with reduced motion
 * it rests. London's time hangs under it as a pill that takes no room: shown while a hovering pointer is over it, and
 * when it is pressed, which also plays the scene and says the time in a status; pressing it again, Escape or a press
 * or focus elsewhere puts it away.
 */
export function SiteGreeting() {
  const key = useSyncExternalStore(subscribe, readGreeting, () => "hello" as const);
  const weekend = useSyncExternalStore(subscribe, readWeekend, () => false);
  const [playing, setPlaying] = useState(false);
  const [london, setLondon] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const replay = useRef(0);

  useEffect(() => {
    const start = window.setTimeout(() => setPlaying(true), PLAY_AFTER);
    const stop = window.setTimeout(() => setPlaying(false), PLAY_AFTER + PLAY_FOR);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
      window.clearTimeout(replay.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    // A press or focus anywhere else (the menu, say) puts it away.
    const onElsewhere = (event: Event) => !button.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onElsewhere);
    document.addEventListener("focusin", onElsewhere);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onElsewhere);
      document.removeEventListener("focusin", onElsewhere);
    };
  }, [open]);

  const readLondon = () => setLondon(londonClock.format(new Date()));
  const toggle = () => {
    if (!open) {
      readLondon();
      setPlaying(true);
      window.clearTimeout(replay.current);
      replay.current = window.setTimeout(() => setPlaying(false), PLAY_FOR);
    }
    setOpen(!open);
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="greeting"
        data-greeting={key}
        data-playing={playing || undefined}
        aria-expanded={open}
        onPointerEnter={readLondon}
        onClick={toggle}
      >
        <GreetingScene period={key} />
        <span className="greeting__words" data-longest={longest}>
          <span>{greetingLine(key, weekend)}</span>
        </span>
        <span className="greeting__time" aria-hidden="true">
          <span>{london && siteCopy.header.londonTime(london)}</span>
        </span>
      </button>
      {/* Outside the button, whose children are presentational to assistive technology. */}
      <span className="sr-only" role="status">
        {open && london ? siteCopy.header.londonTime(london) : ""}
      </span>
    </>
  );
}
