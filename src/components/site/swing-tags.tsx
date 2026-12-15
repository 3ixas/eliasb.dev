"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ArgusTick } from "@/components/site/argus-prices";
import { ageText, argusProvenanceCopy as copy, formatUsd, isStale, priceText, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { thingsPictures } from "@/content/stretch/things-pictures";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A new price's flick: how far the tag swings (degrees), how long one swing takes and how fast it dies (per second). */
const FLICK = { turn: 15, period: 1.15, damping: 2.1, lasts: 2.6 };
const omega = (2 * Math.PI) / FLICK.period;
/** The top of its first swing, in seconds: where the new print shows. */
const TOP = Math.atan(omega / FLICK.damping) / omega;
const sway = (t: number) => Math.exp(-FLICK.damping * t) * Math.sin(omega * t);
/** A damped pendulum from a flick, as keyframes: `turn` at its top, `late` seconds behind it. */
const swing = (turn: number, late = 0) =>
  Array.from({ length: 66 }, (_, k) => {
    const t = (k / 65) * FLICK.lasts;
    const angle = k === 65 || t < late ? 0 : (turn * sway(t - late)) / sway(TOP);
    return { rotate: `${angle.toFixed(2)}deg` };
  });

/**
 * One swing tag on its string. Its print follows the price it holds; when a new event brings another, the tag swings on
 * its string and the new print shows at the top of the first swing. With reduced motion it changes at once.
 */
function SwingTag({ tick, index, card, string }: { tick: ArgusTick; index: number; card: ReactNode; string: { behind: ReactNode; front: ReactNode } }) {
  const hung = useRef<HTMLLIElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [printed, setPrinted] = useState(tick);
  // The same price only ages, and its age prints as it counts.
  if (tick.round === printed.round && tick.age !== printed.age) setPrinted(tick);

  const next = useRef(tick);
  useEffect(() => {
    next.current = tick;
  });
  const due = tick.round !== printed.round;
  useEffect(() => {
    if (!due) return;
    const still = reduced();
    if (!still) {
      const timing = { duration: FLICK.lasts * 1000, composite: "add" } as const;
      hung.current?.animate(swing(FLICK.turn), timing);
      // The card hangs loose in its string, so it trails the swing a little.
      tag.current?.animate(swing(-FLICK.turn * 0.4, 0.07), timing);
    }
    const turned = window.setTimeout(() => setPrinted(next.current), still ? 0 : TOP * 1000);
    return () => window.clearTimeout(turned);
  }, [due]);

  const stale = isStale(printed.age);
  return (
    <li ref={hung} className="sw__hung" data-stale={stale ? "" : undefined} style={{ "--k": index } as CSSProperties}>
      {string.behind}
      <div ref={tag} className="sw__tag">
        <div className="sw__tip">
          {card}
          <p className="sw__sym">{printed.symbol}</p>
          <div className="sw__row sw__row--sum">
            <span>{copy.label}</span> <b>{formatUsd(unrealisedUsd(printed))}</b>
          </div>
          <div className="sw__row">
            <span>{copy.from}</span> <span className="sw__v">{priceText(printed)}</span>
          </div>
          <div className="sw__row">
            <span>{copy.age}</span> <span className={stale ? "sw__stamp tag__age" : "sw__v tag__age"}>{stale ? copy.stale : ageText(printed.age)}</span>
          </div>
          <span className="sw__bars" aria-hidden="true" />
          <p className="sw__mark">{thingsPictures.argus.mark}</p>
          <i className="sw__ring" aria-hidden="true" />
        </div>
      </div>
      {string.front}
    </li>
  );
}

/**
 * Argus Risk's positions as three paper swing tags on a steel rail (calm climb, crafted objects): the same prices, ages
 * and stale rule as the stream's ticks (argus-prices.ts). The rail, the cards and the strings are the server's drawing
 * (swing-tags-parts.tsx).
 */
export function SwingTags({ ticks, rail, cards, string }: { ticks: readonly ArgusTick[] } & SwingTagArt) {
  return (
    <div className="sw sw--front">
      {rail}
      <ul className="sw__tags" aria-label={copy.description}>
        {ticks.map((tick, index) => (
          <SwingTag key={tick.symbol} tick={tick} index={index} card={cards[index]} string={string} />
        ))}
      </ul>
    </div>
  );
}

/** The drawn parts a tag is made of, from the server: the rail, a card for each tag, and the string's two sides. */
export type SwingTagArt = { rail: ReactNode; cards: readonly ReactNode[]; string: { behind: ReactNode; front: ReactNode } };
