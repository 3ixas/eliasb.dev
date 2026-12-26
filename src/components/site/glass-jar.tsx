"use client";

import { Arrow } from "@/components/parts/panel";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import { Engraved } from "@/components/site/engraved";
import { buildJar } from "@/components/site/glass-jar-build";
import { FILM, LID, lies, NOTE, PILE, PITCH, STANDS, STEP, u } from "@/components/site/jar-geometry";
import { jarArt as art } from "@/components/site/jar-layers";
import { districtAt, pile, turnTo, type Jar, type Note, type Reading } from "@/components/site/jar-state";
import { calculator } from "@/content/stretch/threshold-answer";
import { calculatorDistricts } from "@/content/stretch/threshold-calculator";
import { thresholdCities, thresholdLink, thresholdLinkParts } from "@/content/stretch/threshold-link";

const london = thresholdCities.find(({ id }) => id === "london")!.districts;
const districtName = (id: string) => london.find(([district]) => district === id)![1];
/** The jar's answer as the link Threshold writes for it. */
const choice = ({ district, type }: Jar) => ({ city: "london", district, place: type }) as const;

/** A press that moves less than this, in px, is a press. */
const PRESS = 5;
const KEYS: Record<string, (place: number) => number> = {
  ArrowRight: (at) => at + 1,
  ArrowUp: (at) => at + 1,
  ArrowLeft: (at) => at - 1,
  ArrowDown: (at) => at - 1,
  PageUp: (at) => at + 5,
  PageDown: (at) => at - 5,
  Home: () => 0,
  End: () => calculatorDistricts.length - 1,
};
/** Where the thread holds the lid: a little slow to leave each district and quick to the next, which is the click. */
const ratchet = (place: number) => place - Math.sin(place * 2 * Math.PI) * 0.12;
/** Past its place and back, once. */
const settle = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A note let go over the mouth: it falls, lands and gives once. In its own box, so in its own millimetres. */
const DROP: Keyframe[] = [
  { transform: "translateY(-190%) rotate(16deg)", opacity: 0, easing: "cubic-bezier(.5,0,.9,.6)" },
  { transform: "translateY(-160%) rotate(13deg)", opacity: 1, offset: 0.12, easing: "cubic-bezier(.5,0,.9,.6)" },
  { transform: "none", opacity: 1, offset: 0.68, easing: "cubic-bezier(.2,.6,.5,1)" },
  { transform: "translateY(-7%) rotate(-1.4deg)", offset: 0.82, easing: "cubic-bezier(.5,0,.7,.6)" },
  { transform: "none", opacity: 1 },
];
const LIFT: Keyframe[] = [
  { transform: "none", opacity: 1, easing: "cubic-bezier(.5,0,.7,.6)" },
  { transform: "translateY(-150%) rotate(-7deg)", opacity: 1, offset: 0.75 },
  { transform: "translateY(-190%) rotate(-9deg)", opacity: 0 },
];
const DROPS_MS = 620;
const LIFTS_MS = 380;
/** The lid clears the mouth before a note goes in or out, and goes back on once the last has. */
const LID_MS = 260;

/** One note: its upper leaf with the sum, and the lower one, folded up behind it while it is in the jar. */
function Banknote({ note, k, up }: { note: Note; k: number; up: number }) {
  const { w, h } = NOTE;
  const leaf = (from: number, children: React.ReactNode, paint: string) => (
    <svg viewBox={`0 ${from} ${w} ${h / 2}`} focusable="false">
      <use href={`#gj-note-${note.of}`} />
      {children}
      <rect y={from} width={w} height={h / 2} fill={`url(#${paint})`} />
      <path d={`M0 ${h / 2}H${w}`} stroke="#2a1a08" strokeOpacity=".4" strokeWidth=".5" />
    </svg>
  );
  // A sum is cut as large as its panel takes, whatever its length.
  const size = Math.min(7.6, 45 / note.amount.length);
  return (
    <div className="gj__note" data-part={`note-${k}`} data-of={note.of} style={{ transform: lies(k, up) }}>
      <div className="gj__lands" data-lands={k}>
        <div className="gj__leaf gj__leaf--low" data-part={`low-${k}`}>
          {leaf(h / 2, null, "gj-leaf-low")}
        </div>
        <div className="gj__leaf">
          {leaf(
            0,
            <g className="gj__sum">
              <Engraved text={note.amount} x={9} y={19.2} size={size} />
            </g>,
            "gj-leaf-up",
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Threshold's savings jar (calm climb, crafted objects): the product itself, worked by hand. Its lid turns through the 33
 * districts, a click to each, by a drag round it or the arrow keys; the notes inside are the answer, what is saved and
 * then one for each month still needed; and the tag on its neck is the link to exactly that. With enough saved the lid
 * stays off. A finger that sets off up or down scrolls the page instead, and a press on the glass is the picture's, which
 * turns over.
 *
 * The drawing is the server's (jar-layers.tsx) and its build the assembly engine's (glass-jar-build.ts).
 */
export function GlassJar({ jar, reading, counted, put, newTab }: { jar: Jar; reading: Reading; counted: Reading; put: (jar: Jar) => void; newTab: string }) {
  const box = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const build = useRef<Assembly | null>(null);
  const place = districtAt(jar);
  // The notes in the jar: they follow the answer once it has settled, a few at a time, under a lifted lid.
  const [held, setHeld] = useState<readonly Note[]>(counted.notes);
  const [lifted, setLifted] = useState(false);
  const fresh = useRef(0);
  /** Whether the lid is off for notes that have yet to go in or out. */
  const changing = useRef(false);
  const lay = useRef<readonly number[]>([]);
  const feet = pile(held.length, PILE);
  const many = held.length;

  useEffect(() => {
    const jarBox = box.current;
    const row = jarBox?.closest<HTMLElement>("[data-engine]");
    if (!jarBox || !row) return;
    const laid = buildJar(row, jarBox, pile(many, PILE), (progress) => {
      // How far the build is, read off its own animations whenever the scroll rests, on an element with nothing in it.
      mark.current?.style.setProperty("--a", progress.toFixed(3));
    });
    build.current = laid;
    return () => {
      build.current = null;
      laid.stop();
    };
  }, [many]);

  // More notes fall in one after another, from over the mouth; fewer leave the way they came, the last in first.
  useEffect(() => {
    const jarBox = box.current;
    const next = counted.notes;
    if (!jarBox) return;
    const timers: number[] = [];
    const lifts: Animation[] = [];
    const after = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    // An answer that changes on the way: no more notes leave, and those already out go back down.
    const callOff = () => {
      timers.forEach(window.clearTimeout);
      lifts.forEach((lift) => lift.reverse());
    };
    const change = () => {
      changing.current = false;
      setHeld(next);
    };
    if (next.length === held.length) {
      if (!changing.current) return;
      // Back to the answer the jar already holds, so only the lid is left to put back.
      after(LIFTS_MS, () => {
        changing.current = false;
        setLifted(false);
      });
      return callOff;
    }
    if (stillness()) {
      after(0, change);
      return callOff;
    }
    changing.current = true;
    const gone = held.length - next.length;
    const gap = Math.min(110, 700 / Math.abs(gone));
    after(0, () => setLifted(true));
    if (gone > 0) {
      for (let k = held.length - 1, turn = 0; k >= next.length; k--, turn++)
        after(LID_MS + turn * gap, () => {
          const lift = jarBox.querySelector(`[data-lands="${k}"]`)?.animate(LIFT, { duration: LIFTS_MS, fill: "forwards" });
          if (lift) lifts.push(lift);
        });
      after(LID_MS + gone * gap + LIFTS_MS, change);
    } else {
      after(LID_MS, () => {
        fresh.current = held.length;
        change();
      });
    }
    return callOff;
  }, [counted, held]);
  useEffect(() => {
    const jarBox = box.current;
    const from = fresh.current;
    const before = lay.current;
    const now = pile(many, PILE);
    fresh.current = 0;
    lay.current = now;
    if (!jarBox || !before.length) return;
    // The notes that were there already settle closer together, or further apart, rather than jump to it.
    if (!stillness())
      now.slice(0, Math.min(before.length, many)).forEach((up, k) => {
        if (up !== before[k])
          jarBox
            .querySelector(`[data-lands="${k}"]`)
            ?.animate([{ transform: `translateY(${u((up - before[k]) / NOTE.small)})` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.4,0,.2,1)" });
      });
    const landing = from ? many - from : 0;
    const gap = Math.min(110, 700 / Math.max(1, landing));
    const falls = Array.from({ length: landing }, (_, turn) => jarBox.querySelector(`[data-lands="${from + turn}"]`)?.animate(DROP, { duration: DROPS_MS, delay: turn * gap, fill: "backwards" }));
    const on = window.setTimeout(() => setLifted(false), landing ? (landing - 1) * gap + DROPS_MS * 0.8 : 60);
    return () => {
      window.clearTimeout(on);
      falls.forEach((fall) => fall?.cancel());
    };
  }, [many]);

  /* ---- The lid ---- */

  const shown = useRef(place);
  const show = useRef<(place: number) => void>(() => {});
  useEffect(() => {
    const jarBox = box.current!;
    const top = jarBox.querySelector<HTMLElement>('[data-turns="lid"]')!;
    const frames = [...jarBox.querySelectorAll<HTMLElement>('[data-film="hand"] > *')];
    let last = 0;
    show.current = (at) => {
      shown.current = at;
      const turn = at * STEP;
      top.style.rotate = `${(-turn).toFixed(2)}deg`;
      const frame = Math.round(((((turn % PITCH) + PITCH) % PITCH) / PITCH) * FILM) % FILM;
      if (frame === last) return;
      frames[last].style.opacity = "0";
      frames[frame].style.opacity = "1";
      last = frame;
      // At every district the two films show the same knurls, so there the scroll has its own back.
      jarBox.toggleAttribute("data-hand", frame !== 0);
    };
  }, []);
  const gripped = useRef<{ x: number; y: number; r: number; fromX: number; fromY: number; lastX: number; lastY: number; place: number; turning: boolean } | null>(null);
  const turned = useRef(false);
  // The lid goes to its district the short way round, with a little give.
  useEffect(() => {
    if (gripped.current?.turning) return;
    const round = calculatorDistricts.length;
    const from = shown.current;
    const away = ((((place - from) % round) + round * 1.5) % round) - round / 2;
    if (Math.abs(away) < 0.004 || stillness()) {
      show.current(place);
      return;
    }
    const span = Math.min(700, 180 + Math.abs(away) * 45);
    let start = -1;
    let frame = requestAnimationFrame(function step(at) {
      if (start < 0) start = at;
      const t = Math.min(1, (at - start) / span);
      show.current(from + away * settle(t));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [place, jar]);

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    turned.current = false;
    if (event.button !== 0) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const r = width / 2;
    gripped.current = {
      x: left + r,
      y: top + (height * LID.r * STANDS.s) / (2 * LID.r * STANDS.s + LID.deep),
      r,
      fromX: event.clientX,
      fromY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      place: shown.current,
      turning: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const turn = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    if (!grip) return;
    if (!grip.turning) {
      const across = Math.abs(event.clientX - grip.fromX);
      const down = Math.abs(event.clientY - grip.fromY);
      if (Math.hypot(across, down) < PRESS) return;
      // A finger that sets off up or down has the page (touch-action: pan-y); its first move still comes here.
      if (event.pointerType !== "mouse" && down >= across) {
        gripped.current = null;
        turned.current = true;
        return;
      }
      grip.turning = true;
      turned.current = true;
      build.current?.hold();
      event.currentTarget.setAttribute("data-held", "");
    }
    // The lid is seen from a little above, so what the hand does is read on the lid's own flat top: the part of the move
    // that goes round it, for how far out it is. Across the front that is the move itself.
    const px = event.clientX - grip.x;
    const py = (event.clientY - grip.y) / STANDS.s;
    const far = Math.hypot(px, py);
    const [rx, ry] = far < grip.r * 0.25 ? [0, 1] : [px / far, py / far];
    const round = (event.clientX - grip.lastX) * ry - ((event.clientY - grip.lastY) / STANDS.s) * rx * (far < grip.r * 1.15 ? 1 : 0);
    grip.lastX = event.clientX;
    grip.lastY = event.clientY;
    grip.place += ((round / grip.r) * 180) / Math.PI / STEP;
    show.current(ratchet(grip.place));
    const next = turnTo(jar, grip.place);
    if (next !== jar) put(next);
  };
  const drop = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    gripped.current = null;
    event.currentTarget.removeAttribute("data-held");
    if (!grip?.turning) return;
    build.current?.letGo();
    // Where it was let go it goes the last of the way home.
    put({ ...turnTo(jar, grip.place) });
  };
  const nudge = (event: KeyboardEvent) => {
    const to = KEYS[event.key];
    if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    put(turnTo(jar, to(place)));
  };
  // The lid is turned, not pressed, and the tag goes where it says: neither turns the jar over.
  const keep = (event: MouseEvent) => event.stopPropagation();

  const { host, parts } = thresholdLinkParts(choice(jar));
  // While the hand turns the lid, each note's sum is the answer's; how many there are waits until it rests.
  const month = reading.notes[1]?.amount;
  const printed = held.map((note) => (note.of === "month" && month ? { ...note, amount: month } : note));
  const off = !lifted && reading.lid === "off" && counted.lid === "off";

  return (
    <div ref={box} className="gj gj--front" data-lid={lifted ? "up" : off ? "off" : "on"}>
      {art.defs}
      <span className="gj__stands" data-part="stands" aria-hidden="true" />
      <span className="gj__floats" data-part="floats" aria-hidden="true" />
      <div className="gj__stage" data-part="stage">
        <div className="gj__art" aria-hidden="true">
          <div className="gj__glass" data-part="glass">
            {art.far}
          </div>
          {art.farTwine}
          {/* What the glass bends of the notes into each side, and what its base does. */}
          <div className="gj__bent" data-part="bent" style={{ "--full": Math.min(1, (feet[feet.length - 1] + 18) / 66) } as CSSProperties}>
            <i />
            <i />
            <i />
          </div>
          {printed.map((note, k) => (
            <Banknote key={k} note={note} k={k} up={feet[k]} />
          ))}
          <div className="gj__glass gj__glass--near" data-part="glass">
            {art.near}
          </div>
          {art.nearTwine}
        </div>
        <div className="gj__hang" data-part="twine">
          <svg className="gj__string" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false" aria-hidden="true">
            <path d="M0 0C30 4 88 20 100 100" />
            <path d="M0 0C30 4 88 20 100 100" />
          </svg>
          <div className="gj__tag" data-part="tag">
            <a href={thresholdLink(choice(jar))} target="_blank" rel="noopener noreferrer" onClick={keep}>
              <span className="gj__stock" aria-hidden="true" />
              <span className="gj__card">
                <i className="gj__hole" aria-hidden="true" />
                <b>{districtName(jar.district)}</b>
                <span className="gj__link">
                  {host.split(/(?<=[./])/).map((piece, index) => (
                    <span key={index}>
                      {piece}
                      <wbr />
                    </span>
                  ))}
                  {parts.map((part) => (
                    <span key={part}>
                      {part.split(/(?<=[=-])/).map((piece, index) => (
                        <span key={index}>
                          {piece}
                          <wbr />
                        </span>
                      ))}
                    </span>
                  ))}
                  <Arrow out />
                </span>
              </span>
              <span className="sr-only"> {newTab}</span>
            </a>
          </div>
        </div>
        <div className="gj__art" aria-hidden="true">
          {art.label}
        </div>
        <div className="gj__hop" aria-hidden="true">
          {art.seal}
        </div>
        <div className="gj__lid" data-part="lid">
          <div className="gj__hop">
            <div className="gj__art" aria-hidden="true">
              {art.lid}
            </div>
            <div
              className="gj__grip"
              role="slider"
              tabIndex={0}
              aria-label={calculator.district}
              aria-valuemin={1}
              aria-valuemax={calculatorDistricts.length}
              aria-valuenow={place + 1}
              aria-valuetext={districtName(jar.district)}
              onPointerDown={hold}
              onPointerMove={turn}
              onPointerUp={drop}
              onPointerCancel={drop}
              onClick={keep}
              onKeyDown={nudge}
            />
          </div>
        </div>
      </div>
      <span ref={mark} hidden data-asm="engine" />
    </div>
  );
}
