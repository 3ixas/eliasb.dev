/*
 * Board 6, the role: a strip torn off the plotter sheet, small. The same run plotted twice, once in each lane, CPU and
 * GPU, for the engines that run on both; under them a tick for each of the codebase's projects, around 70. Scroll draws
 * the paths across both lanes together (a clip, backwards too); reduced motion rests drawn.
 */
"use strict";
(() => {
  const W = 200, H = 104, N = 220, STEPS = 60;
  const lanes = [{ y0: 14, y1: 44, name: "CPU" }, { y0: 52, y1: 82, name: "GPU" }];
  let el, strip, canvas, ticks, label;
  function paint() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    const c = canvas.getContext("2d"), k = canvas.width / W;
    c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = "round";
    const data = B6.paths(31, N, STEPS), lo = Math.log(0.7), hi = Math.log(1.42);
    for (const L of lanes) {
      const sx = (i) => 24 + (W - 34) * (i / STEPS), sy = (v) => L.y1 - (L.y1 - L.y0) * ((Math.log(v) - lo) / (hi - lo));
      c.lineWidth = 0.22; c.strokeStyle = "rgba(0,122,76,0.08)"; c.beginPath();
      for (let n = 1; n < N; n++) { const p = data[n]; c.moveTo(sx(0), sy(p[0])); for (let i = 1; i <= STEPS; i++) c.lineTo(sx(i), sy(p[i])); }
      c.stroke();
      c.lineWidth = 0.45; c.strokeStyle = "rgba(6,96,60,.85)"; c.beginPath();
      const p = data[0]; c.moveTo(sx(0), sy(p[0])); for (let i = 1; i <= STEPS; i++) c.lineTo(sx(i), sy(p[i])); c.stroke();
    }
  }
  Board.section("role", {
    init() {
      el = document.getElementById("role-fig");
      let t = "";
      for (let i = 0; i < 70; i++) t += `<path d="M${(24 + i * 1.6).toFixed(1)} 88V${i % 10 === 0 ? 92.6 : 90.8}"/>`;
      el.innerHTML = `
        <div class="rl__strip">
          <svg class="rl__paper" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M2 4L${W - 3} 1L${W} ${H - 2}L1 ${H}Z" fill="var(--cast)" filter="url(#b6-blur3)" transform="translate(3 5)"/>
            <path d="M2 4L${W - 3} 1L${W} ${H - 2}L1 ${H}Z" fill="var(--contact)" filter="url(#b6-soft)" transform="translate(.3 .8)"/>
            <clipPath id="rl-cut"><path d="M2 4L${W - 3} 1L${W} ${H - 2}L1 ${H}Z"/></clipPath>
            <g clip-path="url(#rl-cut)">${B6.paper(W + 20, H + 24)}</g>
            <g stroke="#0b6a45" stroke-width=".4" fill="none" stroke-opacity=".85">
              <path d="M24 ${lanes[0].y1}H${W - 8}M24 ${lanes[1].y1}H${W - 8}"/>
              <g class="rl__ticks">${t}</g>
            </g>
          </svg>
          <canvas class="rl__ink" aria-hidden="true"></canvas>
          <span class="rl__lane" style="top:${(lanes[0].y0 / H) * 100}%">CPU</span>
          <span class="rl__lane" style="top:${(lanes[1].y0 / H) * 100}%">GPU</span>
          <span class="rl__count">around 70 projects</span>
        </div>`;
      el.setAttribute("aria-label", "The engines: the same paths on CPU and GPU, around 70 projects.");
      el.setAttribute("role", "img");
      strip = el.querySelector(".rl__strip"); canvas = el.querySelector(".rl__ink"); ticks = el.querySelector(".rl__ticks");
      label = el.querySelectorAll(".rl__lane,.rl__count");
    },
    measure() { paint(); },
    frame(top, env) {
      const p = env.reduced ? 1 : Board.clamp((env.vh - top) / (env.vh * 0.7));
      const a = Board.out(Board.span(p, 0, 0.45)), d = Board.span(p, 0.3, 0.95), t = Board.span(p, 0.55, 1);
      strip.style.transform = `translate(${((1 - a) * 60).toFixed(1)}px, ${((1 - a) * -24).toFixed(1)}px) rotate(${(-1.2 + (1 - a) * -4).toFixed(2)}deg)`;
      canvas.style.clipPath = `inset(0 ${((1 - d) * 100).toFixed(1)}% 0 0)`;
      ticks.style.clipPath = `inset(-2px ${((1 - t) * 100).toFixed(1)}% -2px -2px)`;
      for (const l of label) l.style.opacity = Board.span(p, 0.5, 0.9).toFixed(3);
    },
  });
})();
