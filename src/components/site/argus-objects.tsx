"use client";

import { useState, type CSSProperties } from "react";
import { argusEvents, argusPositions, argusProvenanceCopy as copy, formatUsd, pricedAt, unrealisedUsd } from "@/content/stretch/argus-provenance";
import { thingsPictures } from "@/content/stretch/things-pictures";

/*
 * Argus Risk's case study: the tape beside its first decision and the four services of How it's built, drawn whole on the
 * server with Argus's own positions and steps (argus-provenance.ts). Their code comes as they approach
 * (argus-deferred.tsx). Styles in argus-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;
const illustrative = `${thingsPictures.argus.mark}.`;

/* ---- Every change is an event: the price ticks on a paper tape off its roll, and a brass head that replays them ---- */

const EVENTS = argusEvents(12);
const OPENING = argusPositions.map(unrealisedUsd);
const HALF = EVENTS.length / 2;

/**
 * The tape of twelve price ticks; the head at an event shows every position's unrealised P&L as it stood after it. Until
 * it is moved, the head rests at the tape's start, the positions as the tags above show them; the readouts are the head's at every step.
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
            <li key={event.n} className="atp__ev">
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

/* ---- Four services and a stream: four steel plates, two piping into the stream, one reading it, passing on to the last ---- */

const upper = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
/** Where the four plates, the three pipes and Kafka's band lie: wide across a desk, or tall down a phone. */
type Layout = { box: string; at: readonly (readonly [number, number])[]; pipes: readonly string[]; /** The last pipe, which runs level or plumb: it has a gradient of its own, as a box with no height or width takes none. */ straight: string; kafka: readonly [number, number] };
const WIDE: Layout = {
  box: "0 0 640 300",
  at: [
    [20, 30],
    [20, 190],
    [320, 110],
    [500, 110],
  ],
  pipes: ["M150 70C230 70 230 150 320 150", "M150 230C230 230 230 150 320 150", "M450 150L500 150"],
  straight: "M450 150L500 150",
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
  straight: "M180 330L180 380",
  kafka: [142, 170],
};

/** A steel pipe's light, from its top edge to its foot. */
const STEEL = (
  <>
    <stop offset="0" stopColor="#9ea3a8" />
    <stop offset=".3" stopColor="#f4f5f6" />
    <stop offset=".6" stopColor="#c9ccd0" />
    <stop offset="1" stopColor="#7f8086" />
  </>
);

/** One drawing of the four services, the stream and the pulses, as `layout` lays them: a sheet for the pipes and one for each plate, so each comes to its place by itself (object-builds.ts). */
function Plates({ layout, names, stream, kind }: { layout: Layout; names: readonly string[]; stream: string; kind: string }) {
  const [kx, ky] = layout.kafka;
  return (
    <div className={`asr__plan asr__plan--${kind}`} aria-hidden="true">
      <svg className="asr__svg" viewBox={layout.box} focusable="false">
        <g fill="none" strokeLinecap="round">
          {layout.pipes.map((d) => (
            <g key={d}>
              <path className="asr__shadow" d={d} pathLength={1} transform="translate(4 7)" />
              <path className="asr__pipe" d={d} pathLength={1} stroke={`url(#${d === layout.straight ? `asr-pipe-${kind}` : "asr-pipe"})`} />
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
      </svg>
      {layout.at.map(([x, y], i) => (
        <svg key={i} className="asr__svg asr__svg--plate" viewBox={layout.box} focusable="false">
          <g className="asr__plate">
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
        </svg>
      ))}
    </div>
  );
}

/** The four services bolted to the ground, joined by the stream; a brass pulse runs each pipe once a second. */
export function ServicePlates({ label, names, stream }: { label: string; /** The four, by the paragraph's own words. */ names: readonly string[]; stream: string }) {
  return (
    <div className="asr__obj" role="img" aria-label={label}>
      <svg className="asr__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="asr-pipe" x1="0" y1="0" x2="0" y2="1">
            {STEEL}
          </linearGradient>
          <linearGradient id="asr-pipe-wide" gradientUnits="userSpaceOnUse" x1="0" y1="143" x2="0" y2="157">
            {STEEL}
          </linearGradient>
          <linearGradient id="asr-pipe-tall" gradientUnits="userSpaceOnUse" x1="173" y1="0" x2="187" y2="0">
            {STEEL}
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
