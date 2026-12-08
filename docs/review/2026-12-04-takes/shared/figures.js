// PROTOTYPE — the drawn figures shared by the three takes.
(() => {
  const { clamp, reduced, tween, inView } = window.EB;

  // Units: <span class="days" data-n="10"> and <span class="mins" data-n="40" data-unsure="10">.
  document.querySelectorAll(".days[data-n], .mins[data-n]").forEach((el) => {
    const n = Number(el.dataset.n), unsure = Number(el.dataset.unsure || 0);
    for (let k = 0; k < n; k++) {
      const i = document.createElement("i");
      i.style.setProperty("--k", k);
      if (k >= n - unsure) i.className = "is-unsure";
      el.appendChild(i);
    }
    el.setAttribute("aria-hidden", "true");
  });

  // The simulation: illustrative walks from Today to Horizon, their endpoints stacked at the right, one price at their mean.
  // sim.set(k) draws the first k walks (k may be fractional); sim.play(n, ms) arrives walk by walk.
  window.EB.sim = function sim(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const steps = opts.steps || 44;
    const labels = opts.labels !== false;
    let seed0 = opts.seed || 91023, paths = [], k = 0, cancel = () => {}, w = 0, h = 0;

    function build(max) {
      let seed = seed0;
      const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-7, rand()))) * Math.cos(2 * Math.PI * rand());
      paths = [];
      for (let i = 0; i < max; i++) {
        const pts = [100]; let v = 100;
        for (let t = 1; t <= steps; t++) { v *= Math.exp(0.0004 + 0.021 * gauss()); pts.push(v); }
        paths.push(pts);
      }
    }
    build(opts.max || 1000);

    function size() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = Math.max(200, Math.round(r.width)); h = Math.max(120, Math.round(r.height));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const ink = getComputedStyle(canvas).color;
      const a = (alpha) => ink.replace(/rgba?\(([^)]+)\)/, (_, c) => `rgba(${c.split(/[,/]/).slice(0, 3).join(",")}, ${alpha})`);
      const padL = opts.padL ?? 14, padR = opts.padR ?? 64, padT = 16, padB = labels ? 30 : 12;
      const pw = w - padL - padR, ph = h - padT - padB;
      const lo = 62, hi = 142;
      const x = (t) => padL + (t / steps) * pw;
      const y = (v) => padT + (1 - (clamp(v, lo, hi) - lo) / (hi - lo)) * ph;
      ctx.clearRect(0, 0, w, h);

      // Axes: hairlines for today's level and the horizon.
      ctx.lineWidth = 1; ctx.strokeStyle = a(0.22);
      ctx.beginPath(); ctx.moveTo(padL, y(100)); ctx.lineTo(padL + pw, y(100)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(padL + pw, padT); ctx.lineTo(padL + pw, padT + ph); ctx.stroke();

      const whole = Math.floor(k), frac = k - whole, n = Math.min(paths.length, Math.ceil(k));
      if (n > 0) {
        const stride = Math.max(1, Math.ceil(n / 220));
        ctx.lineWidth = n <= 12 ? 1.4 : 1;
        ctx.strokeStyle = a(n <= 12 ? 0.6 : n <= 120 ? 0.32 : 0.2);
        for (let i = 0; i < n; i += stride) {
          const p = paths[i], upto = i === whole && frac > 0 ? frac * steps : steps;
          ctx.beginPath(); ctx.moveTo(x(0), y(p[0]));
          for (let t = 1; t <= upto; t++) ctx.lineTo(x(t), y(p[t]));
          ctx.stroke();
        }
        const done = paths.slice(0, Math.max(1, whole));
        const finals = done.map((p) => p[steps]).sort((p, q) => p - q);
        const mean = finals.reduce((s, v) => s + v, 0) / finals.length;
        const q = (f) => finals[Math.min(finals.length - 1, Math.floor(finals.length * f))];

        // The three that stand out: the walks ending nearest the 10th, 50th and 90th percentiles.
        if (whole >= 10) {
          ctx.lineWidth = 1.8; ctx.strokeStyle = a(0.95);
          [0.1, 0.5, 0.9].forEach((f) => {
            const target = q(f);
            const p = done.reduce((best, c) => Math.abs(c[steps] - target) < Math.abs(best[steps] - target) ? c : best);
            ctx.beginPath(); ctx.moveTo(x(0), y(p[0]));
            for (let t = 1; t <= steps; t++) ctx.lineTo(x(t), y(p[t]));
            ctx.stroke();
          });
        }

        // Endpoints, stacked in bands at the right edge.
        const bins = 14, counts = new Array(bins).fill(0), per = whole > 300 ? 10 : whole > 60 ? 2 : 1;
        finals.forEach((v) => { counts[clamp(Math.floor(((v - lo) / (hi - lo)) * bins), 0, bins - 1)]++; });
        const bh = ph / bins, rdot = Math.min(3, bh / 2 - 1);
        ctx.fillStyle = a(0.85);
        counts.forEach((c, b) => {
          const dots = Math.ceil(c / per), cy = padT + (bins - 1 - b + 0.5) * bh;
          for (let d = 0; d < dots && d < 8; d++) { ctx.beginPath(); ctx.arc(padL + pw + 8 + d * (rdot * 2 + 1.5), cy, rdot, 0, Math.PI * 2); ctx.fill(); }
        });

        // One price: a dashed line at the mean of the walks so far.
        ctx.strokeStyle = opts.priceColor || a(1); ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(padL, y(mean)); ctx.lineTo(padL + pw, y(mean)); ctx.stroke(); ctx.setLineDash([]);
        if (labels) {
          ctx.fillStyle = opts.priceColor || a(1); ctx.font = "600 13px 'Instrument Sans', sans-serif"; ctx.textAlign = "right";
          ctx.fillText("One price", padL + pw - 6, y(mean) - 8);
        }
        opts.onStats && opts.onStats({ n: whole, mean, spread: q(0.9) - q(0.1) });
      }
      if (labels) {
        ctx.fillStyle = a(0.9); ctx.font = "500 13px 'Instrument Sans', sans-serif";
        ctx.textAlign = "left"; ctx.fillText("Today", padL, h - 9);
        ctx.textAlign = "right"; ctx.fillText("Horizon", padL + pw, h - 9);
      }
    }

    const api = {
      set(v) { k = clamp(v, 0, paths.length); draw(); },
      play(n, ms = 1600) { cancel(); cancel = tween(ms, (t) => api.set(n * (1 - Math.pow(1 - t, 2))), () => api.set(n)); },
      rerun(n, ms) { seed0 = (seed0 + 7919) >>> 0; build(opts.max || 1000); api.play(n, ms); },
      redraw() { size(); draw(); },
      get k() { return k; },
    };
    size();
    if (reduced) api.set(opts.rest ?? 100);
    else draw();
    new ResizeObserver(() => api.redraw()).observe(canvas);
    new MutationObserver(() => requestAnimationFrame(draw)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return api;
  };

  // A complete simulation card: [data-sim] wraps a canvas, optional [data-sim-paths] buttons, [data-sim-run], [data-sim-price], [data-sim-spread].
  document.querySelectorAll("[data-sim]").forEach((card) => {
    const canvas = card.querySelector("canvas");
    const price = card.querySelector("[data-sim-price]"), spread = card.querySelector("[data-sim-spread]"), live = card.querySelector("[data-sim-live]");
    let n = Number(card.dataset.sim) || 100;
    const sim = window.EB.sim(canvas, {
      rest: n, seed: Number(card.dataset.seed) || undefined, priceColor: card.dataset.price,
      onStats(s) {
        if (price) price.textContent = s.mean.toFixed(1);
        if (spread) spread.textContent = `${s.spread.toFixed(1)} pts`;
      },
    });
    card.sim = sim;
    if (!card.hasAttribute("data-sim-manual")) inView(card, () => sim.play(n), { threshold: 0.35 });
    card.querySelectorAll("[data-sim-paths]").forEach((b) => b.addEventListener("click", () => {
      n = Number(b.dataset.simPaths);
      card.querySelectorAll("[data-sim-paths]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      sim.play(n, n > 500 ? 2200 : 1400);
      if (live) live.textContent = `${n.toLocaleString()} paths.`;
    }));
    card.querySelector("[data-sim-run]")?.addEventListener("click", () => sim.rerun(n));
  });
})();

// The flag: flip the switch and a request travels the path taken; the new path is served from the cache in a third of the time.
document.querySelectorAll("[data-lanes]").forEach((fig) => {
  const sw = fig.querySelector(".lane__switch"), state = fig.querySelector("[data-lane-state]"), live = fig.querySelector("[data-lane-live]");
  let anim, trips = 0;
  function trip() {
    const on = sw.getAttribute("aria-checked") === "true";
    const dot = fig.querySelector(on ? ".lane--new .lane__dot" : ".lane--live .lane__dot");
    anim?.cancel(); fig.querySelectorAll(".lane__dot").forEach((d) => (d.style.opacity = 0));
    if (window.EB.reduced || !dot.animate) return;
    const line = dot.parentElement.getBoundingClientRect().width - 10;
    const cached = on && trips++ > 0;
    anim = dot.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${line}px)`, opacity: 1, offset: 0.92 }, { transform: `translateX(${line}px)`, opacity: 0 }], { duration: cached ? 300 : 900, easing: "cubic-bezier(.4,0,.2,1)" });
  }
  sw.addEventListener("click", () => {
    const on = sw.getAttribute("aria-checked") !== "true";
    sw.setAttribute("aria-checked", String(on));
    fig.toggleAttribute("data-on", on);
    trips = 0;
    if (state) state.textContent = on ? "on" : "off by default";
    if (live) live.textContent = on ? "New path on. Requests are served from the cache." : "New path off. Live pricing on today’s path.";
    trip();
  });
  fig.addEventListener("click", (e) => { if (!e.target.closest(".lane__switch")) trip(); });
});
