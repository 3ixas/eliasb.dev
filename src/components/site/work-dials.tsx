"use client";

import { useSyncExternalStore, type CSSProperties } from "react";

/*
 * Flowtime's dial, a tick a minute, as the Résumé draws it. Its ticks are drawn once the page is up: a few hundred lines,
 * each with its own coordinates, would otherwise travel twice on the first load (in the HTML and in the page's data)
 * for a drawing that is hidden from assistive technology. The dial's face and box are there from the first frame, so
 * nothing moves when the ticks arrive.
 */

/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};
/** False on the server and while hydrating, then true. */
const useDrawn = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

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
