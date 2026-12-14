"use client";

import { useState, useSyncExternalStore } from "react";
import { ZoomableImage } from "@/components/site/zoomable-image";
import { offTheClock } from "@/content/stretch/off-the-clock";
import type { HistoryEvent } from "@/integrations/types";

export type HistoryBandEvent = {
  year: number;
  text: string;
  image?: Pick<NonNullable<HistoryEvent["image"]>, "src" | "alt" | "width" | "height" | "creator" | "licenseName">;
};

const copy = offTheClock.curiosity;
const never = () => () => {};

/**
 * This week in history (DESIGN.md "The homepage, in order" 6; D6, D7): the oddity's illustration opens larger, beside
 * the title, the date, the fact, and a line saying where it is from and whose the image is. The date is a calendar leaf:
 * a button that turns to the week's next fact, politely announced. Every oddity shares one stacked cell, so turning
 * moves nothing. With one oddity, or without script, the first shows and the date is plain text.
 */
export function HistoryBand({ events, dates, source }: { events: readonly HistoryBandEvent[]; dates: string[]; source: string }) {
  // The leaf is a button only once script can turn it; on the server and without script the date is plain text.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [position, setPosition] = useState(0);
  const [turned, setTurned] = useState(false);
  const { image } = events[position];
  const pictured = events.some((event) => event.image);
  const turn = () => {
    setTurned(true);
    setPosition((at) => (at + 1) % events.length);
  };
  /** An oddity's date, fact, and where it and its picture are from. */
  const body = (index: number, live = false) => {
    const event = events[index];
    const date =
      live && ready && events.length > 1 ? (
        <button type="button" className="leaf" data-turned={turned || undefined} aria-label={copy.nextFact(dates[index])} onClick={turn}>
          <span key={index} className="leaf__d">
            {dates[index]}
          </span>
        </button>
      ) : (
        dates[index]
      );
    return (
      <>
        <strong className="otc__date">{date}</strong>
        <span className="otc__fact" aria-live={live ? "polite" : undefined}>
          {event.text}
        </span>
        <span className="otc__src">{event.image ? `${source} · ${copy.imageCredit} ${event.image.creator} · ${event.image.licenseName}` : source}</span>
      </>
    );
  };
  return (
    <figure className="otc__hist" data-otc="history" data-asm="0.55" data-pictured={pictured ? "" : undefined}>
      {pictured && (
        /* One frame for every oddity, so turning moves nothing: the picture, or the year where an oddity has none. */
        <div className="otc__hist-pic" data-asm="picture" data-picture="">
          {image ? (
            /* Keyed by its source, so turning to another oddity resets any open larger view. */
            <ZoomableImage key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 1025px) 300px, (min-width: 721px) 40vw, 70vw" />
          ) : (
            <span className="otc__hist-year" aria-hidden="true">
              {events[position].year}
            </span>
          )}
        </div>
      )}
      <figcaption>
        <span className="otc__k">{copy.label}</span>
        <span className="otc__hist-text">
          {/* Every oddity in the same cell, hidden but for the one shown, so the caption is as tall as the tallest. */}
          {events.length > 1 &&
            events.map((_, index) => (
              <span key={index} className="otc__hist-sizer" aria-hidden="true">
                {body(index)}
              </span>
            ))}
          <span className="otc__hist-now">{body(position, true)}</span>
        </span>
      </figcaption>
    </figure>
  );
}
