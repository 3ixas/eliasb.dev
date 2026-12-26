"use client";

import { useEffect, type RefObject } from "react";
import { passHome } from "@/components/site/signature-springs";
import { flipLights } from "@/components/site/theme";
import { HAND_HELD, handlePresses } from "../press";
import type { LanyardScene } from "./scene";

/** Seamless material textures fetched in parallel with the scene chunk (#486). */
const WEBBING_URL = "/lanyard/webbing.webp";
const FOIL_URL = "/lanyard/foil.webp";
/** How long the scene waits for a material texture before falling back to the printed pass (ms). */
const TEXTURE_WAIT = 4000;
/** How long the scene may take to arrive before the print shows meanwhile (ms). */
const SLOW_MS = 5000;
/** How far below the window a stage is when its scene is got ready (three screens: the visitor's pass, at the page's end). */
const NEAR = "300%";
/** How long the page has to have been still before the scene is built, in ms: building it takes frames the scroll needs. */
const STILL_MS = 180;

/** How far a flat pass follows a pull down, in card widths: it gives less the further it goes. */
const FLAT_REACH = 0.4;
/** How far past its place a flat card is pulled before it comes off its clip, in card widths (physics.ts UNCLIP, plus the strap's own give). */
const FLAT_UNCLIP = 0.6;

/**
 * Hangs a stage's staff passes in 3D (#448) and handles them (DESIGN.md "The staff pass"). The CSS passes inside are the
 * server render, the accessible names and the flat pass: with no script, no WebGL or reduced motion they are all there
 * is. Once the page has painted its first frame and the stage is near the view, the scene (three.js) and its textures
 * load in parallel, painting each card from its pass's own print and taking its place at its exact size; the passes
 * stay in the page, unseen, for assistive technology and the keyboard.
 *
 * Each pass is a button that turns over: a click, Enter or Space (and a tap, read by ../press.ts) turns it to its back
 * and again turns it back, the scene's card or, without the scene, the flat pass, which then shows its drawn back. The
 * arrow keys turn the scene's card one way or the other. Held and pulled down far enough, either switches the theme.
 * The card also comes off its clip and goes wherever it is taken (scene.ts); the flat card does the
 * same by itself (`data-free`), and the theme then switches only as a card still clipped is let go.
 */
export function useLanyard(stage: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = stage.current;
    const pass = element?.querySelector<HTMLElement>(".pass");
    const card = pass?.querySelector<HTMLElement>(".pass__card");
    const back = pass?.querySelector<HTMLElement>(".pass__back");
    if (!element || !pass || !card || !back) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: LanyardScene | undefined;
    let cancelPaint: (() => void) | undefined;
    let loading = false;
    let cancelled = false;
    // Loading takes a moment; if the page is left or reduced motion turns on meanwhile, the scene is not shown.
    const wanted = () => !cancelled && !still.matches;

    // Turning: the face the pass shows, the scene's card or the flat pass. The flat pass shows the same face as the
    // scene's card did, and the scene starts on the face the flat pass shows when it arrives.
    let facing: 0 | 1 = 0;
    const show = (next: 0 | 1) => {
      facing = next;
      pass.setAttribute("aria-pressed", next ? "true" : "false");
    };
    const flip = (direction?: 1 | -1) => show(scene ? scene.turn(direction) : facing ? 0 : 1);
    const ring = () => scene?.ring(pass.matches(":focus-visible"));
    // A click that reaches the pass is the keyboard's or assistive technology's: a press's own click is swallowed (press.ts).
    const click = () => flip();
    const arrows = (event: KeyboardEvent) => {
      if (!scene || (event.key !== "ArrowLeft" && event.key !== "ArrowRight") || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      flip(event.key === "ArrowRight" ? -1 : 1);
    };
    pass.addEventListener("click", click);
    pass.addEventListener("keydown", arrows);
    pass.addEventListener("focus", ring);
    pass.addEventListener("blur", ring);
    // The flat pass is held and pulled by the same press module as the scene's card: it follows a pull down a little,
    // giving as it goes, and springs home when let go. Only its card (or, turned, its back) takes a press (pass.css).
    element.style.setProperty("--home-ease", passHome.easing);
    element.style.setProperty("--home-time", `${passHome.duration}ms`);
    const pull = (px: number) => pass.style.setProperty("--pull", `${px.toFixed(1)}px`);
    let clicked = false;
    const carry = (dx: number, dy: number) => {
      pass.style.setProperty("--carry-x", `${dx.toFixed(1)}px`);
      pass.style.setProperty("--carry-y", `${dy.toFixed(1)}px`);
    };
    const flat = handlePresses(
      [card, back],
      () => card.offsetWidth,
      {
        hold: () => {
          clicked = false;
          element.dataset.pulling = "";
        },
        move: (press) => {
          if (element.dataset.free !== undefined || Math.hypot(press.dx, press.dy) > FLAT_UNCLIP * card.offsetWidth) {
            element.dataset.free = "";
            pull(0);
            return carry(press.dx, press.dy);
          }
          pull(Math.min(FLAT_REACH * card.offsetWidth, Math.max(0, press.dy) ** 0.82));
        },
        pull: () => {
          clicked = true;
        },
        tap: () => flip(),
        release: (_press, lifted) => {
          if (clicked && lifted && element.dataset.free === undefined) flipLights();
          delete element.dataset.pulling;
          delete element.dataset.free;
          pull(0);
          carry(0, 0);
        },
      },
      HAND_HELD,
    );

    // The stage says how far the scene got (`data-lanyard`: waiting, loading, 3d, or failed with `data-lanyard-error`, or
    // slow; the scene adds what a frame cost, `data-lanyard-frame`). Waiting, loading and 3d keep the printed passes
    // unseen (pass.css), so the print never shows and is then swapped; failed and slow show it. /fixtures/lanyard prints
    // the state, so a phone with no console can still say what happened. One scene per stage at a time: none starts while
    // one is up or loading.
    const cannot = cannotDraw();
    const fail = (reason: string) => {
      element.dataset.lanyard = "failed";
      element.dataset.lanyardError = reason;
    };
    const clear = () => {
      cancelPaint?.();
      cancelPaint = undefined;
      scene?.dispose();
      scene = undefined;
      delete element.dataset.lanyardFrame;
      show(facing);
    };
    let slow = 0;
    // The print waits unseen from here, unless the scene cannot draw at all.
    const wait = () => {
      if (cannot) fail(cannot);
      else if (!scene && !loading) element.setAttribute("data-lanyard", "waiting");
    };
    const rearm = () => {
      clear();
      if (!wanted()) return;
      wait();
      near.observe(element);
    };
    const start = () => {
      cancelPaint = undefined;
      if (!wanted() || scene || loading) return;
      // A stage hidden by CSS stays unmounted until it has non-zero layout dimensions.
      if (!element.offsetWidth || !element.offsetHeight) return;
      if (cannot) return fail(cannot);
      near.disconnect();
      element.dataset.lanyard = "loading";
      loading = true;
      // A scene that takes this long to arrive shows the print meanwhile; it still takes over when it draws.
      slow = window.setTimeout(() => element.dataset.lanyard === "loading" && (element.dataset.lanyard = "slow"), SLOW_MS);
      const needsFoil = Boolean(pass.querySelector(".pass__holo"));
      Promise.all([import("./scene"), loadImage(WEBBING_URL, TEXTURE_WAIT), needsFoil ? loadImage(FOIL_URL, TEXTURE_WAIT) : Promise.resolve(null)])
        .then(([{ mountLanyard }, webbing, foil]) => {
          if (!wanted()) return undefined;
          return mountLanyard({
            stage: element,
            pass,
            textures: { webbing, foil },
            facing: () => facing,
            isWanted: wanted,
            onReady: () => {
              if (!wanted()) return;
              // The scene takes over from the flat pass, mid-pull or not.
              flat.letGo();
              element.dataset.lanyard = "3d";
            },
            onHide: rearm,
            onContextLost: () => {
              clear();
              if (wanted()) fail("WebGL context lost");
            },
            onTap: () => flip(),
            onPull: flipLights,
          });
        })
        .then((mounted) => {
          loading = false;
          clearTimeout(slow);
          if (!mounted) return rearm();
          if (!wanted()) return mounted.dispose();
          scene = mounted;
          ring();
        })
        .catch((error: unknown) => {
          loading = false;
          clearTimeout(slow);
          if (wanted()) fail(error instanceof Error ? error.message : String(error));
        });
    };
    const scheduleStart = () => {
      if (cancelPaint || !wanted() || scene || loading) return;
      // Let the first frame paint cleanly before starting three.js chunk + texture fetches, and never in the middle of a scroll.
      cancelPaint = onceStill(start);
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) scheduleStart();
        else {
          cancelPaint?.();
          cancelPaint = undefined;
        }
      },
      { rootMargin: `${NEAR} 0px` },
    );
    if (wanted()) wait();
    near.observe(element);
    // Reduced motion turned on later puts the printed passes back; turned off again, the passes hang once more when the
    // stage is near the view.
    const changed = () => {
      if (!still.matches) {
        wait();
        near.observe(element);
        return;
      }
      clear();
      delete element.dataset.lanyard;
      delete element.dataset.lanyardError;
    };
    still.addEventListener("change", changed);

    return () => {
      cancelled = true;
      clearTimeout(slow);
      near.disconnect();
      still.removeEventListener("change", changed);
      pass.removeEventListener("click", click);
      pass.removeEventListener("keydown", arrows);
      pass.removeEventListener("focus", ring);
      pass.removeEventListener("blur", ring);
      for (const name of ["--pull", "--carry-x", "--carry-y"]) pass.style.removeProperty(name);
      flat.dispose();
      delete element.dataset.pulling;
      delete element.dataset.free;
      clear();
      delete element.dataset.lanyard;
      delete element.dataset.lanyardError;
    };
  }, [stage]);
}

/** Runs `callback` after the next paint that finds the page still, returning a cancel function. */
function onceStill(callback: () => void): () => void {
  let cancel = () => {};
  let timer = 0;
  const wait = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      window.removeEventListener("scroll", wait);
      callback();
    }, STILL_MS);
  };
  const stop = () => {
    cancel();
    clearTimeout(timer);
    window.removeEventListener("scroll", wait);
  };
  cancel = afterPaint(() => {
    window.addEventListener("scroll", wait, { passive: true });
    wait();
  });
  return stop;
}

/** Runs `callback` after the next browser paint (two animation frames), returning a cancel function. */
function afterPaint(callback: () => void): () => void {
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(callback);
  });
  return () => cancelAnimationFrame(frame);
}

/** Loads an image texture with a hard timeout so a broken or hung asset falls back cleanly to the printed pass. */
async function loadImage(url: string, timeoutMs: number): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  let timer = 0;
  try {
    await Promise.race([
      image.decode().catch(() => Promise.reject(new Error(`Could not load ${url}`))),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error(`Timed out loading ${url}`)), timeoutMs);
      }),
    ]);
    return image;
  } finally {
    clearTimeout(timer);
  }
}

/** Renderers that draw on the processor, not a graphics chip: the scene would take the page's time from everything else. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
/** What a browser says when it hides its renderer's name. */
const UNNAMED = /^(webkit )?webgl$|^webkit$|^mozilla$/i;

/** Why this browser should keep the printed passes, or nothing if it can draw the scene on a graphics chip. */
function cannotDraw() {
  try {
    const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!context) return "No hardware WebGL 2";
    const info = context.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    context.getExtension("WEBGL_lose_context")?.loseContext();
    // A browser that will not name its renderer, or names only itself, may be drawing on the processor; Safari names Apple's GPU.
    if (!renderer || UNNAMED.test(renderer)) return `Unnamed renderer (${renderer})`;
    return SOFTWARE.test(renderer) ? `Software renderer (${renderer})` : null;
  } catch {
    return "No WebGL 2";
  }
}
