/*
 * Board 6, the phases: a wooden tray of five bays, each behind its own tambour shutter with a brass label, and the work
 * as a slip of the plotter sheet. The slip passes through the bays in order; only the bay it is in stands open, and each
 * stamps it with its number before it moves on. Scroll carries it through (backwards too); Run again carries it by hand.
 */
"use strict";
(() => {
  const STAGES = ["grill the problem", "plan", "build test-first", "self-review", "health review"];
  let el, root, tray, slip, shutters = [], stamps = [], labels, stops = [], manual = 0, raf = 0;
  const ring = (n) => {
    let t = ""; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; t += `<path d="M${(Math.cos(a) * 8.2).toFixed(2)} ${(Math.sin(a) * 8.2).toFixed(2)}L${(Math.cos(a) * 9.6).toFixed(2)} ${(Math.sin(a) * 9.6).toFixed(2)}"/>`; }
    return `<svg viewBox="-12 -12 24 24" aria-hidden="true"><g filter="url(#b6-ink)" fill="none" stroke="currentColor"><circle r="10.4" stroke-width="1.5"/><circle r="7.4" stroke-width=".6"/><g stroke-width=".55">${t}</g><text x="0" y="3.4" text-anchor="middle" fill="currentColor" stroke="none" font-size="9.5" font-weight="600" font-family="Instrument Sans, sans-serif">${n}</text></g></svg>`;
  };
  function slipArt() {
    const data = B6.paths(52, 46, 30); let d = "";
    for (const p of data) { d += "M10 " + (40 - Math.log(p[0]) * 50).toFixed(1); for (let k = 1; k <= 30; k++) d += "L" + (10 + k * 2.5).toFixed(1) + " " + (40 - Math.log(p[k]) * 50).toFixed(1); }
    return `<svg class="ph__slipart" viewBox="0 0 96 150" aria-hidden="true">${B6.paper(96, 150)}<path d="${d}" fill="none" stroke="#0b6a45" stroke-opacity=".22" stroke-width=".4"/><path d="M6 40H86" stroke="#06120d" stroke-opacity=".5" stroke-width=".4" stroke-dasharray="1.4 1"/></svg>`;
  }
  Board.section("phases", {
    init() {
      el = document.getElementById("phases-obj");
      el.classList.add("dir-a");
      el.innerHTML = `
        <div class="ph" role="img" aria-label="Five stages, each in its own bay: grill the problem, plan, build test-first, self-review, health review. The work passes through them in order.">
          <div class="ph__tray">${STAGES.map((s, i) => `
            <div class="ph__bay"><div class="ph__well"><div class="ph__shutter"><span class="ph__pull"></span></div></div>
              <span class="ph__label"><b>${i + 1}</b> ${s}</span></div>`).join("")}
          </div>
          <div class="ph__slip">${slipArt()}<div class="ph__stamps">${STAGES.map((_, i) => `<span class="ph__stamp" style="--r:${[-9, 6, -3, 12, -14][i]}deg">${ring(i + 1)}</span>`).join("")}</div></div>
        </div>
        <div class="ph__foot"><button class="chip" type="button" aria-label="Run again: pass the work through the five stages">Run again</button></div>`;
      root = el.querySelector(".ph"); tray = el.querySelector(".ph__tray"); slip = el.querySelector(".ph__slip");
      shutters = [...el.querySelectorAll(".ph__shutter")]; stamps = [...el.querySelectorAll(".ph__stamp")];
      el.querySelector("button").addEventListener("click", () => {
        if (Board.env.reduced) return;
        const t0 = performance.now();
        cancelAnimationFrame(raf);
        const go = (t) => { manual = Math.min(1, (t - t0) / 4200) || 0.0001; Board.redraw("phases"); if (manual < 1) raf = requestAnimationFrame(go); else manual = 0; };
        raf = requestAnimationFrame(go);
      });
    },
    measure() {
      tray.style.transform = ""; slip.style.transform = "none";
      const o = root.getBoundingClientRect(), s = slip.getBoundingClientRect();
      const wells = [...el.querySelectorAll(".ph__well")].map((w) => w.getBoundingClientRect());
      const c = (r) => [r.left - o.left + r.width / 2 - s.width / 2, r.top - o.top + r.height / 2 - s.height / 2];
      const first = c(wells[0]), last = c(wells[4]), vertical = wells[1].top > wells[0].bottom - 2;
      const below = tray.getBoundingClientRect().bottom - o.top + 26;
      stops = [vertical ? [first[0], -s.height - 30] : [first[0] - 10, below], ...wells.map(c), vertical ? [last[0], below] : [last[0] + 10, below]];
      if (vertical) stops[0] = [first[0] + 150, first[1]];
    },
    frame(top, env) {
      if (!stops.length) return;
      let p = env.reduced ? 1 : Board.clamp((env.vh - top) / (env.vh * 0.95));
      if (manual) p = 0.2 + manual * 0.8;
      const a = Board.out(Board.span(p, 0, 0.22));
      tray.style.transform = `translateY(${((1 - a) * 60).toFixed(1)}px)`;
      const t = Board.span(p, 0.2, 1) * 6, k = Math.min(5, Math.floor(t)), f = t - k;
      // Dwell in each bay, then move: the move takes the last half of each step.
      const m = Board.out(Board.span(f, 0.45, 1)), [x0, y0] = stops[k], [x1, y1] = stops[Math.min(6, k + 1)];
      const lift = Math.sin(Math.PI * Board.span(f, 0.45, 1));
      slip.style.transform = `translate(${Board.lerp(x0, x1, m).toFixed(1)}px, ${(Board.lerp(y0, y1, m) - lift * 10).toFixed(1)}px) rotate(${(-2 + lift * 3).toFixed(2)}deg) scale(${(1 + lift * 0.05).toFixed(3)})`;
      slip.style.setProperty("--lift", lift.toFixed(3));
      shutters.forEach((sh, i) => { const o = Board.clamp(1 - Math.abs(t - (i + 1) - 0.15) * 1.8); sh.style.transform = `translateY(${(-o * 100).toFixed(1)}%)`; });
      stamps.forEach((st, i) => { const v = Board.span(t, i + 1 - 0.05, i + 1 + 0.2); st.style.clipPath = `inset(0 ${((1 - v) * 100).toFixed(1)}% 0 0)`; });
    },
  });
})();
