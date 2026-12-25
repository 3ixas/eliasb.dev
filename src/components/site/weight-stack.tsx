"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { BEAM_DOWN, pinning } from "@/components/site/still-life-build";
import { useWeekday, weekSteps } from "@/components/site/training-week";
import { stackArt as art } from "@/components/site/weight-stack-parts";
import { choose, cord, drag, pinned, release, run, stackAt, stackRests, take, type Stack } from "@/components/site/weight-stack-state";
import { offTheClock } from "@/content/stretch/off-the-clock";

const { days, week, title, dayTitle } = offTheClock.training;

const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What the scene tells the stack: how far its own build is, and to measure itself again. */
export type StackHandle = { arrive: (progress: number) => void; fit: () => void };
/** What the stack tells the scene: a hand is on it, so it is brought whole, or it has come to rest. */
export type StackHand = { hold: () => void; letGo: () => void };

/**
 * Off the clock's weight stack (calm climb): the training week as a cable machine's seven plates, today's with the pin in
 * it. A plate pressed, the pin drawn to it, or the arrow keys choose a day: the pin goes in, the stack goes up from there
 * and comes down, and the words beside it say the day (weight-stack-state.ts). The week is a set of seven days, as it has
 * always been (training-today.tsx). Only the pin drags, so a finger over the plates scrolls the page. The plates come in
 * with the scroll on the scene's engine, which moves `transform`; the lift moves `translate`, on top of it.
 *
 * Until it is live the pin stands where a line of script beside it put it before the first paint (still-life.tsx).
 */
export function WeightStack({
  ref,
  heading,
  hand,
  now,
}: {
  ref: Ref<StackHandle>;
  /** The section's, which on a phone stays over the stack while it is built. */ heading: ReactNode;
  hand: StackHand;
  now?: string;
}) {
  const today = useWeekday(now);
  const [chosen, setChosen] = useState<number | null>(null);
  const [said, setSaid] = useState<number | null>(null);
  /** The last day's words are on their way out, until the pin is nearly at the next. */
  const [turning, setTurning] = useState(false);
  const day = chosen ?? today;
  const ready = day !== null;
  const says = said ?? day;

  const root = useRef<HTMLDivElement>(null);
  const plates = useRef<(HTMLLIElement | null)[]>([]);
  const stack = useRef<Stack | null>(null);
  /** Moves the stack to where this takes it, and shows it until it rests. */
  const go = useRef<(to: (was: Stack) => Stack) => void>(() => {});
  const build = useRef<StackHandle>({ arrive: () => {}, fit: () => {} });
  useImperativeHandle(ref, () => ({ arrive: (progress) => build.current.arrive(progress), fit: () => build.current.fit() }), []);

  // Today, and tomorrow if the page is open past midnight, until a day has been chosen.
  useEffect(() => {
    if (chosen !== null || today === null) return;
    stack.current = stackAt(today);
    build.current.fit();
  }, [today, chosen]);

  useEffect(() => {
    const here = root.current!;
    const all = (name: string) => [...here.querySelectorAll<HTMLElement>(name)];
    const one = <T extends Element>(name: string) => here.querySelector<T>(name)!;
    const faces = all(".stack__plate");
    const tops = all(".stack__top");
    const stems = all(".stack__stem, .stack__head");
    const pin = one<HTMLElement>(".stack__pin");
    const [cast, shank, sheave] = [one("[data-pin='cast']"), one("[data-pin='shank']"), one("[data-sheave]")];
    const runs = [...here.querySelectorAll(".stack__cord path")];

    let alive = true;
    let u = 1;
    let arrived = 1;
    let moving = 0;
    let last = 0;
    let shown = "";
    const show = () => {
      const now = stack.current;
      if (!now) return;
      const { hangs, lift } = pinning(arrived);
      const { up, out, at, lug } = pinned(now, hangs, lift);
      const key = [now.day, up, out, at, u].join();
      stems[0].style.visibility = arrived < BEAM_DOWN ? "hidden" : "";
      if (key === shown) return;
      shown = key;
      const raised = `0 ${(-up * u).toFixed(2)}px`;
      faces.forEach((face, index) => {
        face.style.translate = tops[index].style.translate = index <= now.day ? raised : "none";
      });
      stems.forEach((part) => {
        part.style.translate = raised;
      });
      sheave.setAttribute("transform", `rotate(${((up / 21) * 57.3).toFixed(2)})`);
      pin.style.transform = `translate3d(${(at[0] * u).toFixed(2)}px, ${(at[1] * u).toFixed(2)}px, 0)`;
      shank.setAttribute("transform", `scale(${out.toFixed(3)})`);
      cast.setAttribute("transform", `translate(${(out * 5).toFixed(2)} ${(out * 8).toFixed(2)})`);
      cast.setAttribute("opacity", (1 - out * 0.45).toFixed(2));
      const path = cord(at, lug, hangs);
      runs.forEach((line) => line.setAttribute("d", path));
      here.dataset.live = "";
    };
    const moved = (to: Stack) => {
      const was = stack.current;
      stack.current = to;
      if (was?.says !== to.says) {
        setSaid(to.says);
        setTurning(false);
      }
      show();
    };
    const frame = (time: number) => {
      moving = 0;
      if (!alive || !stack.current) return;
      moved(run(stack.current, last ? Math.min(50, time - last) : 1000 / 60));
      last = time;
      if (!stackRests(stack.current)) moving = requestAnimationFrame(frame);
      else hand.letGo();
    };
    go.current = (to) => {
      if (!stack.current) return;
      hand.hold();
      const next = to(stack.current);
      moved(stillness() && next.move ? stackAt(next.day) : next);
      last = 0;
      if (!moving && stack.current.move) moving = requestAnimationFrame(frame);
      else if (stackRests(stack.current)) hand.letGo();
    };
    build.current = {
      arrive: (progress) => {
        arrived = progress;
        show();
      },
      fit: () => {
        u = here.getBoundingClientRect().width / 372;
        show();
      },
    };
    build.current.fit();
    return () => {
      alive = false;
      cancelAnimationFrame(moving);
    };
  }, [hand]);

  const pick = (index: number, focus = false) => {
    setChosen(index);
    setTurning(index !== says && !stillness());
    if (focus) plates.current[index]?.focus({ preventScroll: true });
    go.current((was) => choose(was, index));
  };
  const key = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    const to = event.key === " " || event.key === "Enter" ? index : weekSteps[event.key]?.(index);
    if (to === undefined) return;
    event.preventDefault();
    pick(to, true);
  };

  /* ---- The pin in the hand ---- */

  const from = useRef<number | null>(null);
  const grip = (event: PointerEvent<HTMLDivElement>) => {
    if (!ready || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    from.current = event.clientY;
    go.current(take);
  };
  const draw = (event: PointerEvent<HTMLDivElement>) => {
    if (from.current === null) return;
    const by = ((event.clientY - from.current) * 372) / root.current!.getBoundingClientRect().width;
    go.current((was) => drag(was, by));
  };
  const drop = () => {
    if (from.current === null) return;
    from.current = null;
    go.current(release);
    const to = stack.current!.day;
    setChosen(to);
    // The keyboard carries on from here, and a pointer sees no ring.
    plates.current[to]?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  };

  return (
    <div className="stack__stay">
      <div className="stack__held">
        {heading}
        <div className="still__workout" data-part="workout">
          <h3 className="still__label">{says === null || says === today ? title : dayTitle(days[says].long)}</h3>
          <p className="still__session" data-session="" data-turning={turning || undefined} suppressHydrationWarning>
            {says === null ? "" : days[says].session}
          </p>
        </div>
        <div ref={root} className="stack" data-day={day ?? undefined} suppressHydrationWarning>
          <div className="stack__base">{art.base}</div>
          <div className="stack__cable" data-part="beam">
            {art.cable}
          </div>
          {art.tops.map((top, index) => (
            <div key={days[index].short} className="stack__top" data-part={`plate-${index}`} style={{ "--day": index } as CSSProperties}>
              {top}
            </div>
          ))}
          <div className="stack__rods">{art.rods}</div>
          <div className="stack__stem" data-part="beam">
            {art.stem}
          </div>
          <div className="stack__head" data-part="beam">
            {art.head}
          </div>
          <ol className="stack__week" aria-label={week} role={ready ? "radiogroup" : undefined}>
            {days.map((each, index) => (
              <li
                key={each.short}
                ref={(element) => {
                  plates.current[index] = element;
                }}
                className="stack__plate"
                data-part={`plate-${index}`}
                style={{ "--day": index } as CSSProperties}
                data-today={today === index ? "" : undefined}
                role={ready ? "radio" : undefined}
                aria-checked={ready ? day === index : undefined}
                tabIndex={ready ? (day === index ? 0 : -1) : undefined}
                onClick={ready ? () => pick(index) : undefined}
                onKeyDown={ready ? (event) => key(event, index) : undefined}
              >
                {art.plates[index]}
                <span className="sr-only">{`${each.long}: ${each.session}`}</span>
              </li>
            ))}
          </ol>
          <div className="stack__beam" data-part="beam">
            {art.beam}
          </div>
          {/* The cord hangs from the top plate, so it and the pin come in with it. */}
          <div className="stack__corded" data-part="plate-0">
            <svg className="stack__cord" viewBox="0 0 372 560" aria-hidden="true" focusable="false">
              <path fill="none" stroke="#0c0906" strokeOpacity=".26" strokeWidth="3.6" transform="translate(3.5 5)" />
              <path fill="none" stroke="#131316" strokeWidth="3.9" strokeLinecap="round" />
              <path fill="none" stroke="#9a9fa8" strokeWidth="1.2" strokeLinecap="round" transform="translate(-.5 -.7)" />
            </svg>
            <div className="stack__pin" onPointerDown={grip} onPointerMove={draw} onPointerUp={drop} onPointerCancel={drop}>
              {art.pin}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
