"use client";

import { Fragment, useSyncExternalStore, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode } from "react";

/** Nothing to subscribe to: hydration is the only change, and React reads the client snapshot then. */
const never = () => () => {};

type Run = { text: string; noun?: number; end?: number };

/** The lead cut into runs at its three nouns and then its three ends, in order; throws when one is missing. */
function runs(line: string, nouns: readonly string[], ends: readonly string[]): Run[] {
  const out: Run[] = [];
  let at = 0;
  const take = (phrase: string, mark: Pick<Run, "noun" | "end">) => {
    const found = line.indexOf(phrase, at);
    if (found < 0) throw new Error(`Where I'm headed: the lead does not say "${phrase}" where it should`);
    if (found > at) out.push({ text: line.slice(at, found) });
    out.push({ text: phrase, ...mark });
    at = found + phrase.length;
  };
  nouns.forEach((noun, index) => take(noun, { noun: index }));
  ends.forEach((end, index) => take(end, { end: index }));
  if (at < line.length) out.push({ text: line.slice(at) });
  return out;
}

/** What the lead says, and the ids its ends control. */
export type Lead = { line: string; nouns: readonly string[]; ends: readonly string[]; controls: readonly string[] };

/**
 * Where I'm headed's lead (DESIGN.md "Small finds", the strand phrases): its three ends are buttons. Pressing one lights
 * it, its noun and its strand below in the strand's colour, and a screen reader hears the strand's title; pressing it
 * again lets it go. Its words read in one by one as it assembles. On the server and without script the ends are plain
 * words, and nothing is lit. Which is lit, and what else pointing at one does, is the section's (headed-scene.tsx).
 */
export function HeadedLead({ line, nouns, ends, controls, lit, status, press, point }: Lead & { lit: number | null; /** What a screen reader has just heard. */ status: string; press: (end: number) => void; /** An end is pointed at or has the keyboard's focus, or neither. */ point: (end: number | null) => void }) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  let word = 0;
  /** Each word in its own span, numbered, so the words read in one at a time. */
  const words = (text: string): ReactNode =>
    text.split(/(\s+)/).map((part, index) =>
      /\S/.test(part) ? (
        <span key={index} className="w" style={{ "--w": word++ } as CSSProperties}>
          {part}
        </span>
      ) : (
        part
      ),
    );
  return (
    <>
      <p className="headed__lead" data-asm="0.55" data-lit={lit ?? undefined} style={{ "--words": line.split(/\s+/).length } as CSSProperties}>
        {runs(line, nouns, ends).map((run, index) => {
          if (run.noun !== undefined) {
            return (
              <span key={index} className="hw-n" data-s={run.noun}>
                {words(run.text)}
              </span>
            );
          }
          if (run.end !== undefined) {
            const end = run.end;
            // A span in both renders, so the phrase wraps with its line as running text; once script runs it is a button.
            return (
              <span
                key={index}
                className="hw"
                data-s={end}
                role={ready ? "button" : undefined}
                tabIndex={ready ? 0 : undefined}
                aria-pressed={ready ? lit === end : undefined}
                aria-controls={ready ? controls[end] : undefined}
                onClick={ready ? () => press(end) : undefined}
                onPointerEnter={ready ? (event: PointerEvent) => event.pointerType === "mouse" && point(end) : undefined}
                onPointerLeave={ready ? () => point(null) : undefined}
                onFocus={ready ? (event: FocusEvent) => event.target.matches(":focus-visible") && point(end) : undefined}
                onBlur={ready ? () => point(null) : undefined}
                onKeyDown={
                  ready
                    ? (event) => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        press(end);
                      }
                    : undefined
                }
              >
                {words(run.text)}
              </span>
            );
          }
          return <Fragment key={index}>{words(run.text)}</Fragment>;
        })}
      </p>
      <span className="sr-only" role="status">
        {status}
      </span>
    </>
  );
}
