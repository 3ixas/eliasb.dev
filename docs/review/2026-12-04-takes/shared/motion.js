// PROTOTYPE — scroll and arrival helpers shared by the three takes.
// Reduced motion, ?still and no IntersectionObserver all get the end state at once.
window.EB = (() => {
  const root = document.documentElement;
  const still = root.classList.contains("still");
  const reduced = still || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  // Calls fn(el) once when el is in view; marks it .is-in.
  function inView(target, fn, { threshold = 0.15, margin = "0px 0px -8% 0px" } = {}) {
    const els = typeof target === "string" ? [...document.querySelectorAll(target)] : [].concat(target);
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => { el.classList.add("is-in"); fn && fn(el); });
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add("is-in");
        fn && fn(e.target);
      });
    }, { threshold, rootMargin: margin });
    els.forEach((el) => io.observe(el));
  }

  // Scroll-linked values. Each watcher gets p in 0..1; all are read in one rAF per scroll.
  const watchers = [];
  let queued = false;
  function tick() {
    queued = false;
    const vh = innerHeight;
    for (const w of watchers) {
      const r = w.el.getBoundingClientRect();
      let p;
      if (w.mode === "pin") p = (-r.top + w.offset) / Math.max(1, r.height - vh + w.offset);
      else p = (vh * w.enter - r.top) / Math.max(1, w.span ? w.span(r, vh) : r.height + vh * (w.enter - w.exit));
      p = clamp(p);
      if (p !== w.last) { w.last = p; w.fn(p, r, vh); }
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(tick); } }
  // through: 0 when el's top reaches `enter` of the viewport height, 1 when its bottom reaches `exit`.
  function through(el, fn, { enter = 1, exit = 0, span } = {}) {
    if (!el) return;
    if (reduced) { fn(1, el.getBoundingClientRect(), innerHeight); return; }
    watchers.push({ el, fn, enter, exit, span, mode: "through", last: -1 });
    queue();
  }
  // pin: progress through a tall wrapper whose child is sticky.
  function pin(el, fn, { offset = 0 } = {}) {
    if (!el) return;
    if (reduced) { fn(1, el.getBoundingClientRect(), innerHeight); return; }
    watchers.push({ el, fn, offset, mode: "pin", last: -1 });
    queue();
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);

  // Runs fn(t) from 0 to 1 over ms; returns a cancel.
  function tween(ms, fn, done) {
    if (reduced) { fn(1); done && done(); return () => {}; }
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      const k = clamp((t - t0) / ms);
      fn(k);
      if (k < 1) raf = requestAnimationFrame(step); else done && done();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }

  inView("[data-rise], [data-units], [data-in]");

  // Pointer light: sets --lx / --ly (0..1) on [data-light] under a fine pointer.
  if (fine && !reduced) {
    document.querySelectorAll("[data-light]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--lx", ((e.clientX - r.left) / r.width).toFixed(3));
        el.style.setProperty("--ly", ((e.clientY - r.top) / r.height).toFixed(3));
        el.classList.add("is-lit");
      });
      el.addEventListener("pointerleave", () => el.classList.remove("is-lit"));
    });
  }

  return { reduced, still, fine, clamp, lerp, ease, inView, through, pin, tween };
})();
