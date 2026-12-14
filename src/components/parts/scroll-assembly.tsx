"use client";

import { useEffect } from "react";
import { assemblyKind, assemblyProgress, leavingPresence, smooth } from "@/components/parts/assembly";
import { breakpoints } from "@/components/site/breakpoints";
import { calmVariant, stillOnCalmGround } from "@/components/parts/calm";
import { readingIndex } from "@/components/site/use-section-in-view";

/**
 * The page's scroll assembly (DESIGN.md "Motion"), mounted once by a page that has `[data-asm]` elements or section
 * headings. Each `[data-asm]` element gets --a, 0 to 1, as it climbs the screen, and the stylesheets read their own
 * stages from it; `data-asm-state` reads "assembling" only mid-assembly, so clips and masks never outlive it, and
 * "whole" once it is whole, which it then stays. Focus inside something unassembled finishes it at once. A picture that
 * comes whole is marked `data-stir`, which its object reads to stir once, and one at a time: one that comes whole while
 * another stirs waits its turn, so a brisk scroll never sets two going together.
 *
 * In the same frame each `[data-drift]` picture gets --p, 0 to 1 as it crosses the screen, which its screenshots read to
 * travel a little against the scroll; with reduced motion it is not written, and the stylesheets read it as 0.5.
 *
 * In the same frame it marks the section heading being read with `data-here`, which draws its cobalt line, by the rule
 * the header's links use (`readingIndex`), so the two always agree.
 *
 * Calm climb prototype: under a variant (`data-v`) assembly follows the scroll both ways. Every frame writes --a from the
 * element's place on the screen, so scrolling back up takes it apart again; nothing is kept whole. Focus inside a picture
 * still holds it whole while focus stays there, and an object stirs again each time its picture comes whole. Under
 * variant 1 a picture also drifts apart as it leaves at the top (`leavingPresence`). Under variant 3 each subject's block is
 * a stage (`data-asm="stage"`): its --a follows the block through the screen (`stageProgress`), and the picture inside it
 * takes the same value, so the picture gathers as its block arrives and comes apart as it leaves.
 *
 * Without script, before it runs and with reduced motion, nothing is written: the stylesheets read --a as 1, the end
 * state, from the first frame. Should reduced motion come on mid-visit, everything still assembling finishes at once. Every position is read first and every value written after, once a frame, so the scroll
 * never forces layout element by element, and nothing measured is kept between frames, so a resize cannot leave a stale
 * answer.
 */
/** How long an object's stir takes, its delay included (objects.css), so the next waits for it to end. */
const STIR_MS = 1800;

export function ScrollAssembly() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Calm climb prototype: under a variant every assembly scrubs with the scroll, both ways.
    const variant = calmVariant();
    const scrubs = variant > 0;
    const phone = window.matchMedia(breakpoints.phone);
    // A stage (variant 3's subject block) assembles only under variant 3, and its picture takes the stage's --a.
    const staged = variant === 3;
    let pending = reduced.matches
      ? []
      : [...document.querySelectorAll<HTMLElement>("[data-asm]")]
          .filter((element) => (element.dataset.asm === "stage" ? staged : !stillOnCalmGround(element)))
          .map((element) => ({
            element,
            kind: assemblyKind(element.dataset.asm),
            written: -1,
            stage: staged && element.dataset.asm === "picture" ? (element.parentElement?.closest<HTMLElement>('[data-asm="stage"]') ?? null) : null,
          }));
    const headings = [...document.querySelectorAll<HTMLElement>("[data-section-heading]")];
    let drifting = reduced.matches ? [] : [...document.querySelectorAll<HTMLElement>("[data-drift]")];

    const stirs = new Set<number>();
    let stirFree = 0;
    const stir = (element: HTMLElement) => {
      const now = performance.now();
      const at = Math.max(now, stirFree);
      stirFree = at + STIR_MS;
      const timer = window.setTimeout(() => {
        stirs.delete(timer);
        element.dataset.stir = "";
      }, at - now);
      stirs.add(timer);
    };

    const write = (item: (typeof pending)[number], value: number) => {
      if (value === item.written) return;
      item.written = value;
      item.element.style.setProperty("--a", smooth(value).toFixed(3));
      // Only a change is written: every write restyles the thing and everything in it.
      const state = value < 1 ? "assembling" : "whole";
      if (item.element.dataset.asmState !== state) item.element.dataset.asmState = state;
      if (value === 1 && item.kind.picture) stir(item.element);
      // Taken apart again (a variant), its object may stir once more when it next comes whole.
      else if (value < 1 && "stir" in item.element.dataset) delete item.element.dataset.stir;
    };
    // Whether focus sits inside: it holds a scrubbing picture whole.
    const holdsFocus = (element: HTMLElement) => element.contains(document.activeElement);

    let queued = 0;
    const frame = () => {
      queued = 0;
      const height = window.innerHeight;
      const screen = { height, phone: phone.matches, rest: document.documentElement.scrollHeight - height - window.scrollY };
      const boxes = pending.map(({ element }) => element.getBoundingClientRect());
      const tops = headings.map((heading) => heading.getBoundingClientRect().top);
      const drifts = drifting.map((element) => element.getBoundingClientRect());
      const here = readingIndex(tops, screen);
      // Stages come before the pictures inside them, so each picture finds its stage's value already reckoned.
      const stages = new Map<HTMLElement, number>();
      pending.forEach((item, index) => {
        let value = (item.stage && stages.get(item.stage)) ?? assemblyProgress(boxes[index], item.kind, screen);
        if ("stage" in item.kind) stages.set(item.element, value);
        if (scrubs && item.kind.picture && variant === 1) value = Math.min(value, leavingPresence(boxes[index], screen));
        if (scrubs && holdsFocus(item.element)) value = 1;
        write(item, value);
      });
      drifting.forEach((element, index) => {
        const box = drifts[index];
        const p = Math.min(1, Math.max(0, (height - box.top) / (box.height + height))).toFixed(3);
        if (element.style.getPropertyValue("--p") !== p) element.style.setProperty("--p", p);
      });
      // A thing that has assembled stays whole, except under a variant, where it follows the scroll back.
      if (!scrubs) pending = pending.filter((item) => item.written < 1);
      headings.forEach((heading, index) => heading.toggleAttribute("data-here", index === here));
    };
    let alive = true;
    const queue = () => {
      if (alive && !queued) queued = requestAnimationFrame(frame);
    };
    const finishAll = () => {
      if (!reduced.matches) return;
      pending.forEach((item) => write(item, 1));
      pending = [];
      // The pictures stop drifting and rest where the stylesheets put them.
      drifting.forEach((element) => element.style.removeProperty("--p"));
      drifting = [];
    };
    const finishFocused = (event: FocusEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      for (let element = target?.closest<HTMLElement>("[data-asm]"); element; element = element.parentElement?.closest<HTMLElement>("[data-asm]")) {
        const item = pending.find((entry) => entry.element === element);
        if (item) write(item, 1);
      }
      if (!scrubs) pending = pending.filter((item) => item.written < 1);
    };

    frame();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("focusin", finishFocused);
    // Focus leaving lets a scrubbing picture follow the scroll again.
    document.addEventListener("focusout", queue);
    reduced.addEventListener("change", finishAll);
    // Late faces move what follows them, so measure again once they are in.
    void document.fonts?.ready.then(queue);
    return () => {
      alive = false;
      reduced.removeEventListener("change", finishAll);
      cancelAnimationFrame(queued);
      stirs.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("focusin", finishFocused);
      document.removeEventListener("focusout", queue);
    };
  }, []);

  return null;
}
