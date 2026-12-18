"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Steel } from "@/components/site/case-steel";
import { breakSeconds, DEFAULT_BREAK_RATIO, flowtimeBreakCopy as copy, focusRange, pomodoro } from "@/content/stretch/flowtime-break";

/*
 * Flowtime's case study under the calm variant (calm climb, board 8, run 41): the decisions' objects and the card index
 * of How it's built, drawn whole on the server. The scroll lays each from --a, which the page's assembly writes both
 * ways (`data-asm="picture"`); without script or with reduced motion --a is not written and each rests finished. Their
 * code comes as they approach (flowtime-deferred.tsx). Styles in flowtime-objects.css.
 */

const style = (props: Record<string, string | number>) => props as CSSProperties;

/* ---- Time comes from a timestamp: the visitor's arrival, stamped, and the time since worked from it ---- */

const never = () => () => {};
/** When this visit began: the page's own time origin, read in the browser only (the server has no visitor). */
const useArrival = () =>
  useSyncExternalStore(
    never,
    () => Math.round(performance.timeOrigin),
    () => null,
  );
/** Now, to the second, while the page is open. */
const second = (tell: () => void) => {
  const id = window.setInterval(tell, 1000);
  return () => window.clearInterval(id);
};
const useNow = () =>
  useSyncExternalStore(
    second,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null,
  );

const clock = (at: number) => new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
/** "4:07", or "1:04:07" past the hour. */
function since(ms: number) {
  const all = Math.max(0, Math.floor(ms / 1000));
  const [h, m, s] = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
  const two = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** A buff time card: its band, its numbered lines, in and out. */
function Card({ name, stamp, out, total, rows }: { name: string; stamp: string | null; out?: ReactNode; total?: string; rows: number }) {
  return (
    <div className="ft-card" role="img" aria-label={name}>
      <span className="ft-card__notch" />
      <span className="ft-card__band" />
      {Array.from({ length: rows }, (_, line) => (
        <span key={line} className="ft-card__row">
          <span>{line + 1}</span>
          <span>{line === 0 && stamp && <b className="ft-card__ink">{stamp}</b>}</span>
          <span>{line === 0 && out}</span>
        </span>
      ))}
      {total !== undefined && (
        <span className="ft-card__total">
          <b>{total}</b>
        </span>
      )}
    </div>
  );
}

/** The card stamped the moment this visit began; its total is now minus that stamp, so a sleeping tab loses nothing. */
export function TimeCard() {
  const arrival = useArrival();
  const now = useNow();
  const stamp = arrival === null ? null : clock(arrival);
  const total = arrival === null || now === null ? "0:00" : since(now - arrival);
  return (
    <div className="ftc__obj">
      <Card name={stamp ? `${stamp} · ${total}` : total} stamp={stamp} total={total} rows={6} />
    </div>
  );
}

/* ---- The break follows the focus: two steel rules to one scale, the share settable ---- */

const RATIOS = [
  [3, "⅓"],
  [4, "¼"],
  [5, "⅕"],
  [6, "⅙"],
  [7, "⅐"],
  [8, "⅛"],
] as const;
const MOST = focusRange.max;
const MARKS = [0, 30, 60, 90];

/** How long you focused, set by hand; the break it earns by Flowtime's own rule at the share chosen, a fifth by default. */
export function Breaks() {
  const [focus, setFocus] = useState<number>(focusRange.start);
  const [ratio, setRatio] = useState<number>(DEFAULT_BREAK_RATIO);
  const [own, setOwn] = useState(false);
  const rest = breakSeconds(focus * 60, ratio) / 60;
  return (
    <div className="fbk__obj" data-own={own ? "" : undefined}>
      <p className="fbk__big" aria-hidden="true">
        {copy.break} {copy.minutes(rest)}
      </p>
      <div className="fbk__rule">
        <p className="fbk__say">
          <label htmlFor="fbk-focus">{copy.slider}</label>
          <b aria-hidden="true">{copy.minutes(focus)}</b>
        </p>
        <Steel
          max={MOST}
          every={1}
          mid={10}
          marks={MARKS}
          value={focus}
          range={{
            id: "fbk-focus",
            min: focusRange.min,
            step: 1,
            valueText: `${focus} min, ${copy.break} ${copy.minutes(rest)}`,
            onChange: (minutes) => {
              setOwn(true);
              setFocus(minutes);
            },
          }}
        >
          <span className="fbk__pom" style={style({ "--n": pomodoro.focus / MOST })} aria-hidden="true">
            <i>{copy.pomodoro}</i>
          </span>
        </Steel>
      </div>
      <div className="fbk__rule fbk__rule--break">
        <p className="fbk__say">
          <span>{copy.break}</span>
          <b aria-hidden="true">{copy.minutes(rest)}</b>
        </p>
        <Steel max={MOST} every={1} mid={10} marks={MARKS} value={rest}>
          <span className="fbk__pom" style={style({ "--n": pomodoro.rest / MOST })} aria-hidden="true" />
        </Steel>
      </div>
      <div className="case-seg fbk__ratios" role="group" aria-label={copy.break}>
        {RATIOS.map(([share, glyph]) => (
          <button
            key={share}
            type="button"
            aria-pressed={share === ratio}
            onClick={() => {
              setOwn(true);
              setRatio(share);
            }}
          >
            {glyph}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {own ? `${copy.break} ${copy.minutes(rest)}` : ""}
      </p>
    </div>
  );
}

/* ---- Ask, don't assume: the same card, left unfinished, a question pencilled where it should end ---- */

/** In when this visit began, nothing out: a "?" pencilled in the out column. Flowtime's own answers aren't in the words, so it asks without them. */
export function Unfinished() {
  const arrival = useArrival();
  const stamp = arrival === null ? null : clock(arrival);
  const ask = (
    <svg className="fak__q" viewBox="0 0 54 76" aria-hidden="true" focusable="false">
      <path pathLength={1} d="M10 20C10 9 18 4 27 4s17 6 17 15c0 12-15 14-16 27v6" />
      <path className="fak__dot" d="M27.6 66.5l.4.6" />
    </svg>
  );
  return (
    <div className="fak__obj">
      <Card name={stamp ? `${stamp} · ?` : "?"} stamp={stamp} out={ask} rows={5} />
      <svg className="fak__pencil" viewBox="0 0 240 22" aria-hidden="true" focusable="false">
        <path d="M0 11L24 3V19Z" fill="#e8c9a0" />
        <path d="M0 11L8 8.3V13.7Z" fill="#3a3a3a" />
        <rect x="24" y="3" width="176" height="16" fill="#e6b532" />
        <rect x="24" y="3" width="176" height="5" fill="#f3cf62" />
        <rect x="200" y="2" width="20" height="18" fill="#bfc2c6" />
        <rect x="220" y="2" width="18" height="18" rx="3" fill="#d9827a" />
      </svg>
    </div>
  );
}

/* ---- Everything stays in your browser: a card index box, four dividers, and the CSV export leaning on it ---- */

const DIVIDERS = ["Sessions", "Tags", "Notes", "Settings"] as const;

/** The four things Flowtime keeps on your device, a divider each; press a divider's tab to lift it out. */
export function CardIndex() {
  const [up, setUp] = useState<number | null>(null);
  return (
    <div className="fsx__obj" data-own={up === null ? undefined : ""}>
      <div className="fsx__box">
        <span className="fsx__back" />
        <div className="fsx__cards">
          {DIVIDERS.map((name, index) => (
            <div key={name} className="fsx__div" data-up={up === index ? "" : undefined} style={style({ "--i": index })}>
              <button className="fsx__tab" type="button" aria-pressed={up === index} onClick={() => setUp(up === index ? null : index)}>
                {name}
              </button>
              <span className="fsx__lines" />
            </div>
          ))}
        </div>
        <span className="fsx__front">
          <span className="fsx__pull" />
        </span>
      </div>
      <div className="fsx__csv" aria-hidden="true">
        <b>CSV</b>
        {Array.from({ length: 9 }, (_, line) => (
          <i key={line} />
        ))}
      </div>
    </div>
  );
}
