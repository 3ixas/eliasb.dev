"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { noticed } from "@/components/parts/brief";
import { BEATS, LEFT, ROWS, ease, mix, monthOf, paced, placeOf, scrollFor, shotAt, width, type Shot } from "@/components/site/path-model";
import { drawPath, layTracks, type Inks, type Tip } from "@/components/site/path-scene";
import { pathCopy as copy, pathLines, type PathLine } from "@/content/stretch/path-copy";

/** How quickly the drawing closes on the scroll, in ms: two thirds of the way in this long, whatever the frame rate. */
const CLOSE = 110;
/** The shortest screen the story is told on, in px: under it the words and the drawing cannot share one. */
const SHORT = 600;

const lineOf = (name: string) => pathLines.findIndex((line) => line.name === name);
/**
 * What each step led to, as large as the page allows: it comes out of its line's tip and goes back into it. `beside` is
 * its place among pictures shown together, from the middle one.
 */
const figures: readonly { of: number; on: number; off: number; ratio: number; beside?: -1 | 0 | 1 }[] = [
  { of: lineOf("Marketing"), on: 0.125, off: 0.185, ratio: 1.6 },
  { of: lineOf("Coding"), on: 0.34, off: 0.425, ratio: 2 },
  { of: lineOf("Pricing engines"), on: 0.465, off: 0.55, ratio: 1.7 },
  { of: lineOf("AI workflow"), on: 0.59, off: 0.675, ratio: 1.7 },
  { of: lineOf("Flowtime"), on: 0.705, off: 0.79, ratio: 1.49, beside: -1 },
  { of: lineOf("Argus Risk"), on: 0.712, off: 0.79, ratio: 1.78, beside: 1 },
  { of: lineOf("Threshold"), on: 0.72, off: 0.79, ratio: 1.39, beside: 0 },
];

/** The lines whose tips the bank's words and his own stand at, once each has gathered. */
const ends = [lineOf("Pricing engines"), lineOf("Risk Event Tracker")];

/** How far over the line each name on the whole of it stands, in px, so that neighbours never touch: upright, then wide. */
const LIFTS = [
  [24, 26],
  [58, 56],
  [34, 30],
  [34, 34],
] as const;

const shift = (x: number, y: number) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;

/**
 * The homepage's path (docs/design/DESIGN.md "The path"),: the page holds while the scroll draws
 * Elias's working life to scale, a line that branches with each thing he took on. A caption a beat, then every line has a
 * row that leads to its story, then they gather into the two he follows now, the bank and his own work. The scroll is the only clock, so
 * it runs both ways and stops when the visitor does.
 *
 * The words are the server's, in order, so they read without the drawing. With reduced motion or on a very short
 * screen nothing holds: the captions, the finished drawing, the rows and what he does now stand one under another (`data-still`,
 * path.css). A row can take focus before the scroll has reached it, and the page then goes to where it is.
 */
export function PathStory() {
  const pin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = pin.current;
    const track = element?.parentElement;
    if (!element || !track) return;
    const all = (selector: string) => [...element.querySelectorAll<HTMLElement>(selector)];
    const canvas = element.querySelector("canvas")!;
    const pen = canvas.getContext("2d")!;
    const [captions, names, marks, shown, rows, nows] = [".path__captions li", ".path__name", ".path__mark", ".path__figure", ".path__rows li", ".path__now section"].map(all);
    const [list, present, days] = [".path__rows", ".path__now", ".path__days"].map((selector) => element.querySelector<HTMLElement>(selector)!);
    const first = track.querySelector<HTMLElement>(".opening");
    const opening = track.querySelector<HTMLElement>(".opening__text");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const now = monthOf(Date.now());
    const tracks = layTracks(pathLines, now);
    let inks: Inks;
    /** What the frames read, measured only when the page's layout changes. */
    let laid = { width: 1, height: 1, leaves: 0.5, room: 1, names: [] as number[], marks: [] as number[] };
    let short = false;
    let at = -1;
    let frame = 0;
    let last = 0;
    /** Until when the page's colours are crossing over. */
    let relitUntil = 0;

    const still = () => reduced.matches || short;
    const readInks = () => {
      const ink = (name: string) => {
        canvas.style.color = `var(${name})`;
        return getComputedStyle(canvas).color;
      };
      inks = {
        page: ink("--page"),
        ink: ink("--ink"),
        soft: ink("--path-soft"),
        before: ink("--path-soft"),
        joveen: ink("--ink"),
        bank: ink("--path-green"),
        own: ink("--path-brown"),
        family: getComputedStyle(canvas).fontFamily,
      };
      canvas.style.color = "";
    };
    const measure = () => {
      // The opening is at least one small screen tall (100svh), which the browser's bars never change.
      short = first !== null && Number.parseFloat(getComputedStyle(first).minHeight) < SHORT;
      element.toggleAttribute("data-still", still());
      // The still layout is the stylesheet's, so where the scroll left the words is taken off them.
      if (still())
        for (const part of [...captions, ...rows, present, ...nows]) {
          part.style.removeProperty("opacity");
          part.style.removeProperty("transform");
        }
      const height = element.offsetHeight;
      const words = opening ? opening.getBoundingClientRect().bottom - track.getBoundingClientRect().top : height / 2;
      const wide = (parts: readonly HTMLElement[]) => parts.map((part) => part.offsetWidth);
      laid = {
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        // How far down the first screen the opening's words end, less the room a caption starts under: scrolled that far, they have gone.
        leaves: words / height - 0.12,
        room: track.offsetHeight / height - 1,
        names: wide(names),
        marks: wide(marks),
      };
      // As wide as they are where they come to rest, so their words keep their lines while the drawing turns.
      const rest = shotAt(ROWS, laid, now, false);
      const beyond = laid.width - rest.place(now, 0).x;
      for (const row of rows) row.style.width = still() ? "" : `${Math.round(beyond - (rest.tall ? 18 : 40))}px`;
      for (const part of nows) part.style.width = still() ? "" : `${Math.round(beyond - (rest.tall ? 32 : 60))}px`;
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = laid.width * sharp;
      canvas.height = laid.height * sharp;
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    };

    /** How far the scroll is through the story: the opening's words leave over the first part, and the rest is the beats. */
    const scrolled = () => {
      const screens = -track.getBoundingClientRect().top / element.offsetHeight;
      const { leaves, room } = laid;
      return Math.min(1, Math.max(0, screens < leaves ? (LEFT * screens) / leaves : paced((screens - leaves) / (room - leaves))));
    };
    /** Takes the page to a place in the story, past the opening. */
    const goTo = (p: number) => {
      const { leaves, room } = laid;
      const screens = leaves + scrollFor(p) * (room - leaves);
      window.scrollTo({ top: window.scrollY + track.getBoundingClientRect().top + screens * element.offsetHeight, behavior: "instant" });
    };

    /** Stands the names over the whole line, on a page that does not hold. */
    const nameWhole = (shot: Shot) => {
      const starts = marks.map((_, k) => shot.place(copy.marks[k].at, placeOf(pathLines[k ? 1 : 0], copy.marks[k].at)));
      marks.forEach((mark, k) => {
        const from = starts[k];
        // A name keeps clear of the next one's stem and of the page's edge; its own stem stays on its date.
        const next = starts[k + 1]?.x ?? shot.W;
        const x = Math.min(from.x, next - laid.marks[k] - 8);
        // The last stands over the bundle, which is wide by then.
        const lift = LIFTS[k][shot.tall ? 0 : 1] + (k === LIFTS.length - 1 ? width(50) * shot.apart * from.scale * 0.3 : 0);
        mark.style.transform = shift(x, from.y - lift - 20);
        mark.style.setProperty("--stem-at", `${(from.x - x).toFixed(1)}px`);
        mark.style.setProperty("--stem", `${(lift - 7).toFixed(1)}px`);
      });
    };

    const paint = (p: number) => {
      const shot = shotAt(p, laid, now, still());
      const { W, tall, month } = shot;
      const tips = drawPath(pen, shot, tracks, inks);

      if (still()) return nameWhole(shot);

      const naming = (1 - ease(0.785, 0.8, p)) * ease(0.1, 0.13, p);
      tips.forEach((tip, k) => {
        const [name, row] = [names[k], rows[k]];
        const { from, until, left } = pathLines[k];
        if (!tip) {
          name.style.opacity = row.style.opacity = "0";
          return;
        }
        // The first line began before the drawing does, so its name waits for the drawing.
        // Any other waits until it is clear of the line it left, unless that has ended and given up its own.
        const clear = left !== undefined && (pathLines[left].until ?? now) <= from ? 0.6 : 2.8;
        const named = from ? ease(from + clear, from + clear + 1.4, month) : ease(15, 17, month);
        name.style.transform = shift(Math.min(tip.x + (tip.ended ? 0 : tip.radius) + (tall ? 8 : 12), W - laid.names[k] - 8), tip.y - 10);
        name.style.opacity = (named * (until ? 1 - ease(until, until + 0.8, month) : 1) * naming).toFixed(3);
        const listed = ease(0.815, 0.84, p) * (1 - ease(0.89, 0.905, p));
        row.style.opacity = listed.toFixed(3);
        if (listed > 0) {
          row.style.transform = shift(tip.x + (tall ? 10 : 18), tip.y - 22);
        }
      });
      list.toggleAttribute("data-ready", p > 0.835 && p < 0.895);
      figures.forEach((figure, k) => raise(shown[k], figure, tips[figure.of], p, shot));
      const left = Math.round(mix(10, 2, ease(0.615, 0.655, p)));
      const takes = left === 10 ? copy.pricer.from : copy.pricer.days(left);
      if (days.textContent !== takes) days.textContent = takes;

      captions.forEach((caption, k) => {
        const [on, off] = BEATS[k];
        caption.style.opacity = (ease(on, on + 0.026, p) * (1 - ease(off - 0.004, off + 0.018, p))).toFixed(3);
      });
      present.style.opacity = ease(0.918, 0.948, p).toFixed(3);
      nows.forEach((now, k) => {
        const tip = tips[ends[k]];
        if (!tip) return;
        now.style.transform = shift(tip.x + (tall ? 16 : 28), tip.y);
      });
    };

    const tick = (time: number) => {
      const goal = still() ? 1 : scrolled();
      if (at < 0 || still()) at = goal;
      else at += (goal - at) * (1 - Math.exp(-Math.min(120, time - last) / CLOSE));
      last = time;
      if (Math.abs(goal - at) < 0.0002) at = goal;
      const lighting = time < relitUntil;
      if (lighting) readInks();
      paint(at);
      frame = at !== goal || lighting ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };
    // A scroll that has not moved the story (the rest of the page) draws nothing.
    const moved = () => {
      if (!still() && scrolled() !== at) wake();
    };
    const relaid = () => {
      measure();
      wake();
    };
    const relit = () => {
      relitUntil = performance.now() + 450;
      wake();
    };
    // Reached by the keyboard before the scroll has: go to where it is.
    const reach = () => {
      if (!still() && list.contains(document.activeElement) && !list.hasAttribute("data-ready")) goTo(ROWS);
    };

    readInks();
    relaid();
    // The focus that called for this code came before it did.
    reach();

    const resized = new ResizeObserver(relaid);
    resized.observe(element);
    if (opening) resized.observe(opening);
    const relighting = new MutationObserver(relit);
    relighting.observe(document.documentElement, { attributeFilter: ["data-theme", "data-lights"] });
    window.addEventListener("scroll", moved, { passive: true });
    reduced.addEventListener("change", relaid);
    element.addEventListener("focusin", reach);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      relighting.disconnect();
      window.removeEventListener("scroll", moved);
      reduced.removeEventListener("change", relaid);
      element.removeEventListener("focusin", reach);
    };
  }, []);
  return (
    <div ref={pin} className="path__pin">
      <div className="path__drawing">
        <canvas className="path__canvas" role="img" aria-label={copy.description} />
        <div aria-hidden="true">
          {pathLines.map(({ name, kind }) => (
            <span key={name} className="path__name" data-kind={kind}>
              {name}
            </span>
          ))}
          {copy.marks.map(({ name }) => (
            <span key={name} className="path__mark">
              {name}
            </span>
          ))}
        </div>
      </div>
      <ol className="path__captions">
        {copy.beats.map(({ lead, text }) => (
          <li key={lead}>
            <b>{lead}</b> {text && <span>{text}</span>}
          </li>
        ))}
      </ol>
      <div className="path__figures" aria-hidden="true">
        {figures.map(({ of, beside }) => (
          <div key={of} className="path__figure" style={{ zIndex: beside === 0 ? 1 : undefined } as CSSProperties}>
            <Figure line={pathLines[of]} />
          </div>
        ))}
      </div>
      <ul className="path__rows">
        {pathLines.map(({ name, row, show }) => (
          <li key={name}>
            <Link href={row.href} draggable={false}>
              {"src" in show ? <Image src={show.src} alt="" width={136} height={84} draggable={false} /> : <i aria-hidden="true">{show.figure}</i>}
              <span>
                <b>{row.title}</b> <span>{row.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="path__now">
        <h2>{copy.now.heading}</h2>
        {[copy.now.bank, copy.now.own].map(({ where, text }) => (
          <section key={where}>
            <h3>{where}</h3>
            <p>{noticed(text)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

/** Stands a figure at its size and place, `p` of the way through the story. */
function raise(part: HTMLElement, { on, off, ratio, beside }: (typeof figures)[number], tip: Tip | null, p: number, { W, H, tall }: Shot) {
  const up = ease(on, on + 0.036, p) * (1 - ease(off - 0.016, off + 0.024, p));
  // It is there a little before it is seen, so its picture is decoded and drawn by the time it moves.
  const soon = p > on - 0.05 && p < off + 0.04;
  part.style.visibility = tip && soon ? "visible" : "hidden";
  if (!tip || !soon) return;
  const together = beside !== undefined;
  const wide = (tall ? Math.min(W * 0.86, H * 0.27 * ratio) : Math.min(W * 0.46, 620, H * 0.47 * ratio)) * (together ? 0.62 : 1);
  const high = wide / ratio;
  let x = tall ? (W - wide) / 2 : W * 0.54 + (W * 0.42 - wide) / 2;
  let y = H * (tall ? 0.45 : 0.335) - high / 2;
  if (together) {
    x += beside * wide * (tall ? 0.3 : 0.42);
    y += (beside === 0 ? 0.16 : beside * -0.12) * high;
  } else if (tall && !part.querySelector("img")) x = 20;
  const turned = (1 - up) * -50 - (beside ?? 0) * 7;
  part.style.width = `${wide.toFixed(1)}px`;
  part.style.height = `${high.toFixed(1)}px`;
  part.style.transform = `${shift(mix(tip.x, x, up), mix(tip.y - high * 0.06, y, up))} scale(${mix(0.12, 1, up).toFixed(4)}) perspective(1400px) rotateY(${turned.toFixed(2)}deg)`;
  part.style.opacity = Math.max(0.002, Math.min(1, up * 2.2)).toFixed(3);
}

/** A screenshot, or the figure itself where the bank's work cannot be shown. */
function Figure({ line: { name, show } }: { line: PathLine }) {
  if ("src" in show) return <Image src={show.src} alt="" fill sizes="(max-width: 720px) 86vw, 620px" />;
  const counts = name === "AI workflow";
  return (
    <p>
      <b className={counts ? "path__days" : undefined}>{counts ? copy.pricer.from : copy.months.figure}</b> <span>{counts ? copy.pricer.text : copy.months.text}</span>
    </p>
  );
}
