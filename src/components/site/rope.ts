import { assemble, type Track } from "@/components/parts/assembly-engine";
import { COMES, cord, CORDS, find, laid, leaves, lie, ropeAcross, ropeDown, taken, vertices, write, type Rope } from "@/components/site/rope-build";
import { paintRope, ropeInk, type Ink } from "@/components/site/rope-ink";
import { resting, ropeStart, settled, step, type Asked, type Held, type RopeState } from "@/components/site/rope-state";

/*
 * Where I'm headed's rope on the page (calm climb): it lies on one canvas across the window, behind the section's words,
 * and the scroll lays it, on the assembly engine. rope-build.ts says where its cords lie, rope-state.ts how they move,
 * and rope-ink.ts draws them. It is drawn only when something has changed and it is near the window, so at rest it costs
 * nothing. This module and those load when the section is getting near (headed-scene.tsx).
 */

/** What the rope tells the section: the cord in the hand (null once let go), and a press on a cord, or beside them all. */
export type RopeHand = { hold: (cord: number | null) => void; press: (cord: number | null) => void };
export type HungRope = { /** Draws this cord out of the lay, and the others back in. */ show: (out: number | null) => void; stop: () => void };

/** The stylesheet's own width for the rope beside the words (headed.css). */
const ACROSS = "(min-width: 900px)";
/** A press that moves less than this is a press; a finger that rests this long has taken hold, whichever way it goes next. */
const PRESS = { mouse: 5, touch: 10, rests: 170 } as const;
/** How near a cord is near enough, in px. */
const NEAR = { mouse: 4, touch: 12 } as const;
/** How long the page is still before the first draw, which the graphics driver takes its time over. */
const STILL_MS = 160;

/** Wide, each part's words come in as its cord reaches them. */
const words: readonly Track[] = COMES.map(([from, to], index) => ({
  part: `strand-${index}`,
  keys: [
    { at: from + (to - from) * 0.6, opacity: 0 },
    { at: to, opacity: 1 },
  ],
}));

/** Hangs the rope behind `stage`'s words, in `place`; `section` is the whole stretch of page it is laid over. */
export function hangRope({ section, stage, place }: { section: HTMLElement; stage: HTMLElement; place: HTMLElement }, hand: RopeHand): HungRope {
  const across = window.matchMedia(ACROSS);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parts = [...stage.querySelectorAll<HTMLElement>(".headed__parts > li")];
  const cords = CORDS.map(cord);

  let alive = true;
  let rope: Rope | null = null;
  let state: RopeState | null = null;
  let progress = 0;
  let out: number | null = null;
  let held: Held | null = null;

  /* ---- The canvas: WebGL's, or a plain one with the finished rope ---- */

  let ink: Ink | null = null;
  let drawing: HTMLCanvasElement | null = null;
  let spare: HTMLCanvasElement | null = null;
  /** Whether the shaders have been through the graphics driver once. */
  let warmed = false;
  const sheet = () => {
    const canvas = document.createElement("canvas");
    place.append(canvas);
    return canvas;
  };
  let plain: Float32Array | null = null;
  const finished = () => plain !== null;

  const dark = () => document.documentElement.dataset.lights === "on";
  const draw = () => {
    if (!rope || !state || !(plain || (ink && warmed))) return;
    const at = laid(rope, state.laid);
    const pulled = state.cords.map(({ out: far, at: from, side, hand: by }) => ({ out: from === null ? 0 : far, at: from ?? 0, side, hand: by }));
    const points = plain ?? ink!.vertices;
    for (const index of CORDS) {
      lie(rope, index, at, pulled, cords[index]);
      write(rope, index, at, cords[index], points);
    }
    const picture = { width: rope.width, height: rope.height, r: rope.r, counts: cords.map(({ count }) => count), dark: dark() };
    if (plain && spare) paintRope(spare, plain, picture);
    else ink!.draw(picture);
  };

  /* ---- A frame, only while something moves ---- */

  let near = false;
  let moving = 0;
  let last = 0;
  const asked = (): Asked => ({ laid: finished() ? 1 : progress, out: held ? held.cord : out, held, leaves: (index) => leaves(rope!, index, laid(rope!, state!.laid)) });
  const frame = (now: number) => {
    moving = 0;
    if (!rope || !state) return;
    const ask = asked();
    const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60;
    // Gone by, it is finished in one draw: nothing goes on moving that can't be seen, under something else that is building.
    state = reduced.matches || !near ? settled(state, ask) : step(state, ask, dt);
    draw();
    last = now;
    if (!resting(state, ask)) moving = requestAnimationFrame(frame);
  };
  /** Draws it once more, and on until it is still. */
  const go = () => {
    if (!alive || !near || moving) return;
    last = 0;
    moving = requestAnimationFrame(frame);
  };

  /** The same though it is out of sight, so that what is drawn there is never out of date. */
  const anyway = () => {
    const seen = near;
    near = true;
    go();
    near = seen;
  };

  /* ---- Its first draw, when the page is still or the rope is about to be seen ---- */

  let scrolled = 0;
  const scrolling = () => {
    scrolled = performance.now();
  };
  const warm = (made: Ink) => {
    const jobs = [...made.warm];
    const next = () => {
      if (!alive || ink !== made) return;
      const box = section.getBoundingClientRect();
      const soon = box.top < window.innerHeight * 1.3 && box.bottom > -window.innerHeight * 0.3;
      if (!made.ready() || (performance.now() - scrolled < STILL_MS && !soon)) return void requestAnimationFrame(next);
      jobs.shift()?.();
      if (jobs.length) return void requestAnimationFrame(next);
      warmed = true;
      // Drawn at its true size now, so nothing is made as it comes into view.
      anyway();
    };
    requestAnimationFrame(next);
  };
  const finish = () => {
    spare ??= sheet();
    plain ??= vertices();
    if (state) state = { ...state, laid: 1 };
    go();
  };
  const open = () => {
    drawing = sheet();
    ink = ropeInk(drawing);
    if (ink) return warm(ink);
    drawing.remove();
    drawing = null;
    // Nothing is laid by the scroll then, so the page gives it no room to be (headed.css).
    section.dataset.rope = "plain";
    finish();
  };
  // A context that is lost leaves the rope finished where it is, and drawn again once it is back.
  const lost = (event: Event) => {
    event.preventDefault();
    ink = null;
    warmed = false;
    if (drawing) drawing.hidden = true;
    finish();
  };
  const found = () => {
    if (!alive || !drawing) return;
    ink = ropeInk(drawing);
    if (!ink) return;
    drawing.hidden = false;
    spare?.remove();
    spare = plain = null;
    warm(ink);
  };

  /* ---- Its place on the page ---- */

  const measure = () => {
    const box = stage.getBoundingClientRect();
    const wide = document.documentElement.clientWidth;
    const words = stage.querySelector<HTMLElement>(".headed__lead")!.getBoundingClientRect();
    const list = stage.querySelector<HTMLElement>(".headed__parts")!.getBoundingClientRect();
    const beside = across.matches;
    const top = beside ? Math.max(0, words.bottom - box.top - 6) : 0;
    const rows = parts.map((part) => {
      const row = part.getBoundingClientRect();
      const title = part.querySelector("p")!.getBoundingClientRect();
      return { top: row.top - box.top - top, bottom: row.bottom - box.top - top, mid: (title.top + title.bottom) / 2 - box.top - top };
    });
    const room = { wide, high: window.innerHeight, tall: box.height - top, left: list.left, right: list.right, rows };
    rope = beside ? ropeAcross(room) : ropeDown(room);
    place.style.cssText = `top:${top}px;left:${-box.left}px;width:${wide}px;height:${box.height - top}px`;
    // A stage taller than the window stands by its foot, so its last words are never left under the fold.
    stage.style.setProperty("--over", `${Math.min(0, window.innerHeight - box.height)}px`);
  };
  measure();
  const build = assemble(section, {
    tracks: across.matches ? words : [],
    range: () => {
      measure();
      const high = window.innerHeight;
      const tall = stage.offsetHeight;
      // Beside the words, the window stands still while the rope is laid, for as long as the section has room.
      const room = section.offsetHeight - tall;
      if (rope?.shape.kind === "down") return rope.shape.range;
      return room > 1 ? { start: high * 0.54, length: high * 0.46 + room * 0.95 } : { start: high * 0.55, length: tall - high * 0.45 };
    },
    exact: true,
    paint: (at) => {
      progress = at;
      state ??= ropeStart(at);
      go();
    },
  });
  const turned = () => {
    state = null;
    build.retell(across.matches ? words : []);
  };
  across.addEventListener("change", turned);
  const resized = new ResizeObserver(() => {
    measure();
    anyway();
  });
  resized.observe(stage);

  const nearing = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      go();
    },
    { rootMargin: "0px 0px 50%" },
  );
  nearing.observe(stage);
  // The room changes with the light, all at once.
  const relit = new MutationObserver(() => near && draw());
  relit.observe(document.documentElement, { attributeFilter: ["data-lights"] });

  /* ---- The hand ---- */

  type Grip = { id: number; cord: number; s: number; x: number; y: number; touch: boolean; held: boolean; rests: number };
  let grip: Grip | null = null;
  const spot = (event: PointerEvent) => {
    const box = place.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };
  const under = (event: PointerEvent) => rope && find(rope, cords, spot(event), event.pointerType === "mouse" ? NEAR.mouse : NEAR.touch);
  const pull = (by: readonly [number, number]) => {
    if (!grip || !rope) return;
    if (!grip.held) {
      grip.held = true;
      place.dataset.held = "";
      hand.hold(grip.cord);
    }
    held = { cord: grip.cord, by, ...taken(rope, grip.s, by) };
    go();
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0 || grip) return;
    const on = under(event);
    if (!on) return event.pointerType === "mouse" ? hand.press(null) : undefined;
    const touch = event.pointerType !== "mouse";
    grip = { id: event.pointerId, cord: on.cord, s: on.s, x: event.clientX, y: event.clientY, touch, held: false, rests: touch ? window.setTimeout(() => pull([0, 0]), PRESS.rests) : 0 };
    place.setPointerCapture(event.pointerId);
    if (!touch) event.preventDefault();
  };
  const move = (event: PointerEvent) => {
    if (!grip) {
      if (event.pointerType === "mouse") place.toggleAttribute("data-near", under(event) !== null);
      return;
    }
    if (event.pointerId !== grip.id) return;
    const by = [event.clientX - grip.x, event.clientY - grip.y] as const;
    if (!grip.held) {
      if (Math.hypot(...by) < (grip.touch ? PRESS.touch : PRESS.mouse)) return;
      // A finger that sets off up or down has the page (touch-action: pan-y).
      if (grip.touch && Math.abs(by[1]) >= Math.abs(by[0])) return drop();
    }
    pull(by);
  };
  const drop = () => {
    const was = grip;
    grip = held = null;
    if (!was) return;
    window.clearTimeout(was.rests);
    delete place.dataset.held;
    if (was.held) hand.hold(null);
    go();
  };
  const up = (event: PointerEvent) => {
    if (!grip || event.pointerId !== grip.id) return;
    const pressed = event.type === "pointerup" && !grip.held ? grip.cord : null;
    drop();
    if (pressed !== null) hand.press(pressed);
  };
  // Once a cord is in the hand, the page stays where it is.
  const still = (event: TouchEvent) => {
    if (grip?.held && event.cancelable) event.preventDefault();
  };
  const listeners = [
    ["pointerdown", down],
    ["pointermove", move],
    ["pointerup", up],
    ["pointercancel", up],
    ["lostpointercapture", up],
  ] as const;
  for (const [type, listener] of listeners) place.addEventListener(type, listener);
  place.addEventListener("touchmove", still, { passive: false });
  place.addEventListener("webglcontextlost", lost, true);
  place.addEventListener("webglcontextrestored", found, true);
  window.addEventListener("scroll", scrolling, { passive: true });

  open();
  return {
    show: (next) => {
      out = next;
      go();
    },
    stop: () => {
      alive = false;
      cancelAnimationFrame(moving);
      drop();
      build.stop();
      across.removeEventListener("change", turned);
      resized.disconnect();
      nearing.disconnect();
      relit.disconnect();
      for (const [type, listener] of listeners) place.removeEventListener(type, listener);
      place.removeEventListener("touchmove", still);
      place.removeEventListener("webglcontextlost", lost, true);
      place.removeEventListener("webglcontextrestored", found, true);
      window.removeEventListener("scroll", scrolling);
      ink?.stop();
      place.replaceChildren();
      delete section.dataset.rope;
    },
  };
}
