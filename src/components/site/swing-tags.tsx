"use client";

import { swingTagArt as art } from "@/components/site/swing-tags-parts";
import { ahead } from "@/components/parts/ahead";
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type Ref } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import type { ArgusTick } from "@/components/site/argus-prices";
import { halfTurn, paintString } from "@/components/site/string-ink";
import { buildTags, castOf, lightOn, OPENS_STALE, stageAt } from "@/components/site/swing-tags-build";
import { flick, knock, letGo, pull, resting, run, settle, tagsStart, take, turnOver, type Rig, type Tag } from "@/components/site/swing-tags-state";
import { ageText, argusPositions, argusProvenanceCopy as copy, formatUsd, isStale, numberName, priceText, STALE_AFTER_S, sumParts, sumText, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { thingsPictures } from "@/content/stretch/things-pictures";

/** A press that moves less than this, in px, is a press. */
const PRESS = 5;
/** Which way each tag is flicked and turns: the first out to the left, the others to the right; the turns alternate, as their strings were wound. */
const WAYS = [-1, 1, 1] as const;
const TURNS = [1, -1, 1] as const;
/** The card's shadow at rest, close and further off. */
const SHADE = { near: 0.16, far: 0.17 } as const;

const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const degrees = (radians: number) => (radians * 180) / Math.PI;

/** The drawn parts a tag is made of, from the server. */
export type SwingTagsHandle = {
  /** A new price for a symbol: its tag is flicked, and prints it at the top of the swing. */ bring: (tick: ArgusTick) => void;
  /** The symbols whose tags are on show: a phone hangs fewer (swing-tags.css). */ hanging: () => readonly string[];
  /** Out of sight, the tags are as they were printed, fronts out and still. */ rest: () => void;
};

/** The age a stamped tag keeps: what it was when Argus's rule came due. */
const stampedAt = (tick: ArgusTick, index: number) => (tick.round === 0 ? Math.max(STALE_AFTER_S + 1, argusPositions[index].age) : STALE_AFTER_S + 1);

/** What a tag's front is printed with: the number, the price it came from and how old that is. */
function Front({ tick, index }: { tick: ArgusTick; index: number }) {
  const stale = isStale(tick.age);
  return (
    <div className="sw__ink">
      <p className="sw__sym">{tick.symbol}</p>
      <p className="sw__label">{copy.label}</p>
      <p className="sw__sum">{formatUsd(unrealisedUsd(tick))}</p>
      <p className="sw__row">
        <span>{copy.from}</span> <b>{priceText(tick)}</b>
      </p>
      <p className="sw__row">
        <span>{copy.age}</span> <b className="sw__age">{ageText(stale ? stampedAt(tick, index) : tick.age)}</b>
      </p>
      <p className="sw__foot">
        <i className="sw__bars" aria-hidden="true" />
        {thingsPictures.argus.mark}
      </p>
      {/* Always on the page and shown when it is due, so the stamp lands without a node being added mid-swing. */}
      <div className="sw__stamps" data-stale={stale || undefined} data-part={index === OPENS_STALE ? "stamp" : undefined}>
        <span className="sw__stamp">{copy.stale}</span>
      </div>
    </div>
  );
}

/** What its reverse is printed with: the sum the number comes from, a term to a line. */
function Back({ tick }: { tick: ArgusTick }) {
  const { quantity, price, cost, rate, value } = sumParts(tick);
  return (
    <div className="sw__ink">
      <p className="sw__sym">{tick.symbol}</p>
      <p className="sr-only">{sumText(tick)}</p>
      <div className="sw__calc" aria-hidden="true">
        <span>{quantity}</span>
        <span>
          <i>×</i> ({price}
        </span>
        <span>
          <i>−</i> {cost})
        </span>
        <span>
          <i>×</i> {rate}
        </span>
        <b>
          <i>=</i> {value}
        </b>
      </div>
      <p className="sw__foot">{thingsPictures.argus.mark}</p>
    </div>
  );
}

/**
 * Argus Risk's positions as three swing tags on a steel rail (calm climb, crafted objects): the number, its price and its
 * age on the front, and on the back the sum it comes from. Their strings unwind as the page scrolls (swing-tags-build.ts);
 * then each is a pendulum (swing-tags-state.ts). A hand swings it, and pulled hard enough it prints its next price; a
 * press turns it to its source. A finger that sets off up or down scrolls the page. The prices, their ages and the stale
 * rule are the stream's (argus-prices.ts); the cards and the rail are the server's drawing (swing-tags-parts.tsx).
 */
export function SwingTags({
  ref,
  ticks,
  next,
  said,
  asked,
}: {
  ref: Ref<SwingTagsHandle>;
  ticks: readonly ArgusTick[];
  next: (symbol: string) => ArgusTick;
  said: (tick: ArgusTick) => void;
  /** The visitor has pulled for a price. */ asked: () => void;
}) {
  const object = useRef<HTMLDivElement>(null);
  const build = useRef<Assembly | null>(null);
  const tags = useRef<readonly Tag[]>(tagsStart(ticks.length));
  const rig = useRef<Rig>({ hangs: ticks.map(() => ({ at: 0, long: 1, row: 0 })), wide: 1, high: 1, thick: 1 });
  /** Shows the tags where they are, and moves them on until they hang still. */
  const go = useRef<() => void>(() => {});
  const [turned, setTurned] = useState<readonly boolean[]>(() => ticks.map(() => false));

  /* ---- The print: what each tag shows, which changes only at the top of a swing ---- */

  const [printed, setPrinted] = useState(ticks);
  // The same price only ages, and its age prints as it counts.
  const shown = printed.map((was, index) => (ticks[index].round === was.round ? ticks[index] : was));
  /** A new price waiting for its tag to reach the top of its swing. */
  const waiting = useRef<(ArgusTick | null)[]>(ticks.map(() => null));
  const print = (index: number) => {
    const tick = waiting.current[index] ?? next(ticks[index].symbol);
    waiting.current[index] = null;
    setPrinted((all) => all.map((was, at) => (at === index ? tick : was)));
    said(tick);
  };
  const latest = useRef({ print, asked });
  useEffect(() => {
    latest.current = { print, asked };
  });

  const bring = (tick: ArgusTick) => {
    const index = ticks.findIndex(({ symbol }) => symbol === tick.symbol);
    waiting.current[index] = tick;
    build.current?.finish();
    tags.current = flick(tags.current, index, WAYS[index]);
    go.current();
  };
  const start = useRef(ticks);
  const rest = () => {
    waiting.current = ticks.map(() => null);
    tags.current = tagsStart(ticks.length);
    setPrinted(start.current);
    setTurned(ticks.map(() => false));
    go.current();
  };
  const hanging = () => {
    const hungs = [...object.current!.querySelectorAll<HTMLElement>(".sw__hung")];
    return ticks.filter((_, index) => hungs[index].offsetParent).map(({ symbol }) => symbol);
  };
  useImperativeHandle(ref, () => ({ bring, hanging, rest }));

  // Argus's rule stamps a price there and then, and the stamp moves its tag.
  const stale = shown.map(({ age }) => isStale(age)).join();
  const stamped = useRef(stale);
  useEffect(() => {
    const was = stamped.current.split(",");
    stamped.current = stale;
    stale.split(",").forEach((now, index) => {
      if (now === "true" && was[index] === "false") tags.current = knock(tags.current, index);
    });
    if (stale !== was.join()) go.current();
  }, [stale]);

  /* ---- The tags, drawn where they hang ---- */

  useEffect(() => {
    const here = object.current;
    const row = here?.closest<HTMLElement>("[data-engine]");
    if (!here || !row) return;
    const all = <T extends HTMLElement>(name: string) => [...here.querySelectorAll<T>(name)];
    const hungs = all(".sw__hung");
    const casts = all(".sw__cast");
    const parts = hungs.map((hung, index) => {
      const one = (name: string, from: HTMLElement = hung) => from.querySelector<HTMLElement>(name)!;
      return {
        hung,
        twine: one(".sw__twine"),
        half: one(".sw__half"),
        canvas: one("canvas") as HTMLCanvasElement,
        drop: one(".sw__drop"),
        turned: one(".sw__turned"),
        faces: [one(".sw__face--front"), one(".sw__face--back")],
        shades: [one(".sw__face--front > .sw__own"), one(".sw__face--back > .sw__own")],
        cast: casts[index],
        castTurn: one(".sw__cast-turn", casts[index]),
        near: one(".sw__near", casts[index]),
        far: one(".sw__far", casts[index]),
      };
    });
    let alive = true;
    let moving = 0;
    let last = 0;
    let left = 0;
    let laidAt = "";
    let near = false;
    /** The tag each part was last drawn for, so one that hangs still is not written again. */
    const drawn: (Tag | null)[] = parts.map(() => null);

    const show = () =>
      tags.current.forEach((tag, index) => {
        const was = drawn[index];
        if (was === tag || (was && was.swing === tag.swing && was.lean === tag.lean && was.drop === tag.drop && was.turn === tag.turn)) return;
        drawn[index] = tag;
        const part = parts[index];
        const { long } = rig.current.hangs[index];
        // The string's length, as `fit` measured it: to ask the page here would lay it out in the middle of a swing.
        const string = long - rig.current.high / 2;
        const round = tag.turn * 180 * TURNS[index];
        part.hung.style.transform = `rotate(${degrees(-tag.swing).toFixed(3)}deg)`;
        part.twine.style.transform = `scaleY(${(1 + (tag.drop * 1.04) / string).toFixed(4)})`;
        part.half.style.transform = stageAt(Math.max(0, Math.round(tag.turn * halfTurn(string))));
        part.drop.style.transform = `translateY(${tag.drop.toFixed(2)}px) rotate(${degrees(-tag.lean).toFixed(3)}deg)`;
        part.hung.toggleAttribute("data-3d", tag.turn !== 0);
        part.turned.style.transform = tag.turn !== 0 ? `rotateY(${round.toFixed(2)}deg)` : "";
        // Turned by hand, it changes sides edge on: Safari shows a face's own layers through its back, mirrored, for a moment.
        const away = Math.cos((round * Math.PI) / 180) < 0;
        part.faces.forEach((face, side) => {
          face.style.visibility = tag.turn !== 0 && Boolean(side) !== away ? "hidden" : "";
        });
        part.shades.forEach((shade, side) => {
          shade.style.opacity = lightOn(round + side * 180).dark.toFixed(3);
        });
        // Its shadow swings with it, a little behind, and spreads as it comes away from where it hung.
        const off = Math.min(1, Math.abs(tag.swing) / 0.4 + tag.drop / 60);
        part.cast.style.transform = `translate(${(tag.swing * long * 0.035 + off * 4).toFixed(2)}px, ${(tag.drop + off * 9).toFixed(2)}px) rotate(${degrees(-tag.swing - tag.lean * 0.7).toFixed(3)}deg)`;
        part.castTurn.style.transform = `scaleX(${castOf(round).toFixed(3)})`;
        part.near.style.opacity = `calc(${(SHADE.near * (1 - off * 0.75)).toFixed(3)} * var(--cast-more))`;
        part.far.style.opacity = `calc(${(SHADE.far * (1 + off * 0.35)).toFixed(3)} * var(--cast-more))`;
      });

    const moved = (to: readonly Tag[]) => {
      const was = tags.current;
      tags.current = to;
      show();
      to.forEach((tag, index) => tag.prints !== was[index].prints && latest.current.print(index));
    };
    const tick = (now: number) => {
      if (!alive) return;
      const on = run(tags.current, rig.current, left + Math.min(0.05, last ? (now - last) / 1000 : 1 / 60));
      left = on.left;
      last = now;
      moving = resting(on.tags) ? 0 : requestAnimationFrame(tick);
      moved(on.tags);
    };
    go.current = () => {
      if (stillness()) moved(settle(tags.current));
      if (moving) return;
      if (resting(tags.current)) return show();
      last = left = 0;
      moving = requestAnimationFrame(tick);
    };

    const paint = () => {
      const scale = Math.min(2, window.devicePixelRatio);
      const rail = row.querySelector<HTMLElement>(".sw__bar")!.offsetHeight;
      const jobs = parts.map(
        ({ canvas, drop }) =>
          () =>
            paintString(canvas, drop.offsetTop, rail, scale),
      );
      const key = laidAt;
      const job = () => {
        if (!alive || laidAt !== key) return;
        jobs.shift()?.();
        if (jobs.length) requestAnimationFrame(job);
      };
      job();
    };
    const fit = () => {
      const key = `${here.offsetWidth}:${here.offsetHeight}:${window.devicePixelRatio}`;
      if (key === laidAt) return;
      laidAt = key;
      const [card] = parts.map(({ turned: face }) => face);
      rig.current = {
        wide: card.offsetWidth,
        high: card.offsetHeight,
        thick: 6,
        hangs: parts.map(({ hung, drop }) => ({ at: hung.offsetLeft, long: drop.offsetTop + card.offsetHeight / 2, row: Number(getComputedStyle(hung).getPropertyValue("--row")) })),
      };
      build.current?.stop();
      build.current = buildTags(row);
      if (near) paint();
    };
    // ResizeObserver fires before first paint after Blink's own layout, avoiding a forced layout during route commits.
    const callOff = ahead(here, "200% 0px", () => {
      near = true;
      if (laidAt) paint();
    });
    const resized = new ResizeObserver(fit);
    resized.observe(here);
    // A price asked for before the code came is already waiting.
    if (waiting.current.some(Boolean)) go.current();
    return () => {
      alive = false;
      cancelAnimationFrame(moving);
      callOff();
      resized.disconnect();
      go.current = () => {};
      build.current?.stop();
      build.current = null;
    };
  }, []);

  /* ---- The hand ---- */

  const gripped = useRef<{ index: number; x: number; y: number; offX: number; offY: number; pulling: boolean } | null>(null);
  /** A pull ends in a click the tag must not take as a press. */
  const pulledJustNow = useRef(false);
  const hold = (event: PointerEvent<HTMLElement>, index: number) => {
    if (event.button !== 0) return;
    pulledJustNow.current = false;
    const { left, top } = event.currentTarget.closest(".sw__hung")!.getBoundingClientRect();
    const { swing, drop } = tags.current[index];
    const reach = rig.current.hangs[index].long + drop;
    gripped.current = { index, x: event.clientX, y: event.clientY, offX: event.clientX - left - Math.sin(swing) * reach, offY: event.clientY - top - Math.cos(swing) * reach, pulling: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    const grip = gripped.current;
    if (!grip) return;
    const { index } = grip;
    if (!grip.pulling) {
      const across = event.clientX - grip.x;
      const down = event.clientY - grip.y;
      if (Math.hypot(across, down) < PRESS) return;
      // A finger that sets off up or down has the page (touch-action: pan-y); its first move still comes here.
      if (event.pointerType !== "mouse" && Math.abs(down) >= Math.abs(across)) {
        gripped.current = null;
        return;
      }
      grip.pulling = true;
      build.current?.finish();
      event.currentTarget.closest(".sw__hung")!.setAttribute("data-held", "");
      tags.current = take(tags.current, index);
    }
    const { left, top } = event.currentTarget.closest(".sw__hung")!.getBoundingClientRect();
    tags.current = pull(tags.current, index, event.clientX - left - grip.offX, event.clientY - top - grip.offY, rig.current.hangs[index].long);
    go.current();
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    const grip = gripped.current;
    gripped.current = null;
    event.currentTarget.closest(".sw__hung")!.removeAttribute("data-held");
    if (!grip?.pulling) return;
    pulledJustNow.current = true;
    if (tags.current[grip.index].tugged) latest.current.asked();
    tags.current = letGo(tags.current, grip.index);
    go.current();
  };
  const press = (event: MouseEvent, index: number) => {
    // The tags are worked, not pressed through: only the rail turns the picture over.
    event.stopPropagation();
    if (pulledJustNow.current && event.detail > 0) return;
    build.current?.finish();
    tags.current = turnOver(tags.current, index);
    setTurned((all) => all.map((on, at) => (at === index ? !on : on)));
    go.current();
  };
  const washes = (side: "front" | "back", index: number) => (
    <>
      <div data-part={`dark-${side}-${index}`}>{art.dark}</div>
      <div data-part={`lit-${side}-${index}`}>{art.lit}</div>
      <div className="sw__own">{art.dark}</div>
    </>
  );
  return (
    <div ref={object} className="sw sw--front">
      <div className="sw__casts" aria-hidden="true">
        {ticks.map(({ symbol }, index) => (
          <div key={symbol} className="sw__cast" data-k={index} data-part={`rail-${index}`}>
            <div data-part={`cast-${index}`}>
              <div className="sw__cast-turn">
                <div className="sw__near">{art.near}</div>
                <div className="sw__far">{art.far}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {art.rail}
      <ul className="sw__tags" aria-label={copy.description}>
        {shown.map((tick, index) => (
          <li key={tick.symbol} className="sw__hung" data-k={index} data-part={`rail-${index}`} style={{ "--k": index } as CSSProperties}>
            <div className="sw__twine" aria-hidden="true">
              <div data-part={`twist-${index}`}>
                <div className="sw__half">
                  <canvas />
                </div>
              </div>
            </div>
            <div className="sw__drop">
              <div className="sw__spun" data-part={`spin-${index}`}>
                <div className="sw__turned">
                  <div className="sw__face sw__face--front" aria-hidden={turned[index] || undefined}>
                    {art.front}
                    <Front tick={tick} index={index} />
                    {washes("front", index)}
                  </div>
                  <div className="sw__face sw__face--back" aria-hidden={!turned[index] || undefined}>
                    {art.back}
                    <Back tick={tick} />
                    {washes("back", index)}
                  </div>
                  {art.edges.map((edge) => (
                    <i key={edge} className={`sw__edge sw__edge--${edge}`} aria-hidden="true" />
                  ))}
                </div>
              </div>
              {art.knot}
              <button
                type="button"
                className="sw__press"
                aria-label={numberName(tick.symbol, formatUsd(unrealisedUsd(tick)))}
                aria-pressed={turned[index]}
                onPointerDown={(event) => hold(event, index)}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={drop}
                onClick={(event) => press(event, index)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
