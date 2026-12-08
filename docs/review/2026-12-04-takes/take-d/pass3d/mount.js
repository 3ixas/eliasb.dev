// PROTOTYPE (Take D, round 10): the site's lanyard.ts (useLanyard, components/parts/lanyard, commit 39a8039) ported by
// hand from a React hook to plain browser code, for each pass stage on the page. Its states, timeouts and checks are
// the site's: the scene (scene.js, compiled from the site's scene.ts) loads after the first paint, once the stage is
// near the view; it refuses software renderers; it falls back to the flat pass when WebGL is missing, lost, slow or
// fails; reduced motion (and the prototype's ?still) keep the flat pass. What the prototype adds is marked PROTOTYPE.

/** Seamless material textures fetched in parallel with the scene (#486). PROTOTYPE: relative to the page, so they
 *  resolve in the repo (public/lanyard) and in Elias's phone mirror (_phone/public/lanyard). */
const WEBBING_URL = "../../../../public/lanyard/webbing.webp";
const FOIL_URL = "../../../../public/lanyard/foil.webp";
/** How long the scene waits for a material texture before falling back to the printed pass (ms). */
const TEXTURE_WAIT = 4000;
/** How long the scene may take to arrive before the print shows meanwhile (ms). */
const SLOW_MS = 5000;

const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
// PROTOTYPE: ?still is the prototype's reduced motion.
const isStill = () => still.matches || root.classList.contains("still");

// PROTOTYPE: the site's scene paints the card from the site's pass markup (.pass, .pass__card ...). The prototype's flat
// pass carries the same print under its own names, so it is given the site's names as well (no styles hang on them).
const SITE_NAMES = { "": "pass", __card: "pass__card", __band: "pass__band", __photo: "pass__photo", __holo: "pass__holo", __barcode: "pass__code" };
function nameAsSite(pass) {
  for (const [part, name] of Object.entries(SITE_NAMES)) (part ? pass.querySelector(`.pass-3d${part}`) : pass)?.classList.add(name);
}

function hang(element) {
  const passes = [...element.querySelectorAll(".pass-3d")];
  if (!passes.length) return;
  passes.forEach(nameAsSite);
  let dispose;
  let cancelPaint;
  let control;
  let loading = false;
  // Loading takes a moment; if reduced motion turns on meanwhile, the scene is not shown.
  const wanted = () => !isStill();

  // The stage says how far the scene got (`data-lanyard`: waiting, loading, 3d, or failed with `data-lanyard-error`, or
  // slow; the scene adds what a frame cost, `data-lanyard-frame`). PROTOTYPE: unlike the site, the flat pass stays seen
  // while waiting and loading (take.css); during the arrival the cue decides (take.js).
  const cannot = cannotDraw();
  const fail = (reason) => {
    element.dataset.lanyard = "failed";
    element.dataset.lanyardError = reason;
    // PROTOTYPE: the arrival's cue need not wait for a scene that will not come.
    element.dispatchEvent(new CustomEvent("pass3d:failed"));
  };
  // PROTOTYPE (round 11): the keyboard turns the card (the arrow keys, on the focused pass), its focus ring is drawn
  // round the card as the scene draws it.
  // PROTOTYPE (round 12): the pass is a button. A tap or click on the card (the scene's onTap), Enter or Space turns it
  // over, and again turns it back; without the scene (reduced motion, ?still, no WebGL, a lost context) the flat pass
  // shows its back instead, at once. aria-pressed says which face shows, and the pass is described by what its back holds.
  const ring = () => control?.ring(passes.some((pass) => pass.matches(":focus-visible")));
  let facing = 0;
  const show = (next) => {
    facing = next;
    element.dataset.facing = next ? "back" : "front";
    passes.forEach((pass) => pass.setAttribute("aria-pressed", next ? "true" : "false"));
  };
  const flip = (direction) => {
    if (control) show(control.turn(direction));
    else show(facing ? 0 : 1);
  };
  const describe = () => passes.forEach((pass) => {
    let note = pass.querySelector(".pass-3d__back-note");
    if (!note) { note = document.createElement("span"); note.className = "sr-only pass-3d__back-note"; note.id = `${pass.id || "pass"}-back-note`; pass.append(note); }
    const dates = pass.querySelectorAll(".pass-3d__who span")[1]?.textContent.trim() ?? "";
    const sockets = [...pass.querySelectorAll(".pk__board > i")];
    const found = sockets.filter((i) => i.firstElementChild).length;
    note.textContent = `On its back: a hole punched for each month, ${dates.replace(/\s*–\s*/, " to ")}${sockets.length ? `, and sockets for the ${sockets.length} things to find on this site, ${found} found` : ""}.`;
    pass.setAttribute("aria-describedby", note.id);
  });
  passes.forEach((pass) => {
    pass.addEventListener("focus", ring);
    pass.addEventListener("blur", ring);
    // A drag on the flat pass (its pull cord, take.js) is not a click.
    pass.addEventListener("click", (event) => { if (!event.defaultPrevented) flip(); });
    pass.addEventListener("keydown", (event) => {
      if (!control || (event.key !== "ArrowLeft" && event.key !== "ArrowRight") || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      flip(event.key === "ArrowRight" ? -1 : 1);
    });
  });
  show(0);
  describe();
  const clear = () => {
    cancelPaint?.();
    cancelPaint = undefined;
    dispose?.();
    dispose = undefined;
    control = undefined;
    delete element.pass3d;
    delete element.dataset.lanyardFrame;
    // PROTOTYPE (round 12): the face shown stays as it was: the flat pass shows the same one.
    show(facing);
  };
  let slow = 0;
  const wait = () => {
    if (cannot) fail(cannot);
    else if (!dispose && !loading) element.setAttribute("data-lanyard", "waiting");
  };
  const rearm = () => {
    clear();
    if (!wanted()) return;
    wait();
    near.observe(element);
  };
  // PROTOTYPE: while the flat pass is dropping in the arrival (data-cue="flat"), the scene waits for it to settle.
  const settled = () => new Promise((go) => {
    if (element.dataset.cue !== "flat" || !root.classList.contains("dl")) return go();
    const mo = new MutationObserver(() => { if (!root.classList.contains("dl")) { mo.disconnect(); go(); } });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  });
  const start = () => {
    cancelPaint = undefined;
    if (!wanted() || dispose || loading) return;
    // A stage hidden by CSS stays unmounted until it has non-zero layout dimensions.
    if (!element.offsetWidth || !element.offsetHeight) return;
    if (cannot) return fail(cannot);
    near.disconnect();
    element.dataset.lanyard = "loading";
    loading = true;
    // A scene that takes this long to arrive shows the print meanwhile; it still takes over when it draws.
    slow = window.setTimeout(() => element.dataset.lanyard === "loading" && (element.dataset.lanyard = "slow"), SLOW_MS);
    const needsFoil = passes.some((pass) => Boolean(pass.querySelector(".pass__holo")));
    Promise.all([
      import("./scene.js"),
      loadImage(WEBBING_URL, TEXTURE_WAIT),
      needsFoil ? loadImage(FOIL_URL, TEXTURE_WAIT) : Promise.resolve(null),
    ])
      .then(async ([{ mountLanyard }, webbing, foil]) => {
        await settled();
        if (!wanted()) return undefined;
        // PROTOTYPE: waiting for its cue, the pass hangs at rest, unseen, and drops in when cued.
        const cued = element.dataset.cue === "wait";
        return mountLanyard({
          stage: element,
          passes,
          textures: { webbing, foil },
          isWanted: wanted,
          arrive: !cued,
          facing,
          onTap: () => flip(),
          onReady: () => wanted() && (element.dataset.lanyard = "3d"),
          onHide: rearm,
          onContextLost: () => {
            clear();
            if (wanted()) fail("WebGL context lost");
          },
          onRelease: (drag) => element.dispatchEvent(new CustomEvent("pass3d:release", { detail: drag })),
          // PROTOTYPE (round 11): the pull cord clicks while held (take.js switches the lights); a card turned over.
          onPull: () => element.dispatchEvent(new CustomEvent("pass3d:pull")),
          onTurn: (next) => { show(next); element.dispatchEvent(new CustomEvent("pass3d:turn", { detail: { facing: next } })); },
          onControl: (c) => {
            control = c;
            element.pass3d = {
              ready: true,
              // Lifted clear of the rail: the card's own height and its drop above it, and a little more. PROTOTYPE
              // (round 11): on the first arrival of a visit, it shows an edge of its back as it catches.
              drop: () => { const pass = passes[0], card = pass.querySelector(".pass-3d__card"); c.drop(pass.offsetTop + card.offsetTop + card.offsetHeight + 40, firstGlance()); },
              swing: (k) => c.swing(k),
              reprint: () => c.reprint(),
              turn: (d) => { const next = c.turn(d); show(next); return next; },
              facing: () => c.facing(),
              pose: (deg) => c.pose(deg),
              awake: () => c.awake(),
              angle: () => c.angle(),
              // PROTOTYPE (round 14), for the tests: where the card is against its rest, and whether anything holds it.
              probe: () => c.probe(),
            };
            ring();
            describe();
            // Cued while it loaded, or the arrival lifted meanwhile: it takes over with the site's swing.
            if (cued && element.dataset.cue !== "wait") c.swing();
            element.dispatchEvent(new CustomEvent("pass3d:ready"));
          },
        });
      })
      .then((stop) => {
        loading = false;
        clearTimeout(slow);
        if (!stop) return rearm();
        if (wanted()) dispose = stop;
        else stop();
      })
      .catch((error) => {
        loading = false;
        clearTimeout(slow);
        if (wanted()) fail(error instanceof Error ? error.message : String(error));
      });
  };
  const scheduleStart = () => {
    if (cancelPaint || !wanted() || dispose || loading) return;
    // Let the first frame paint cleanly before starting the three.js modules and the texture fetches.
    cancelPaint = afterPaint(start);
  };
  const near = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) scheduleStart();
      else {
        cancelPaint?.();
        cancelPaint = undefined;
      }
    },
    { rootMargin: "200px" },
  );
  if (wanted()) wait();
  near.observe(element);
  // Reduced motion turned on later puts the printed passes back; turned off again, the passes hang once more when the
  // stage is near the view.
  still.addEventListener("change", () => {
    if (!isStill()) {
      wait();
      near.observe(element);
      return;
    }
    clear();
    delete element.dataset.lanyard;
    delete element.dataset.lanyardError;
  });

  // PROTOTYPE: Take D's pins changed (take.js): the card is printed again, and a fresh pinning knocks it a little.
  element.addEventListener("pass:print", async (event) => {
    describe();
    if (!control) return;
    await control.reprint();
    if (event.detail?.fresh) control.swing(0.45);
  });
}

/** PROTOTYPE (round 11): the arrival's glance at the back, once a visit. */
function firstGlance() {
  try {
    if (sessionStorage.getItem("eb-d-glance")) return false;
    sessionStorage.setItem("eb-d-glance", "1");
  } catch {}
  return true;
}

/** Runs `callback` after the next browser paint (two animation frames), returning a cancel function. */
function afterPaint(callback) {
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(callback);
  });
  return () => cancelAnimationFrame(frame);
}

/** Loads an image texture with a hard timeout so a broken or hung asset falls back cleanly to the printed pass. */
async function loadImage(url, timeoutMs) {
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  let timer = 0;
  try {
    await Promise.race([
      image.decode().catch(() => Promise.reject(new Error(`Could not load ${url}`))),
      new Promise((_, reject) => {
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

// PROTOTYPE: the site mounts one per rail (PassLight); here, one per pass stage (the homepage's opening, the Role story's).
document.querySelectorAll(".pass-stage").forEach(hang);
