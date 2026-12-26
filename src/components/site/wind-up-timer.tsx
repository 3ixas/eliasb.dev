"use client";

import { timerArt } from "@/components/site/timer-layers";
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import { left, limits, RING_MS, untilNext, within, type Timer } from "@/components/site/timer-state";
import { buildTimer } from "@/components/site/wind-up-timer-build";
import { breakMinutes, flowtimeBreakCopy as copy } from "@/content/stretch/flowtime-break";

/** A minute is four degrees round the face, and round the knob. */
const DEGREES = 4;
/** A press that moves less than this, in px, is a press: it turns the timer over, and winds nothing. */
const PRESS = 5;
/** Nearer the middle than this, in px, a pointer has no direction to turn it by. */
const DEAD = 6;
/** The knob's share of the dial, across: inside it the knob is turned, outside it the dial is. */
const KNOB = 52 / 147;
const KEYS: Record<string, (minutes: number, stops: { min: number; max: number }) => number> = {
  ArrowRight: (m) => m + 1,
  ArrowUp: (m) => m + 1,
  ArrowLeft: (m) => m - 1,
  ArrowDown: (m) => m - 1,
  PageUp: (m) => m + 10,
  PageDown: (m) => m - 10,
  Home: (_, { min }) => min,
  End: (_, { max }) => max,
};
/** Where the ratchet holds the face: a little slow to leave each whole minute and quick to the next, which is the click. */
const ratchet = (minutes: number) => minutes - Math.sin(minutes * 2 * Math.PI) * 0.12;
/** Past its place and back, once. */
const settle = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The hand, kicked to one side and then the other by the escapement, a second apart. */
const BEAT: Keyframe[] = [
  { rotate: "-1.3deg", offset: 0, easing: "cubic-bezier(.2,.7,.3,1)" },
  { rotate: "1.9deg", offset: 0.045, easing: "ease-in-out" },
  { rotate: "1.3deg", offset: 0.09 },
  { rotate: "1.3deg", offset: 0.5, easing: "cubic-bezier(.2,.7,.3,1)" },
  { rotate: "-1.9deg", offset: 0.545, easing: "ease-in-out" },
  { rotate: "-1.3deg", offset: 0.59 },
  { rotate: "-1.3deg", offset: 1 },
];
/** The bell's shake, on its foot: quick, and dying away. */
const SHAKE: Keyframe[] = Array.from({ length: 29 }, (_, k) => {
  const fall = (1 - k / 28) ** 1.6;
  const side = k % 2 ? 1 : -1;
  return { transform: k === 28 ? "none" : `translate(${(side * 2.6 * fall).toFixed(2)}px, ${(k % 4 < 2 ? -1 : 0.4) * fall}px) rotate(${(side * 1.5 * fall).toFixed(2)}deg)` };
});

/**
 * Flowtime's wind-up timer (calm climb, crafted objects): the visitor winds it and it runs. Its knob turns clockwise for
 * more, and its dial goes wherever the finger on it goes; the arrow keys wind it too, and it is let go when the hand is.
 * Running, the dial creeps back under a hand that beats each second; at nought the bell shakes it once. A finger that
 * sets off up or down scrolls the page instead, and a press that turns nothing is the picture's, which turns over.
 *
 * The drawing is the server's (timer-layers.tsx) and its build the assembly engine's (wind-up-timer-build.ts). What
 * turns is set on the four things that turn, never on the timer, so a minute wound restyles four elements.
 */
export function WindUpTimer({ timer, wind, release, grab }: { timer: Timer; wind: (minutes: number) => void; release: () => void; grab: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const build = useRef<Assembly | null>(null);
  const held = useRef<{ x: number; y: number; fromX: number; fromY: number; angle: number; minutes: number; way: 1 | -1; winding: boolean; middle: boolean; lastX: number } | null>(null);
  const turned = useRef(false);
  const shown = useRef(timer.minutes);
  const show = useRef<(minutes: number, earns: number) => void>(() => {});
  const { kind, phase } = timer;
  const earns = kind === "focus" ? breakMinutes(timer.focus) : 0;

  // The build, on the assembly engine: only while the variant shows.
  useEffect(() => {
    const timerBox = box.current;
    const row = timerBox?.closest<HTMLElement>("[data-engine]");
    if (!timerBox || !row) return;
    const laid = buildTimer(row, timerBox, (progress) => {
      // How far the build is, read off its own animations whenever the scroll rests, on an element with nothing in it.
      mark.current?.style.setProperty("--a", progress.toFixed(3));
    });
    build.current = laid;
    return () => {
      build.current = null;
      laid.stop();
    };
  }, []);

  useEffect(() => {
    const find = <T extends Element>(name: string) => box.current!.querySelector<T & ElementCSSInlineStyle>(name)!;
    const face = find('[data-turns="face"]');
    const knob = find('[data-turns="knob"]');
    const minutesArc = find('[data-arc="minutes"]');
    const breakArc = find('[data-arc="break"]');
    show.current = (minutes, rest) => {
      shown.current = minutes;
      face.style.rotate = `${(minutes * -DEGREES).toFixed(3)}deg`;
      knob.style.rotate = `${(minutes * DEGREES).toFixed(3)}deg`;
      minutesArc.style.strokeDasharray = `${Math.max(0, minutes).toFixed(3)} 400`;
      // Painted from the hand on, so it goes round past nought when the focus is long.
      breakArc.style.strokeDasharray = `${rest} 400`;
      breakArc.style.rotate = `${(minutes * DEGREES - 90).toFixed(3)}deg`;
    };
  }, []);

  // The face goes to the timer's minutes: with a little give when it is set, then a second at a time while it runs.
  useEffect(() => {
    const timerBox = box.current;
    if (!timerBox || held.current?.winding) return;
    let frame = 0;
    let beat = 0;
    const goes = (done: () => void) => {
      const from = shown.current;
      const to = left(timer, Date.now());
      const far = Math.abs(to - from);
      if (far < 0.02 || stillness()) {
        show.current(to, earns);
        return done();
      }
      const span = Math.min(900, 170 + far * 26);
      let start = -1;
      const step = (at: number) => {
        if (start < 0) start = at;
        const t = Math.min(1, (at - start) / span);
        show.current(from + (to - from) * settle(t), earns);
        if (t < 1) frame = requestAnimationFrame(step);
        else done();
      };
      frame = requestAnimationFrame(step);
    };
    if (phase !== "running") {
      goes(() => {});
      return () => cancelAnimationFrame(frame);
    }
    const hand = timerBox.querySelector<HTMLElement>("[data-beats]");
    const beats = !stillness() && hand ? hand.animate(BEAT, { duration: 2000, iterations: Infinity }) : null;
    // Its kicks fall as the dial moves on.
    if (beats) beats.currentTime = 1000 - (untilNext(timer, Date.now()) ?? 0);
    const creep = () => {
      show.current(left(timer, Date.now()), earns);
      beat = window.setTimeout(creep, untilNext(timer, Date.now()) ?? 1000);
    };
    goes(() => {});
    // It keeps time by the clock, so out of sight it draws nothing, and on sight it is where it should be.
    const seen = new IntersectionObserver(([entry]) => {
      window.clearTimeout(beat);
      if (!entry.isIntersecting) return beats?.pause();
      beats?.play();
      beat = window.setTimeout(creep, untilNext(timer, Date.now()) ?? 1000);
    });
    seen.observe(timerBox);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(beat);
      seen.disconnect();
      beats?.cancel();
    };
  }, [timer, phase, earns]);

  useEffect(() => {
    if (phase !== "ringing" || stillness()) return;
    const shaken = box.current?.querySelector<HTMLElement>("[data-shakes]")?.animate(SHAKE, { duration: RING_MS * 0.8 });
    return () => shaken?.cancel();
  }, [phase]);

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    turned.current = false;
    if (event.button !== 0) return;
    const { left: edge, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = edge + width / 2;
    const y = top + height / 2;
    const onKnob = Math.hypot(event.clientX - x, event.clientY - y) < (width / 2) * KNOB;
    held.current = {
      x,
      y,
      fromX: event.clientX,
      fromY: event.clientY,
      angle: Math.atan2(event.clientY - y, event.clientX - x),
      minutes: shown.current,
      way: onKnob ? 1 : -1,
      winding: false,
      middle: false,
      lastX: event.clientX,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const turn = (event: PointerEvent<HTMLDivElement>) => {
    const grip = held.current;
    if (!grip) return;
    if (!grip.winding) {
      const across = Math.abs(event.clientX - grip.fromX);
      const down = Math.abs(event.clientY - grip.fromY);
      if (Math.hypot(across, down) < PRESS) return;
      // A finger that sets off up or down has the page (touch-action: pan-y); its first move still comes here.
      if (event.pointerType !== "mouse" && down >= across) {
        held.current = null;
        turned.current = true;
        return;
      }
      grip.winding = true;
      turned.current = true;
      grab();
      build.current?.hold();
      event.currentTarget.setAttribute("data-held", "");
    }
    const dx = event.clientX - grip.x;
    const dy = event.clientY - grip.y;
    const angle = Math.atan2(dy, dx);
    // Across the very middle an angle means nothing, so there a drag to the right winds as one over the top would.
    const by = Math.hypot(dx, dy) < DEAD || grip.middle ? (event.clientX - grip.lastX) / DEAD : Math.atan2(Math.sin(angle - grip.angle), Math.cos(angle - grip.angle));
    grip.middle = Math.hypot(dx, dy) < DEAD;
    grip.lastX = event.clientX;
    grip.angle = angle;
    // At either stop there is no slack: turning back answers at once.
    grip.minutes = within(kind, grip.minutes + (grip.way * by * 180) / Math.PI / DEGREES);
    const whole = Math.round(grip.minutes);
    show.current(ratchet(grip.minutes), kind === "focus" ? breakMinutes(whole) : 0);
    if (phase !== "winding" || whole !== timer.minutes) wind(whole);
  };
  const drop = (event: PointerEvent<HTMLDivElement>) => {
    const grip = held.current;
    held.current = null;
    event.currentTarget.removeAttribute("data-held");
    if (!grip?.winding) return;
    build.current?.letGo();
    release();
  };
  // A drag ends in a click, which is not a press.
  const press = (event: MouseEvent) => {
    if (turned.current) event.stopPropagation();
    turned.current = false;
  };
  const nudge = (event: KeyboardEvent) => {
    const to = KEYS[event.key];
    if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    wind(to(phase === "winding" ? timer.minutes : Math.ceil(left(timer, Date.now())), limits[kind]));
  };

  return (
    <div ref={box} className="wt wt--front" data-kind={kind} data-phase={phase}>
      <div aria-hidden="true">{timerArt}</div>
      <div
        className="wt__grip"
        role="slider"
        tabIndex={0}
        aria-label={copy[kind]}
        aria-valuemin={limits[kind].min}
        aria-valuemax={limits[kind].max}
        aria-valuenow={timer.minutes}
        aria-valuetext={kind === "focus" ? copy.valueText(timer.minutes, earns) : copy.minutes(timer.minutes)}
        onPointerDown={hold}
        onPointerMove={turn}
        onPointerUp={drop}
        onPointerCancel={drop}
        onClick={press}
        onKeyDown={nudge}
      />
      <span ref={mark} hidden data-asm="engine" />
    </div>
  );
}
