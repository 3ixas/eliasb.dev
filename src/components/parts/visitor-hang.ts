"use client";

import { useEffect, type RefObject } from "react";
import { passHome, passSwing, passTurn } from "@/components/site/signature-springs";
import { handlePresses } from "./press";

/** How far a sideways drag swings the pass, at most (degrees), and how far down it may be tugged, in card widths. */
const SWING = 30;
const TUG = 0.4;
/** The glance at its back once it is fully in view: how far it turns (of a half turn), and for how long (ms). */
const GLANCE = 0.72;
const GLANCE_MS = 620;
/** How long after arriving it waits before the glance (ms); a pass scrolled into view waits less. */
const GLANCE_AFTER = { arrival: 1500, scrolled: 350 };
/** A swing set going by a brush of the mouse, the page scrolling or a turn: how long it takes to die away (ms). */
const SWAY_MS = 1600;

/**
 * Handles the 404's Visitor pass (DESIGN.md "The 404"; GLOSSARY.md "Visitor pass") on the input module the Staff pass
 * uses (press.ts) and the site's springs:
 *
 * - Tap, click, Enter or Space turns it over (`aria-pressed`) and its back's links can be used; again, a tap on its back
 *   off a link, or Escape turns it back, with focus on the pass. A press on a link on the back is the link's.
 * - Held, it follows: sideways it swings about the lanyard's anchor (--sw), down it tugs (--pl). Let go, it swings back
 *   and springs home (pass.css's flat pass does the same on `passHome`). A vertical swipe on it scrolls the page.
 * - Once it is fully in view it glances at its back and settles, unless it has been handled already. A mouse passing over
 *   it, the page scrolling and a turn each set it swaying a little.
 * - With reduced motion nothing moves: it turns at once and a hold leaves it where it hangs.
 *
 * The server renders the pass whole, a picture with no address and its button hidden; the component shows the button.
 */
export function useVisitorHang(stage: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = stage.current;
    const hang = element?.querySelector<HTMLElement>(".visitor__hang");
    const button = element?.querySelector<HTMLButtonElement>(".visitor__turn");
    const back = element?.querySelector<HTMLElement>(".visitor__back");
    if (!element || !hang || !button || !back) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    for (const [name, curve] of [["swing", passSwing], ["home", passHome], ["turn", passTurn]] as const) {
      element.style.setProperty(`--${name}-ease`, curve.easing);
      element.style.setProperty(`--${name}-time`, `${curve.duration}ms`);
    }
    element.style.setProperty("--glance", `${GLANCE * 180}deg`);

    // A sway: a swing that starts at rest with a push and dies away, drawn on top of wherever the pass hangs.
    const sway = (degrees: number) => {
      if (still.matches || !degrees) return;
      const frames = Array.from({ length: 25 }, (_, step) => {
        const t = step / 24;
        return { rotate: `${(degrees * Math.exp(-4 * t) * Math.sin(t * 5 * Math.PI)).toFixed(2)}deg` };
      });
      hang.animate(frames, { duration: SWAY_MS, composite: "add" });
    };

    let handled = false;
    let glance = 0;
    const endGlance = () => {
      clearTimeout(glance);
      delete element.dataset.glance;
    };
    const turned = () => button.getAttribute("aria-pressed") === "true";
    const turn = (on: boolean) => {
      handled = true;
      endGlance();
      button.setAttribute("aria-pressed", String(on));
      back.inert = !on;
      sway(on ? 4 : -3);
    };
    // A click that reaches the button is the keyboard's or assistive technology's: a press's own click is swallowed.
    const click = () => turn(!turned());
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !turned()) return;
      const inside = element.contains(document.activeElement);
      turn(false);
      if (inside) button.focus({ preventScroll: true });
    };
    button.addEventListener("click", click);
    document.addEventListener("keydown", escape);

    const set = (swing: number, tug: number) => {
      hang.style.setProperty("--sw", `${swing.toFixed(2)}deg`);
      hang.style.setProperty("--pl", `${tug.toFixed(1)}px`);
    };
    const presses = handlePresses(
      [button, back],
      () => button.offsetWidth,
      {
        begin: () => {
          handled = true;
          endGlance();
        },
        hold: () => (element.dataset.held = ""),
        move: (press) => {
          if (still.matches) return;
          const reach = hang.offsetHeight * 0.8;
          const swing = Math.max(-SWING, Math.min(SWING, ((Math.atan2(press.dx, reach) * 180) / Math.PI) * 1.15));
          const tug = press.dy > 0 ? Math.min(TUG * button.offsetWidth, press.dy ** 0.84) : -Math.min(12, (-press.dy) ** 0.6);
          set(swing, tug);
        },
        tap: () => {
          const fromBack = turned();
          turn(!turned());
          // Turned back from its back, the pass keeps focus, so the keyboard picks up where the hand left off.
          if (fromBack) button.focus({ preventScroll: true });
        },
        release: () => {
          delete element.dataset.held;
          set(0, 0);
        },
      },
      // A press on a link on the back is the link's: the browser follows it.
      { scroll: "y", skip: "a" },
    );

    // A mouse passing over it brushes it.
    const brush = (event: PointerEvent) => event.pointerType === "mouse" && !presses.pressed && sway(2.5 * Math.sign(event.movementX || 1));
    button.addEventListener("pointerenter", brush);

    // The page moving under it nudges it, a little, at most a few times a second.
    let lastY = window.scrollY;
    let nudged = 0;
    const scrolled = () => {
      const dy = window.scrollY - lastY;
      const now = performance.now();
      if (presses.pressed || now - nudged < 250 || Math.abs(dy) < 4) return;
      lastY = window.scrollY;
      nudged = now;
      sway(Math.max(-2, Math.min(2, dy * 0.04)));
    };
    window.addEventListener("scroll", scrolled, { passive: true });

    // The glance: once, when it is first fully in view, unless it has been handled.
    const arrival = window.scrollY === 0 && !window.location.hash;
    let waiting = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        waiting = window.setTimeout(
          () => {
            if (handled || turned() || still.matches) return;
            element.dataset.glance = "";
            glance = window.setTimeout(endGlance, GLANCE_MS);
          },
          arrival ? GLANCE_AFTER.arrival : GLANCE_AFTER.scrolled,
        );
      },
      { threshold: 0.9 },
    );
    seen.observe(button);

    return () => {
      seen.disconnect();
      clearTimeout(waiting);
      endGlance();
      presses.dispose();
      button.removeEventListener("click", click);
      button.removeEventListener("pointerenter", brush);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", scrolled);
      for (const animation of hang.getAnimations()) animation.cancel();
      delete element.dataset.held;
      set(0, 0);
    };
  }, [stage]);
}
