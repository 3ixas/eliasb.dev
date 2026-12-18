"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";
import { blurSource, drawGlass, LARGER, paintPrint, paintSource, type Ground, type Source } from "@/components/site/lens-ink";
import { buildLens, lensTracks, type Bench } from "@/components/site/trial-lens-build";
import { BLURS, flip, focusAt, lensStart, letGo, letSwing, moveTo, PRINT, put, REST, resting, setStop, shownAt, step, STOPS, swingTo, take, type Lens, type Reach, type Stop } from "@/components/site/trial-lens-state";

/** A press that moves less than this, in px, is a press. */
const PRESS = 5;
/** How far back the lever's speed is taken from, in ms. */
const SPEED_MS = 80;
/** How far an arrow key moves the glass, in mm, and with Shift. */
const STEP = 2;
const STRIDE = 8;
const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const SENT: Record<string, Stop> = { ArrowLeft: "before", ArrowDown: "before", Home: "before", PageDown: "before", ArrowRight: "after", ArrowUp: "after", End: "after", PageUp: "after" };
/** How far past the print's edge its rim goes, as a share of its radius. */
const PAST = 0.55;
/** The print's canvas reaches this far past it, in mm, for its corners as it lies turned. */
const ROOM = 2;
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const modified = (event: KeyboardEvent) => event.altKey || event.ctrlKey || event.metaKey;
const placed = ({ x, y }: { x: number; y: number }) => `translate(${((x / PRINT.wide) * 100).toFixed(3)}cqi, ${((y / PRINT.wide) * 100).toFixed(3)}cqi)`;

export type LensArt = { shades: ReactNode; below: ReactNode; second: ReactNode; light: ReactNode; above: ReactNode; reverse: ReactNode };
type Rates = Record<Stop, { rate: number; words: string }>;

/**
 * Optegra's trial lens over its print (calm climb, crafted objects): the print lies out of focus, and the page shows
 * through the glass larger, bent at its edge. The lens comes together as the page scrolls (trial-lens-build.ts); then the
 * glass slides anywhere on the print, under a hand or the arrow keys, and its lever swings between the two rates, the
 * page soft under it at the first and sharp at the second. A finger that sets off up or down scrolls the page instead,
 * and a press on the print is the picture's, which turns over.
 *
 * The print is painted once, and the page at five steps from soft to sharp (lens-ink.ts). Moving the glass writes one
 * transform and draws what it passes over; the lever turns its own parts and brings each step in over the last.
 *
 * As the picture turns over, the lens is lifted clear, the print turns under it, and it is set down on the results, which
 * its glass then shows (trial-lens.css, from --rv).
 */
export function TrialLens({ photo, described, subject, name, rates, lever, glass, art }: { photo: string; described: string; subject: string; name: string; rates: Rates; lever: { swing: number; after: number }; glass: number; art: LensArt }) {
  const object = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const build = useRef<Assembly | null>(null);
  const lens = useRef<Lens>(lensStart);
  const reach = useRef<Reach>({ x: [0, PRINT.wide], y: [0, PRINT.high] });
  const [stop, shown] = useState<Stop>("after");
  /** Shows the lens where it is, and moves it on until it is at rest. */
  const go = useRef<() => void>(() => {});
  const variant = useCalmVariant();

  useEffect(() => {
    const here = object.current;
    const row = here?.closest<HTMLElement>("[data-engine]");
    if (!here || !row || calmVariant() === 0) return;
    const one = <T extends HTMLElement>(name: string) => here.querySelector<T>(name)!;
    const place = one(".tl__place");
    const grip = one(".tl__grip");
    const print = one<HTMLCanvasElement>(".tl__print");
    const pages = [...here.querySelectorAll<HTMLCanvasElement>("[data-page]")];
    const swings = [...here.querySelectorAll<HTMLElement>("[data-swing]")];
    const still = one("[data-still]");
    let alive = true;
    let moving = 0;
    let last = 0;
    let laidAt = "";
    let image: HTMLImageElement | null = null;
    let sources: Source[] = [];
    let ground: Ground = { page: "#fff", dark: false };
    /** What each page was last drawn for, so a still one is not drawn again. */
    const drawn = BLURS.map(() => "");
    let filling = 0;
    /** Where the lens was when the build was last told. */
    let laidFor = "";

    const show = () => {
      const { x, y, swing } = lens.current;
      place.style.transform = placed(lens.current);
      // Where it is lifted from as the print turns over.
      place.style.setProperty("--gx", ((x / PRINT.wide) * 100).toFixed(3));
      place.style.setProperty("--gy", ((y / PRINT.wide) * 100).toFixed(3));
      const turn = lever.after + (swing - STOPS.after) * lever.swing;
      for (const part of swings) part.style.transform = `rotate(${turn.toFixed(2)}deg)`;
      still.style.transform = `rotate(${(-turn).toFixed(2)}deg)`;
      const focus = focusAt(swing);
      pages.forEach((page, k) => {
        page.style.opacity = shownAt(focus, k).toFixed(3);
      });
      // Only the pages that show: one under a whole one waits until the lens is still.
      pages.forEach((_, k) => shownAt(focus, k) > 0 && (k === pages.length - 1 || shownAt(focus, k + 1) < 1) && look(k));
      if (!filling && resting(lens.current)) filling = requestAnimationFrame(fill);
    };
    /** Draws a page for where the glass is, unless it is already; returns whether it did. */
    const look = (k: number) => {
      const { x, y } = lens.current;
      const now = `${x.toFixed(3)} ${y.toFixed(3)}`;
      if (!sources[k] || drawn[k] === now) return false;
      drawn[k] = now;
      drawGlass(pages[k], sources[k], (glass * grip.offsetWidth) / 200 / (here.offsetWidth / PRINT.wide), x, y, ground);
      return true;
    };
    /** The build shows them all, so once the lens is still the rest are drawn, one a frame. */
    const fill = () => {
      filling = alive && resting(lens.current) && pages.some((_, k) => look(k)) ? requestAnimationFrame(fill) : 0;
    };

    /** The lens on this screen, for the build: it opens from where the glass lies, and swings only if it is at After. */
    const bench = (): Bench => {
      const { to, stop: at } = lens.current;
      const style = getComputedStyle(here);
      const number = (name: string) => Number(style.getPropertyValue(name));
      const mm = here.offsetWidth / PRINT.wide;
      return {
        unit: grip.offsetWidth / 200,
        along: number("--along"),
        scale: number("--open-scale"),
        spread: number("--open-spread"),
        off: { x: (PRINT.wide * number("--open-x") - to.x) * mm, y: (PRINT.high * number("--open-y") - to.y) * mm },
        stop: at ?? "after",
        swing: lever.swing,
      };
    };
    const laid = () => `${lens.current.to.x} ${lens.current.to.y} ${lens.current.stop}`;
    const lay = () => {
      laidFor = laid();
      build.current?.stop();
      build.current = buildLens(row, bench(), (progress) => {
        // How far the build is, read off its own animations whenever the scroll rests, on an element with nothing in it.
        mark.current?.style.setProperty("--a", progress.toFixed(3));
      });
    };
    /** Still, and out of the hand: the build is told where the lens lies now, and the lens is the scroll's again. */
    const rested = () => {
      if (lens.current.held || lens.current.stop === null) return;
      if (laidFor !== laid()) {
        laidFor = laid();
        build.current?.retell(lensTracks(bench()));
      }
      build.current?.letGo();
    };

    const tick = (now: number) => {
      if (!alive) return;
      lens.current = step(lens.current, Math.min(0.04, last ? (now - last) / 1000 : 1 / 60));
      last = now;
      moving = resting(lens.current) ? 0 : requestAnimationFrame(tick);
      show();
      if (!moving) rested();
    };
    go.current = () => {
      if (stillness()) lens.current = put(lens.current);
      if (lens.current.stop) shown(lens.current.stop);
      show();
      if (moving) return;
      if (resting(lens.current)) return rested();
      last = 0;
      moving = requestAnimationFrame(tick);
    };

    /** Everything at this size and in this light: how far the glass goes, the print, and what the glass looks at. */
    const fit = () => {
      // Not laid out for a moment (a page grown to its whole height for a picture of it): nothing to fit to yet.
      if (here.offsetWidth === 0) return;
      const root = document.documentElement;
      const page = getComputedStyle(document.body).backgroundColor;
      const dark = getComputedStyle(here).colorScheme.startsWith("dark") || getComputedStyle(root).colorScheme === "dark";
      const size = `${here.offsetWidth}:${root.clientWidth}:${window.devicePixelRatio}`;
      const key = `${size}:${page}:${image ? 1 : 0}`;
      if (key === laidAt) return;
      const sized = !laidAt.startsWith(`${size}:`);
      laidAt = key;
      ground = { page, dark };
      const mm = here.offsetWidth / PRINT.wide;
      if (sized) {
        const radius = grip.offsetWidth / 2;
        const { left, right } = here.getBoundingClientRect();
        // Its rim goes out past the print's edge, so the glass sees over it, but not off the screen or over the words.
        const words = row.parentElement?.querySelector(".plate__name")?.getBoundingClientRect().left ?? 0;
        const most = Math.min(root.clientWidth - 4, words > right ? words - 8 : Infinity, right + radius * PAST);
        const least = Math.max(4, left - radius * PAST);
        const tall = (radius * (1 - PAST)) / mm;
        reach.current = { x: [(least - left + radius) / mm, (most - left - radius) / mm], y: [tall, PRINT.high - tall] };
        lens.current = put({ ...moveTo(lens.current, lens.current.to.x, lens.current.to.y, reach.current), stop: lens.current.stop ?? "after" });
        lay();
      }
      show();
      if (!image) return;
      const picture = image;
      const scale = mm * Math.min(2, window.devicePixelRatio);
      let sharp: Source | null = null;
      const made: Source[] = [];
      const jobs = [
        () => paintPrint(print, picture, scale, ROOM),
        () => {
          sharp = paintSource(picture, scale * LARGER, ground);
        },
        ...BLURS.map((_, k) => () => {
          made[k] = blurSource(sharp!, k);
        }),
        () => {
          const across = Math.round(((glass * grip.offsetWidth) / 100) * Math.min(2, window.devicePixelRatio));
          sources = made;
          pages.forEach((page, k) => {
            page.width = page.height = across;
            drawn[k] = "";
          });
          show();
        },
      ];
      const next = () => {
        if (!alive || laidAt !== key) return;
        jobs.shift()?.();
        if (jobs.length) requestAnimationFrame(next);
      };
      next();
    };
    fit();
    // The page's screenshot is asked for a screen or two before the print is reached.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const asked = new Image();
        asked.src = photo;
        asked.decode().then(
          () => {
            if (!alive) return;
            image = asked;
            fit();
          },
          () => {},
        );
      },
      { rootMargin: "250% 0px" },
    );
    near.observe(here);
    const resized = new ResizeObserver(fit);
    resized.observe(here);
    resized.observe(document.documentElement);
    // The ground past the print's edge is the page's own, in either light.
    const relit = new MutationObserver(() => requestAnimationFrame(fit));
    relit.observe(document.documentElement, { attributeFilter: ["data-theme", "data-lights"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", fit);
    return () => {
      alive = false;
      cancelAnimationFrame(moving);
      cancelAnimationFrame(filling);
      near.disconnect();
      resized.disconnect();
      relit.disconnect();
      scheme.removeEventListener("change", fit);
      go.current = () => {};
      build.current?.stop();
      build.current = null;
    };
  }, [photo, glass, lever.swing, lever.after]);

  /* ---- The hand: on the glass, which slides, or on the lever, which swings ---- */

  const gripped = useRef<{ x: number; y: number; on: "glass" | "lever"; from: number; at: { x: number; y: number }; pulling: boolean; trail: { swing: number; t: number }[] } | null>(null);
  /** Where a point stands round the lens, in swings of the lever. */
  const round = (event: PointerEvent) => {
    const { left, top, width } = object.current!.querySelector(".tl__grip")!.getBoundingClientRect();
    return (Math.atan2(event.clientX - left - width / 2, top + width / 2 - event.clientY) * 180) / Math.PI / lever.swing;
  };
  const hold = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const on = event.currentTarget.classList.contains("tl__tab") ? "lever" : "glass";
    gripped.current = { x: event.clientX, y: event.clientY, on, from: round(event), at: { x: lens.current.x, y: lens.current.y }, pulling: false, trail: [] };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    const grip = gripped.current;
    if (!grip) return;
    const across = event.clientX - grip.x;
    const down = event.clientY - grip.y;
    if (!grip.pulling) {
      if (Math.hypot(across, down) < PRESS) return;
      // A finger that sets off up or down has the page (touch-action: pan-y); its first move still comes here.
      if (event.pointerType !== "mouse" && Math.abs(down) >= Math.abs(across)) {
        gripped.current = null;
        return;
      }
      grip.pulling = true;
      build.current?.hold();
      object.current!.setAttribute("data-held", grip.on);
      if (grip.on === "glass") lens.current = take(lens.current);
      else grip.from -= lens.current.swing;
    }
    if (grip.on === "glass") {
      const mm = object.current!.offsetWidth / PRINT.wide;
      lens.current = moveTo(lens.current, grip.at.x + across / mm, grip.at.y + down / mm, reach.current);
    } else {
      lens.current = swingTo(lens.current, round(event) - grip.from);
      grip.trail = [...grip.trail.filter(({ t }) => event.timeStamp - t < SPEED_MS), { swing: lens.current.swing, t: event.timeStamp }];
    }
    go.current();
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    const grip = gripped.current;
    gripped.current = null;
    object.current!.removeAttribute("data-held");
    if (!grip) return;
    if (grip.on === "glass") {
      if (!grip.pulling) return;
      lens.current = letGo(lens.current, reach.current);
    } else if (grip.pulling) {
      const [first] = grip.trail.filter(({ t }) => event.timeStamp - t < SPEED_MS);
      const span = first ? (event.timeStamp - first.t) / 1000 : 0;
      lens.current = letSwing(lens.current, span > 0.008 ? (lens.current.swing - first.swing) / span : 0);
      // A press on the lever is enough to throw it over; one that became a scroll is not.
    } else if (event.type === "pointerup") {
      build.current?.hold();
      lens.current = flip(lens.current);
    } else return;
    go.current();
  };
  // The glass and the lever are worked, not pressed: only the print turns the picture over.
  const keep = (event: MouseEvent) => event.stopPropagation();
  const nudge = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow || modified(event)) return;
    event.preventDefault();
    const by = event.shiftKey ? STRIDE : STEP;
    const { to } = lens.current;
    lens.current = moveTo(lens.current, to.x + arrow[0] * by, to.y + arrow[1] * by, reach.current);
    go.current();
  };
  const send = (event: KeyboardEvent) => {
    const over = event.key === " " || event.key === "Enter";
    const to = SENT[event.key];
    if ((!to && !over) || modified(event)) return;
    event.preventDefault();
    lens.current = over ? flip(lens.current) : setStop(lens.current, to);
    go.current();
  };

  // Outside the variant Optegra's screen shows, and the lens leaves the page.
  if (variant === 0) return null;
  const hand = { onPointerDown: hold, onPointerMove: drag, onPointerUp: drop, onPointerCancel: drop, onClick: keep };
  return (
    <div ref={object} className="tl tl--front">
      <div className="tl__paper" id="optegra-print" role="img" aria-label={described}>
        <canvas className="tl__print" aria-hidden="true" />
      </div>
      <div className="tl__place" style={{ transform: placed(REST) }}>
        <div aria-hidden="true">
          <div className="tl__shades">{art.shades}</div>
          <div className="tl__lift">
            <div className="tl__stage" data-part="turn">
              {art.below}
              {art.second}
              <div className="tl__p" data-part="second">
                <div className="tl__f tl__page">
                  <div data-part="takes">
                    <div className="tl__seen">
                      {BLURS.map((_, k) => (
                        <div key={k} data-part={k ? `focus-${k}` : undefined}>
                          <canvas data-page={k} />
                        </div>
                      ))}
                    </div>
                    {art.reverse}
                    {art.light}
                  </div>
                </div>
              </div>
              {art.above}
            </div>
          </div>
        </div>
        <button type="button" className="tl__grip" aria-label={subject} aria-describedby="optegra-print" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" {...hand} onKeyDown={nudge} />
        <div className="tl__reach" data-swing="" style={{ transform: `rotate(${lever.after}deg)` }}>
          <div
            className="tl__tab"
            role="slider"
            tabIndex={0}
            aria-label={name}
            aria-valuemin={rates.before.rate}
            aria-valuemax={rates.after.rate}
            aria-valuenow={rates[stop].rate}
            aria-valuetext={rates[stop].words}
            {...hand}
            onKeyDown={send}
          />
        </div>
      </div>
      <span ref={mark} hidden data-asm="engine" />
    </div>
  );
}
