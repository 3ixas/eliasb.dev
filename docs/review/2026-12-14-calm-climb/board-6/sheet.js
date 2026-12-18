/*
 * Board 6, the plotter sheet: the homepage's A4 sheet (297 × 210 mm, 5 mm grid, curled corner) on its bulldog clip, with
 * a thousand possible paths plotted in green ink by a pen that runs from Today to Horizon. It arrives on load (it is the
 * first thing on the page), dropped onto the ground and then plotted; Run again plots a new run. The simulation and the
 * random numbers are the board's own; the words are the live page's.
 *
 * Exposes B6.paths(seed, n, steps) and B6.rng(seed) for the other objects that draw "the sheet's own paths".
 */
"use strict";
window.B6 = window.B6 || {};
B6.rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
B6.gauss = (r) => { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
/** n paths of `steps` steps from 1: a drift of 2% and 20% a year across the horizon, as the sheet's. */
B6.paths = (seed, n, steps) => {
  const r = B6.rng(seed), out = [], dt = 1 / steps, mu = 0.035, sig = 0.2;
  for (let i = 0; i < n; i++) {
    const p = new Float32Array(steps + 1); p[0] = 1; let x = 1;
    for (let k = 1; k <= steps; k++) { x *= Math.exp((mu - sig * sig / 2) * dt + sig * Math.sqrt(dt) * B6.gauss(r)); p[k] = x; }
    out.push(p);
  }
  return out;
};
B6.paper = (w, h, grid = true) => {
  const outline = `M0 0H${w}V${h - 17}Q${w - 6} ${h - 7} ${w - 14.5} ${h}H0Z`;
  const under = `M${w} ${h - 17}Q${w - 4.4} ${h - 14.8} ${w - 8.4} ${h - 12.6}Q${w - 10.6} ${h - 8.4} ${w - 14.5} ${h}`;
  return `<path d="${outline}" fill="#f7f5ee"/><path d="${outline}" filter="url(#b6-grain)" opacity=".26"/><path d="${outline}" filter="url(#b6-fibre)" opacity=".1"/>` +
    (grid ? `<rect x="9" y="9" width="${w - 18}" height="${h - 20}" fill="url(#b6-grid)"/><rect x="9" y="9" width="${w - 18}" height="${h - 20}" fill="url(#b6-grid25)"/><rect x="9" y="9" width="${w - 18}" height="${h - 20}" fill="none" stroke="#2f8a6a" stroke-opacity=".34" stroke-width=".25"/>` : "") +
    `<path d="M${w} ${h - 21}Q${w - 8} ${h - 9} ${w - 17} ${h}L${w - 13} ${h}Q${w - 6} ${h - 8} ${w} ${h - 16}Z" fill="#000" opacity=".1" filter="url(#b6-soft)"/>` +
    `<path d="M${w} ${h - 17}Q${w - 6} ${h - 7} ${w - 14.5} ${h}Q${w - 10.6} ${h - 8.4} ${w - 8.4} ${h - 12.6}Q${w - 4.4} ${h - 14.8} ${w} ${h - 17}Z" fill="url(#b6-curl)"/>` +
    `<path d="${under}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".35"/><path d="M0 .25H${w}" stroke="#fff" stroke-opacity=".85" stroke-width=".5"/><path d="M.3 0V${h}" stroke="#000" stroke-opacity=".06" stroke-width=".6"/>`;
};
B6.clip = () => {
  const WIRE = "M-30.2 -6.2C-30.2 -1.6 -29.6 5.4 -27.8 8.2Q0 9.9 27.8 8.2C29.6 5.4 30.2 -1.6 30.2 -6.2";
  const UNDER = "M-30.4 -9.4Q-29.8 -11.6 -26 -11.9Q0 -12.7 26 -11.9Q29.8 -11.6 30.4 -9.4";
  return `<svg class="clip" viewBox="-38 -25 76 47" aria-hidden="true" focusable="false">
    <path d="M-33 -4H33L31.4 17Q0 19.6 -31.4 17Z" fill="#000" opacity=".34" filter="url(#b6-soft)" transform="translate(1 2.6)"/>
    <path d="${UNDER}" fill="none" stroke="#000" stroke-width=".9" opacity=".3" filter="url(#b6-soft)" transform="translate(.4 1.2)"/>
    <path d="${UNDER}" fill="none" stroke="#55575d" stroke-width=".95" stroke-linecap="round"/>
    <path d="${UNDER}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".26" stroke-linecap="round" transform="translate(0 -.2)"/>
    <path d="M-33 -5H33L31.4 13.4Q0 15.8 -31.4 13.4Z" fill="url(#b6-body)"/>
    <path d="M-31.4 12Q0 14.6 31.4 12L30.8 16.8Q0 19.8 -30.8 16.8Z" fill="url(#b6-lip)"/>
    <path d="M-31.2 12.6Q0 15.2 31.2 12.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".55"/>
    <rect x="-34.4" y="-9.6" width="68.8" height="7.4" rx="3.7" fill="url(#b6-roll)"/>
    <path d="M-32 -8H32" stroke="#fff" stroke-opacity=".45" stroke-width=".55"/>
    <path d="${WIRE}" fill="none" stroke="#000" stroke-opacity=".7" stroke-width=".9" transform="translate(.3 .8)"/>
    <path d="${WIRE}" fill="none" stroke="url(#b6-steel)" stroke-width=".95" stroke-linecap="round"/>
    <path d="${WIRE}" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width=".24" stroke-linecap="round" transform="translate(-.12 -.18)"/>
    <ellipse cx="-30.2" cy="-6" rx="1.1" ry=".9" fill="#121316"/><ellipse cx="30.2" cy="-6" rx="1.1" ry=".9" fill="#121316"/>
  </svg>`;
};
B6.pen = () => `<svg viewBox="-24 -20 48 40" aria-hidden="true" focusable="false">
  <rect x="-13" y="-13" width="32" height="28" rx="4" fill="#000" opacity=".3" filter="url(#b6-soft)" transform="translate(2 4)"/>
  <rect x="-8" y="-14" width="28" height="28" rx="4" fill="url(#b6-body)" stroke="#0a0b0c" stroke-width=".8"/>
  <path d="M-5 -12.6H17" stroke="#fff" stroke-opacity=".4" stroke-width="1"/>
  <circle r="9.4" fill="url(#b6-beam)" stroke="#2c2f33" stroke-width=".9"/>
  <circle r="6" fill="#00965e" stroke="#054a30" stroke-width=".9"/>
  <path d="M-4 -2.4A4.6 4.6 0 0 1 2 -4.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
  <circle cx="14" cy="-7" r="1.6" fill="#8d9197"/><circle cx="14" cy="7" r="1.6" fill="#8d9197"/></svg>`;

(() => {
  const W = 297, H = 210, N = 1000, STEPS = 84;
  const X0 = 22, X1 = 246, Y0 = 46, Y1 = 180; // the plot, in the sheet's millimetres
  let el, body, ink, ctx, pen, run = null, data, seed = 7, scale = 1, drawn = 0, lo = 0.6, hi = 1.6, dots, readout;
  const fmt = (x) => x.toFixed(1);
  function stats() {
    const ends = data.map((p) => p[STEPS]).sort((a, b) => a - b);
    const mean = ends.reduce((a, b) => a + b, 0) / N;
    const q = (f) => ends[Math.floor(f * (N - 1))];
    lo = q(0.004) * 0.97; hi = q(0.996) * 1.02;
    return { mean, p10: q(0.1), p90: q(0.9), ends };
  }
  const sx = (k) => X0 + (X1 - X0) * (k / STEPS);
  const sy = (v) => Y1 - (Y1 - Y0) * ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)));
  function newRun() {
    data = B6.paths(seed, N, STEPS);
    const s = stats();
    readout.querySelector("[data-price]").textContent = `${fmt((s.mean - 1) * 100)}% above today`;
    readout.querySelector("[data-spread]").textContent = `${fmt((s.p90 - s.p10) * 100)}%`;
    // The price, ruled from today to where the run ends on average.
    const line = el.querySelector(".sh__price"), y = sy(s.mean), y0 = sy(1);
    line.setAttribute("d", `M${X0} ${y0.toFixed(2)}L${X1} ${y.toFixed(2)}`);
    el.querySelector(".sh__pricename").style.top = `${(((y - 1.2) / H) * 100).toFixed(2)}%`;
    // The ends, counted into dots past the horizon: one dot for every ten paths.
    const bins = new Array(28).fill(0);
    for (const v of s.ends) { const b = Math.floor(((sy(v) - Y0) / (Y1 - Y0)) * 28); if (b >= 0 && b < 28) bins[b]++; }
    let d = "";
    bins.forEach((c, b) => { const y = Y0 + (b + 0.5) * ((Y1 - Y0) / 28); for (let j = 0; j < Math.round(c / 10); j++) d += `<circle cx="${(X1 + 5 + j * 2.1).toFixed(1)}" cy="${y.toFixed(1)}" r=".72"/>`; });
    dots.innerHTML = d;
  }
  function size() {
    const r = body.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    ink.width = Math.round(r.width * dpr); ink.height = Math.round(r.height * dpr);
    scale = (r.width / W) * dpr;
    ctx = ink.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale * (r.height / H) / (r.width / W), 0, 0);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const k = drawn; drawn = 0; plot(k);
  }
  /** Ink every path from step `drawn` up to `to`: only new segments, so a run costs no more than its last frame. */
  function plot(to) {
    to = Math.min(STEPS, Math.floor(to));
    if (to <= drawn) return;
    const from = drawn;
    ctx.lineWidth = 0.28; ctx.strokeStyle = "rgba(0,122,76,0.055)";
    ctx.beginPath();
    for (let i = 3; i < N; i++) { const p = data[i]; ctx.moveTo(sx(from), sy(p[from])); for (let k = from + 1; k <= to; k++) ctx.lineTo(sx(k), sy(p[k])); }
    ctx.stroke();
    ctx.lineWidth = 0.55; ctx.strokeStyle = "rgba(6,96,60,0.86)";
    for (let i = 0; i < 3; i++) { const p = data[i]; ctx.beginPath(); ctx.moveTo(sx(from), sy(p[from])); for (let k = from + 1; k <= to; k++) ctx.lineTo(sx(k), sy(p[k])); ctx.stroke(); }
    drawn = to;
  }
  function placePen(k) {
    const r = body.getBoundingClientRect();
    const mm = r.width / W;
    const x = k >= STEPS ? W - 18 : sx(k), y = k >= STEPS ? 20 : sy(data[0][Math.min(STEPS, Math.floor(k))]);
    pen.style.transform = `translate(${(x * mm).toFixed(1)}px, ${(y * mm * (r.height / H) / mm).toFixed(1)}px)`;
  }
  function start(dropped) {
    cancelAnimationFrame(run);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ink.width, ink.height); size(); drawn = 0;
    ctx.clearRect(0, 0, ink.width, ink.height);
    el.dataset.plotting = "";
    if (Board.env.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) { plot(STEPS); placePen(STEPS); el.removeAttribute("data-plotting"); return; }
    const t0 = performance.now() + (dropped ? 620 : 120), dur = 1700;
    const step = (t) => {
      const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      plot(e * STEPS); placePen(p >= 1 ? STEPS : e * STEPS);
      if (p < 1) run = requestAnimationFrame(step); else el.removeAttribute("data-plotting");
    };
    run = requestAnimationFrame(step);
  }
  Board.section("open", {
    init() {
      el = document.getElementById("sheet");
      el.innerHTML = `
        <div class="sh">
          <div class="sh__body">
            <svg class="sh__paper" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${B6.paper(W, H)}
              <g class="sh__axes" fill="none" stroke="#0b6a45">
                <path d="M${X0} ${Y0 - 4}V${Y1}H${X1 + 2}" stroke-width=".35" stroke-opacity=".7"/>
                <path class="sh__price" stroke-width=".42" stroke-dasharray="1.6 1.2" stroke="#06120d" stroke-opacity=".75"/>
              </g>
              <g class="sh__dots" fill="#0b6a45" fill-opacity=".85"></g>
            </svg>
            <canvas class="sh__ink" role="img" aria-label="Illustrative. Thousands of possible market paths go in; a price and its risk come out."></canvas>
            <span class="sh__lab" style="left:${(X0 / W) * 100}%;top:${((Y1 + 2.5) / H) * 100}%">Today</span>
            <span class="sh__lab" style="right:${((W - X1) / W) * 100}%;top:${((Y1 + 2.5) / H) * 100}%">Horizon</span>
            <span class="sh__pricename" style="right:${((W - X1 + 1.5) / W) * 100}%">One price</span>
            <dl class="sh__readout" aria-live="polite">
              <div><dt>Paths</dt><dd>1,000</dd></div>
              <div><dt>One price</dt><dd data-price></dd></div>
              <div><dt>10th–90th spread</dt><dd data-spread></dd></div>
            </dl>
            <span class="sh__pen" aria-hidden="true">${B6.pen()}</span>
            ${B6.clip()}
          </div>
          <div class="sh__foot"><button class="chip" type="button">Run again</button><p class="cap">Illustrative. Thousands of possible market paths go in; a price and its risk come out.</p></div>
        </div>`;
      body = el.querySelector(".sh__body"); ink = el.querySelector(".sh__ink"); pen = el.querySelector(".sh__pen");
      readout = el.querySelector(".sh__readout"); dots = el.querySelector(".sh__dots");
      newRun();
      el.querySelector("button").addEventListener("click", () => { seed = (seed * 48271) % 2147483647; newRun(); start(false); });
      requestAnimationFrame(() => { el.dataset.arrived = ""; start(true); });
    },
    measure() { if (ctx || ink) { const k = drawn; drawn = 0; size(); plot(k || 0); placePen(drawn); } },
    frame() {},
  });
})();
