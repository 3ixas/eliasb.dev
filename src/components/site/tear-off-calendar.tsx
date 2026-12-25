"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { DotLine } from "@/components/parts/dot-line";
import { StillThing } from "@/components/site/still-thing";
import { fall, FALLS_MS, landed, nextLeaf, padStart, pulled, shownFact, tear } from "@/components/site/tear-off-state";
import { offTheClock } from "@/content/stretch/off-the-clock";
import type { HistoryEvent } from "@/integrations/types";

const copy = offTheClock.curiosity;
const never = () => () => {};
/** A fact this long takes the leaf's width, with its picture up beside the date. */
const LONG = 170;
/** The leaf inside its margins, in its own units: how wide it is, and what its date leaves a picture and its words. */
const PRINTED = { wide: 190, high: 226 } as const;
/** A press that moves less than this, in px, is a press. */
const PRESS = 5;

/** One leaf: its date as it is written out and as it is set, and its fact. From the archive, the year alone. */
export type Leaf = {
  date: string;
  day: string | null;
  month: string | null;
  year: string;
  born: boolean;
  text: string;
  /** Where it is from, and whose the picture is. */
  source: string;
  image?: Pick<NonNullable<HistoryEvent["image"]>, "src" | "alt" | "width" | "height">;
};
/** The torn edges, cut on the server: the leaf's own holes, and the three stubs'. */
export type Tears = { leaf: string; stubs: readonly string[] };

/** The size of the words under a picture: as large as fills what the picture leaves, within what still reads as one hand. */
function setting(text: string, { width, height }: { width: number; height: number }) {
  const room = PRINTED.wide * Math.max(0, PRINTED.high - (PRINTED.wide * height) / width);
  // A letter of this serif takes 0.44 of its size across and 1.24 down, and a ragged edge a quarter more.
  return Math.min(26, Math.max(15, Math.sqrt(room / (text.length * 0.44 * 1.24 * 1.25))));
}

function Face({ leaf: { day, month, year, born, text, image } }: { leaf: Leaf }) {
  return (
    <>
      <span className="leaf-face__date" aria-hidden="true">
        <span className="leaf-face__big">{day ?? year}</span>
        {(born || month) && (
          <span>
            {born && <span>{copy.born("").trim()}</span>}
            {month && <span>{month}</span>}
            {day && <span>{year}</span>}
          </span>
        )}
      </span>
      {image && (
        <span className="leaf-face__picture" data-upright={image.height > image.width || undefined} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="192px" draggable={false} />
        </span>
      )}
      <span className="leaf-face__fact" aria-hidden="true" style={image && ({ "--set": setting(text, image).toFixed(1) } as CSSProperties)}>
        {text}
      </span>
    </>
  );
}

/**
 * This week in history as a tear-off calendar (calm climb): a pad of leaves on a cloth board, under a tin strip. Pressed,
 * or pulled, the leaf tears along its holes and falls away, and the week's next fact is under it (tear-off-state.ts). The
 * leaf is one button, named by its date as it always was, and the new fact is politely announced. With one fact, or before
 * script, it is a leaf and no more. Every leaf's credit holds the same place, so a tear moves nothing.
 */
export function TearOffCalendar({ leaves, tears }: { leaves: readonly Leaf[]; tears: Tears }) {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [pad, setPad] = useState(padStart);
  const pages = useRef<(HTMLDivElement | null)[]>([]);
  const falling = useRef<Animation | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  /** The press that ends a pull is not one. */
  const pulledOff = useRef(false);
  const shown = shownFact(pad, leaves.length);

  useEffect(() => () => falling.current?.cancel(), []);

  const off = () => {
    const page = pages.current[pad.at];
    if (pad.falling || !page) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPad((was) => landed(tear(was, leaves.length), leaves.length));
    const thing = page.closest<HTMLElement>(".still__thing")!;
    const down = window.innerHeight - page.getBoundingClientRect().top + 60;
    const start = page.style.transform || "none";
    page.style.transform = "";
    thing.dataset.over = "";
    setPad((was) => tear(was, leaves.length));
    const drop = page.animate(fall(start, down), { duration: FALLS_MS, fill: "forwards" });
    falling.current = drop;
    drop.onfinish = () => {
      flushSync(() => setPad((was) => landed(was, leaves.length)));
      delete thing.dataset.over;
      drop.cancel();
    };
  };

  const take = (event: PointerEvent<HTMLButtonElement>) => {
    pulledOff.current = false;
    if (pad.falling || event.button !== 0 || !event.isPrimary) return;
    from.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pull = (event: PointerEvent<HTMLButtonElement>) => {
    if (!from.current) return;
    const [across, down] = [event.clientX - from.current.x, event.clientY - from.current.y];
    if (Math.hypot(across, down) > PRESS) pulledOff.current = true;
    const { share, transform } = pulled(across, down);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) pages.current[pad.at]!.style.transform = transform;
    if (share < 1) return;
    from.current = null;
    off();
  };
  const letGo = () => {
    const page = pages.current[pad.at];
    if (!from.current || !page) return;
    from.current = null;
    if (!page.style.transform) return;
    page.animate([{ transform: page.style.transform }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,1.5,.4,1)" });
    page.style.transform = "";
  };

  return (
    <StillThing
      thing="calendar"
      words={
        <p className="still__credits">
          {leaves.map(({ source }, index) => (
            <span key={index} data-shown={index === shown ? "" : undefined} aria-hidden={index === shown ? undefined : true}>
              {source.split("\n").map((line) => (
                <DotLine key={line} facts={line} />
              ))}
            </span>
          ))}
        </p>
      }
    >
      <div className="pad">
        <h3 className="pad__label">{copy.label}</h3>
        <div className="pad__block">
          <div className="pad__deep" />
          {leaves.map((leaf, index) => {
            const place = index === pad.at ? "now" : index === nextLeaf(pad, leaves.length) ? "next" : undefined;
            return (
              <div
                key={index}
                ref={(element) => {
                  pages.current[index] = element;
                }}
                className="leaf-face"
                data-place={place}
                data-long={leaf.text.length > LONG || undefined}
                data-pictured={leaf.image ? "" : undefined}
                aria-hidden={index === pad.at ? undefined : true}
                style={place === "now" ? { clipPath: tears.leaf } : undefined}
              >
                <Face leaf={leaf} />
              </div>
            );
          })}
          <div className="pad__stubs" aria-hidden="true">
            {tears.stubs.map((clipPath, index) => (
              <i key={index} data-left={index === 0 || index < pad.stubs ? "" : undefined} style={{ clipPath }} />
            ))}
          </div>
          {ready && leaves.length > 1 ? (
            <button
              type="button"
              className="pad__tear"
              aria-label={copy.nextFact(leaves[pad.at].date)}
              onPointerDown={take}
              onPointerMove={pull}
              onPointerUp={letGo}
              onPointerCancel={letGo}
              onClick={() => !pulledOff.current && off()}
            />
          ) : (
            <span className="sr-only">{leaves[pad.at].date}</span>
          )}
          <p className="sr-only" aria-live="polite">
            {leaves[shown].text}
          </p>
          <div className="pad__strip" aria-hidden="true">
            <i />
            <i />
          </div>
        </div>
      </div>
    </StillThing>
  );
}
