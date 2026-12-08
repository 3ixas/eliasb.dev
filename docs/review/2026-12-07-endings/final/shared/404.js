// PROTOTYPE · 404, final (option 1, refined): the visitor pass, handled. Flat (no three.js): three springs, written as --sw
// (the swing, in degrees, about the lanyard's anchor), --pl (the tug, in px) and --fy (the turn).
//   Arrival: it drops in, settles, and glances at its back once (as Take D's Staff pass does on first arrival), so the
//     back is seen before anyone is told it is there.  Scroll: it sways a little with the page.  Hover (a mouse): a sway.
//   Tap, click, Enter or Space: it turns over (aria-pressed) and its back's links can be used; again (on the back, not a
//     link) or Escape turns it back.  Drag sideways: it follows and swings back when let go.
//   Touch (Take D round 14's rule, adapted): only the card takes a touch, and even on the card a vertical swipe still
//     scrolls the page (touch-action: pan-y); the browser then cancels the hold. Every end of a hold goes through one
//     release(), with a watchdog: a hold that hears nothing for a second is let go, so it can never stay stuck.
//   ?still and reduced motion: no swing, no glance; the turn is immediate.
//   Without script the button stays hidden and the printed pass is named as a picture.
(() => {
  const { reduced, clamp } = window.END;
  const stage = document.querySelector(".nf1__stage");
  if (!stage) return;
  const hang = stage.querySelector(".nf1__hang"), flip = stage.querySelector(".nf1__flip"), btn = stage.querySelector(".nf1__turn"), back = stage.querySelector(".nf1__face--back");
  const picture = stage.querySelector("[data-pass-picture]");
  // With script the button carries the pass's name; the picture's own name would say it twice.
  btn.hidden = false;
  if (picture) { picture.removeAttribute("role"); picture.removeAttribute("aria-label"); }

  let ang = 0, angV = 0, pull = 0, pullV = 0, fl = 0, flV = 0, flT = 0, raf = 0, last = 0, drag = null, ghost = 0, handled = false;
  const render = () => {
    hang.style.setProperty("--sw", `${ang.toFixed(2)}deg`);
    hang.style.setProperty("--pl", `${pull.toFixed(1)}px`);
    flip.style.setProperty("--fy", `${(fl * 180).toFixed(1)}deg`);
  };
  const step = (t) => {
    const dt = Math.min(0.032, Math.max(0.001, (t - last) / 1000)); last = t;
    if (!drag?.moved) {
      angV += (-38 * ang - 2.6 * angV) * dt; ang += angV * dt;       // a pendulum: a few slow swings
      pullV += (-260 * pull - 16 * pullV) * dt; pull += pullV * dt;  // the lanyard's give: a quick rebound
    }
    flV += (-120 * (fl - flT) - 15 * flV) * dt; fl += flV * dt;       // the turn, with a little overshoot
    render();
    const still = !drag && Math.abs(ang) < 0.03 && Math.abs(angV) < 0.03 && Math.abs(pull) < 0.1 && Math.abs(pullV) < 0.2 && Math.abs(fl - flT) < 0.002 && Math.abs(flV) < 0.002;
    if (still) { ang = angV = pull = pullV = flV = 0; fl = flT; render(); raf = 0; } else raf = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };

  // Turning over.
  let peekTimer = 0;
  const turned = () => btn.getAttribute("aria-pressed") === "true";
  const turn = (on) => {
    handled = true; clearTimeout(peekTimer);
    btn.setAttribute("aria-pressed", String(on));
    back.inert = !on;
    stage.classList.toggle("is-turned", on);
    flT = on ? 1 : 0;
    if (reduced) { fl = flT; render(); return; }
    angV += on ? 26 : -20;
    kick();
  };
  btn.addEventListener("click", () => { if (performance.now() < ghost) return; turn(!turned()); });
  back.addEventListener("click", (e) => {
    if (performance.now() < ghost) { e.preventDefault(); return; }
    if (!e.target.closest("a")) { turn(false); btn.focus({ preventScroll: true }); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !turned()) return;
    const inside = stage.contains(document.activeElement);
    turn(false);
    if (inside) btn.focus({ preventScroll: true });
  });

  if (reduced) return;

  // Handling: a press that moves more than the slop sideways becomes a hold; the card follows, and is let go on release.
  const SLOP = 8, WATCHDOG = 1000;
  let dog = 0;
  const feed = () => { clearTimeout(dog); dog = setTimeout(() => release(), WATCHDOG); };
  const release = (e) => {
    if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    clearTimeout(dog);
    if (drag.moved) ghost = performance.now() + 350;
    try { if (drag.el.hasPointerCapture(drag.id)) drag.el.releasePointerCapture(drag.id); } catch {}
    drag = null; stage.classList.remove("is-held"); kick();
  };
  const down = (e) => {
    if (e.button || drag) return;
    handled = true; clearTimeout(peekTimer);
    drag = { id: e.pointerId, el: e.currentTarget, x0: e.clientX, y0: e.clientY, a0: ang, moved: false, t: performance.now(), prev: ang };
    feed(); kick();
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    feed();
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) <= SLOP) return;
      drag.moved = true; stage.classList.add("is-held");
      try { drag.el.setPointerCapture(drag.id); } catch {}
    }
    const L = hang.offsetHeight * 0.8, w = btn.offsetWidth, now = performance.now();
    ang = clamp(drag.a0 + (Math.atan2(dx, L) * 180) / Math.PI * 1.15, -30, 30);
    pull = dy > 0 ? Math.min(0.4 * w, Math.pow(dy, 0.84)) : -Math.min(12, Math.pow(-dy, 0.6));
    angV = ((ang - drag.prev) / Math.max(8, now - drag.t)) * 1000 * 0.7; drag.prev = ang; drag.t = now;
    render();
  };
  [btn, back].forEach((el) => {
    el.addEventListener("pointerdown", down);
    el.addEventListener("lostpointercapture", release);
    el.addEventListener("dragstart", (e) => e.preventDefault());
    el.addEventListener("contextmenu", (e) => { if (drag?.moved) e.preventDefault(); });
  });
  addEventListener("pointermove", move);
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  addEventListener("blur", () => release());
  document.addEventListener("visibilitychange", () => release());
  // A link on the back pressed and dragged is not followed.
  back.addEventListener("click", (e) => { if (performance.now() < ghost) e.preventDefault(); }, true);

  // A mouse passing over it brushes it: a small sway that says it hangs free.
  btn.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || drag) return; angV += 7 * Math.sign(e.movementX || 1); kick(); });

  // The page moving under it nudges it, a little.
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const dy = scrollY - lastY; lastY = scrollY;
    if (drag || Math.abs(dy) < 1) return;
    angV += clamp(dy * 0.05, -3, 3);
    kick();
  }, { passive: true });

  // The glance: once, when it is first fully in view after arrival, unless it has already been handled. It turns about
  // two thirds of the way (its back plainly seen) and comes home, as the Staff pass's first-arrival peek does.
  const peek = () => {
    if (handled || turned()) return;
    flT = 0.72; kick();
    peekTimer = setTimeout(() => { if (!turned()) { flT = 0; kick(); } }, 620);
  };
  const arrival = scrollY === 0 && !location.hash;
  let peeked = false;
  const io = new IntersectionObserver((es) => {
    if (peeked || !es.some((x) => x.isIntersecting)) return;
    peeked = true; io.disconnect();
    setTimeout(peek, arrival ? 1500 : 350);
  }, { threshold: 0.9 });
  io.observe(btn);

  // Arrival: it drops in from a little higher and swings to rest.
  if (arrival) { ang = 9; pull = -34; render(); setTimeout(kick, 120); }
})();
