import { assemble } from "@/components/parts/assembly-engine";
import { handlePresses } from "@/components/parts/press";
import { arriving, atRest, hanging, held, swung, type Hand } from "@/components/site/guest-pass-state";
import { inkSignature } from "@/components/site/signature-ink";
import { createSignature, LINE } from "@/components/site/signature-state";

/*
 * The visitor's pass on the page (calm climb): it swings in on its peg as the scroll brings it, on the assembly engine, and
 * swings and gives when it is held, on the press module the other passes use. Its line takes a pen, a finger or a typed
 * name, which never reach the pass under it. guest-pass-state.ts and signature-state.ts say how each goes.
 */

/** The scroll its swinging in takes, in windows: at most, and at most of what the page has left under it. */
const ARRIVES = { length: 0.8, of: 0.94 } as const;
/** How long a held finger may keep still, in ms. */
const HOLDS_MS = 8000;
/** The push that New seed gives it, and what it comes in with when it is late and already in view. */
const NUDGE = 0.3;
const LATE = 1.2;
/** Where the signature is kept on this device. */
const KEY = "eb-signature";

export type Hung = { nudge: () => void; clear: (byKey: boolean) => void; stop: () => void };

export function hangPass(root: HTMLElement, { turn, signed }: { turn: () => void; signed: (on: boolean) => void }): Hung {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`.guest__${name}`)!;
  const hang = find("hang");
  const gives = [...root.querySelectorAll<HTMLElement>("[data-give]")];
  const glares = [...root.querySelectorAll<HTMLElement>(".guest__glare > i")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listening = new AbortController();
  const { signal } = listening;

  /* ---- How it hangs ---- */

  let swing = hanging();
  let hand: Hand | null = null;
  let progress = 1;
  let angle = 0;
  let given = 0;
  let frame = 0;
  let last = 0;

  const put = () => {
    angle = reduced.matches ? 0 : swing.angle + arriving(progress, window.innerWidth > 720);
    hang.style.transform = `rotate(${((angle * 180) / Math.PI).toFixed(2)}deg)`;
    // The window's reflection slides over the holder as it turns to the light.
    const slide = `translateX(${(Math.min(1, Math.max(0, 0.5 + angle * 1.3)) * 100 - 50).toFixed(1)}%)`;
    glares.forEach((glare) => (glare.style.transform = slide));
    if (swing.give === given) return;
    given = swing.give;
    gives.forEach((part) => (part.style.transform = given ? `translateY(${given.toFixed(2)}px)` : ""));
  };
  const step = (now: number) => {
    frame = 0;
    swing = swung(swing, Math.min(0.03, last ? Math.max(0.001, (now - last) / 1000) : 0.016), hand);
    last = now;
    if (!hand && atRest(swing)) swing = hanging();
    put();
    if (hand || !atRest(swing)) frame = requestAnimationFrame(step);
  };
  const go = () => {
    if (frame || reduced.matches) return;
    last = 0;
    frame = requestAnimationFrame(step);
  };

  const build = assemble(root, {
    tracks: [],
    range: () => {
      const high = window.innerHeight;
      // The page ends under it, so it has to be still by then, however tall the window.
      const left = document.documentElement.scrollHeight - high - window.scrollY;
      const room = high - (root.getBoundingClientRect().top - left);
      return { start: 0, length: Math.max(1, Math.min(high * ARRIVES.length, room * ARRIVES.of)) };
    },
    paint: (at) => {
      progress = at;
      put();
    },
  });
  // Come too late to be brought in by the scroll, it is hung there and then.
  const box = root.getBoundingClientRect();
  if (box.top < window.innerHeight * 0.7 && box.bottom > 0) {
    swing.turning = LATE;
    go();
  }
  reduced.addEventListener(
    "change",
    () => {
      hand = null;
      swing = hanging();
      put();
    },
    { signal },
  );

  let from = 0;
  const presses = handlePresses(
    [...root.querySelectorAll<HTMLElement>(".guest__press")],
    () => hang.offsetWidth,
    {
      hold: () => {
        from = swing.angle;
        root.dataset.held = "";
      },
      move: ({ dx, dy }) => {
        if (reduced.matches) return;
        hand = held(from, dx, dy);
        go();
      },
      tap: turn,
      release: () => {
        hand = null;
        delete root.dataset.held;
        go();
      },
    },
    { scroll: "y", idle: HOLDS_MS },
  );

  /* ---- The line ---- */

  const pad = find<HTMLCanvasElement>("ink");
  const typing = find<HTMLInputElement>("type");
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    // Refused storage keeps the name for this page only.
  }
  const signature = createSignature(stored);
  const ink = inkSignature(signature, pad, find<HTMLCanvasElement>("through-ink"));
  const keep = () => {
    signed(signature.signed);
    ink.draw();
    try {
      const kept = signature.kept();
      if (kept) window.localStorage.setItem(KEY, kept);
      else window.localStorage.removeItem(KEY);
    } catch {}
  };
  typing.value = signature.typed;
  signed(signature.signed);

  /** Where the pen is on the line, whichever way the pass hangs. */
  const onLine = ({ clientX, clientY }: PointerEvent): [number, number] => {
    const box = pad.getBoundingClientRect();
    const [x, y] = [clientX - box.left - box.width / 2, clientY - box.top - box.height / 2];
    const [cos, sin] = [Math.cos(-angle), Math.sin(-angle)];
    const fine = LINE.width / pad.offsetWidth;
    return [(x * cos - y * sin) * fine + LINE.width / 2, (x * sin + y * cos) * fine + LINE.height / 2];
  };
  let pen: number | null = null;
  let rests = 0;
  pad.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button || pen !== null) return;
      event.preventDefault();
      pen = event.pointerId;
      pad.setPointerCapture(pen);
      signature.begin(...onLine(event), performance.now());
      ink.draw();
      rests = window.setInterval(() => {
        signature.rest(performance.now());
        ink.draw();
      }, 16);
    },
    { signal },
  );
  pad.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId !== pen) return;
      const path = event.getCoalescedEvents?.() ?? [];
      for (const at of path.length ? path : [event]) signature.move(...onLine(at), at.timeStamp, performance.now());
      ink.draw();
    },
    { signal },
  );
  const lift = (event: PointerEvent) => {
    if (event.pointerId !== pen) return;
    pen = null;
    window.clearInterval(rests);
    signature.end();
    keep();
  };
  pad.addEventListener("pointerup", lift, { signal });
  pad.addEventListener("pointercancel", lift, { signal });

  const type = () => {
    const kept = signature.type(typing.value, performance.now(), reduced.matches);
    if (typing.value !== kept) typing.value = kept;
    keep();
  };
  // A letter still being composed is not a letter yet.
  typing.addEventListener("input", (event) => (event as InputEvent).isComposing || type(), { signal });
  typing.addEventListener("compositionend", type, { signal });
  typing.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Backspace" || typing.value) return;
      signature.undo();
      keep();
    },
    { signal },
  );

  return {
    nudge: () => {
      swing.turning += NUDGE;
      go();
    },
    clear: (byKey) => {
      signature.clear();
      typing.value = "";
      keep();
      // The cross goes with the name, so a keyboard that pressed it is given the line.
      if (byKey) typing.focus({ preventScroll: true });
    },
    stop: () => {
      listening.abort();
      cancelAnimationFrame(frame);
      window.clearInterval(rests);
      presses.dispose();
      build.stop();
      ink.stop();
    },
  };
}
