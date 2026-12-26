"use client";

import { sheetArt as art } from "@/components/site/plotter-parts";
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Assembly } from "@/components/parts/assembly-engine";
import { EngineContext, grouped, readout } from "@/components/site/bnp-engine";
import { buildSheet } from "@/components/site/plotter-sheet-build";
import { PLOT_MS, paintEnds, paintInk, paintPins, paintShadow, paintWires, plotAgain, type Plot } from "@/components/site/sheet-ink";
import { openTo, REACH, read, runAgain, runOf, scaleAt, sheetStart, spreadAt, STEPS, WALKS, type Sheet } from "@/components/site/sheet-state";
import { simulationCopy as copy } from "@/content/stretch/simulation-copy";

/** A press that moves less than this, in px, is a press: it turns the sheet over, and opens nothing. */
const PRESS = 5;
/** Dragged sideways across this much of the sheet, the run opens by its whole self again. */
const ACROSS = 0.55;
/** The spring a run opens on: stiff under a hand, and let go, loose enough to pass its place once. */
const HELD = { pull: 900, drag: 56 };
const FREE = { pull: 230, drag: 17 };
/** How far the ink is stretched, either way, before it is drawn again at its own size. */
const STRETCH = 0.14;
/** The plotter's own ends of a run: its rail runs on before it draws and off once it has. */
const ARRIVES_MS = 260;
const LEAVES_MS = 300;
/** The page is still once it has not been scrolled for this long. The first run is plotted only while it is. */
const STILL_MS = 140;
const KEYS: Record<string, (scale: number) => number> = {
  ArrowRight: (at) => at + STEPS.small,
  ArrowUp: (at) => at + STEPS.small,
  ArrowLeft: (at) => at - STEPS.small,
  ArrowDown: (at) => at - STEPS.small,
  PageUp: (at) => at + STEPS.large,
  PageDown: (at) => at - STEPS.large,
  Home: () => REACH.least,
  End: () => REACH.most,
};
const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const opening = readout(read(sheetStart));
const LAYERS = [0, 1, 2] as const;

/**
 * BNP Paribas's plotter sheet (calm climb, crafted objects): a thousand possible paths in green ink under a bulldog clip,
 * which lift off the paper and lie down again as the page scrolls (plotter-sheet-build.ts). The spread is in the visitor's
 * hand: pull the calliper's jaws, or drag sideways anywhere on the sheet, and every path opens or closes about today's
 * level, its end moves, and one price and the readout follow. Run again has the plotter draw a new run, as open as the
 * last. A finger that sets off up or down scrolls the page instead, unless it has the calliper; a press is the picture's,
 * which turns over.
 *
 * Under a hand the ink is stretched and only drawn again when that would show, and nothing is painted as the page scrolls.
 */
export function PlotterSheet({
  description,
  still = false,
}: {
  description: string;
  /** Whole from the first frame, with no build: the Role story's opening, where it is the first thing seen. */ still?: boolean;
}) {
  const engine = useContext(EngineContext);
  const box = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const build = useRef<Assembly | null>(null);
  const [sheet, setSheet] = useState<Sheet>(sheetStart);
  const [said, setSaid] = useState("");
  const latest = useRef<Sheet>(sheetStart);
  /** How open the run is on its way to being. */
  const aim = useRef(sheetStart.scale);
  /** Opens the run to a scale: under a hand (`held`) at once, let go with some weight. */
  const open = useRef<(scale: number, held?: boolean) => void>(() => {});

  useEffect(() => {
    const paper = box.current;
    const picture = paper?.closest<HTMLElement>("[data-engine]");
    if (!paper || !picture) return;
    const find = <T extends HTMLElement>(name: string) => picture.querySelector<T>(name)!;
    const ink = find<HTMLCanvasElement>(".sheet__ink");
    const ends = find<HTMLCanvasElement>(".sheet__ends");
    const pins = find<HTMLCanvasElement>(".sheet__pins");
    // The run seen through the paper from its back, where the sheet has one to turn to (not on the Role story).
    const ghost = picture.querySelector<HTMLCanvasElement>(".sheet__ghost");
    const label = find(".sheet__price");
    const taut = find(".sheet__taut");
    const table = find(".sheet__readout");
    const values = [...table.querySelectorAll("dd")].map((value) => value.firstChild as Text);
    const slider = find('[role="slider"]');
    const jaws = { high: find('[data-jaw="high"]'), low: find('[data-jaw="low"]') };
    const rail = find(".sheet__rail");
    const pen = find(".sheet__pen");
    const wires = LAYERS.map((k) => find<HTMLCanvasElement>(`.sheet__wires[data-layer="${k}"]`));
    const shadows = LAYERS.map((k) => find<HTMLCanvasElement>(`.sheet__shadow[data-layer="${k}"]`));

    let alive = true;
    let shown = latest.current.scale;
    let speed = 0;
    let spring = FREE;
    let painted = 0;
    let moving = 0;
    let last = 0;
    let plotting = 0;
    let saying = 0;
    let lifting = 0;
    let plotH = 1;

    const plotOf = (scale: number): Plot => ({ run: runOf(latest.current), reading: read({ ...latest.current, scale }) });
    const at = (place: number) => 3 + place * (plotH - 6);
    /** Everything that follows the opening, where `scale` puts it; the ink stretched from where it was drawn. */
    const show = (scale: number, sharp = false) => {
      shown = scale;
      const plot = plotOf(scale);
      const { reading } = plot;
      if (sharp || Math.abs(scale / painted - 1) > STRETCH) {
        paintInk(ink, plot);
        painted = scale;
      }
      ink.style.transform = scale === painted ? "" : `scaleY(${(scale / painted).toFixed(4)})`;
      paintEnds(ends, reading.bands);
      jaws.high.style.transform = `translateY(${at(reading.high).toFixed(2)}px)`;
      jaws.low.style.transform = `translateY(${at(reading.low).toFixed(2)}px)`;
      label.style.transform = `translateY(${at(reading.price).toFixed(2)}px)`;
      const texts = readout(reading);
      // The words are changed where they stand: a node taken out and put back has the whole page's styles worked out again.
      texts.forEach((text, k) => {
        if (values[k].data !== text) values[k].data = text;
      });
      slider.setAttribute("aria-valuetext", texts[2]);
    };
    // The run lifted off the paper, and its ghost through the back, painted once it has settled: a canvas at a time, when the page is idle.
    const idle = (run: () => void) => ("requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 600 }) : setTimeout(run, 60));
    const lift = () => {
      const mine = ++lifting;
      const plot = plotOf(latest.current.scale);
      const jobs = [
        () => {
          paintPins(pins, plot.reading.bands);
          taut.style.top = `${at(plot.reading.price).toFixed(2)}px`;
        },
        ...LAYERS.flatMap((k) => [() => paintWires(wires[k], plot, k), () => paintShadow(shadows[k], plot, k)]),
        () => ghost && paintInk(ghost, plot),
      ];
      const next = () => {
        if (!alive || mine !== lifting) return;
        jobs.shift()?.();
        if (jobs.length) idle(next);
      };
      idle(next);
    };
    const say = () => {
      // Emptied first, so the same line twice is still read.
      setSaid("");
      cancelAnimationFrame(saying);
      const { change, spread } = read(latest.current);
      saying = requestAnimationFrame(() => setSaid(copy.settled(grouped.format(WALKS), change, spread)));
    };
    const rest = () => {
      moving = 0;
      speed = 0;
      show(aim.current, true);
      latest.current = openTo(latest.current, aim.current);
      setSheet(latest.current);
      lift();
      say();
    };
    const step = (now: number) => {
      if (!alive) return;
      // In short steps, so a slow frame never throws the spring.
      const span = Math.min(0.04, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const parts = Math.ceil(span / 0.004);
      for (let k = 0; k < parts; k++) {
        speed += (spring.pull * (aim.current - shown) - spring.drag * speed) * (span / parts);
        shown += speed * (span / parts);
      }
      if (spring === FREE && Math.abs(aim.current - shown) < 0.0012 && Math.abs(speed) < 0.012) return rest();
      show(shown);
      moving = requestAnimationFrame(step);
    };
    open.current = (scale, held = false) => {
      if (plotting) return;
      aim.current = openTo(latest.current, scale).scale;
      spring = held ? HELD : FREE;
      if (stillness()) {
        if (held) show(aim.current);
        else rest();
        return;
      }
      if (moving) return;
      last = 0;
      moving = requestAnimationFrame(step);
    };

    const done = (told = true) => {
      plotting = 0;
      faint?.remove();
      faint = null;
      paper.removeAttribute("data-plotting");
      table.removeAttribute("aria-busy");
      rail.style.transform = pen.style.transform = "";
      show(latest.current.scale, true);
      setSheet(latest.current);
      lift();
      if (told) say();
    };
    /** When the page last scrolled: nothing is painted under a scroll, so the first run waits for it, and picks up after. */
    let scrolled = -Infinity;
    const scrolling = () => {
      scrolled = performance.now();
    };
    /** The finished run, faint under the pens while the first one is inked over it. */
    let faint: HTMLCanvasElement | null = null;
    const underlay = () => {
      faint = ink.cloneNode() as HTMLCanvasElement;
      faint.className = "sheet__ink sheet__faint";
      faint.removeAttribute("role");
      faint.removeAttribute("aria-label");
      faint.setAttribute("aria-hidden", "true");
      faint.getContext("2d")?.drawImage(ink, 0, 0);
      ink.before(faint);
    };
    /** Plots a new run; or, `first`, inks over the one the page came with, which lies faint on the sheet until then. */
    const again = (first = false) => {
      const told = !first;
      faint?.remove();
      faint = null;
      paper.removeAttribute("data-awaits");
      cancelAnimationFrame(plotting);
      cancelAnimationFrame(moving);
      moving = 0;
      // As open as it was going to be: a run asked for mid-settle settles first.
      latest.current = first ? latest.current : runAgain(openTo(latest.current, aim.current));
      shown = aim.current;
      lifting++;
      if (stillness()) return done(told);
      // The last run's figures leave the readout while the new one is plotted; its own print when it is down.
      paper.setAttribute("data-plotting", first ? "first" : "");
      if (told) table.setAttribute("aria-busy", "true");
      else underlay();
      const plot = plotOf(aim.current);
      const widest = read({ ...latest.current, scale: REACH.most });
      const from = { high: jaws.high.style.transform, low: jaws.low.style.transform };
      const wide = { high: `translateY(${at(widest.high)}px)`, low: `translateY(${at(widest.low)}px)` };
      const closed = { high: `translateY(${at(plot.reading.high)}px)`, low: `translateY(${at(plot.reading.low)}px)` };
      // The jaws open out of the way, and close on the new run's spread as its last walks come in.
      for (const jaw of ["high", "low"] as const) {
        jaws[jaw].style.transform = closed[jaw];
        if (first) continue;
        jaws[jaw].animate(
          [
            { transform: from[jaw], easing: "cubic-bezier(.4,0,.2,1)" },
            { transform: wide[jaw], offset: 0.12 },
            { transform: wide[jaw], offset: 0.84, easing: "cubic-bezier(.4,0,.2,1)" },
            { transform: closed[jaw] },
          ],
          ARRIVES_MS + PLOT_MS + LEAVES_MS,
        );
      }
      ink.style.transform = "";
      painted = aim.current;
      const draw = plotAgain(ink, plot);
      paintEnds(ends, plot.reading.bands, 0);
      let ms = 0;
      let before = -1;
      const tick = (now: number) => {
        if (!alive) return;
        if (before >= 0 && !(first && performance.now() - scrolled < STILL_MS)) ms += now - before;
        before = now;
        const pose = draw(Math.max(0, ms - ARRIVES_MS));
        const off = ms < ARRIVES_MS ? (1 - ms / ARRIVES_MS) ** 2 : 0;
        const gone = Math.min(1, Math.max(0, (ms - ARRIVES_MS - PLOT_MS) / LEAVES_MS));
        rail.style.transform = `translateX(${(pose.x - off * 70 + gone * 24).toFixed(1)}px)`;
        pen.style.transform = `translate(${(pose.x - off * 70 + gone * 24).toFixed(1)}px, ${pose.y.toFixed(1)}px) scale(${pose.down ? 1 : 1.06})`;
        rail.style.opacity = pen.style.opacity = String((1 - off) * (1 - Math.max(gone, pose.priced)));
        if (pose.ends) paintEnds(ends, plot.reading.bands, pose.ends);
        if (gone < 1) plotting = requestAnimationFrame(tick);
        else done(told);
      };
      plotting = requestAnimationFrame(tick);
    };
    engine?.register(() => again());
    // Until the sheet is seen its run is faint on it; then it is inked in, once. Already on screen, it is left whole.
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        sight.disconnect();
        if (paper.hasAttribute("data-awaits")) again(true);
      },
      { threshold: 0.6 },
    );
    if (engine?.onSight && !stillness() && paper.getBoundingClientRect().top > window.innerHeight * 0.8) {
      paper.setAttribute("data-awaits", "");
      sight.observe(paper);
      window.addEventListener("scroll", scrolling, { passive: true });
    }

    const laid = still
      ? null
      : buildSheet(picture, paper, (progress) => {
          // How far the build is, read off its own animations whenever the scroll rests, on an element with nothing in it.
          mark.current?.style.setProperty("--a", progress.toFixed(3));
        });
    build.current = laid;

    const resized = new ResizeObserver(() => {
      plotH = ink.offsetHeight;
      if (plotting) return;
      show(shown, true);
      lift();
    });
    resized.observe(ink);
    // The wires take the light of the page they hang over, so a changed theme paints them again.
    const relit = new MutationObserver(lift);
    relit.observe(document.documentElement, { attributeFilter: ["data-theme", "data-lights"] });
    return () => {
      alive = false;
      cancelAnimationFrame(moving);
      cancelAnimationFrame(plotting);
      cancelAnimationFrame(saying);
      sight.disconnect();
      window.removeEventListener("scroll", scrolling);
      faint?.remove();
      paper.removeAttribute("data-awaits");
      resized.disconnect();
      relit.disconnect();
      engine?.register(null);
      open.current = () => {};
      build.current = null;
      laid?.stop();
    };
  }, [engine, still]);

  /* ---- The hand ---- */

  const gripped = useRef<{ jaw: "high" | "low" | null; x: number; y: number; scale: number; tall: number; wide: number; opening: boolean } | null>(null);
  const turned = useRef(false);
  const hold = (event: PointerEvent<HTMLDivElement>) => {
    turned.current = false;
    if (event.button !== 0) return;
    const calliper = (event.target as Element).closest<HTMLElement>(".sheet__calliper");
    const plot = event.currentTarget.querySelector<HTMLElement>(".sheet__plot")!.getBoundingClientRect();
    const jaw = calliper ? (event.clientY < plot.top + plot.height / 2 ? "high" : "low") : null;
    gripped.current = { jaw, x: event.clientX, y: event.clientY, scale: latest.current.scale, tall: plot.height, wide: plot.width, opening: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pull = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    if (!grip) return;
    const across = event.clientX - grip.x;
    const down = event.clientY - grip.y;
    if (!grip.opening) {
      if (Math.hypot(across, down) < PRESS) return;
      // A finger that sets off up or down has the page, unless it has the calliper (touch-action in plotter.css).
      if (!grip.jaw && event.pointerType !== "mouse" && Math.abs(down) >= Math.abs(across)) {
        gripped.current = null;
        turned.current = true;
        return;
      }
      grip.opening = true;
      turned.current = true;
      build.current?.hold();
      event.currentTarget.setAttribute("data-held", grip.jaw ?? "sheet");
    }
    if (!grip.jaw) return open.current(grip.scale + across / (grip.wide * ACROSS), true);
    // A jaw goes where the hand takes it, and the other answers it across today's level.
    const whole = read({ ...latest.current, scale: 1 })[grip.jaw];
    const from = 0.5 + (whole - 0.5) * grip.scale;
    open.current(scaleAt(from + down / grip.tall, whole), true);
  };
  const drop = (event: PointerEvent<HTMLDivElement>) => {
    const grip = gripped.current;
    gripped.current = null;
    event.currentTarget.removeAttribute("data-held");
    if (!grip?.opening) return;
    build.current?.letGo();
    open.current(aim.current);
  };
  // A drag ends in a click, which is not a press, and the calliper is pulled, not pressed.
  const press = (event: MouseEvent) => {
    if (turned.current || (event.target as Element).closest(".sheet__calliper")) event.stopPropagation();
    turned.current = false;
  };
  const nudge = (event: KeyboardEvent) => {
    const to = KEYS[event.key];
    if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    open.current(to(aim.current));
  };
  return (
    <div ref={box} className="sheet sheet--front" onPointerDown={hold} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} onClick={press}>
      <div className="sheet__stage" data-part="turn">
        {art.paper}
        <div className="sheet__print">
          <dl className="sheet__readout" data-part="readout">
            {[copy.paths, copy.price, copy.spread].map((name, index) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{opening[index]}</dd>
              </div>
            ))}
          </dl>
          <div className="sheet__plot">
            {LAYERS.map((k) => (
              <canvas key={k} className="sheet__shadow" data-layer={k} data-part={`shadow-${k}`} aria-hidden="true" />
            ))}
            <div className="sheet__run" data-part="ink">
              <canvas className="sheet__ink" role="img" aria-label={description} />
            </div>
            <canvas className="sheet__ends" data-part="ends" aria-hidden="true" />
            <canvas className="sheet__pins" data-part="pins" aria-hidden="true" />
            {LAYERS.map((k) => (
              <canvas key={k} className="sheet__wires" data-layer={k} data-part={`wires-${k}`} aria-hidden="true" />
            ))}
            <span className="sheet__taut" data-part="taut" aria-hidden="true" />
            <span className="sheet__price" aria-hidden="true">
              <span data-part="readout">{copy.price}</span>
            </span>
            <span className="sheet__rail" aria-hidden="true">
              {art.rail}
            </span>
            <span className="sheet__pen" aria-hidden="true">
              {art.pen}
            </span>
            <div
              className="sheet__calliper"
              data-part="calliper"
              role="slider"
              tabIndex={0}
              aria-label={copy.spread}
              aria-valuemin={spreadAt(sheet, REACH.least)}
              aria-valuemax={spreadAt(sheet, REACH.most)}
              aria-valuenow={spreadAt(sheet, sheet.scale)}
              aria-valuetext={copy.formatSpread(read(sheet).spread)}
              onKeyDown={nudge}
            >
              <span className="sheet__beam">{art.beam}</span>
              <span className="sheet__jaw" data-jaw="high">
                <span data-part="jaw-high">{art.high}</span>
              </span>
              <span className="sheet__jaw" data-jaw="low">
                <span data-part="jaw-low">{art.low}</span>
              </span>
            </div>
          </div>
          <p className="sheet__axis" aria-hidden="true">
            <span>{copy.start}</span>
            <span>{copy.end}</span>
          </p>
        </div>
        <div className="sheet__bite" data-part="clip">
          {art.clip}
        </div>
      </div>
      <span ref={mark} hidden data-asm="engine" />
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
