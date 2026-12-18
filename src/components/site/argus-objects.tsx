"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useArgusPrices, type ArgusTick } from "@/components/site/argus-prices";
import { argusEvents, argusPositions, argusProvenanceCopy as copy, ageText, formatUsd, isStale, pricedAt, priceText, sumParts, sumText, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * Argus Risk's case study under the calm variant (calm climb, board 8, run 42): the decisions' objects and the four
 * services of How it's built, drawn whole on the server with Argus's own positions, steps and sums
 * (argus-provenance.ts). The scroll lays each from --a, which the page's assembly writes both ways
 * (`data-asm="picture"`); without script or with reduced motion --a is not written and each rests finished. Their code
 * comes as they approach (argus-deferred.tsx). Styles in argus-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const illustrative = `${thingsPictures.argus.mark}.`;

/* ---- Every change is an event: the price ticks on a paper tape off its roll, and a brass head that replays them ---- */

const EVENTS = argusEvents(12);
const OPENING = argusPositions.map(unrealisedUsd);
const HALF = EVENTS.length / 2;

/**
 * The tape of twelve price ticks; the head at an event shows every position's unrealised P&L as it stood after it. Until
 * it is moved, the head rests at the tape's start, the positions as the tags above show them, and the scroll brings it
 * there off the roll; the readouts are the head's at every step.
 */
export function EventTape({ name }: { /** The range's name: the decision's own words. */ name: string }) {
  const [at, setAt] = useState<number | null>(null);
  const shown = at ?? 0;
  const values = shown === 0 ? OPENING : EVENTS[shown - 1].values;
  const said = (k: number) => (k === 0 ? `${argusPositions.map(pricedAt).join(", ")}` : `${k}: ${pricedAt(EVENTS[k - 1])}`);
  return (
    <div className="atp__obj" data-own={at === null ? undefined : ""}>
      <dl className="atp__read" aria-live="polite">
        {argusPositions.map(({ symbol }, index) => (
          <div key={symbol}>
            <dt>{symbol}</dt>
            <dd>{formatUsd(values[index])}</dd>
          </div>
        ))}
      </dl>
      <div className="atp__desk">
        <span className="atp__roll" aria-hidden="true" />
        <ol className="atp__tape" aria-hidden="true">
          {EVENTS.map((event) => (
            <li key={event.n} className="atp__ev" style={style({ "--i": event.n - 1 })}>
              {event.symbol}
              <em>{event.price.toFixed(2)}</em>
            </li>
          ))}
        </ol>
        <div className="atp__track" aria-hidden="true">
          {/* On a phone the tape is two lines of six: the head runs along the first, then the second. */}
          <span className="atp__head" style={style({ "--v": shown / EVENTS.length, "--pv": (shown > HALF ? shown - HALF : shown) / HALF, "--pr": shown > HALF ? 1 : 0 })}>
            <i />
          </span>
        </div>
        <input
          className="atp__range"
          type="range"
          min={0}
          max={EVENTS.length}
          step={1}
          value={shown}
          aria-label={name}
          aria-valuetext={said(shown)}
          onChange={(event) => setAt(Number(event.target.value))}
        />
      </div>
      <p className="atp__cap">
        {copy.label}. {illustrative}
      </p>
    </div>
  );
}

/* ---- Freshness sits next to the value: TTE.PA's tag turned over, its age beside its value, stamped Stale past 5 seconds ---- */

const FRESH = "TTE.PA";

/** TTE.PA's tag: the value, the price it came from and that price's age. New event brings it a new price at 0 s. */
export function FreshTag() {
  const box = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const { ticks, newEvent } = useArgusPrices(box, FRESH);
  const tick = ticks.find(({ symbol }) => symbol === FRESH) as ArgusTick;
  const [said, setSaid] = useState("");
  const stale = isStale(tick.age);
  const bring = () => {
    const next = newEvent(FRESH);
    setSaid(copy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    swing.current?.animate([{ rotate: "0deg" }, { rotate: "-9deg", offset: 0.35 }, { rotate: "5deg", offset: 0.7 }, { rotate: "-2deg", offset: 0.88 }, { rotate: "0deg" }], { duration: 1300, easing: "ease-in-out" });
  };
  return (
    <div ref={box} className="afr__obj">
      <span className="afr__hook" aria-hidden="true" />
      <div ref={swing} className="afr__swing">
        <span className="afr__string" aria-hidden="true" />
        {/* The tag's back, turned to its age: the value and the age it stands on, side by side at one size. */}
        <div className="afr__tag">
          <span className="afr__eye" aria-hidden="true" />
          <p className="afr__band">{tick.symbol}</p>
          <div className="afr__pair">
            <p className="afr__cell">
              <span className="afr__lab">{copy.label}</span>
              <span className="afr__val">{formatUsd(unrealisedUsd(tick))}</span>
            </p>
            <p className="afr__cell afr__cell--age">
              <span className="afr__lab">{copy.age}</span>
              <span className="afr__val">{ageText(tick.age)}</span>
              <span className="afr__stamp" data-on={stale ? "" : undefined} aria-hidden={!stale}>
                {copy.stale}
              </span>
            </p>
          </div>
          <p className="afr__line">
            <span>{copy.from}</span>
            <b>{priceText(tick)}</b>
          </p>
          <p className="afr__topic">{copy.topic}</p>
        </div>
      </div>
      <button type="button" className="afr__key" onClick={bring}>
        {copy.newEvent}
      </button>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}

/* ---- The maths is plain functions: an adding-machine tape, each position's sum on it ---- */

/** Each position's unrealised P&L worked as Argus works it, two lines a position, the same every time. */
export function AddingTape() {
  return (
    <div className="asm__obj">
      <div className="asm__wrap">
        <div className="asm__tape" role="img" aria-label={`${argusPositions.map((position) => `${position.symbol}: ${sumText(position)}`).join("; ")}. ${illustrative}`}>
          {argusPositions.map((position, index) => {
            const { quantity, price, cost, rate, value } = sumParts(position);
            return (
              <div key={position.symbol} className="asm__block" style={style({ "--i": index })}>
                <p className="asm__sym">{position.symbol}</p>
                <p className="asm__line">
                  {quantity} × ({price} − {cost}) × {rate}
                </p>
                <p className="asm__eq">
                  <span>=</span>
                  <span>{value}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---- Check the answer: history replayed beside the live state, ticked off in pencil where they agree ---- */

/** The reconciliation sheet: each position from history and from the live state, the same, and a pencil tick. */
export function ReconSheet({ history, live }: { /** The two columns, in the decision's own words. */ history: string; live: string }) {
  return (
    <div className="arn__obj">
      <div className="arn__sheet" role="img" aria-label={`${argusPositions.map((position) => `${position.symbol}: ${formatUsd(unrealisedUsd(position))}, ${formatUsd(unrealisedUsd(position))}`).join("; ")}. ${illustrative}`}>
        <div className="arn__row arn__head" aria-hidden="true">
          <span />
          <span>{history}</span>
          <span>{live}</span>
          <span />
        </div>
        {argusPositions.map((position, index) => (
          <div key={position.symbol} className="arn__row" aria-hidden="true" style={style({ "--i": index })}>
            <span>{position.symbol}</span>
            <span>{formatUsd(unrealisedUsd(position))}</span>
            <span>{formatUsd(unrealisedUsd(position))}</span>
            <svg className="arn__tick" viewBox="0 0 26 22" focusable="false">
              <path d="M3 12l6.5 6.5L23 3" pathLength={1} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Four services and a stream: four steel plates, two piping into the stream, one reading it, passing on to the last ---- */

const upper = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
/** Where the four plates, the three pipes and Kafka's band lie: wide across a desk, or tall down a phone. */
type Layout = { box: string; at: readonly (readonly [number, number])[]; pipes: readonly string[]; kafka: readonly [number, number] };
const WIDE: Layout = {
  box: "0 0 640 300",
  at: [
    [20, 30],
    [20, 190],
    [320, 110],
    [500, 110],
  ],
  pipes: ["M150 70C230 70 230 150 320 150", "M150 230C230 230 230 150 320 150", "M450 150L500 150"],
  kafka: [190, 135],
};
const TALL: Layout = {
  box: "0 0 360 470",
  at: [
    [20, 20],
    [210, 20],
    [115, 250],
    [115, 380],
  ],
  pipes: ["M85 100C85 180 180 170 180 250", "M275 100C275 180 180 170 180 250", "M180 330L180 380"],
  kafka: [142, 170],
};

/** One drawing of the four services, the stream and the pulses, as `layout` lays them. */
function Plates({ layout, names, stream, kind }: { layout: Layout; names: readonly string[]; stream: string; kind: string }) {
  const [kx, ky] = layout.kafka;
  return (
    <svg className={`asr__svg asr__svg--${kind}`} viewBox={layout.box} aria-hidden="true" focusable="false">
      <g className="asr__pipes" fill="none" strokeLinecap="round">
        {layout.pipes.map((d) => (
          <g key={d}>
            <path className="asr__shadow" d={d} pathLength={1} transform="translate(4 7)" />
            <path className="asr__pipe" d={d} pathLength={1} stroke="url(#asr-pipe)" />
          </g>
        ))}
      </g>
      <g className="asr__kafka">
        <rect x={kx} y={ky} width="76" height="30" rx="3" />
        <text x={kx + 38} y={ky + 20} textAnchor="middle">
          {stream}
        </text>
      </g>
      {layout.pipes.map((d, i) => (
        <circle key={d} className="asr__pulse" r="5" style={style({ offsetPath: `path("${d}")`, "--d": `${-i * 0.15}s` })} />
      ))}
      {layout.at.map(([x, y], i) => (
        <g key={i} className="asr__plate" style={style({ "--i": i })}>
          <rect x={x} y={y} width="130" height="80" rx="8" fill="url(#asr-plate)" stroke="#8e9399" />
          {[
            [9, 9],
            [121, 9],
            [9, 71],
            [121, 71],
          ].map(([a, b]) => (
            <circle key={`${a}-${b}`} cx={x + a} cy={y + b} r="3.6" fill="url(#asr-dome)" stroke="#666" strokeWidth=".4" />
          ))}
          <text x={x + 65} y={y + 46} textAnchor="middle" className="asr__name">
            {upper(names[i])}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The four services bolted to the ground, joined by the stream; a brass pulse runs each pipe once a second. */
export function ServicePlates({ label, names, stream }: { label: string; /** The four, by the paragraph's own words. */ names: readonly string[]; stream: string }) {
  return (
    <div className="asr__obj" role="img" aria-label={label}>
      <svg className="asr__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="asr-pipe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9ea3a8" />
            <stop offset=".3" stopColor="#f4f5f6" />
            <stop offset=".6" stopColor="#c9ccd0" />
            <stop offset="1" stopColor="#7f8086" />
          </linearGradient>
          <linearGradient id="asr-plate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f5f6" />
            <stop offset=".45" stopColor="#d4d7db" />
            <stop offset="1" stopColor="#a9adb3" />
          </linearGradient>
          <radialGradient id="asr-dome" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".55" stopColor="#b9bcc1" />
            <stop offset="1" stopColor="#6d7177" />
          </radialGradient>
        </defs>
      </svg>
      <Plates layout={WIDE} names={names} stream={stream} kind="wide" />
      <Plates layout={TALL} names={names} stream={stream} kind="tall" />
    </div>
  );
}
