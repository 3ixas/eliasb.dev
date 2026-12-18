"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { useArgusPrices, type ArgusTick } from "@/components/site/argus-prices";
import { GlassJar, SwingTags, WindUpTimer } from "@/components/site/deferred-objects";
import { JarAnswer } from "@/components/site/jar-answer";
import type { JarArt } from "@/components/site/jar-layers";
import { PriceTick } from "@/components/site/price-tick";
import type { SwingTagArt, SwingTagsHandle } from "@/components/site/swing-tags";
import { useJar } from "@/components/site/use-jar";
import { useTimer } from "@/components/site/use-timer";
import { FocusDial } from "@/components/site/work-dials";
import { argusProvenanceCopy as argusCopy, formatUsd, isStale, priceText, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { breakMinutes, flowtimeBreakCopy as flowCopy, focusRange } from "@/content/stretch/flowtime-break";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { thresholdLinkCopy } from "@/content/stretch/threshold-link";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";

/*
 * Things I make's working parts (DESIGN.md "Pictures"; Take D 5): Threshold's link that builds a part at a time, Argus
 * Risk's price ticks that age on the stream, and Flowtime's dial that follows the focus. Each plate's picture and words
 * share one state through its frame, so the rest of the plate stays the server's. Before script, without it and with
 * reduced motion, each shows its end: the whole link and the answer in the jar, the ticks as first priced, 38 minutes.
 */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Calls `read` with the plate's `selector` element now and whenever ScrollAssembly rewrites it (its --a or --p, or its
 * state). ScrollAssembly writes nothing with reduced motion, so then `read` runs once, on the end state.
 */
function useWrites(plate: RefObject<HTMLElement | null>, selector: string, read: (element: HTMLElement) => void) {
  const latest = useRef(read);
  useEffect(() => {
    latest.current = read;
  });
  useEffect(() => {
    const element = plate.current?.querySelector(selector);
    if (!(element instanceof HTMLElement)) return;
    const watcher = new MutationObserver(() => latest.current(element));
    watcher.observe(element, { attributes: true, attributeFilter: ["style", "data-asm-state"] });
    latest.current(element);
    return () => watcher.disconnect();
  }, [plate, selector]);
}

/* ---- Threshold: the link builds a part at a time, and the product follows ---- */

type Steps = { step: number; press: (step: number) => void };
const StepContext = createContext<Steps | null>(null);
const JarContext = createContext<ReturnType<typeof useJar> | null>(null);
/** The link's steps, each adding its part: City, District and Place. */
const steps = [thresholdLinkCopy.city, thresholdLinkCopy.district, thresholdLinkCopy.place];
const LAST_STEP = steps.length - 1;
/**
 * Threshold's plate: it carries the link's step (`data-step`, 0 to 2), which its stylesheet reads to show each part of
 * the link, the screenshot that step opens on and, at the answer, the jar filling. The scroll leads, as the prototype's
 * does: once the picture is whole, each part comes as the plate crosses the screen, until a key is pressed; then the keys
 * are the visitor's.
 *
 * Under the calm variant the picture is a savings jar that answers (glass-jar.tsx), and the jar is what is shared: the
 * lid, the property types and the tag all work the same one (use-jar.ts).
 */
export function ThresholdFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const plate = useRef<HTMLElement>(null);
  const [step, setStep] = useState(LAST_STEP);
  const [pressedOnce, setPressedOnce] = useState(false);
  const pressed = useRef(false);
  const jar = useJar();
  useEffect(() => {
    const article = plate.current;
    const picture = article?.querySelector<HTMLElement>(".plate__pic");
    if (!article || !picture || calmVariant() > 0) return;
    // ScrollAssembly writes the picture's state and, as the plate drifts (data-drift), its --p. With reduced motion it
    // writes neither, and the link stays whole.
    const read = () => {
      if (pressed.current || !picture.dataset.asmState) return;
      const drift = article.style.getPropertyValue("--p");
      // No drift is reduced motion, switched on mid-visit too: the picture rests at its answer.
      if (!drift) return setStep(LAST_STEP);
      const p = Number(drift);
      // District holds until the plate is halfway across: at 1440 px the picture comes whole near p 0.41, so an earlier
      // edge left District a few pixels of scroll.
      const whole = picture.dataset.asmState === "whole";
      setStep(!whole || p < 0.3 ? 0 : p < 0.5 ? 1 : 2);
    };
    const watcher = new MutationObserver(read);
    watcher.observe(article, { attributes: true, attributeFilter: ["style"] });
    watcher.observe(picture, { attributes: true, attributeFilter: ["data-asm-state"] });
    read();
    return () => watcher.disconnect();
  }, []);
  const press = (next: number) => {
    pressed.current = true;
    setPressedOnce(true);
    setStep(next);
  };
  return (
    <StepContext value={{ step, press }}>
      <JarContext value={jar}>
        <article ref={plate} className={className} id={id} data-step={step} data-drift="" data-pressed={pressedOnce ? "" : undefined}>
          {children}
          <span className="sr-only" role="status">
            {jar.said}
          </span>
        </article>
      </JarContext>
    </StepContext>
  );
}

/** The savings jar in the picture, under the calm variant, drawn from `art`. */
export function ThresholdJar({ art, newTab }: { art: JarArt; newTab: string }) {
  const state = useContext(JarContext);
  return state && <GlassJar jar={state.jar} reading={state.reading} counted={state.counted} put={state.put} art={art} newTab={newTab} />;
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

type Shot = { src: string; alt: string; width: number; height: number };

/**
 * The screenshot for each step, one shown at a time; the others are out of sight and out of the accessibility tree. On
 * the first screen (`eager`) all three load at once, the answer first: it is what shows before script and without motion.
 */
export function ThresholdShots({ shots, sizes, eager = false }: { shots: readonly Shot[]; sizes: string; eager?: boolean }) {
  const step = useContext(StepContext)?.step ?? LAST_STEP;
  return shots.map((shot, index) => (
    <Image
      key={shot.src}
      className="plate__shot"
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? (index === LAST_STEP ? "high" : "low") : undefined}
      aria-hidden={index === step ? undefined : true}
    />
  ));
}

/** City, District and Place: each adds its part of the link, and shows where Threshold is at that step. */
export function LinkKeys({ style }: { style: CSSProperties }) {
  const state = useContext(StepContext);
  return (
    <div className="link__keys" role="group" aria-label={thingsPictures.threshold.keys} style={style}>
      {steps.map((name, index) => (
        <button key={name} type="button" className="key" aria-pressed={state?.step === index} onClick={() => state?.press(index)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/* ---- Argus Risk: price ticks hang on the stream with what they priced, and age ---- */

/**
 * The stream: Argus's illustrative positions hang on it as price ticks, each with the number it priced, the price it
 * came from and that price's age. The ages count while the stream is on screen, and stop once every tick is stale
 * (Argus's rule: older than 5 seconds). New event brings the next price for the oldest, which runs in fresh, and says so.
 * The case study's picture keeps the same prices (argus-prices.ts). Under the calm variant the same prices print on swing
 * tags (swing-tags.tsx), drawn from `art`, and the stream's own ticks leave the page. The tags rest as they were printed, only
 * the third of them stale, until the visitor asks for a price, by New event or by a pull; from then every age counts, and a
 * new price is said once it has printed. Once the whole picture has left the screen it is as it was printed again.
 */
export function ArgusStream({ art }: { art: SwingTagArt }) {
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<SwingTagsHandle>(null);
  const variant = useCalmVariant();
  const [asked, setAsked] = useState(false);
  const { ticks, newEvent: nextPrice, reset } = useArgusPrices(box, null, asked || variant === 0);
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
    if (!picture || variant <= 0) return;
    // Past its own edge too: a tag swings, and its shadow falls, a little outside it.
    const left = new IntersectionObserver(([entry]) => !entry.isIntersecting && rest.current(), { rootMargin: "80px 0px" });
    left.observe(picture);
    return () => left.disconnect();
  }, [variant]);

  const say = (next: ArgusTick) => setSaid(argusCopy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
  const newEvent = (event: MouseEvent) => {
    const next = nextPrice();
    if (variant === 0) return say(next);
    // The key is worked, not pressed through to the picture behind it.
    event.stopPropagation();
    setAsked(true);
    tags.current?.bring(next);
  };

  return (
    <div ref={box} className="stream">
      {variant !== 1 && (
        <ul className="stream__tags" aria-label={argusCopy.description}>
          {ticks.map((tick) => {
            const stale = isStale(tick.age);
            return (
              <li
                key={`${tick.symbol}-${tick.round}`}
                className={tick.round ? "tick is-new" : "tick"}
                data-stale={stale ? "" : undefined}
              >
                <PriceTick tick={tick} />
              </li>
            );
          })}
        </ul>
      )}
      <SwingTags ref={tags} ticks={ticks} next={nextPrice} said={say} asked={() => setAsked(true)} art={art} />
      <div className="stream__src">
        <button type="button" className="key key--field" onClick={newEvent}>
          {argusCopy.newEvent}
        </button>
        <span className="stream__note">{thingsPictures.argus.mark}</span>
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
const { session } = thingsPictures.flowtime;

/**
 * Flowtime's plate: its dial and its slider share the minutes of focus. The scroll counts them up to the 38-minute
 * session as the words arrive; once the slider is moved by hand, it is the visitor's. Under the calm variant they share a
 * timer that runs (use-timer.ts): wound by the slider, the dial or the knob, and let go.
 */
export function FlowtimeFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const plate = useRef<HTMLElement>(null);
  const [counted, setCounted] = useState<number>(session);
  const [moved, setMoved] = useState(false);
  const clock = useTimer(session);
  useWrites(plate, ".plate__text", (text) => {
    // Before ScrollAssembly has written anything, the minutes stay at the session.
    if (moved || reduced() || !text.dataset.asmState) return;
    const a = text.dataset.asmState === "whole" ? 1 : Number(text.style.getPropertyValue("--a") || 0);
    setCounted(Math.round(focusRange.min + (session - focusRange.min) * clamp01((a - 0.25) / 0.65)));
  });
  const move = (minutes: number) => {
    if (calmVariant() > 0) return clock.wind(minutes, "focus");
    setMoved(true);
    setCounted(minutes);
  };
  return (
    <FocusContext value={{ ...clock, focus: clock.live ? clock.timer.focus : counted, move }}>
      <article ref={plate} className={className} id={id}>
        {children}
        <span className="sr-only" role="status">
          {clock.said}
        </span>
      </article>
    </FocusContext>
  );
}

/**
 * The dial in the picture, at the plate's minutes. Under the calm variant the same minutes are wound on a desk timer
 * (wind-up-timer.tsx), drawn from `art`, and the dial is not shown.
 */
export function FlowtimeDial({ art }: { art: ReactNode }) {
  const state = useContext(FocusContext);
  const focus = state?.focus ?? session;
  return (
    <>
      <FocusDial focus={focus} rest={breakMinutes(focus)} most={focusRange.max} />
      {state && <WindUpTimer timer={state.timer} wind={state.wind} release={state.release} grab={state.grab} art={art} />}
    </>
  );
}

/**
 * The same timer and its answer on their own, for Flowtime's case study under the calm variant (calm climb, board 8, run
 * 41): one timer shared by the two (use-timer.ts), built by its own engine in this row (`data-engine`), whole and still.
 * Styles in flowtime-objects.css and wind-up-timer.css.
 */
export function FocusTimer({ art }: { art: ReactNode }) {
  const clock = useTimer(session);
  const move = (minutes: number) => clock.wind(minutes, "focus");
  return (
    <FocusContext value={{ ...clock, focus: clock.live ? clock.timer.focus : session, move }}>
      <div className="case-timer" data-engine="" data-picture="">
        <div className="case-timer__stands">
          <WindUpTimer timer={clock.timer} wind={clock.wind} release={clock.release} grab={clock.grab} art={art} />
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
  const focus = state?.focus ?? session;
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
 * How long you focused: the range, with the focus and the break it earns written under it. Under the calm variant the
 * answer stands beside the timer instead (FocusAnswer), and this leaves the page.
 */
export function FocusSlider({ style }: { style: CSSProperties }) {
  const state = useContext(FocusContext);
  const id = useId();
  const focus = state?.focus ?? session;
  if (useCalmVariant() > 0) return null;
  return (
    <div className="flow" style={style}>
      <label className="flow__label" htmlFor={id}>
        {flowCopy.slider}
      </label>
      <FocusRange id={id} state={state} />
      <div className="flow__out">
        <p>
          <span>{flowCopy.focus}</span> <b>{flowCopy.minutes(focus)}</b>
        </p>
        <p>
          <span>{flowCopy.break}</span> <b>{flowCopy.minutes(breakMinutes(focus))}</b>
        </p>
      </div>
    </div>
  );
}

/**
 * The timer's answer, beside it in its row (calm climb): how long you focused, set small by its range, and the break that
 * earns, set large. What is wound or running counts down on both; the other stands at its whole length.
 */
export function FocusAnswer() {
  const state = useContext(FocusContext);
  const id = useId();
  const variant = useCalmVariant();
  if (!state || variant === 0) return null;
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
          {flowCopy.break} {flowCopy.minutes(shown.break)}
        </p>
      </div>
    </div>
  );
}
