"use client";

import type { CSSProperties } from "react";
import { Repeat } from "@/components/site/work-figures";
import { thingsPictures } from "@/content/stretch/things-pictures";
import { workPictures } from "@/content/stretch/work-pictures";
import "@/app/work-backs.css";
import "@/app/things-backs.css";

/*
 * The homepage pictures' drawn backs (DESIGN.md "Pictures"; Take D 4 for Work, Take D 5 for Things I make), and what
 * happens in the picture as it turns: each picture's back as the Take D prototype draws it. This module and work-backs.css are their own chunk, loaded once the page is up
 * (drawn.tsx), so the drawings stay off the homepage's first load.
 */

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const { bnp, joveen, optegra } = workPictures;

/** The chip's turn: the engine's projects, each turning over in turn, outward from the chip. */
function FlipCells() {
  return (
    <div className="flip-cells" aria-hidden="true">
      <Repeat
        count={70}
        kind={(index) => {
          const row = Math.floor(index / 14);
          const column = index % 14;
          const d = Math.hypot((13 - column) / 13, ((4 - row) / 4) * 0.45) / Math.hypot(1, 0.45);
          return { style: { "--d": d.toFixed(3) } as CSSProperties };
        }}
      />
    </div>
  );
}

function BnpBack() {
  const { back } = bnp;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-bnp" role="img" aria-label={back.description}>
        <ol className="ud-bnp__phases" aria-hidden="true">
          {back.phases.map((phase, index) => (
            <li key={phase} style={order(index)}>
              {phase}
            </li>
          ))}
        </ol>
        <span className="ud-bnp__token" aria-hidden="true" />
        <div className="ud-bnp__engine" aria-hidden="true">
          <Repeat count={70} kind={(index) => (index === 27 ? { className: "is-lit" } : undefined)} />
        </div>
      </div>
      <Labels labels={back.labels} />
    </>
  );
}

function Labels({ labels }: { labels: readonly (readonly [string, string])[] }) {
  return (
    <dl>
      {labels.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function JoveenBack() {
  const { back } = joveen;
  const { ms } = joveen.latency;
  const [react, java, mysql] = back.bands;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-jov" role="img" aria-label={back.description}>
        <div className="ud-jov__band" aria-hidden="true">
          <span>{react}</span>
          <div className="ud-jov__cards">
            <Repeat count={6} />
          </div>
        </div>
        <div className="ud-jov__band" aria-hidden="true">
          <span>{java}</span>
          <div className="ud-jov__mods">
            <Repeat count={8} />
          </div>
        </div>
        <div className="ud-jov__band" aria-hidden="true">
          <span>{mysql}</span>
          <svg className="ud-jov__tree" viewBox="0 0 240 60" preserveAspectRatio="xMidYMid meet" focusable="false">
            <g className="ud-jov__branches">
              <path d="M120 8 L40 30 M120 8 L200 30 M40 30 L16 54 M40 30 L40 54 M40 30 L64 54 M200 30 L176 54 M200 30 L200 54 M200 30 L224 54 M120 30 L94 54 M120 30 L146 54" />
            </g>
            <path className="ud-jov__path" d="M120 8 L120 30 L120 54" />
            <g className="ud-jov__nodes">
              {[
                [120, 8, 4],
                [40, 30, 3.5],
                [120, 30, 3.5],
                [200, 30, 3.5],
                ...[16, 40, 64, 94, 146, 176, 200, 224].map((cx) => [cx, 54, 3]),
              ].map(([cx, cy, r]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
              ))}
            </g>
            <circle className="ud-jov__leaf" cx="120" cy="54" r="4.5" />
          </svg>
        </div>
        <span className="ud-jov__req" aria-hidden="true" />
      </div>
      <div className="ud-lat" aria-hidden="true">
        <span>
          {back.latency.title}
          <em>{back.latency.note}</em>
        </span>
        {/* Played three times slower, each bar to scale against the slower. */}
        {[ms.before, ms.after].map((took) => (
          <i key={took} style={{ "--w": `${((took / ms.before) * 100).toFixed(1)}%`, "--ms": took, "--d": `${(took * 3) / 1000}s` } as CSSProperties}>
            <b />
          </i>
        ))}
      </div>
    </>
  );
}

/** A change drawn to scale against the longer of its two lengths: the old one dashed (--was), the new one filled (--w). */
const bar = ({ from, to }: { from: number; to: number }) => {
  const scale = Math.max(from, to);
  return { "--was": `${((from / scale) * 100).toFixed(2)}%`, "--w": `${((to / scale) * 100).toFixed(2)}%` } as CSSProperties;
};

function OptegraBack() {
  const { back } = optegra;
  const { rate } = optegra.vitals;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-opt" role="img" aria-label={back.description}>
        <div className="ud-opt__grid" aria-hidden="true">
          <Repeat count={100} kind={(index) => (index < rate.before ? { className: "is-was" } : index < rate.after ? { className: "is-gain", style: { "--g": index - rate.before } as CSSProperties } : undefined)} />
        </div>
        <div className="ud-opt__side" aria-hidden="true">
          <p className="ud-opt__pct">
            <b>{back.passing.value}</b>
            <span>{back.passing.label}</span>
          </p>
          {back.changes.map((change) => (
            <div key={change.what} className={`ud-opt__bar ${change.to < change.from ? "ud-opt__bar--down" : "ud-opt__bar--up"}`}>
              <span>{change.what}</span>
              <u style={bar(change)}>
                <i />
                <b>{change.value}</b>
              </u>
            </div>
          ))}
        </div>
      </div>
      <Labels labels={back.labels} />
    </>
  );
}

/* ---- Things I make ---- */

const { threshold, argus, flowtime } = thingsPictures;

function ThresholdBack() {
  const { back } = threshold;
  const [stories, slices, tests] = back.rows;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-thr" role="img" aria-label={back.description}>
        <div className="ud-thr__row" aria-hidden="true">
          <div className="ud-thr__stories">
            <Repeat count={stories.count} />
          </div>
          <span>{stories.label}</span>
        </div>
        <div className="ud-thr__row" aria-hidden="true">
          <div className="ud-thr__day">
            <span className="ud-thr__sun" />
            <div className="ud-thr__slices">
              <Repeat count={slices.count} />
            </div>
          </div>
          <span>{slices.label}</span>
        </div>
        <div className="ud-thr__row" aria-hidden="true">
          <div className="ud-thr__tests">
            <Repeat count={tests.count} />
          </div>
          <span>{tests.label}</span>
        </div>
      </div>
      <Labels labels={back.labels} />
    </>
  );
}

function ArgusBack() {
  const { back } = argus;
  const { sims, pipe, engine, push, dash, store } = back.services;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-arg" role="img" aria-label={back.description}>
        <div className="ud-arg__sims" aria-hidden="true">
          {sims.map((sim) => (
            <span key={sim}>{sim}</span>
          ))}
        </div>
        <div className="ud-arg__pipe" aria-hidden="true">
          <span>{pipe}</span>
          <b>
            <Repeat count={5} />
          </b>
        </div>
        <div className="ud-arg__engine" aria-hidden="true">
          <span>{engine}</span>
        </div>
        <div className="ud-arg__push" aria-hidden="true">
          <span>{push}</span>
          <b>
            <i />
          </b>
        </div>
        <div className="ud-arg__dash" aria-hidden="true">
          <span>{dash}</span>
        </div>
        <div className="ud-arg__pg" aria-hidden="true">
          <span>{store}</span>
        </div>
      </div>
      <Labels labels={back.labels} />
    </>
  );
}

/**
 * One session as a tick a minute: the focus lived (up to the `cut`, the rest of it lost), then the break. Each tick
 * draws in in turn, the lost ones where the cut fell.
 */
function Session({ focus, cut = focus, rest }: { focus: number; cut?: number; rest: number }) {
  return (
    <span className="ud-flo__ticks">
      {Array.from({ length: focus + rest }, (_, minute) => {
        const kind = minute < cut ? "" : minute < focus ? "is-lost" : "is-break";
        const marks = [kind, minute === cut && cut < focus ? "is-cut" : "", minute === focus ? "is-first" : ""].filter(Boolean).join(" ");
        const at = minute < cut ? minute : minute < focus ? cut : cut + (minute - focus);
        return <i key={minute} className={marks || undefined} style={{ "--k": at } as CSSProperties} />;
      })}
    </span>
  );
}

function FlowtimeBack() {
  const { session, back } = flowtime;
  const { pomodoro, flowtime: flow } = back;
  return (
    <>
      <p className="under__h">{back.heading}</p>
      <div className="ud ud-flo" role="img" aria-label={back.description}>
        <div className="ud-flo__row ud-flo__row--pom" aria-hidden="true">
          <span>{pomodoro.name}</span>
          <Session focus={session} cut={pomodoro.cut} rest={pomodoro.rest} />
          <b>{pomodoro.line}</b>
        </div>
        <div className="ud-flo__row ud-flo__row--flow" aria-hidden="true">
          <span>{flow.name}</span>
          <Session focus={session} rest={flow.rest} />
          <b>{flow.line}</b>
        </div>
        <p className="ud-flo__note" aria-hidden="true">
          {back.mark}
        </p>
      </div>
      <Labels labels={back.labels} />
    </>
  );
}

/** Each drawn part, by the name a picture asks for it (`<Drawn part="bnp" />`). */
export const drawn = {
  bnp: BnpBack,
  "bnp-turn": FlipCells,
  joveen: JoveenBack,
  optegra: OptegraBack,
  "optegra-turn": () => <span className="lids" aria-hidden="true" />,
  threshold: ThresholdBack,
  argus: ArgusBack,
  flowtime: FlowtimeBack,
};

export type DrawnPart = keyof typeof drawn;
