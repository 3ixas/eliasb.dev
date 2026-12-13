"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Turnable } from "@/components/parts/turnable";
import { usePictureCommands, useRing } from "@/components/site/case-study-picture";
import { useReady } from "@/components/site/story-finds";
import { caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { breakMinutes, flowtimeBreakCopy as copy, focusRange, pomodoro } from "@/content/stretch/flowtime-break";

/*
 * Flowtime's opening picture (Take D 8), from the prototype (stories/final/flowtime.html): the homepage's dial grown,
 * with the slider for how long you focused, and Flowtime's focus and break beside a Pomodoro's, a tick a minute. With
 * motion the timer's sweep brings it in and the focus counts up to 45, the break following; without script, and with
 * reduced motion, it shows 45 from the start. The cup turns it over to the break at each setting Flowtime allows.
 */

const { object, back, sets } = caseStudyPictures.flowtime;
const MAX = focusRange.max;
const ease = (t: number) => 1 - (1 - t) ** 3;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The dial's ticks, a minute each round the face; every fifth is longer. */
const ticks = Array.from({ length: MAX }, (_, minute) => {
  const angle = ((minute + 0.5) * 2 * Math.PI) / MAX;
  const [inner, outer] = [minute % 5 === 4 ? 52 : 57, 66];
  const [x, y] = [Math.sin(angle), -Math.cos(angle)];
  const at = (r: number) => [(80 + x * r).toFixed(2), (80 + y * r).toFixed(2)];
  const [x1, y1] = at(inner);
  const [x2, y2] = at(outer);
  return { x1, y1, x2, y2 };
});

/** A row of a tick a minute, the first `on` lit. */
function Ticks({ on }: { on: number }) {
  return (
    <span className="flo-ticks">
      {Array.from({ length: MAX }, (_, minute) => (
        <i key={minute} data-on={minute < on ? "" : undefined} />
      ))}
    </span>
  );
}

export function FlowtimePicture() {
  const [focus, setFocus] = useState<number>(focusRange.start);
  const [arrival, setArrival] = useState<"waiting" | "sweeping" | "swept">("waiting");
  const [lit, ring] = useRing<"dial">();
  // Without script the slider is held still at the figures the server drew.
  const ready = useReady();
  const field = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const tween = useRef(0);
  const rest = breakMinutes(focus);

  /** Moves the focus to `to` over `ms`, unless the slider has been moved by hand since (`byHand` moves it regardless). */
  const run = (to: number, ms: number, byHand = false) => {
    if (!byHand && moved.current) return;
    cancelAnimationFrame(tween.current);
    if (reduced()) return setFocus(to);
    let from = -1;
    let start = -1;
    const step = (now: number) => {
      if (!byHand && moved.current) return;
      if (start < 0) start = now;
      setFocus((last) => {
        if (from < 0) from = last;
        return Math.round(from + (to - from) * ease(Math.min(1, (now - start) / ms)));
      });
      if (now - start < ms) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  };

  // Arriving: the sweep opens the timer, then the focus counts up from 5 to 45. Until it does, the stylesheet keeps the
  // timer covered once the page's script is running (`data-script`), so the count starts from 5 out of sight.
  useEffect(() => {
    const element = field.current?.closest<HTMLElement>("[data-asm]");
    // Without the entrance the timer is simply there, and stays uncovered if motion is turned back on later.
    if (!element || reduced()) return setArrival("swept");
    setFocus(focusRange.min);
    const timers: number[] = [];
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        setArrival("sweeping");
        timers.push(window.setTimeout(() => run(focusRange.start, 1400), 900));
        timers.push(window.setTimeout(() => setArrival("swept"), 1300));
      },
      { threshold: 0.35 },
    );
    watcher.observe(element);
    return () => {
      watcher.disconnect();
      timers.forEach(clearTimeout);
      cancelAnimationFrame(tween.current);
    };
    // The arrival runs once; `run` reads only refs and setters.
  }, []);

  usePictureCommands(() => {
    moved.current = true;
    run(sets.session, 700, true);
    ring("dial");
  });

  const fill = ((focus - focusRange.min) / (focusRange.max - focusRange.min)) * 100;

  return (
    <Turnable
      className="case-field case-field--flowtime"
      under="ratios"
      object="cup"
      names={object}
      ms={1100}
      handle={{ "--r": "-8deg" } as CSSProperties}
      front={
        <div ref={field} className="flo-front" data-arrival={arrival}>
          <div className="flo-dialbox" aria-hidden="true" data-lit={lit === "dial" ? "" : undefined}>
            <svg className="flo-dial" viewBox="0 0 160 160" focusable="false" style={{ "--turn": `${(focus / MAX) * 360}deg` } as CSSProperties}>
              <circle className="flo-dial__face" cx="80" cy="80" r="76" />
              {ticks.map((tick, minute) => (
                <line key={minute} {...tick} className={minute < focus ? "is-focus" : minute < focus + rest ? "is-break" : undefined} />
              ))}
              <line className="flo-dial__hand" x1="80" y1="80" x2="80" y2="30" />
              <circle className="flo-dial__hub" cx="80" cy="80" r="5" />
            </svg>
          </div>
          <div className="flo-flow">
            <label className="flo-flow__label" htmlFor="flo-focus">
              {copy.slider}
            </label>
            <input
              id="flo-focus"
              className="flo-flow__range"
              type="range"
              min={focusRange.min}
              max={focusRange.max}
              step={1}
              value={focus}
              disabled={!ready}
              aria-valuetext={copy.valueText(focus, rest)}
              onChange={(event) => {
                moved.current = true;
                cancelAnimationFrame(tween.current);
                setFocus(Number(event.currentTarget.value));
              }}
              style={{ "--fill": `${fill.toFixed(1)}%` } as CSSProperties}
            />
            <div className="flo-flow__set" aria-hidden="true">
              <p className="flo-flow__h">{copy.flowtime}</p>
              <div className="flo-flow__row">
                <span>{copy.focus}</span>
                <b>{copy.minutes(focus)}</b>
                <Ticks on={focus} />
              </div>
              <div className="flo-flow__row" data-break="">
                <span>{copy.break}</span>
                <b>{copy.minutes(rest)}</b>
                <Ticks on={rest} />
              </div>
            </div>
            <div className="flo-flow__set" aria-hidden="true">
              <p className="flo-flow__h">{copy.pomodoro}</p>
              <div className="flo-flow__row">
                <span>{copy.focus}</span>
                <b>{copy.minutes(pomodoro.focus)}</b>
                <Ticks on={pomodoro.focus} />
              </div>
              <div className="flo-flow__row" data-break="">
                <span>{copy.break}</span>
                <b>{copy.minutes(pomodoro.rest)}</b>
                <Ticks on={pomodoro.rest} />
              </div>
            </div>
          </div>
          <div className="flo-sweep" aria-hidden="true" />
        </div>
      }
      back={
        <>
          <p className="under__h">{back.heading}</p>
          <div className="ud flo-ratios" role="img" aria-label={back.description(focus)}>
            {back.ratios.map(([ratio, name]) => {
              const minutes = back.breakAt(focus, ratio);
              return (
                <div key={ratio} className="flo-ratio" data-default={ratio === 5 ? "" : undefined} style={{ "--m": minutes } as CSSProperties} aria-hidden="true">
                  <span className="flo-ratio__k">{name}</span>
                  <span className="flo-ratio__bar">
                    <i />
                  </span>
                  <b>{back.minutes(minutes)}</b>
                </div>
              );
            })}
          </div>
        </>
      }
    />
  );
}
