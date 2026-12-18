/*
 * Board 8: the shared shell (board 7's, with a product switch). Plain script, works from file:// and over http.
 *
 * A SECTION registers once, before Board.start() at the foot of index.html:
 *
 *   Board.section("headed", {
 *     init(el) {},             // once: build the section's DOM inside <section id="headed">
 *     measure(el, env) {},     // after init, fonts and every resize: the only place to read layout; keep what you need
 *     frame(top, env) {},      // each frame while the section is within a window of view and the page has scrolled:
 *                              // `top` is the section's top edge in window px (scrolled past is negative). Read nothing
 *                              // from the DOM here; write transform, opacity, clip-path or canvas only.
 *   });
 *   env = { vw, vh, reduced }.  With env.reduced, frame() must draw the finished state whatever `top` is; it is also
 *   called when the setting changes. Board.redraw("headed") asks for one more frame() (after a switch, say).
 *   Helpers: Board.clamp(x), Board.span(p, from, to) (0 to 1 across that part), Board.lerp(a, b, t), Board.out(t) (ease out).
 *
 * A SWITCH in the reviewer's bar (all are hidden by ?bare, and ?key=value sets one from the address):
 *
 *   Board.addSwitch({ key: "headed", label: "Where I'm headed", options: [["rope", "Rope"], ["type", "Type only"]],
 *                     value: "rope", onChange(value) {} });
 *   onChange is called at once with the starting value, then at every change; the value is also on <html data-KEY>.
 */
"use strict";
const Board = (() => {
  const root = document.documentElement, query = new URLSearchParams(location.search);
  const sections = new Map(), switches = [];
  const env = { vw: 0, vh: 0, reduced: false };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let queued = false, all = true;
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  function tick() {
    queued = false;
    const y = scrollY;
    for (const s of sections.values()) {
      const top = s.top - y;
      const near = top < env.vh * 1.5 && top + s.height > -env.vh * 0.5;
      if (all || s.dirty || near || s.near) s.def.frame?.(top, env);
      s.near = near; s.dirty = false;
    }
    all = false;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  function measure() {
    env.vw = root.clientWidth; env.vh = innerHeight; env.reduced = still.matches;
    for (const s of sections.values()) s.def.measure?.(s.el, env);
    for (const s of sections.values()) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.height = r.height; }
    all = true; queue();
  }
  function bar() {
    const el = document.createElement("div");
    el.className = "bar"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Reviewer’s switches");
    for (const s of switches) {
      const f = document.createElement("fieldset");
      f.innerHTML = `<legend>${s.label}</legend>` + s.options.map(([v, t]) => `<label><input type="radio" name="sw-${s.key}" value="${v}"${v === s.value ? " checked" : ""}>${t}</label>`).join("");
      f.addEventListener("change", (e) => set(s, e.target.value));
      el.append(f);
    }
    document.body.append(el);
  }
  function set(s, value) { s.value = value; root.setAttribute("data-" + s.key, value); s.onChange?.(value); if (s.live) measure(); s.live = true; }
  return {
    env, clamp,
    span: (p, a, b) => clamp((p - a) / (b - a)),
    lerp: (a, b, t) => a + (b - a) * t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    section(id, def) { sections.set(id, { def, el: document.getElementById(id), top: 0, height: 0, near: false, dirty: true }); },
    addSwitch(s) { const q = query.get(s.key); if (s.options.some(([v]) => v === q)) s.value = q; switches.push(s); },
    redraw(id) { const s = sections.get(id); if (s) { s.dirty = true; queue(); } },
    remeasure: measure,
    /** How far an object has come in: 0 as its top meets the foot of the window, 1 once it stands `k` windows in. */
    arrive: (top, k = 0.7) => (env.reduced ? 1 : clamp((env.vh - top) / (env.vh * k))),
    /** A replay that a press starts: at(p) is p until pressed, then runs 0 to 1 over `ms` and hands back to p. */
    run(id, ms) {
      const r = { on: false, t0: 0 };
      r.start = () => { if (env.reduced) { Board.redraw(id); return; } r.t0 = performance.now(); r.on = true; const loop = () => { Board.redraw(id); if (r.on) requestAnimationFrame(loop); }; loop(); };
      r.at = (p) => { if (!r.on) return p; const t = (performance.now() - r.t0) / ms; if (t >= 1) { r.on = false; return p; } return Math.min(p, t); };
      return r;
    },
    start() {
      for (const s of sections.values()) s.def.init?.(s.el);
      for (const s of switches) set(s, s.value);
      bar(); measure(); this.started = true;
      addEventListener("scroll", queue, { passive: true });
      let last = ""; addEventListener("resize", () => { const now = root.clientWidth + (matchMedia("(pointer: coarse)").matches ? "" : "x" + innerHeight); if (now !== last) { last = now; measure(); } });
      still.addEventListener("change", measure);
      document.fonts.ready.then(measure);
      new ResizeObserver(() => measure()).observe(document.querySelector("main"));
    },
  };
})();
Board.addSwitch({
  key: "theme", label: "", options: [["light", "Light"], ["dark", "Dark"]],
  value: document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  onChange(v) { try { localStorage.setItem("board8:theme", v); } catch {} },
});
Board.addSwitch({ key: "story", label: "", options: [["threshold", "Threshold"], ["argus", "Argus Risk"], ["flowtime", "Flowtime"]], value: document.documentElement.dataset.story,
  onChange() { if (Board.started) { scrollTo(0, 0); } } });
