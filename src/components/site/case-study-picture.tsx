"use client";

import { useCalmVariant } from "@/components/parts/calm";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import { TurnBack } from "@/components/parts/turnable";
import { useReady } from "@/components/site/story-finds";
import { caseStudyStory } from "@/content/stretch/case-study-pictures";

/*
 * The case study's opening picture and the sentences that set it (DESIGN.md "Long-form pages"; Take D 8), from the
 * prototypes (stories/final/final.js "Refer-backs"): a sentence the study already says becomes a control, and pressing
 * it shows the picture at the top in the state the words describe, with a pill under the picture back to its chapter.
 * The picture is brought into view and the pill takes focus; a turned picture turns back first, so what the sentence
 * sets is what shows; the change follows once the page has arrived (at once with reduced motion).
 */

/** What a sentence can set: the answer of each kind and the two totals (Threshold), a new event and the oldest number's source (Argus Risk), the 38-minute session (Flowtime). */
export type PictureCommand = "answer-0" | "answer-1" | "answer-2" | "apart" | "event" | "fresh" | "follows";

type Picture = {
  /** The opening picture hands over what each sentence does to it. */
  holdCommands: (apply: ((command: PictureCommand) => void) | null) => void;
  figure: RefObject<HTMLElement | null>;
  pill: RefObject<HTMLAnchorElement | null>;
  back: { label: string; href: string } | null;
  active: PictureCommand | null;
  describedBy: string;
  show: (from: HTMLElement, chapter: string, section: string, command: PictureCommand) => void;
  leave: (event: MouseEvent) => void;
};

const PictureContext = createContext<Picture | null>(null);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The whole study: its opening picture and its essay share the picture. */
export function CaseStudyPicture({ children }: { children: ReactNode }) {
  const apply = useRef<((command: PictureCommand) => void) | null>(null);
  const turnBack = useRef<(() => void) | null>(null);
  const holdCommands = useCallback((next: ((command: PictureCommand) => void) | null) => {
    apply.current = next;
  }, []);
  const holdTurnBack = useCallback((next: (() => void) | null) => {
    turnBack.current = next;
  }, []);
  const figure = useRef<HTMLElement>(null);
  const pill = useRef<HTMLAnchorElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const timer = useRef(0);
  const [back, setBack] = useState<Picture["back"]>(null);
  const [active, setActive] = useState<PictureCommand | null>(null);
  const describedBy = useId();
  useEffect(() => () => clearTimeout(timer.current), []);

  const show: Picture["show"] = (element, chapter, section, command) => {
    from.current = element;
    flushSync(() => {
      setBack({ label: caseStudyStory.backTo(chapter), href: `#${section}` });
      setActive(command);
    });
    const box = figure.current?.getBoundingClientRect();
    if (box) {
      const top = window.scrollY + box.top - Math.max(84, (window.innerHeight - box.height - 60) / 2);
      window.scrollTo({ top: Math.max(0, top), behavior: reduced() ? "auto" : "smooth" });
    }
    pill.current?.focus({ preventScroll: true });
    turnBack.current?.();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => apply.current?.(command), reduced() ? 0 : 620);
  };

  const leave = (event: MouseEvent) => {
    event.preventDefault();
    const element = from.current;
    setBack(null);
    if (!element) return;
    const box = element.getBoundingClientRect();
    window.scrollTo({ top: Math.max(0, window.scrollY + box.top - window.innerHeight * 0.4), behavior: reduced() ? "auto" : "smooth" });
    element.focus({ preventScroll: true });
  };

  return (
    <PictureContext value={{ holdCommands, figure, pill, back, active, describedBy, show, leave }}>
      <TurnBack value={holdTurnBack}>{children}</TurnBack>
      <span id={describedBy} hidden>
        {caseStudyStory.setsPicture}
      </span>
    </PictureContext>
  );
}

const usePicture = () => {
  const picture = useContext(PictureContext);
  if (!picture) throw new Error("A case study's picture parts sit inside CaseStudyPicture.");
  return picture;
};

/** The opening picture fills in what each sentence does to it. */
export function usePictureCommands(apply: (command: PictureCommand) => void) {
  const { holdCommands } = usePicture();
  const latest = useRef(apply);
  useEffect(() => {
    latest.current = apply;
  });
  useEffect(() => {
    holdCommands((command) => latest.current(command));
    return () => holdCommands(null);
  }, [holdCommands]);
}

/** The part of the picture a sentence names, ringed for a few seconds: `ring("answer")`, then `lit === "answer"`. */
export function useRing<Part extends string>(): [Part | null, (part: Part) => void] {
  const [lit, setLit] = useState<Part | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ring = (part: Part) => {
    setLit(part);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLit(null), 3200);
  };
  return [lit, ring];
}

/** The opening picture's figure: the picture, then its caption and, once a sentence has set it, the way back. */
export function OpeningFigure({ labelledBy, caption, children }: { labelledBy?: string; caption?: string; children: ReactNode }) {
  const { figure, pill, back, leave } = usePicture();
  return (
    <figure ref={figure} className="case-pic" id="picture" aria-labelledby={labelledBy}>
      {children}
      <figcaption className="case-cap">
        {caption && <span>{caption}</span>}
        <a ref={pill} className="case-return" href={back?.href ?? "#picture"} hidden={!back} onClick={leave}>
          {back?.label}
        </a>
      </figcaption>
    </figure>
  );
}

/** A sentence that sets the picture: once the page is up, a control that shows it there, with a small picture after the words. */
export function ReferBack({ command, chapter, section, pressable, calmPlain, children }: { command: PictureCommand; chapter: string; section: string; pressable?: boolean; calmPlain?: boolean; children: ReactNode }) {
  const ready = useReady();
  const { show, active, describedBy } = usePicture();
  // Under the calm variant a study whose opening picture is not shown (Threshold's, run 40) keeps these as words.
  const plain = useCalmVariant() > 0 && calmPlain;
  if (!ready || plain) return children;
  const press = (element: HTMLElement) => show(element, chapter, section, command);
  return (
    <span
      className="refer"
      role="button"
      tabIndex={0}
      aria-describedby={describedBy}
      aria-pressed={pressable ? active === command : undefined}
      data-on={pressable && active === command ? "" : undefined}
      onClick={(event) => press(event.currentTarget)}
      onKeyDown={(event: KeyboardEvent<HTMLSpanElement>) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        press(event.currentTarget);
      }}
    >
      {children}
      <svg viewBox="0 0 14 10" aria-hidden="true" focusable="false">
        <rect x=".8" y=".8" width="12.4" height="8.4" rx="1.6" />
        <path d="M.8 3.4h12.4" />
      </svg>
    </span>
  );
}
