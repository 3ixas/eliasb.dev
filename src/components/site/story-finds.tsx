"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { roleStoryScenes } from "@/content/stretch/role-story-scenes";

/*
 * The Role stories' small finds in the words (DESIGN.md "Small finds"; Take D 7), from the prototypes (take-d/take.js,
 * stories/final/final.js and shared-stories/stories.js). Each is a phrase the story already says: on the server and
 * without script it is the plain phrase (its small drawing beside it, hidden from assistive technology); once the page
 * has hydrated it is the control. A span with a button's role wraps with its sentence, unlike a <button>, and keeps the
 * button's name, focus, Enter and Space. With reduced motion every find goes straight to its end. Styles are in
 * role-story.css.
 */

/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};
export const useReady = () => useSyncExternalStore(never, () => true, () => false);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Enter and Space press a span with the button's role, as they would a button. */
const pressKeys = (press: () => void) => (event: KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  press();
};

/** A status line: set to "" then the words on the next frame, so the same words are read again. */
export function useSaid(): [string, (words: string) => void] {
  const [said, setSaid] = useState("");
  // The same function for the component's life, so an effect that says something does not start over at each draw.
  const say = useCallback((words: string) => {
    setSaid("");
    requestAnimationFrame(() => setSaid(words));
  }, []);
  return [said, say];
}

export function Status({ children }: { children: string }) {
  return (
    <span className="sr-only" role="status">
      {children}
    </span>
  );
}

/** A phrase that is a button once the page is up. */
export function PhraseButton({
  className,
  pressed,
  onPress,
  onAnimationEnd,
  children,
  ...rest
}: { className: string; pressed?: boolean; onPress: () => void; onAnimationEnd?: () => void; children: ReactNode } & Record<`data-${string}`, string | undefined>) {
  const ready = useReady();
  return (
    <span
      className={className}
      role={ready ? "button" : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-pressed={ready ? pressed : undefined}
      onClick={ready ? onPress : undefined}
      onKeyDown={ready ? pressKeys(onPress) : undefined}
      onAnimationEnd={onAnimationEnd}
      {...rest}
    >
      {children}
    </span>
  );
}

/* ---- BNP Paribas ---- */

/** "both CPU and GPU": pressed, the same tests land on each, CPU, then GPU. */
export function Runs() {
  const { phrase, paths, said: words } = roleStoryScenes["bnp-paribas"].runs;
  const [run, setRun] = useState(0);
  const [said, say] = useSaid();
  const [before, between, after] = [phrase.slice(0, phrase.indexOf(paths[0])), phrase.slice(phrase.indexOf(paths[0]) + paths[0].length, phrase.indexOf(paths[1])), phrase.slice(phrase.indexOf(paths[1]) + paths[1].length)];
  return (
    <>
      <PhraseButton
        className="runs"
        data-run={run > 0 ? "" : undefined}
        onPress={() => {
          setRun((count) => count + 1);
          say(words);
        }}
      >
        {before}
        {/* A new key each run, so its ticks play again. */}
        <span key={`a${run}`} className="runs__p">
          {paths[0]}
        </span>
        {between}
        <span key={`b${run}`} className="runs__p">
          {paths[1]}
        </span>
        {after}
      </PhraseButton>
      <Status>{said}</Status>
    </>
  );
}

/**
 * "Give AI work phases": its five phases marked in the sentence; pressing "skipping ahead" lights them in order, each as
 * its own stage. `text` is the point's sentence, which names every phase and the phrase.
 */
export function Phased({ text }: { text: string }) {
  const { phrase, phases, said: words } = roleStoryScenes["bnp-paribas"].skip;
  const [done, setDone] = useState(0);
  const [held, setHeld] = useState(false);
  const [said, say] = useSaid();
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const press = () => {
    timers.current.forEach(clearTimeout);
    setHeld(false);
    requestAnimationFrame(() => setHeld(true));
    say(words);
    if (reduced()) return setDone(phases.length);
    setDone(0);
    timers.current = phases.map((_, index) => window.setTimeout(() => setDone(index + 1), 380 + index * 420));
  };
  // The sentence cut at each phase in order, then at the phrase.
  const parts: ReactNode[] = [];
  let at = 0;
  phases.forEach((phase, index) => {
    const found = text.indexOf(phase, at);
    // The short form leaves the phases to the tray beside it.
    if (found < 0) return;
    parts.push(text.slice(at, found));
    parts.push(
      <span key={phase} className="ph" data-done={index < done ? "" : undefined}>
        {phase}
      </span>,
    );
    at = found + phase.length;
  });
  const found = text.indexOf(phrase, at);
  parts.push(text.slice(at, found));
  parts.push(
    <PhraseButton key="skip" className="skip" data-held={held ? "" : undefined} onAnimationEnd={() => setHeld(false)} onPress={press}>
      {phrase}
    </PhraseButton>,
  );
  parts.push(text.slice(found + phrase.length));
  return (
    <span className="phased">
      {parts}
      <Status>{said}</Status>
    </span>
  );
}

/** The months from July 2025 to this one, at least seven. */
const monthsSinceJuly2025 = () => {
  const now = new Date();
  return Math.max(7, (now.getFullYear() - 2025) * 12 + now.getMonth() - 6 + 1);
};

/**
 * Hold on to the six months: they run from July 2025, a month at a time; at six, production code; held on, to now. Let
 * go before six and they stop where they are. From the keyboard, the first press runs on to now, the next back through
 * the six months. The months are drawn once the page is up, since they count to today.
 */
export function HoldSix({ value, label }: { value: string; label: string }) {
  const { name, said: words } = roleStoryScenes["bnp-paribas"].six;
  const ready = useReady();
  const [total] = useState(() => (typeof window === "undefined" ? 7 : monthsSinceJuly2025()));
  const [shown, setShown] = useState(6);
  const [running, setRunning] = useState(false);
  const [said, setSaid] = useState("");
  const run = useRef({ n: 6, to: 6, held: false, timer: 0 });

  useEffect(() => () => clearInterval(run.current.timer), []);
  const show = (value_: number) => {
    run.current.n = value_;
    setShown(value_);
  };
  const tell = () => setSaid(run.current.n >= total ? words.now : words.six);
  const go = (from: number) => {
    const state = run.current;
    clearInterval(state.timer);
    show(from);
    if (reduced()) {
      show(state.to);
      tell();
      return;
    }
    setRunning(true);
    state.timer = window.setInterval(() => {
      if (state.n === 6 && state.held) state.to = total;
      if (state.n >= state.to) {
        clearInterval(state.timer);
        state.timer = 0;
        setRunning(false);
        tell();
        return;
      }
      show(state.n + 1);
    }, 105);
  };
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button) return;
    const state = run.current;
    state.held = true;
    state.to = reduced() ? total : 6;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}
    go(reduced() ? 6 : 0);
  };
  const up = () => {
    const state = run.current;
    if (!state.held) return;
    state.held = false;
    if (state.n >= 6 && state.timer) state.to = state.n;
  };
  return (
    <p className="essay__stat">
      <button
        type="button"
        className="hold6"
        aria-label={`${value}${name}`}
        data-six={shown >= 6 ? "" : undefined}
        data-now={shown >= total ? "" : undefined}
        data-running={running ? "" : undefined}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(event) => event.preventDefault()}
        onClick={(event) => {
          if (event.detail) return;
          const state = run.current;
          state.held = false;
          if (state.n >= total) {
            state.to = 6;
            go(0);
          } else {
            state.to = total;
            go(state.n);
          }
        }}
      >
        <strong>{value}</strong>
        <span className="months" aria-hidden="true">
          {ready &&
            Array.from({ length: total }, (_, month) => (
              <i key={month} data-six={month === 5 ? "" : undefined} data-now={month === total - 1 ? "" : undefined} data-on={month < shown ? "" : undefined} />
            ))}
        </span>
      </button>
      <span>{label}</span>
      <Status>{said}</Status>
    </p>
  );
}

/* ---- Joveen ---- */

/** "module by module": eight modules, dragged to Spring Boot one at a time; a slider after the words. */
export function Modules() {
  const { phrase, of } = roleStoryScenes.joveen.modules;
  const ready = useReady();
  const id = useId();
  const [moved, setMoved] = useState(0);
  const down = useRef(false);
  const set = (value: number) => setMoved(Math.min(8, Math.max(0, Math.round(value))));
  const fromX = (element: HTMLElement, x: number) => {
    const box = element.getBoundingClientRect();
    return ((x - box.left) / box.width) * 8 + 0.5;
  };
  const keys: Record<string, (value: number) => number> = {
    ArrowRight: (value) => value + 1,
    ArrowUp: (value) => value + 1,
    ArrowLeft: (value) => value - 1,
    ArrowDown: (value) => value - 1,
    PageUp: (value) => value + 2,
    PageDown: (value) => value - 2,
    Home: () => 0,
    End: () => 8,
  };
  return (
    <>
      <span id={id}>{phrase}</span>
      <span
        className="mods"
        role={ready ? "slider" : undefined}
        tabIndex={ready ? 0 : undefined}
        aria-labelledby={ready ? id : undefined}
        aria-valuemin={ready ? 0 : undefined}
        aria-valuemax={ready ? 8 : undefined}
        aria-valuenow={ready ? moved : undefined}
        aria-valuetext={ready ? of(moved) : undefined}
        aria-hidden={ready ? undefined : true}
        onPointerDown={(event) => {
          if (!ready || event.button !== 0) return;
          down.current = true;
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {}
          set(fromX(event.currentTarget, event.clientX));
        }}
        onPointerMove={(event) => down.current && set(fromX(event.currentTarget, event.clientX))}
        onPointerUp={() => (down.current = false)}
        onPointerCancel={() => (down.current = false)}
        onKeyDown={(event) => {
          const to = keys[event.key];
          if (!to) return;
          event.preventDefault();
          set(to(moved));
        }}
      >
        {Array.from({ length: 8 }, (_, index) => (
          <i key={index} data-on={index < moved ? "" : undefined} />
        ))}
      </span>
    </>
  );
}

/**
 * Hold: pressing fills over `ms`; let go early and it springs back; held through, it stays, and a press undoes it. Keys
 * toggle it at once.
 */
function useHold(ms: number) {
  const [on, setOn] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const was = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const stop = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  return {
    on,
    holding,
    handlers: {
      onPointerDown: (event: PointerEvent) => {
        if (event.button !== 0) return;
        was.current = on;
        if (on) return;
        setHolding(true);
        timer.current = window.setTimeout(() => {
          stop();
          setOn(true);
        }, ms);
      },
      onPointerUp: stop,
      onPointerCancel: stop,
      onPointerLeave: stop,
      onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    },
    /** A click: from the keyboard it toggles; from a pointer it only lets go of a find already held through. */
    click: (fromKeyboard: boolean) => {
      if (fromKeyboard) setOn((value) => !value);
      else if (was.current) {
        setOn(false);
        was.current = false;
      }
    },
  };
}

export function HoldPhrase({ kind, ms, phrase, glyph, style }: { kind: string; ms: number; phrase: string; glyph: ReactNode; style?: CSSProperties }) {
  const ready = useReady();
  const hold = useHold(ms);
  return (
    <span
      className={`sf sf--hold sf--${kind}`}
      style={{ "--hold": `${ms}ms`, ...style } as CSSProperties}
      data-holding={hold.holding ? "" : undefined}
      role={ready ? "button" : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-pressed={ready ? hold.on : undefined}
      onClick={ready ? (event) => hold.click(event.detail === 0) : undefined}
      onKeyDown={ready ? pressKeys(() => hold.click(true)) : undefined}
      {...(ready ? hold.handlers : {})}
    >
      {phrase}
      {glyph}
    </span>
  );
}

const CLOUD = "M8 17h15.5a5 5 0 0 0 .7-9.9A7.2 7.2 0 0 0 10.4 6 5.6 5.6 0 0 0 8 17z";

/** "fell by 18%": hold, and the cloud shrinks to what it costs now, 82% of its area. */
export function Cloud() {
  return (
    <HoldPhrase
      kind="cloud"
      ms={900}
      phrase={roleStoryScenes.joveen.cloud.phrase}
      style={{ "--to": Math.sqrt(0.82).toFixed(4) } as CSSProperties}
      glyph={
        <svg className="sf__g" viewBox="0 0 30 18" aria-hidden="true" focusable="false">
          <path className="sf__was" d={CLOUD} />
          <path className="sf__cloud" d={CLOUD} />
        </svg>
      }
    />
  );
}

/** A phrase that stays pressed or not, its drawing after the words. */
export function PressPhrase({ kind, phrase, glyph }: { kind: string; phrase: string; glyph: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <PhraseButton className={`sf sf--${kind}`} pressed={on} onPress={() => setOn((value) => !value)}>
      {phrase}
      {glyph}
    </PhraseButton>
  );
}

/** "1,000 code items": a square for each, 50 by 20; pressed, they are reviewed a row at a time. */
export function Items() {
  return (
    <PressPhrase
      kind="items"
      phrase={roleStoryScenes.joveen.items.phrase}
      glyph={
        <span className="sf__g sf__items" aria-hidden="true">
          <i className="sf__items-all" />
          <i className="sf__items-lit" />
        </span>
      }
    />
  );
}

/* ---- Optegra ---- */

/** "split tests": pressed, the test's two pages, and which one is lit, swap. */
export function Split() {
  return (
    <PressPhrase
      kind="ab"
      phrase={roleStoryScenes.optegra.split.phrase}
      glyph={
        <svg className="sf__g sf__ab" viewBox="0 0 22 16" aria-hidden="true" focusable="false">
          <rect className="sf__a" x="1" y="2" width="9" height="12" rx="1.6" />
          <rect className="sf__b" x="12" y="2" width="9" height="12" rx="1.6" />
        </svg>
      }
    />
  );
}

/** "ticketed them": tear the ticket's stub along its perforation (a switch: on is torn off). Keys and a press toggle it. */
export function Ticket() {
  const { phrase } = roleStoryScenes.optegra.ticket;
  const ready = useReady();
  const [on, setOn] = useState(false);
  const [tear, setTear] = useState<number | null>(null);
  const drag = useRef<{ x: number; moved: boolean; tear: number | null } | null>(null);
  const moved = useRef(false);
  const toggle = () => setOn((value) => !value);
  return (
    <span
      className="sf sf--ticket"
      role={ready ? "switch" : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-checked={ready ? on : undefined}
      data-dragging={tear !== null ? "" : undefined}
      style={{ "--tear": tear ?? (on ? 1 : 0) } as CSSProperties}
      onClick={
        ready
          ? () => {
              if (moved.current) {
                moved.current = false;
                return;
              }
              toggle();
            }
          : undefined
      }
      onKeyDown={ready ? pressKeys(toggle) : undefined}
    >
      {phrase}
      <span
        className="sf__g sf__ticket"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (!ready || event.button !== 0) return;
          drag.current = { x: event.clientX, moved: false, tear: null };
          moved.current = false;
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {}
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const distance = (event.clientX - start.x) / 26;
          if (Math.abs(distance) > 0.08) start.moved = true;
          start.tear = Math.min(1, Math.max(0, on ? 1 + Math.min(0, distance) : distance));
          setTear(start.tear);
        }}
        onPointerUp={() => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          if (start.moved && start.tear !== null) setOn(start.tear > 0.55);
          setTear(null);
          // A drag is followed by a click only when it ends over the ticket: swallow that one, and no later one.
          moved.current = start.moved;
          window.setTimeout(() => (moved.current = false));
        }}
        onPointerCancel={() => {
          drag.current = null;
          setTear(null);
        }}
      >
        <i className="sf__ticket-body" />
        <i className="sf__ticket-stub" />
      </span>
    </span>
  );
}

/** "I started coding in my spare time": hold, and the code types itself in, a mark at a time. */
export function Code() {
  return (
    <HoldPhrase
      kind="code"
      ms={800}
      phrase={roleStoryScenes.optegra.code.phrase}
      glyph={
        <svg className="sf__g sf__code" viewBox="0 0 30 16" aria-hidden="true" focusable="false">
          <path className="sf__br" d="M6 3 1.8 8 6 13M24 3l4.2 5L24 13" />
          {[0, 1, 2].map((mark) => (
            <rect key={mark} className="sf__c" style={{ "--c": mark } as CSSProperties} x={8.5 + mark * 4.8} y="6.8" width="3.4" height="2.4" rx="1" />
          ))}
        </svg>
      }
    />
  );
}
