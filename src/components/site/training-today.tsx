"use client";

import { useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { ZoomableImage } from "@/components/site/zoomable-image";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { londonWeekday } from "@/integrations/london-time";

const { days, week, title, dayTitle, photo, photoCaption } = offTheClock.training;

/** The longest session, which an invisible copy holds the line's height to: wrapped at a phone's width it is the tallest. */
const longest = days.reduce((a, b) => (b.session.length > a.length ? b.session : a), "");

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/**
 * Today's weekday in London, counting from Monday (0). The page is cached, so the server never knows which day a visitor
 * sees it on: the server and the first browser render know nothing, and today is filled in after. `fixed` pins the moment
 * for the fixtures route, so server and browser agree and nothing waits.
 */
function useWeekday(fixed?: string) {
  return useSyncExternalStore(
    subscribe,
    () => londonWeekday(fixed ? new Date(fixed) : undefined),
    () => (fixed ? londonWeekday(new Date(fixed)) : null),
  );
}

/** The key that moves the choice, and where to: the next or previous day, or the week's first or last. */
const steps: Record<string, (at: number) => number> = {
  ArrowRight: (at) => (at + 1) % days.length,
  ArrowDown: (at) => (at + 1) % days.length,
  ArrowLeft: (at) => (at + days.length - 1) % days.length,
  ArrowUp: (at) => (at + days.length - 1) % days.length,
  Home: () => 0,
  End: () => days.length - 1,
};

/**
 * Off the clock's running photo and training week (DESIGN.md "The homepage, in order" 6; the Take D prototype). The
 * photo opens larger. The week is a set of seven days with today marked; a day can be pressed, dragged along the week,
 * or reached with the arrow keys, Home and End, and its session becomes the workout, the heading saying the day (S7).
 * Until the day is known (and without script) nothing is marked or chosen and the week is a plain list; the invisible
 * sizer holds the session's line, so filling it in moves nothing.
 */
export function TrainingCell({ now }: { now?: string }) {
  const today = useWeekday(now);
  const [chosen, setChosen] = useState<number | null>(null);
  const tiles = useRef<(HTMLLIElement | null)[]>([]);
  const dragging = useRef(false);
  const shown = chosen ?? today;
  const ready = today !== null;

  const choose = (index: number, focus = false) => {
    setChosen(index);
    if (focus) tiles.current[index]?.focus();
  };
  const key = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    choose(step(index), true);
  };
  /** Dragging along the week chooses the day under the pointer. */
  const drag = (event: PointerEvent<HTMLOListElement>) => {
    if (!dragging.current) return;
    // A mouse let go outside the week, or a right button's menu, ends the drag.
    if (event.pointerType === "mouse" && !(event.buttons & 1)) {
      dragging.current = false;
      return;
    }
    const tile = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLLIElement>(".otc__day");
    const index = tile ? tiles.current.indexOf(tile) : -1;
    if (index >= 0 && index !== shown) choose(index);
  };

  return (
    <>
      <figure className="otc__run" data-asm="0.55">
        {/* Calm climb prototype: the photo is the picture (`data-picture`), its caption on the ground. */}
        <div className="otc__run-pic" data-asm="picture" data-picture="">
          <ZoomableImage src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1025px) 480px, 78vw" />
        </div>
        <figcaption>{photoCaption}</figcaption>
      </figure>
      <div className="otc__train" data-otc="training" data-asm="0.55">
        <h3 className="otc__k">{shown === null || shown === today ? title : dayTitle(days[shown].long)}</h3>
        <p className="otc__session">
          <span className="otc__session-sizer" aria-hidden="true">
            {longest}
          </span>
          <span>{shown === null ? "" : days[shown].session}</span>
        </p>
        <ol
          className="otc__week"
          aria-label={week}
          role={ready ? "radiogroup" : undefined}
          onPointerDown={(event) => {
            dragging.current = ready && event.isPrimary && event.button === 0;
          }}
          onPointerMove={drag}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          {days.map((day, index) => (
            <li
              key={day.short}
              ref={(element) => {
                tiles.current[index] = element;
              }}
              className="otc__day"
              data-today={today === index ? "" : undefined}
              role={ready ? "radio" : undefined}
              aria-checked={ready ? shown === index : undefined}
              tabIndex={ready ? (shown === index ? 0 : -1) : undefined}
              onClick={ready ? () => choose(index) : undefined}
              onKeyDown={ready ? (event) => key(event, index) : undefined}
            >
              <span className="otc__week-day" aria-hidden="true">
                {day.short}
              </span>
              <span className="otc__week-cue" aria-hidden="true">
                {day.cue}
              </span>
              <span className="sr-only">{`${day.long}: ${day.session}`}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
