/*
 * Board 8, Argus, "Four services and a stream": four steel service plates, numbered, piped into one stream stamped
 * Kafka. Two plates publish into it, one reads it and passes a snapshot on to the last, once a second; brass pulses run
 * the pipes at that pace, and each plate's lamp lights as a pulse reaches it. Scroll bolts the plates down one by one
 * and lays the pipes (backwards too). Which service is which isn't named in the copy beyond the prose beside it.
 */
"use strict";
(() => {
  const PL = [[40, 30], [40, 190], [330, 110], [520, 110]];
  let svg, plates = [], pipes = [], bars = [], lens = [], wrap, lastP = -1;
  const plate = ([x, y], i) => `<g class="sr__plate"><rect x="${x}" y="${y}" width="110" height="80" rx="8" fill="url(#b8-plate)" stroke="#8e9399"/><rect x="${x}" y="${y}" width="110" height="80" rx="8" fill="none" stroke="#fff" stroke-opacity=".7" transform="translate(.8 .8)"/>
    ${[[9, 9], [101, 9], [9, 71], [101, 71]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="3.6" fill="url(#b8-dome)" stroke="#666" stroke-width=".4"/>`).join("")}
    <text x="${x + 22}" y="${y + 50}" font-family="Newsreader,serif" font-size="30" fill="#2c3035">${i + 1}</text><circle class="sr__lamp" cx="${x + 82}" cy="${y + 40}" r="9" fill="#5a4b3e" stroke="#3b3e43" stroke-width="2"/></g>`;
  const PATHS = ["M150 70C230 70 230 150 330 150", "M150 230C230 230 230 150 330 150"], LINE = "M440 150L520 150";
  Board.section("argus-built", {
    init() {
      const el = document.getElementById("a-stream");
      el.innerHTML = `<div class="sr" role="img" aria-label="Four services and a stream: two publish into it, one reads it and pushes a snapshot to the fourth every second."><svg viewBox="0 0 640 300">
        <defs><linearGradient id="sr-pipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ea3a8"/><stop offset=".3" stop-color="#f4f5f6"/><stop offset=".6" stop-color="#c9ccd0"/><stop offset="1" stop-color="#7f8086"/></linearGradient></defs>
        <rect class="sr__bar" x="444" y="150" width="76" height="16" rx="3" fill="rgb(40 38 30/.22)" filter="url(#b8-blur3)" transform="translate(4 -1)"/><rect class="sr__bar" x="440" y="143" width="80" height="14" fill="url(#sr-pipe)"/><g fill="none" stroke-linecap="round">${PATHS.map((d) => `<path class="sr__shadow" d="${d}" stroke="rgb(40 38 30/.22)" stroke-width="16" transform="translate(4 7)" filter="url(#b8-blur3)"/><path class="sr__pipe" d="${d}" stroke="url(#sr-pipe)" stroke-width="14"/>`).join("")}</g>
        <g><rect x="190" y="135" width="76" height="30" rx="3" fill="#2a2d33"/><text x="228" y="155" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="600" font-size="14" letter-spacing="1" fill="#e9e6dc">KAFKA</text></g>
        ${[...PATHS, LINE].map((d, i) => [0, 0.5].map((o) => `<circle class="sr__pulse" r="5" fill="#d9ad52" stroke="#7a5518" stroke-width="1" style="offset-path:path('${d}');--d:-${o + i * 0.15}s"/>`).join("")).join("")}
        ${PL.map(plate).join("")}</svg></div>`;
      wrap = el.querySelector(".sr"); svg = el.querySelector("svg"); plates = [...svg.querySelectorAll(".sr__plate")]; pipes = [...svg.querySelectorAll(".sr__pipe, .sr__shadow")]; bars = [...svg.querySelectorAll(".sr__bar")];
      lens = pipes.map((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; return l; });
      const lamps = [...svg.querySelectorAll(".sr__lamp")];
      setInterval(() => { if (!wrap.classList.contains("sr--on") || Board.env.reduced) return; [2, 3].forEach((i, k) => setTimeout(() => { lamps[i].style.fill = "#f4b04a"; setTimeout(() => (lamps[i].style.fill = ""), 220); }, k * 300)); }, 1000);
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      plates.forEach((g, i) => { const a = Board.out(Board.span(p, i * 0.1, 0.3 + i * 0.1)); g.style.transform = `translateY(${((1 - a) * -40).toFixed(1)}px)`; });
      const l = Board.span(p, 0.35, 0.8);
      pipes.forEach((pp, i) => (pp.style.strokeDashoffset = (lens[i] * (1 - l)).toFixed(1)));
      bars.forEach((b) => (b.style.clipPath = `inset(0 ${((1 - Board.span(p, 0.6, 0.85)) * 100).toFixed(1)}% 0 0)`));
      wrap.classList.toggle("sr--on", p >= 0.85);
    },
  });
})();
