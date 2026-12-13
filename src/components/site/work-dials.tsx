"use client";

import { useSyncExternalStore, type CSSProperties } from "react";

/*
 * The dials beside the homepage's pictures (DESIGN.md "Figures"; Take D 4 and 5): a clock a tick a minute, a stopwatch
 * a tick every 10 ms, an iris of a hundred ticks, the trial lens, and Flowtime's dial a tick a minute. Their ticks are drawn once the page is up: a few hundred lines,
 * each with its own coordinates, would otherwise travel twice on the first load (in the HTML and in the page's data)
 * for drawings that are hidden from assistive technology and named by their blocks' descriptions. The dial's face and
 * box are there from the first frame, so nothing moves when the ticks arrive.
 */

/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};
/** False on the server and while hydrating, then true. */
const useDrawn = () => useSyncExternalStore(never, () => true, () => false);

type Tick = { angle: number; from: number; to: number; className?: string; at?: number };

/** A tick on a dial about (cx, cy): `angle` in radians from twelve o'clock, from radius `from` out to `to`. */
function Ticks({ cx, cy, ticks }: { cx: number; cy: number; ticks: readonly Tick[] }) {
  return ticks.map(({ angle, from, to, className, at }, index) => {
    const sin = Math.sin(angle);
    const cos = -Math.cos(angle);
    return (
      <line
        key={index}
        x1={(cx + sin * from).toFixed(2)}
        y1={(cy + cos * from).toFixed(2)}
        x2={(cx + sin * to).toFixed(2)}
        y2={(cy + cos * to).toFixed(2)}
        className={className}
        style={at === undefined ? undefined : ({ "--k": at } as CSSProperties)}
      />
    );
  });
}

/** A clock a tick a minute: the minutes it took certainly full length, the uncertain ones (`least` to `most`) short. */
export function Clock({ least, most }: { least: number; most: number }) {
  const drawn = useDrawn();
  const ticks = Array.from({ length: 60 }, (_, minute): Tick => {
    const angle = ((minute + 0.5) * Math.PI) / 30;
    const fifth = minute % 5 === 4;
    if (minute < least) return { angle, from: fifth ? 17 : 19.5, to: 26.5, className: "is-on", at: minute };
    if (minute < most) return { angle, from: 22.5, to: 26.5, className: "is-on", at: minute };
    return { angle, from: fifth ? 23 : 25, to: 26.5 };
  });
  return (
    <svg className="clock" viewBox="0 0 64 64" style={{ "--n": most } as CSSProperties} aria-hidden="true" focusable="false">
      <circle className="clock__face" cx="32" cy="32" r="30" />
      {drawn && <Ticks cx={32} cy={32} ticks={ticks} />}
      <circle className="clock__pin" cx="32" cy="32" r="2.2" />
    </svg>
  );
}

/** A stopwatch lap of 600 ms, a tick every 10 ms: the ticks `ms` took lit, the hand where it stopped. */
export function Lap({ ms }: { ms: number }) {
  const drawn = useDrawn();
  const lit = ms / 10;
  const ticks = Array.from({ length: 60 }, (_, tick): Tick => ({
    angle: ((tick + 0.5) * Math.PI) / 30,
    from: tick % 10 === 9 ? 18 : 21,
    to: 26.5,
    className: tick < lit ? "is-on" : undefined,
    at: tick < lit ? tick : undefined,
  }));
  return (
    <svg className="lap" viewBox="0 0 64 64" style={{ "--n": lit } as CSSProperties} aria-hidden="true" focusable="false">
      <circle className="clock__face" cx="32" cy="32" r="30" />
      {drawn && <Ticks cx={32} cy={32} ticks={ticks} />}
      <line className="lap__hand" x1="32" y1="32" x2="32" y2="12" />
      <circle className="clock__pin" cx="32" cy="32" r="2.2" />
    </svg>
  );
}

/** A pass rate as an iris of a hundred ticks: `was` passing before, up to `now` after, the gain longer. */
export function Iris({ was, now }: { was: number; now: number }) {
  const drawn = useDrawn();
  const ticks = Array.from({ length: 100 }, (_, tick): Tick => ({
    angle: ((tick + 0.5) * Math.PI) / 50,
    from: tick < now ? 36 : 44,
    to: 54,
    className: tick < was ? "is-was" : tick < now ? "is-gain" : undefined,
    at: tick < now ? tick : undefined,
  }));
  return (
    <svg className="iris" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      {drawn && <Ticks cx={60} cy={60} ticks={ticks} />}
      <circle className="iris__pupil" cx="60" cy="60" r="20" />
      <circle className="iris__glint" cx="53" cy="53" r="4" />
    </svg>
  );
}

/** A trial lens: its rim and ring, a tick every 7.5°, a tab to hold it by. */
export function Lens() {
  const drawn = useDrawn();
  const ticks = Array.from({ length: 48 }, (_, tick): Tick => ({ angle: (tick * Math.PI) / 24, from: tick % 4 ? 31.5 : 29, to: 33.5 }));
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <rect className="opt-lens__tab" x="44" y="84" width="12" height="15" rx="3" />
      <circle className="opt-lens__glass" cx="50" cy="50" r="36" />
      <circle className="opt-lens__rim" cx="50" cy="50" r="38" />
      <circle className="opt-lens__ring" cx="50" cy="50" r="38" />
      <g className="opt-lens__ticks">
        {drawn && <Ticks cx={50} cy={50} ticks={ticks} />}
      </g>
      <path className="opt-lens__shine" d="M28 38a25 25 0 0 1 16-14" />
    </svg>
  );
}

/**
 * Flowtime's dial, a tick a minute round to the slider's top (`most`): the focus counted up from twelve, then the break
 * it earns, with the hand at the focus. Its ticks follow the slider, so they are drawn as it moves; the face, hand and
 * hub are there from the first frame.
 */
export function FocusDial({ focus, rest, most }: { focus: number; rest: number; most: number }) {
  const drawn = useDrawn();
  const ticks = Array.from({ length: most }, (_, minute): Tick => ({
    angle: ((minute + 0.5) * 2 * Math.PI) / most,
    from: minute % 5 === 4 ? 52 : 57,
    to: 66,
    className: minute < focus ? "is-f" : minute < focus + rest ? "is-b" : undefined,
  }));
  return (
    <svg className="dial" viewBox="0 0 160 160" style={{ "--turn": `${((focus / most) * 360).toFixed(1)}deg` } as CSSProperties} aria-hidden="true" focusable="false">
      <circle className="dial__face" cx="80" cy="80" r="76" />
      {drawn && <Ticks cx={80} cy={80} ticks={ticks} />}
      <line className="dial__hand" x1="80" y1="80" x2="80" y2="30" />
      <circle className="dial__hub" cx="80" cy="80" r="5" />
    </svg>
  );
}
