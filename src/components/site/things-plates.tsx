"use client";

import { createContext, useContext, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { useArgusPrices, type ArgusTick } from "@/components/site/argus-prices";
import { GlassJar, SwingTags, WindUpTimer } from "@/components/site/deferred-objects";
import { JarAnswer } from "@/components/site/jar-answer";
import type { SwingTagsHandle } from "@/components/site/swing-tags";
import { useJar } from "@/components/site/use-jar";
import { useTimer } from "@/components/site/use-timer";
import { argusProvenanceCopy as argusCopy, formatUsd, priceText, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { breakMinutes, flowtimeBreakCopy as flowCopy, focusRange, pictureSession } from "@/content/stretch/flowtime-break";

/*
 * Things I make's working parts (DESIGN.md "Pictures"; Take D 5): Threshold's link that builds a part at a time, Argus
 * Risk's price ticks that age on the stream, and Flowtime's dial that follows the focus. Each plate's picture and words
 * share one state through its frame, so the rest of the plate stays the server's. Before script, without it and with
 * reduced motion, each shows its end: the whole link and the answer in the jar, the ticks as first priced, 38 minutes.
 */

/* ---- Threshold: the link builds a part at a time, and the product follows ---- */

const JarContext = createContext<ReturnType<typeof useJar> | null>(null);

/**
 * Threshold's plate: its picture is a savings jar that answers (glass-jar.tsx), and the jar is what is shared: the lid,
 * the property types and the tag all work the same one (use-jar.ts).
 */
export function ThresholdFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const jar = useJar();
  return (
    <JarContext value={jar}>
      <article className={className} id={id}>
        {children}
        <span className="sr-only" role="status">
          {jar.said}
        </span>
      </article>
    </JarContext>
  );
}

/** The savings jar in the picture, drawn from `art`. */
export function ThresholdJar({ newTab }: { newTab: string }) {
  const state = useContext(JarContext);
  return state && <GlassJar jar={state.jar} reading={state.reading} counted={state.counted} put={state.put} newTab={newTab} />;
}

/** What the jar answers, and the property type it answers for, beside it in its row. */
export function ThresholdAnswer() {
  const state = useContext(JarContext);
  return (
    state && (
      <div className="ja__ride" data-part="ride">
        <JarAnswer jar={state.jar} reading={state.reading} put={state.put} />
      </div>
    )
  );
}

/* ---- Argus Risk: price ticks hang on the stream with what they priced, and age ---- */

/**
 * The stream: Argus's illustrative positions hang on it as price ticks, each with the number it priced, the price it
 * came from and that price's age. The ages count while the stream is on screen, and stop once every tick is stale
 * (Argus's rule: older than 5 seconds). New event brings the next price for the oldest, which runs in fresh, and says so.
 * The case study's picture keeps the same prices (argus-prices.ts). The prices print on swing
 * tags (swing-tags.tsx), drawn from `art`. The tags rest as they were printed, only
 * the third of them stale, until the visitor asks for a price, by New event or by a pull; from then every age counts, and a
 * new price is said once it has printed. Once the whole picture has left the screen it is as it was printed again.
 */
export function ArgusStream() {
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<SwingTagsHandle>(null);
  const [asked, setAsked] = useState(false);
  const { ticks, newEvent: nextPrice, reset } = useArgusPrices(box, null, asked);
  const [said, setSaid] = useState("");

  const rest = useRef(() => {});
  useEffect(() => {
    rest.current = () => {
      setAsked(false);
      setSaid("");
      reset();
      tags.current?.rest();
    };
  });
  useEffect(() => {
    const picture = box.current?.closest(".plate__pic");
    if (!picture) return;
    // Past its own edge too: a tag swings, and its shadow falls, a little outside it.
    const left = new IntersectionObserver(([entry]) => !entry.isIntersecting && rest.current(), { rootMargin: "80px 0px" });
    left.observe(picture);
    return () => left.disconnect();
  }, []);

  const say = (next: ArgusTick) => setSaid(argusCopy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
  const newEvent = (event: MouseEvent) => {
    // The key is worked, not pressed through to the picture behind it.
    event.stopPropagation();
    // Pressed before the tags' code has come, it is worked as soon as they are there to print the price and say it.
    if (tags.current) bring.current();
    else early.current = true;
  };
  const early = useRef(false);
  const bring = useRef(() => {});
  useEffect(() => {
    bring.current = () => {
      setAsked(true);
      tags.current?.bring(nextPrice());
    };
  });
  const hold = useCallback((handle: SwingTagsHandle | null) => {
    tags.current = handle;
    if (!handle || !early.current) return;
    early.current = false;
    bring.current();
  }, []);

  return (
    <div ref={box} className="stream">
      <SwingTags ref={hold} ticks={ticks} next={nextPrice} said={say} asked={() => setAsked(true)} />
      <div className="stream__src">
        <button type="button" className="key key--field" onClick={newEvent}>
          {argusCopy.newEvent}
        </button>
      </div>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}

/* ---- Flowtime: the break follows the focus ---- */

type Focus = ReturnType<typeof useTimer> & { focus: number; move: (minutes: number) => void };
const FocusContext = createContext<Focus | null>(null);

/** Flowtime's plate: its timer runs (use-timer.ts), wound by the answer's range, the dial or the knob, and let go. */
export function FlowtimeFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const clock = useTimer(pictureSession);
  const move = (minutes: number) => clock.wind(minutes, "focus");
  return (
    <FocusContext value={{ ...clock, focus: clock.timer.focus, move }}>
      <article className={className} id={id}>
        {children}
        <span className="sr-only" role="status">
          {clock.said}
        </span>
      </article>
    </FocusContext>
  );
}

/** The desk timer in the picture (wind-up-timer.tsx), drawn from `art`. */
export function FlowtimeDial() {
  const state = useContext(FocusContext);
  return state && <WindUpTimer timer={state.timer} wind={state.wind} release={state.release} grab={state.grab} />;
}

/**
 * The same timer and its answer on their own, for Flowtime's case study: one timer shared by the two (use-timer.ts), built by its own engine in this row (`data-engine`), whole and still.
 * Styles in flowtime-objects.css and wind-up-timer.css.
 */
export function FocusTimer() {
  const clock = useTimer(pictureSession);
  const move = (minutes: number) => clock.wind(minutes, "focus");
  return (
    <FocusContext value={{ ...clock, focus: clock.timer.focus, move }}>
      <div className="case-timer" data-engine="" data-picture="">
        <div className="case-timer__stands">
          <WindUpTimer timer={clock.timer} wind={clock.wind} release={clock.release} grab={clock.grab} />
        </div>
        <FocusAnswer />
        <span className="sr-only" role="status">
          {clock.said}
        </span>
      </div>
    </FocusContext>
  );
}

/** Where the minutes stand along the range, from 0 to 1. */
const focusShare = (focus: number) => (focus - focusRange.min) / (focusRange.max - focusRange.min);

/** The minutes of focus as a native range, named by the label with `id`'s `htmlFor`. */
function FocusRange({ id, state }: { id: string; state: Focus | null }) {
  const focus = state?.focus ?? pictureSession;
  return (
    <input
      id={id}
      className="flow__range"
      type="range"
      min={focusRange.min}
      max={focusRange.max}
      step={1}
      value={focus}
      aria-valuetext={flowCopy.valueText(focus, breakMinutes(focus))}
      onChange={(event) => state?.move(Number(event.currentTarget.value))}
      onPointerDown={state?.grab}
      onPointerUp={state?.release}
      onPointerCancel={state?.release}
      style={{ "--fill": `${(focusShare(focus) * 100).toFixed(1)}%` } as CSSProperties}
    />
  );
}

/**
 * The timer's answer, beside it in its row (calm climb): how long you focused, set small by its range, and the break that
 * earns, set large. What is wound or running counts down on both; the other stands at its whole length.
 */
export function FocusAnswer() {
  const state = useContext(FocusContext);
  const id = useId();
  if (!state) return null;
  const { focus, timer, minutesLeft } = state;
  const shown = { focus, break: breakMinutes(focus), [timer.kind]: minutesLeft };
  return (
    <div className="wa__ride" data-part="ride">
      <div className="wa" data-answer="">
        <label className="wa__label" data-part="words" htmlFor={id}>
          {flowCopy.slider}
        </label>
        <div className="wa__set">
          {/* Drawn, so it can be drawn in: the range itself lies over it unseen, for the hand and the keyboard. */}
          <div className="wa__slide" style={{ "--at": focusShare(focus) } as CSSProperties}>
            <FocusRange id={id} state={state} />
            <span className="wa__track" data-part="track" />
            <span className="wa__run">
              <span className="wa__fill" data-part="fill" />
              <span className="wa__runner" data-part="run">
                <span className="wa__thumb" data-part="thumb" />
              </span>
            </span>
          </div>
          <p className="wa__focus" data-part="words">
            {flowCopy.focus} <b>{flowCopy.minutes(shown.focus)}</b>
          </p>
        </div>
        <p className="wa__break" data-part="words">
          {flowCopy.break} <span>{flowCopy.minutes(shown.break)}</span>
        </p>
      </div>
    </div>
  );
}
