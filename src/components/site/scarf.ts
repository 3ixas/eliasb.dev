import { assemble } from "@/components/parts/assembly-engine";
import { formatContributionDate } from "@/components/site/contribution-calendar-model";
import { makeScarf, type Scarf, type Stand } from "@/components/site/scarf-ink";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { counted, dayAt, middle, newest, reach, stepped, type Lie, type Year } from "@/components/site/scarf-state";

/*
 * GitHub's year on the page (calm climb): the scarf lies on its ground under the words, and the scroll knits it, on the
 * assembly engine. scarf-state.ts says which day is where, and scarf-ink.ts draws it, in steps short enough that the page
 * never waits: in idle time while it is still some way off. It is redrawn only when the scroll, a hand or the lights have
 * changed something near the window. This module and those load when the section is getting near (scarf-scene.tsx).
 */

/** Where the needles work: this far down the window on the way down the page, and where the standing window starts across it. */
const NEEDLES_AT = 0.64;
const STANDS_AT = 0.16;
/** The room over the needles where the day stands on a phone, of the window, and what the day needs of it in px. */
const DAY_ROOM = NEEDLES_AT - 0.28;
const DAY_PX = 190;
/** How far the right needle's end stands over the row it works, in days. */
const NEEDLE_RISES = 4;
/** How long keyboard focus takes to knit what is left, in ms. */
const FINISH_MS = 700;
/** A finger this still for this long has taken hold of the cloth; one that moves sooner has the page, or the cloth if it sets off across. */
const HOLD = { ms: 220, px: 8 } as const;
/** How much of a frame the making takes: idle time up to this, and this when it is about to be seen. */
const SLICE_MS = { idle: 4, soon: 5 } as const;

const units = offTheClock.github.unit;
const grouped = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Says something new in the words' own text node: a node taken out and put in restyles the page, and this runs as it scrolls. */
const write = (element: HTMLElement, words: string) => {
  if (element.firstChild) element.firstChild.nodeValue = words;
  else element.textContent = words;
};

/** What the scarf is given of the page: its stretch of it, what stands in it, the ground, and where the words say a day. */
export type ScarfParts = { row: HTMLElement; stage: HTMLElement; ground: HTMLElement; hit: HTMLElement; total: HTMLElement; day: HTMLElement; swatch: HTMLElement; count: HTMLElement; unit: HTMLElement; date: HTMLElement };

/** Lays the year on its ground; returns how to take it away. */
export function layScarf(year: Year, { row, stage, ground, hit, total, day, swatch, count, unit, date }: ScarfParts) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const months = [...ground.querySelectorAll<HTMLElement>("[data-week]")];
  const today = year.days.length - 1;

  let alive = true;
  let lie: Lie = { b: 1, across: true, weeks: year.weeks };
  let groundAt = 0;
  /** How much of the window it goes by in as it is knitted, across a window that doesn't stand still for it. */
  let passes = 0.5;
  /** What stands beside the cloth, and how far the knitting is when the needles, which reach over it, have gone by. */
  const words = [...row.querySelectorAll<HTMLElement>(".scarf__words, .scarf__day, .scarf__making")].map((element) => ({ element, clear: 0, passed: false }));
  const monthOpacity = months.map(() => "");
  let dayOpacity = "";
  let totalNow = -1;
  let swatchVisible = false;
  /** Whether the day stands in the room beside the cloth, above the needles, and not among the words. */
  let beside = false;
  let scarf: Scarf | null = null;
  let drawnLie = lie;
  let progress = 0;
  /** How far a hand on the keyboard has it towards whole, over the scroll's progress; begun, it is finished. */
  let finished = 0;
  let near = false;

  /* ---- Its pieces on the ground ---- */

  const ball = document.createElement("div");
  ball.className = "scarf__ball";
  const gloss = document.createElement("i");
  const place = (element: HTMLElement, s: number, t: number, more = "") => {
    const [x, y] = drawnLie.across ? [s, t] : [t, s];
    element.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${more}`;
  };

  /* ---- The days: which is chosen, and what the words say ---- */

  let now = today;
  let chosen = -1;
  let ringed = false;
  let said = -1;
  let showing = -1;
  const say = () => {
    const at = chosen < 0 ? now : chosen;
    if (at === said || !scarf) return;
    said = at;
    const { count: many, date: on, level } = year.days[at];
    write(count, grouped(many));
    write(unit, many === 1 ? units.one : units.many);
    write(date, formatContributionDate(on, { month: drawnLie.across ? "long" : "short" }));
    if (swatchVisible && showing !== level) {
      swatch.replaceChildren(scarf.swatch(level));
      showing = level;
    }
  };
  /** Told to a screen reader only when someone chooses: what the scroll has reached is not news. */
  const tell = () => {
    const at = chosen < 0 ? today : chosen;
    hit.setAttribute("aria-valuenow", String(at + 1));
    hit.setAttribute("aria-valuetext", `${formatContributionDate(year.days[at].date)}: ${grouped(year.days[at].count)}`);
  };
  const choose = (next: number, ring = false) => {
    const to = Math.min(next, now);
    if (!scarf || (to === chosen && ring === ringed)) return;
    chosen = to;
    ringed = ring;
    say();
    tell();
    const { canvas, s, t } = scarf.lift;
    canvas.style.visibility = to < 0 ? "hidden" : "visible";
    if (to < 0) return;
    const [x, y] = scarf.raise(to, ring);
    place(canvas, x - s, y - t);
    if (!reduced.matches) canvas.animate([{ scale: 0.72 }, { scale: 1.05, offset: 0.6 }, { scale: 1 }], { duration: 200, easing: "cubic-bezier(.22,1,.36,1)" });
  };

  /* ---- The knitting, where the scroll has it ---- */

  let drawnTo = -1;
  const knit = () => {
    if (!scarf || !near) return;
    const { b, across, weeks } = drawnLie;
    const full = b * weeks;
    const done = Math.max(progress, finished);
    const along = reach(drawnLie, done);
    if (along === drawnTo) return;
    drawnTo = along;
    const whole = along >= full - 0.5;

    const tick = whole ? 0 : Math.sin((along / b) * 3 * Math.PI * 0.5) * 0.03 * clamp((full - along) / (2 * b));
    const stand: Stand = scarf.stand(along, tick);
    const off = middle(drawnLie, along);
    place(scarf.pins.canvas, along - scarf.pins.s, off - scarf.pins.t);
    // Uncovered up to the needles: past the last row nothing was drawn, so once whole the clip-path can be dropped.
    if (whole) {
      if (scarf.cloth.canvas.style.clipPath) scarf.cloth.canvas.style.clipPath = "";
    } else {
      const step = (year.last - 3.5) * b;
      const { s: s0, t: t0 } = scarf.cloth;
      const corner = (s: number, t: number) => {
        const [x, y] = [`${(s + s0).toFixed(1)}px`, `${(t + t0 + off).toFixed(1)}px`];
        return across ? `${x} ${y}` : `${y} ${x}`;
      };
      const edges: [number, number][] = [
        [-s0, -7 * b],
        [stand.working(-4 * b), -7 * b],
        [stand.working(-4 * b), -4 * b],
        [stand.working(step), step],
        [stand.resting(step) - 0.1 * b, step],
        [stand.resting(4 * b), 4 * b],
        [stand.resting(4 * b), 7 * b],
        [-s0, 7 * b],
      ];
      scarf.cloth.canvas.style.clipPath = `polygon(${edges.map(([s, t]) => corner(s, t)).join()})`;
    }

    const left = 1 - along / full;
    const rests: [number, number] = across ? [full + 6.1 * b, 1.5 * b] : [along + 5.6 * b, 1.3 * b];
    place(ball, ...rests, ` scale(${(1 + 0.2 * left).toFixed(3)})`);
    scarf.wool.canvas.style.transform = `rotate(${(left * (across ? 200 : 900)).toFixed(1)}deg)`;
    const origin: [number, number] = across ? [0, 2 * b] : [b - along, 5 * b];
    scarf.pay(stand.from, rests, origin);
    place(scarf.lead.canvas, -origin[0], -origin[1]);
    for (let i = 0; i < months.length; i += 1) {
      const month = months[i];
      const nextOpacity = clamp((along - Number(month.dataset.week) * b) / b - 0.6).toFixed(2);
      if (monthOpacity[i] !== nextOpacity) {
        monthOpacity[i] = nextOpacity;
        month.style.opacity = nextOpacity;
      }
    }
    // Down a phone the day stands beside the cloth, once there is cloth for it to stand beside.
    const nextDayOpacity = beside && Math.min(window.innerHeight * DAY_ROOM, along) < DAY_PX ? "0" : "";
    if (dayOpacity !== nextDayOpacity) {
      dayOpacity = nextDayOpacity;
      day.style.opacity = nextDayOpacity;
    }

    for (const item of words) {
      const nextPassed = whole || along >= item.clear;
      if (item.passed !== nextPassed) {
        item.passed = nextPassed;
        item.element.toggleAttribute("data-passed", nextPassed);
      }
    }

    now = whole ? today : newest(year, drawnLie, along);
    if (now !== totalNow) {
      totalNow = now;
      write(total, grouped(counted(year, now)));
    }
    if (chosen > now) choose(-1);
    say();
  };

  /* ---- Its making, a little at a time ---- */

  let made = "";
  let making = 0;
  const idle = typeof window.requestIdleCallback === "function";
  const dark = () => document.documentElement.dataset.lights === "on";
  const soon = () => {
    const box = row.getBoundingClientRect();
    return box.top < window.innerHeight * 1.2 && box.bottom > -window.innerHeight * 0.2;
  };
  const swap = (next: Scarf, of: Lie) => {
    scarf?.free();
    for (const piece of [scarf?.cloth, scarf?.lead, scarf?.pins, scarf?.lift]) piece?.canvas.remove();
    scarf = next;
    drawnLie = of;
    ground.prepend(next.cloth.canvas);
    place(next.cloth.canvas, -next.cloth.s, -next.cloth.t);
    for (const piece of [next.under, next.wool]) Object.assign(piece.canvas.style, { left: `${-piece.s}px`, top: `${-piece.s}px` });
    ball.replaceChildren(next.under.canvas, next.wool.canvas, gloss);
    ball.style.setProperty("--r", `${next.ball - of.b * 0.03}px`);
    next.lift.canvas.style.visibility = "hidden";
    ground.append(next.lead.canvas, ball, next.pins.canvas, next.lift.canvas);
    swatch.replaceChildren();
    for (const month of months) month.style.setProperty("--drift", `${middle(of, Number(month.dataset.week) * of.b).toFixed(1)}px`);
    row.dataset.drawn = "";
    const swatchStyle = getComputedStyle(swatch);
    swatchVisible = swatchStyle.visibility !== "hidden" && swatchStyle.display !== "none";
    drawnTo = said = showing = chosen = totalNow = -1;
    monthOpacity.fill("");
    dayOpacity = day.style.opacity;
    for (const item of words) {
      item.passed = false;
      item.element.removeAttribute("data-passed");
    }
    // Drawn where it stands even if that is out of sight, so nothing is first drawn as it comes into view.
    const seen = near;
    near = true;
    knit();
    near = seen;
  };
  const make = () => {
    const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const key = [lie.across, lie.b.toFixed(2), k, dark()].join();
    if (key === made) return;
    made = key;
    const of = lie;
    const steps = makeScarf(year, of, k, dark());
    const turn = (budget: number) => {
      if (!alive || made !== key) return;
      const until = performance.now() + budget;
      let step = steps.next();
      while (!step.done && performance.now() < until) step = steps.next();
      if (step.done) return swap(step.value, of);
      next();
    };
    const next = () => {
      if (soon() || !idle) making = requestAnimationFrame(() => turn(idle ? SLICE_MS.soon : SLICE_MS.idle));
      else window.requestIdleCallback((deadline) => turn(Math.min(SLICE_MS.idle, Math.max(2, deadline.timeRemaining() - 2))), { timeout: 120 });
    };
    next();
  };

  /* ---- Its place on the page ---- */

  const measure = () => {
    const over = hit.getBoundingClientRect();
    // On paper it has no box, and what is drawn stays for when the page is back.
    if (!over.height) return;
    const style = getComputedStyle(row);
    const across = style.getPropertyValue("--across").trim() === "1";
    passes = Number(style.getPropertyValue("--passes")) || 0.5;
    lie = { b: (across ? over.width : over.height) / year.weeks, across, weeks: year.weeks };
    const box = ground.getBoundingClientRect();
    groundAt = box.top - row.getBoundingClientRect().top;
    beside = !across && day.getBoundingClientRect().left > box.left;
    for (const one of words) one.clear = across ? 0 : one.element.getBoundingClientRect().bottom - box.top + NEEDLE_RISES * lie.b;
    if (scarf && row.dataset.drawn !== undefined) {
      const style = getComputedStyle(swatch);
      const nextVisible = style.visibility !== "hidden" && style.display !== "none";
      if (nextVisible && !swatchVisible) {
        swatchVisible = true;
        said = showing = -1;
        say();
      } else swatchVisible = nextVisible;
    }
    make();
  };
  measure();
  const build = assemble(row, {
    tracks: [],
    range: () => {
      measure();
      const high = window.innerHeight;
      if (!lie.across) return { start: high * (1 - NEEDLES_AT) + groundAt, length: lie.b * lie.weeks };
      // The window stands still while it is knitted, for as long as the row has room over what stands in it.
      const room = row.offsetHeight - stage.offsetHeight;
      return room > 1 ? { start: high * (1 - STANDS_AT), length: high * STANDS_AT + room * 0.94 } : { start: groundAt + 2 * lie.b, length: high * passes };
    },
    exact: true,
    paint: (at) => {
      progress = at;
      knit();
    },
  });
  const nearing = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      knit();
    },
    { rootMargin: "60% 0px" },
  );
  nearing.observe(row);
  // The room changes with the light.
  const relit = new MutationObserver(make);
  relit.observe(document.documentElement, { attributeFilter: ["data-lights"] });

  /* ---- The hand ---- */

  const under = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
    const box = ground.getBoundingClientRect();
    const [x, y] = [clientX - box.left, clientY - box.top];
    return drawnLie.across ? dayAt(year, drawnLie, now, x, y) : dayAt(year, drawnLie, now, y, x);
  };
  const listening = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(type: K, listener: (event: HTMLElementEventMap[K]) => void, passive?: boolean) => hit.addEventListener(type, listener, { signal: listening.signal, passive });
  on("pointermove", (event) => event.pointerType === "mouse" && choose(under(event)));
  on("pointerleave", (event) => event.pointerType === "mouse" && !hit.matches(":focus-visible") && choose(-1));
  on("click", (event) => choose(under(event)));

  // A finger: a tap takes the nearest day. Held a moment, or set off across the page, it is drawn along the cloth and the
  // page stays still; set off up or down, it has the page (touch-action: pan-y).
  let rests = 0;
  let held = false;
  let from: Touch | null = null;
  on(
    "touchstart",
    (event) => {
      window.clearTimeout(rests);
      held = false;
      if (event.touches.length > 1) return;
      const first = (from = event.touches[0]);
      rests = window.setTimeout(() => {
        held = true;
        choose(under(first));
      }, HOLD.ms);
    },
    // Not passive, though it cancels nothing: see press.ts.
    false,
  );
  on(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!held && from) {
        const [dx, dy] = [Math.abs(touch.clientX - from.clientX), Math.abs(touch.clientY - from.clientY)];
        if (Math.max(dx, dy) > HOLD.px) window.clearTimeout(rests);
        held = dx > HOLD.px && dx > dy * 1.2;
      }
      if (!held) return;
      if (event.cancelable) event.preventDefault();
      choose(under(touch));
    },
    false,
  );
  const lifted = () => {
    window.clearTimeout(rests);
    held = false;
  };
  on("touchend", lifted);
  on("touchcancel", lifted);
  on("contextmenu", (event) => window.matchMedia("(pointer: coarse)").matches && event.preventDefault());

  // The keyboard has the whole year: what is left is knitted as focus arrives, and the last day is chosen.
  let finishing = 0;
  const inView = () => {
    if (drawnLie.across) return;
    const y = ground.getBoundingClientRect().top + (Math.floor((chosen + year.before) / 7) + 0.5) * drawnLie.b;
    const [low, high] = [window.innerHeight * 0.25, window.innerHeight * 0.58];
    if (y < low || y > high) window.scrollBy({ top: y - (y < low ? low : high), behavior: "instant" });
  };
  const finish = () => {
    cancelAnimationFrame(finishing);
    finished = 1;
    knit();
  };
  on("focus", () => {
    if (!hit.matches(":focus-visible")) return;
    const start = performance.now();
    const gone = progress;
    const run = (time: number) => {
      const t = reduced.matches ? 1 : clamp((time - start) / FINISH_MS);
      finished = gone + (1 - gone) * (1 - (1 - t) ** 3);
      knit();
      if (t < 1) return void (finishing = requestAnimationFrame(run));
      if (chosen < 0) choose(today, true);
      inView();
    };
    finishing = requestAnimationFrame(run);
  });
  on("blur", () => {
    if (finished) finish();
    choose(-1);
  });
  on("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape") return choose(-1);
    const to = stepped(event.key, chosen < 0 ? today : chosen, today, drawnLie.across);
    if (to === null) return;
    event.preventDefault();
    finish();
    choose(to, true);
    inView();
  });

  return () => {
    alive = false;
    cancelAnimationFrame(making);
    cancelAnimationFrame(finishing);
    window.clearTimeout(rests);
    listening.abort();
    build.stop();
    nearing.disconnect();
    relit.disconnect();
    for (const piece of [scarf?.cloth, scarf?.lead, scarf?.pins, scarf?.lift]) piece?.canvas.remove();
    ball.remove();
    swatch.replaceChildren();
    scarf?.free();
    total.textContent = grouped(year.total);
    delete row.dataset.drawn;
  };
}
