"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";

/*
 * Flowtime's case study: the time card beside its first decision and the card index of How it's built, drawn whole on the
 * server. Their code comes as they approach (flowtime-deferred.tsx). Styles in flowtime-objects.css.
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

const LINES = 6;

/** A buff time card stamped the moment this visit began; its total is now minus that stamp, so a sleeping tab loses nothing. */
export function TimeCard() {
  const arrival = useArrival();
  const now = useNow();
  const stamp = arrival === null ? null : clock(arrival);
  const total = arrival === null || now === null ? "0:00" : since(now - arrival);
  return (
    <div className="ftc__obj">
      <div className="ft-card" role="img" aria-label={stamp ? `${stamp} · ${total}` : total}>
        <span className="ft-card__notch" />
        <span className="ft-card__band" />
        {Array.from({ length: LINES }, (_, line) => (
          <span key={line} className="ft-card__row">
            <span>{line + 1}</span>
            <span>{line === 0 && stamp && <b className="ft-card__ink">{stamp}</b>}</span>
            <span />
          </span>
        ))}
        <span className="ft-card__total">
          <b>{total}</b>
        </span>
      </div>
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
