"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { FocusDial } from "@/components/site/work-dials";
import { ageText, argusPositions, argusProvenanceCopy as argusCopy, formatUsd, isStale, priceSteps, priceText, STALE_AFTER_S, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { breakMinutes, flowtimeBreakCopy as flowCopy, focusRange } from "@/content/stretch/flowtime-break";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { thresholdLinkCopy } from "@/content/stretch/threshold-link";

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
/** The link's steps, each adding its part: City, District and Place. */
const steps = [thresholdLinkCopy.city, thresholdLinkCopy.district, thresholdLinkCopy.place];
const LAST_STEP = steps.length - 1;

/**
 * Threshold's plate: it carries the link's step (`data-step`, 0 to 2), which its stylesheet reads to show each part of
 * the link, the screenshot that step opens on and, at the answer, the jar filling. The scroll leads, as the prototype's
 * does: once the picture is whole, each part comes as the plate crosses the screen, until a key is pressed; then the keys
 * are the visitor's.
 */
export function ThresholdFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const plate = useRef<HTMLElement>(null);
  const [step, setStep] = useState(LAST_STEP);
  const [pressedOnce, setPressedOnce] = useState(false);
  const pressed = useRef(false);
  useEffect(() => {
    const article = plate.current;
    const picture = article?.querySelector<HTMLElement>(".plate__pic");
    if (!article || !picture) return;
    // ScrollAssembly writes the picture's state and, as the plate drifts (data-drift), its --p. With reduced motion it
    // writes neither, and the link stays whole.
    const read = () => {
      if (pressed.current || !picture.dataset.asmState) return;
      const p = Number(article.style.getPropertyValue("--p") || 0);
      // District holds until the plate is halfway across: at 1440 px the picture comes whole near p 0.41, so an earlier
      // edge left District a few pixels of scroll.
      setStep(picture.dataset.asmState !== "whole" ? 0 : p < 0.3 ? 0 : p < 0.5 ? 1 : 2);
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
      <article ref={plate} className={className} id={id} data-step={step} data-drift="" data-pressed={pressedOnce ? "" : undefined}>
        {children}
      </article>
    </StepContext>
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

type Tick = (typeof argusPositions)[number] & { fresh?: number };

/**
 * The stream: Argus's illustrative positions hang on it as price ticks, each with the number it priced, the price it
 * came from and that price's age. The ages count while the stream is on screen, and stop once every tick is stale
 * (Argus's rule: older than 5 seconds). New event brings the next price for the oldest, which runs in fresh, and says so.
 */
export function ArgusStream() {
  const box = useRef<HTMLDivElement>(null);
  const [ticks, setTicks] = useState<readonly Tick[]>(argusPositions);
  const [said, setSaid] = useState("");
  const [seen, setSeen] = useState(false);
  const step = useRef(0);

  useEffect(() => {
    const element = box.current;
    if (!element || reduced()) return;
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const ageing = seen && ticks.some(({ age }) => !isStale(age));
  useEffect(() => {
    if (!ageing) return;
    const timer = window.setInterval(() => setTicks((all) => all.map((tick) => (isStale(tick.age) ? tick : { ...tick, age: tick.age + 1 }))), 1000);
    return () => window.clearInterval(timer);
  }, [ageing]);

  const newEvent = () => {
    const oldest = ticks.reduce((a, b) => (b.age > a.age ? b : a));
    const price = Math.round(oldest.price * (1 + priceSteps[step.current++ % priceSteps.length]) * 100) / 100;
    const next = { ...oldest, price, age: 0, fresh: step.current };
    setTicks(ticks.map((tick) => (tick.symbol === oldest.symbol ? next : tick)));
    setSaid(argusCopy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
  };

  return (
    <div ref={box} className="stream">
      <ul className="stream__tags" aria-label={argusCopy.description}>
        {ticks.map((tick) => {
          const stale = isStale(tick.age);
          return (
            <li
              key={`${tick.symbol}-${tick.fresh ?? 0}`}
              className={tick.fresh ? "is-new" : undefined}
              data-stale={stale ? "" : undefined}
              style={{ "--left": clamp01(1 - tick.age / STALE_AFTER_S).toFixed(2) } as CSSProperties}
            >
              <span className="tag__sym">{tick.symbol}</span>
              <b>{formatUsd(unrealisedUsd(tick))}</b>
              <span className="tag__src">
                <span>{priceText(tick)}</span>
                <span className="tag__dot" aria-hidden="true">
                  ·
                </span>
                <i className="tag__age">{stale ? argusCopy.stale : ageText(tick.age)}</i>
              </span>
              <svg className="tag__ring" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <circle cx="10" cy="10" r="7" />
                <circle className="tag__left" cx="10" cy="10" r="7" />
              </svg>
            </li>
          );
        })}
      </ul>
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

type Focus = { focus: number; move: (minutes: number) => void };
const FocusContext = createContext<Focus | null>(null);
const { session } = thingsPictures.flowtime;

/**
 * Flowtime's plate: its dial and its slider share the minutes of focus. The scroll counts them up to the 38-minute
 * session as the words arrive; once the slider is moved by hand, it is the visitor's.
 */
export function FlowtimeFrame({ className, id, children }: { className: string; id: string; children: ReactNode }) {
  const plate = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<number>(session);
  const moved = useRef(false);
  useWrites(plate, ".plate__text", (text) => {
    // Before ScrollAssembly has written anything, the minutes stay at the session.
    if (moved.current || reduced() || !text.dataset.asmState) return;
    const a = text.dataset.asmState === "whole" ? 1 : Number(text.style.getPropertyValue("--a") || 0);
    setFocus(Math.round(focusRange.min + (session - focusRange.min) * clamp01((a - 0.25) / 0.65)));
  });
  const move = (minutes: number) => {
    moved.current = true;
    setFocus(minutes);
  };
  return (
    <FocusContext value={{ focus, move }}>
      <article ref={plate} className={className} id={id}>
        {children}
      </article>
    </FocusContext>
  );
}

/** The dial in the picture, at the plate's minutes. */
export function FlowtimeDial() {
  const focus = useContext(FocusContext)?.focus ?? session;
  return <FocusDial focus={focus} rest={breakMinutes(focus)} most={focusRange.max} />;
}

/** How long you focused: a native range for the minutes, with the focus and the break it earns written beside it. */
export function FocusSlider({ style }: { style: CSSProperties }) {
  const state = useContext(FocusContext);
  const id = useId();
  const focus = state?.focus ?? session;
  const rest = breakMinutes(focus);
  const fill = ((focus - focusRange.min) / (focusRange.max - focusRange.min)) * 100;
  return (
    <div className="flow" style={style}>
      <label className="flow__label" htmlFor={id}>
        {flowCopy.slider}
      </label>
      <input
        id={id}
        className="flow__range"
        type="range"
        min={focusRange.min}
        max={focusRange.max}
        step={1}
        value={focus}
        aria-valuetext={flowCopy.valueText(focus, rest)}
        onChange={(event) => state?.move(Number(event.currentTarget.value))}
        style={{ "--fill": `${fill.toFixed(1)}%` } as CSSProperties}
      />
      <div className="flow__out">
        <p>
          <span>{flowCopy.focus}</span> <b>{flowCopy.minutes(focus)}</b>
        </p>
        <p>
          <span>{flowCopy.break}</span> <b>{flowCopy.minutes(rest)}</b>
        </p>
      </div>
    </div>
  );
}
