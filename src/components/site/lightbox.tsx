"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import { calmVariant, useCalmVariant } from "@/components/parts/calm";
import { frameStart, LOADS, paintFilm, PITCH } from "@/components/site/film-ink";
import { buildLightbox, curlAt, type Gate } from "@/components/site/lightbox-build";
import { caught, filmsStart, frameAt, FRAMES, grab, letGo, pull, put, resting, sendTo, step, switchLight, type Films } from "@/components/site/lightbox-state";
import { howIWork } from "@/content/stretch/how-i-work";

/** A press that moves less than this, in px, is a press: it turns the box over, and pulls nothing. */
const PRESS = 5;
/** How far back the hand's speed is taken from, in ms. */
const SPEED_MS = 90;
const KEYS: Record<string, (frame: number) => number> = {
  ArrowRight: (at) => at + 1,
  ArrowUp: (at) => at + 1,
  ArrowLeft: (at) => at - 1,
  ArrowDown: (at) => at - 1,
  Home: () => 1,
  End: () => FRAMES,
};
const BOTH = [0, 1] as const;
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A tube catching, and one going out: never quite at once. */
const CATCHES: Keyframe[] = [{ opacity: 0 }, { opacity: 0.6, offset: 0.08 }, { opacity: 0.1, offset: 0.16 }, { opacity: 0.16, offset: 0.4 }, { opacity: 0.9, offset: 0.5 }, { opacity: 0.6, offset: 0.62 }, { opacity: 1 }];
const DIES: Keyframe[] = [{ opacity: 1, easing: "cubic-bezier(0,.7,.2,1)" }, { opacity: 0.16, offset: 0.35, easing: "ease-out" }, { opacity: 0 }];

export type LightboxArt = { defs: ReactNode; cord: ReactNode; frame: ReactNode; words: ReactNode; curl: ReactNode; tape: ReactNode; ring: ReactNode; written: ReactNode };

/**
 * Joveen's lightbox (calm climb, crafted objects): two films of one page loading, before and after, over a light that
 * switches on as the page scrolls (lightbox-build.ts). Pull them sideways and both go together, run on when let go and
 * come to rest with a frame in register; the arrow keys, Home and End move them too. The switch on the box is its switch.
 * A finger that sets off up or down scrolls the page instead, and a press is the picture's, which turns over.
 *
 * Each film is painted once lit and once not (film-ink.ts); from then on its layers are only moved and their light
 * cross-faded, under the hand as on the scroll.
 */
export function Lightbox({ description, name, shot, art }: { description: string; name: string; shot: string; art: LightboxArt }) {
  const box = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const build = useRef<Assembly | null>(null);
  const films = useRef<Films>(filmsStart);
  const [frame, setFrame] = useState(frameAt(filmsStart));
  const [lit, setLit] = useState(filmsStart.lit);
  /** Shows the films where they are, and runs them on until they are at rest. */
  const go = useRef<() => void>(() => {});
  const variant = useCalmVariant();

  useEffect(() => {
    const here = box.current;
    const row = here?.closest<HTMLElement>("[data-engine]");
    if (!here || !row || calmVariant() === 0) return;
    const all = <T extends HTMLElement>(name: string) => [...here.querySelectorAll<T>(name)];
    const moved = all("[data-film]");
    const curls = all("[data-curl]");
    const pencil = here.querySelector<HTMLElement>(".lb__pencil")!;
    const gateBox = here.querySelector<HTMLElement>(".lb__gate")!;
    const win = here.querySelector<HTMLElement>(".lb__win")!;
    const pane = here.querySelector<HTMLElement>(".lb__pane")!;
    let gate: Gate = { frame: 1, leader: 1, register: 0, line: 0, right: 0 };
    let alive = true;
    let moving = 0;
    let last = 0;
    let picture: HTMLImageElement | null = null;
    let laidAt = "";

    const show = () => {
      const at = caught(films.current.at);
      const x = `translateX(${((filmsStart.at - at) * PITCH * gate.frame).toFixed(2)}px)`;
      for (const part of moved) part.style.transform = x;
      const curl = `scaleX(${curlAt(gate, at).toFixed(4)})`;
      for (const part of curls) part.style.transform = curl;
    };
    const tick = (now: number) => {
      if (!alive) return;
      films.current = step(films.current, Math.min(0.04, last ? (now - last) / 1000 : 1 / 60));
      last = now;
      show();
      if (films.current.to === null || resting(films.current)) {
        moving = 0;
        return;
      }
      moving = requestAnimationFrame(tick);
    };
    go.current = () => {
      if (stillness()) films.current = put(films.current);
      show();
      setFrame(films.current.to ?? frameAt(films.current));
      if (moving || films.current.to === null || resting(films.current)) return;
      last = 0;
      moving = requestAnimationFrame(tick);
    };

    /** The films at this box's size: where they go, and painted afresh. */
    const lay = () => {
      const size = `${here.offsetWidth}:${document.documentElement.clientWidth}:${window.devicePixelRatio}`;
      if (size === laidAt) return;
      laidAt = size;
      const wide = gateBox.offsetWidth;
      // As much before the first frame as fits on the glass, so with that frame in register the film's cut end lies in the light.
      const leader = (gateBox.offsetLeft - pane.offsetLeft) / wide - 0.05;
      gate = { frame: wide, leader, register: gateBox.offsetLeft + wide / 2, line: win.offsetLeft, right: here.offsetWidth };
      // It comes in from the edge of the screen, however wide that is.
      const beyond = document.documentElement.clientWidth - here.getBoundingClientRect().left - gate.register;
      const after = Math.max(leader * wide, beyond + wide * 0.3 - (FRAMES - filmsStart.at) * PITCH * wide - wide / 2);
      const length = frameStart(gate, FRAMES) + wide + after;
      const head = gate.register - wide / 2 - frameStart(gate, filmsStart.at);
      for (const part of moved) {
        const inPane = pane.contains(part);
        if (part === pencil) part.style.left = `${gate.register - gate.line}px`;
        else {
          part.style.left = `${head - (inPane ? pane.offsetLeft : gate.line)}px`;
          part.style.width = `${length}px`;
        }
      }
      build.current?.stop();
      build.current = buildLightbox(row, here, gate, (progress) => {
        // How far the build is, read off its own animations whenever the scroll rests, on an element with nothing in it.
        mark.current?.style.setProperty("--a", progress.toFixed(3));
      });
      show();
      if (!picture) return;
      const loaded = picture;
      const tall = gateBox.offsetHeight;
      const jobs = all<HTMLCanvasElement>("canvas[data-film]").map((canvas) => () => {
        const load = LOADS[canvas.dataset.film === "0" ? "before" : "after"];
        paintFilm(canvas, loaded, load, { frame: wide, leader, tall, room: (canvas.parentElement!.offsetHeight - tall) / 2, length }, pane.contains(canvas));
      });
      const next = () => {
        if (!alive || laidAt !== size) return;
        jobs.shift()?.();
        if (jobs.length) requestAnimationFrame(next);
      };
      next();
    };
    lay();
    // The page's screenshot is asked for a screen or two before the box is reached.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const image = new Image();
        image.src = shot;
        image.decode().then(
          () => {
            if (!alive) return;
            picture = image;
            laidAt = "";
            lay();
          },
          () => {},
        );
      },
      { rootMargin: "200% 0px" },
    );
    near.observe(here);
    const resized = new ResizeObserver(lay);
    resized.observe(here);
    resized.observe(document.documentElement);
    return () => {
      alive = false;
      cancelAnimationFrame(moving);
      near.disconnect();
      resized.disconnect();
      go.current = () => {};
      build.current?.stop();
      build.current = null;
    };
  }, [shot]);

  /* ---- The hand ---- */

  const gripped = useRef<{ x: number; y: number; at: number; pitch: number; pulling: boolean; trail: { x: number; t: number }[] } | null>(null);
  const turned = useRef(false);
  const hold = (event: PointerEvent<HTMLDivElement>) => {
    turned.current = false;
    if (event.button !== 0) return;
    const pitch = box.current!.querySelector<HTMLElement>(".lb__gate")!.offsetWidth * PITCH;
    gripped.current = { x: event.clientX, y: event.clientY, at: films.current.at, pitch, pulling: false, trail: [{ x: event.clientX, t: event.timeStamp }] };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    if (!grip) return;
    const across = event.clientX - grip.x;
    const down = event.clientY - grip.y;
    if (!grip.pulling) {
      if (Math.hypot(across, down) < PRESS) return;
      turned.current = true;
      // A finger that sets off up or down has the page (touch-action: pan-y); its first move still comes here.
      if (event.pointerType !== "mouse" && Math.abs(down) >= Math.abs(across)) {
        gripped.current = null;
        return;
      }
      grip.pulling = true;
      grip.at = films.current.at;
      grip.x = event.clientX;
      films.current = grab(films.current);
      build.current?.hold();
      event.currentTarget.setAttribute("data-held", "");
    }
    grip.trail = [...grip.trail.filter(({ t }) => event.timeStamp - t < SPEED_MS), { x: event.clientX, t: event.timeStamp }];
    films.current = pull(films.current, grip.at - (event.clientX - grip.x) / grip.pitch);
    go.current();
  };
  const drop = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    gripped.current = null;
    event.currentTarget.removeAttribute("data-held");
    if (!grip?.pulling) return;
    const [first] = grip.trail.filter(({ t }) => event.timeStamp - t < SPEED_MS);
    const span = first ? (event.timeStamp - first.t) / 1000 : 0;
    films.current = letGo(films.current, span > 0.008 ? -(event.clientX - first.x) / grip.pitch / span : 0);
    build.current?.letGo();
    go.current();
  };
  // A drag ends in a click, which is not a press; nor is one on the film lying out past the box.
  const press = (event: MouseEvent<HTMLDivElement>) => {
    const { left, right } = event.currentTarget.getBoundingClientRect();
    if (turned.current || event.clientX < left || event.clientX > right) event.stopPropagation();
    turned.current = false;
  };
  const nudge = (event: KeyboardEvent) => {
    const to = KEYS[event.key];
    if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    films.current = sendTo(films.current, to(films.current.to ?? frameAt(films.current)));
    go.current();
  };
  const flick = (event: MouseEvent) => {
    event.stopPropagation();
    films.current = switchLight(films.current);
    const on = films.current.lit;
    setLit(on);
    // Its back, lying on the glass, shows the light round its edge.
    box.current!.closest("[data-engine]")?.toggleAttribute("data-unlit", !on);
    if (stillness()) return;
    for (const lamp of box.current!.querySelectorAll("[data-lamp]")) lamp.animate(on ? CATCHES : DIES, on ? 620 : 260);
  };

  // Outside the variant Joveen's screens show, and the lightbox leaves the page.
  if (variant === 0) return null;
  return (
    <div ref={box} className="lb lb--front" data-dark={lit ? undefined : ""} onClick={press}>
      {art.defs}
      <span className="lb__cast" aria-hidden="true" />
      <span className="lb__lamp" data-lamp="" aria-hidden="true">
        <span className="lb__glow" data-part="light" />
      </span>
      {art.cord}
      <div className="lb__win" aria-hidden="true">
        {BOTH.map((k) => (
          <div key={k} className="lb__run" data-k={k} data-part={`film-${k}`}>
            <span className="lb__fall" data-film="" />
          </div>
        ))}
      </div>
      {art.frame}
      <div className="lb__glass" role="img" aria-label={description}>
        <span className="lb__lamp" data-lamp="">
          <span className="lb__ends" data-part="ends" />
          <span className="lb__opal" data-part="light" />
        </span>
        <span className="lb__rules" />
        {art.words}
      </div>
      <div className="lb__win" aria-hidden="true">
        {BOTH.map((k) => (
          <div key={k} className="lb__run" data-k={k} data-part={`film-${k}`}>
            <canvas className="lb__film" data-film={k} />
          </div>
        ))}
      </div>
      <div className="lb__pane" aria-hidden="true">
        <div className="lb__lamp" data-lamp="">
          <div className="lb__lamp" data-part="light">
            {BOTH.map((k) => (
              <div key={k} className="lb__run" data-k={k} data-part={`film-${k}`}>
                <canvas className="lb__film" data-film={k} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lb__win" aria-hidden="true">
        <div className="lb__run" data-k={1} data-part="film-1">
          <div className="lb__pencil" data-film="">
            <div className="lb__tab">
              {art.tape}
              <div className="lb__write" data-part="write">
                <div data-part="written">{art.written}</div>
              </div>
            </div>
            {(["near", "far"] as const).map((side) => (
              <div key={side} className={`lb__half lb__half--${side}`}>
                <div className="lb__sweep" data-part={`sweep-${side}`}>
                  <div className="lb__still" data-part={`still-${side}`}>
                    {art.ring}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {BOTH.map((k) => (
        <div key={k} className="lb__curl" data-k={k} data-part={`curl-${k}`} aria-hidden="true">
          <div data-curl="">{art.curl}</div>
        </div>
      ))}
      <span className="lb__gate" aria-hidden="true" />
      <div
        className="lb__grip"
        role="slider"
        tabIndex={0}
        aria-label={name}
        aria-valuemin={1}
        aria-valuemax={FRAMES}
        aria-valuenow={frame}
        onPointerDown={hold}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
        onKeyDown={nudge}
      />
      <button type="button" className="lb__switch" role="switch" aria-checked={lit} aria-label={howIWork.flag.on} onClick={flick}>
        <span className="lb__neon" aria-hidden="true">
          <span data-lamp="">
            <span data-part="light" />
          </span>
        </span>
        <span className="lb__rocker" aria-hidden="true">
          <i />
        </span>
      </button>
      <span ref={mark} hidden data-asm="engine" />
    </div>
  );
}
