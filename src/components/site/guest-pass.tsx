"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { sectionMarks } from "@/components/parts/section-marks";
import { newSeed, useVisit } from "@/components/parts/visit";
import { Loop, Peg, Strap } from "@/components/site/guest-pass-art";
import { hangPass, type Hung } from "@/components/site/guest-pass-hang";
import { bars } from "@/components/site/guest-pass-state";
import { sectionLinks } from "@/components/site/sections";
import { LINE } from "@/components/site/signature-state";
import { useVisitorNumber } from "@/components/site/visitor-count";
import { ordinal } from "@/components/site/visitor-number";
import { receiptCopy } from "@/content/stretch/finds";
import { visitorPass as copy } from "@/content/stretch/site-copy";

const grouped = new Intl.NumberFormat("en-GB");
/** The whole page's sections but the one it hangs in. */
const way = sectionLinks.filter(({ id }) => id !== "say-hello");

/** What this visit has done, as it stands, and its barcode, which is new with every thousand paths. */
function Did({ day }: { day: Date }) {
  const { paths, flags } = useVisit();
  const runs = Math.floor(paths / 1000);
  const code = useMemo(() => bars(day.getDate() * 37 + day.getMonth() + runs * 101), [day, runs]);
  return (
    <>
      <div className="guest__did">
        <p>{receiptCopy.visit}</p>
        {paths > 0 && <p className="guest__count">{receiptCopy.priced(grouped.format(paths))}</p>}
        <p className="guest__count">{receiptCopy.flags(grouped.format(flags))}</p>
      </div>
      <svg className="guest__bars" viewBox="0 0 97 26" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={code} />
      </svg>
    </>
  );
}

/** One side of the holder: clear film, the paper in it, the pocket's edge over the paper, and the light on it all. */
const Side = ({ name, away, children }: { name: "front" | "back"; away: boolean; children: ReactNode }) => (
  <div className={`guest__side guest__${name}`} inert={away}>
    <i className="guest__film" />
    <div className="guest__paper">{children}</div>
    <i className="guest__pouch" />
    <span className="guest__glare" aria-hidden="true">
      <i />
    </span>
  </div>
);

/**
 * The visitor's own pass (calm climb; approved on board 5): a printed insert in a clear holder on a peg. It says the day,
 * which visitor this is when that is known, and what this visit has done. It can be held and swung; pressed, it turns
 * over to the way round the page; and its line takes a signature by pen, finger or keyboard, which stays on this device.
 * guest-pass-hang.ts moves it and holds the pen. Loaded when the end of the page is near (guest-pass-slot.tsx).
 */
export function GuestPass({ visitor }: { visitor?: number | null }) {
  const stage = useRef<HTMLDivElement>(null);
  const hung = useRef<Hung | null>(null);
  const own = useVisitorNumber();
  const number = visitor === undefined ? own : visitor;
  const nth = number && ordinal(number);
  const [day] = useState(() => new Date());
  const [signed, setSigned] = useState(false);
  const [turned, setTurned] = useState(false);

  // Turned by key, or with focus on it, focus goes to the side that is up.
  const follows = useRef(false);
  const turn = () => {
    follows.current = stage.current!.contains(document.activeElement);
    setTurned((was) => !was);
  };
  useLayoutEffect(() => {
    if (!follows.current) return;
    follows.current = false;
    stage.current?.querySelector<HTMLElement>(".guest__side:not([inert]) .guest__press")?.focus({ preventScroll: true });
  }, [turned]);

  useEffect(() => {
    const hanging = (hung.current = hangPass(stage.current!, { turn, signed: setSigned }));
    return hanging.stop;
  }, []);

  useEffect(() => {
    if (!turned) return;
    const back = (event: KeyboardEvent) => event.key === "Escape" && turn();
    document.addEventListener("keydown", back);
    return () => document.removeEventListener("keydown", back);
  }, [turned]);

  const press = <button type="button" className="guest__press" aria-pressed={turned} aria-label={copy.title} onClick={turn} />;
  return (
    <div ref={stage} className="guest__stage" data-nth={nth ? "" : undefined} data-turned={turned || undefined} data-signed={signed || undefined}>
      <div className="guest__hang">
        <Strap />
        <Loop />
        <div className="guest__turn" data-give="">
          <Side name="front" away={turned}>
            {press}
            <p className="guest__title">{copy.title}</p>
            <p className="guest__date">{day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
            {nth && (
              <p className="guest__nth" data-long={nth.length > 9 || undefined}>
                {copy.nth.before} <br />
                <b>{nth}</b> {copy.nth.after}
              </p>
            )}
            <Did day={day} />
            <div className="guest__sign">
              <svg viewBox={`0 0 ${LINE.width} ${LINE.height}`} aria-hidden="true" focusable="false">
                <path d="M6 45.500l7 7M13 45.500l-7 7" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M20 54H214" />
              </svg>
              <input className="guest__type" type="text" aria-label={copy.title} autoComplete="off" autoCapitalize="words" autoCorrect="off" spellCheck={false} />
              <canvas className="guest__ink" aria-hidden="true" />
              {signed && <button type="button" className="guest__clear" aria-label={copy.clear} onClick={(event) => hung.current?.clear(event.detail === 0)} />}
            </div>
          </Side>
          <Side name="back" away={!turned}>
            {press}
            <canvas className="guest__through-ink" aria-hidden="true" />
            <span className="guest__through" aria-hidden="true">
              {copy.title}
            </span>
            <ul className="guest__way">
              {way.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <span aria-hidden="true">{sectionMarks[id]}</span>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </Side>
        </div>
        <Loop near />
      </div>
      <Peg />
      <button
        type="button"
        className="guest__seed"
        onClick={() => {
          newSeed();
          hung.current?.nudge();
        }}
      >
        {receiptCopy.seed}
      </button>
    </div>
  );
}
