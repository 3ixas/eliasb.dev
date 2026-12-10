"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Turnable } from "@/components/parts/turnable";
import { usePictureCommands, useRing } from "@/components/site/case-study-picture";
import { Status, useSaid } from "@/components/site/story-finds";
import {
  ageText,
  argusPositions,
  argusProvenanceCopy as copy,
  convertedAt,
  formatUsd,
  isStale,
  pricedAt,
  priceSteps,
  priceText,
  STALE_AFTER_S,
  unrealisedUsd,
  type ArgusPosition,
} from "@/content/stretch/argus-provenance";
import { caseStudyPictures, caseStudyStory } from "@/content/stretch/case-study-pictures";
import type { ProjectImage } from "@/content/projects";

/*
 * Argus Risk's opening picture (Take D 8), from the prototype (stories/final/argus-risk.html): the dashboard, and the
 * homepage's stream grown and playable. Each price tick hangs on the stream with the number it priced; a number opens
 * the price it came from and how old it is (From, with Converted at for a price not in dollars). The ages count while
 * the picture is on screen; Argus counts a price older than 5 seconds as stale. New event brings a new price for the
 * oldest. The price tag turns the picture over to the sum behind the open number (or the first). Illustrative.
 */

const { object, number, back } = caseStudyPictures["argus-risk"];
/**
 * A price as it arrived: `at` is the picture's clock when it came in and `round` the event that brought it, so the
 * oldest is the earliest whatever age shows, and the earlier event when the clock stood still (reduced motion).
 */
type Held = Omit<ArgusPosition, "age"> & { at: number; round: number };
type Tick = ArgusPosition & { round: number };
const oldest = (held: readonly Held[]) => held.reduce((a, b) => (b.at < a.at || (b.at === a.at && b.round < a.round) ? b : a));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ArgusPicture({ shot }: { shot: ProjectImage }) {
  const [held, setHeld] = useState<readonly Held[]>(() => argusPositions.map(({ age, ...position }) => ({ ...position, at: -age, round: 0 })));
  const [clock, setClock] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const [said, say] = useSaid();
  const [lit, ring] = useRing<string>();
  const step = useRef(0);
  const stream = useRef<HTMLDivElement>(null);
  const nameId = useId();
  const fromId = useId();
  const aboutId = useId();

  useEffect(() => {
    const element = stream.current;
    if (!element || reduced()) return;
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const ticks: readonly Tick[] = held.map(({ at, ...tick }) => ({ ...tick, age: clock - at }));

  // The clock runs while an age on show still counts: a fresh price's, or the open one's past stale.
  const ageing = seen && ticks.some((tick) => !isStale(tick.age) || tick.symbol === open);
  useEffect(() => {
    if (!ageing) return;
    const timer = window.setInterval(() => setClock((now) => now + 1), 1000);
    return () => window.clearInterval(timer);
  }, [ageing]);

  const newEvent = () => {
    const last = oldest(held);
    const price = Math.round(last.price * (1 + priceSteps[step.current++ % priceSteps.length]) * 100) / 100;
    const next = { ...last, price, at: clock, round: step.current };
    setHeld(held.map((tick) => (tick.symbol === last.symbol ? next : tick)));
    say(copy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
    return next;
  };

  usePictureCommands((command) => {
    if (command === "event") ring(newEvent().symbol);
    if (command === "fresh") {
      setOpen(oldest(held).symbol);
      ring("from");
    }
  });

  const opened = ticks.find((tick) => tick.symbol === open);
  const summed = opened ?? ticks[0];
  const fx = (tick: Tick) => convertedAt(tick.currency);

  return (
    <Turnable
      className="case-field case-field--argus"
      under="sum"
      object="tag"
      names={object}
      ms={1000}
      handle={{ "--r": "10deg" } as CSSProperties}
      front={
        <>
          <Image className="arg-shot" src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 1260px) 640px, (min-width: 720px) 52vw, 94vw" preload />
          <div ref={stream} className="arg-stream">
            <p className="arg-stream__k" id={nameId}>
              {copy.label}
            </p>
            <p id={aboutId} hidden>
              {copy.description}
            </p>
            <ul className="arg-tags" aria-labelledby={nameId} aria-describedby={aboutId}>
              {ticks.map((tick) => {
                const stale = isStale(tick.age);
                const value = formatUsd(unrealisedUsd(tick));
                return (
                  <li
                    key={`${tick.symbol}-${tick.round}`}
                    data-new={tick.round ? "" : undefined}
                    data-stale={stale ? "" : undefined}
                    data-open={tick.symbol === open ? "" : undefined}
                    data-lit={lit === tick.symbol ? "" : undefined}
                    style={{ "--left": Math.max(0, 1 - tick.age / STALE_AFTER_S).toFixed(2) } as CSSProperties}
                  >
                    <span className="arg-tag__sym">{tick.symbol}</span>
                    <button type="button" className="arg-tag__v" aria-expanded={tick.symbol === open} aria-controls={fromId} aria-label={number(tick.symbol, value)} onClick={() => setOpen(tick.symbol === open ? null : tick.symbol)}>
                      <b>{value}</b>
                      <svg viewBox="0 0 12 8" aria-hidden="true" focusable="false">
                        <path d="M1.5 1.8 6 6.2l4.5-4.4" />
                      </svg>
                    </button>
                    <span className="arg-tag__src" aria-hidden="true">
                      <span>{priceText(tick)}</span>
                      <span className="arg-tag__dot">·</span>
                      <i className="arg-tag__age">{stale ? copy.stale : ageText(tick.age)}</i>
                    </span>
                    <svg className="arg-tag__ring" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                      <circle cx="10" cy="10" r="7" />
                      <circle className="arg-tag__left" cx="10" cy="10" r="7" />
                    </svg>
                  </li>
                );
              })}
            </ul>
            <div className="arg-from" id={fromId} hidden={!opened} data-lit={lit === "from" ? "" : undefined}>
              {opened && (
                <>
                  <div>
                    <p className="arg-from__k">{copy.from}</p>
                    <p>{copy.topic}</p>
                    <p>{pricedAt(opened)}</p>
                    {fx(opened) && <p>{fx(opened)}</p>}
                  </div>
                  <div>
                    <p className="arg-from__k">{copy.age}</p>
                    <p>
                      {ageText(opened.age)} {isStale(opened.age) && <span className="arg-from__stale">{copy.stale}</span>}
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="arg-stream__src">
              <button type="button" className="arg-key" onClick={newEvent}>
                {copy.newEvent}
              </button>
              <span className="arg-stream__note">{caseStudyStory.illustrative}</span>
            </div>
            <Status>{said}</Status>
          </div>
        </>
      }
      back={
        <>
          <p className="under__h">{back.heading}</p>
          <div className="ud arg-sum" role="img" aria-label={back.description(summed)}>
            <p className="arg-sum__sym" aria-hidden="true">
              {summed.symbol}
            </p>
            <p className="arg-sum__eq" aria-hidden="true">
              {back.sum(summed)}
            </p>
            {fx(summed) && (
              <p className="arg-sum__fx" aria-hidden="true">
                {fx(summed)}
              </p>
            )}
          </div>
          <p className="arg-sum__mark">{caseStudyStory.illustrative}</p>
        </>
      }
    />
  );
}
