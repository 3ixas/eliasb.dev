/*
 * Board 8, Flowtime, "Every state has a name": the timer's six states as a six-way rotary switch, one pilot lamp per
 * position, so exactly one is ever lit. Scroll turns the knob through all six, detent by detent (backwards too); then
 * turn it by hand: press to step on, arrow keys either way. The states' own names aren't in the copy, so the positions
 * are numbered.
 */
"use strict";
(() => {
  const N = 6, SPAN = 250, A0 = -125; // degrees across the six detents
  let el, knob, lamps, plate, at = 0, own = false, lastP = -1;
  const ang = (i) => A0 + (SPAN / (N - 1)) * i;
  function set(i, smooth) {
    at = Math.max(0, Math.min(N - 1, i));
    knob.style.transition = smooth && !Board.env.reduced ? "transform .38s cubic-bezier(.3,1.6,.45,1)" : "none";
    knob.style.setProperty("--a", ang(at) + "deg");
    lamps.forEach((l, k) => l.style.setProperty("--on", k === at ? 1 : 0));
    knob.setAttribute("aria-valuenow", at + 1); knob.setAttribute("aria-valuetext", `${at + 1} of ${N}`);
  }
  Board.section("f-states-row", {
    init() {
      el = document.getElementById("f-states");
      const marks = Array.from({ length: N }, (_, i) => { const a = (ang(i) - 90) * Math.PI / 180; return `<path d="M${(100 + Math.cos(a) * 76).toFixed(1)} ${(100 + Math.sin(a) * 76).toFixed(1)}L${(100 + Math.cos(a) * 88).toFixed(1)} ${(100 + Math.sin(a) * 88).toFixed(1)}" stroke="#2c3035" stroke-width="3" stroke-linecap="round"/><text x="${(100 + Math.cos(a) * 99).toFixed(1)}" y="${(104 + Math.sin(a) * 99).toFixed(1)}" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="600" font-size="12" fill="#2c3035">${i + 1}</text>`; }).join("");
      el.innerHTML = `<div class="ss"><div class="ss__plate">${[[5, 5, 20], [null, 5, 70], [5, null, -40], [null, null, 10]].map(([l, t, r]) => `<span class="ss__screw" style="${l === null ? "right:12px" : "left:12px"};${t === null ? "bottom:12px" : "top:12px"};--r:${r}deg"></span>`).join("")}
        <div class="ss__lamps" aria-hidden="true">${Array.from({ length: N }, (_, i) => `<span class="ss__lamp"><i></i><b>${i + 1}</b></span>`).join("")}</div>
        <div class="ss__dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="70" fill="none" stroke="rgb(0 0 0/.12)" stroke-width="1"/>${marks}</svg>
          <span class="ss__knob" role="slider" tabindex="0" aria-labelledby="f-states-h" aria-valuemin="1" aria-valuemax="${N}"></span></div></div></div>`;
      knob = el.querySelector(".ss__knob"); lamps = [...el.querySelectorAll(".ss__lamp")]; plate = el.querySelector(".ss__plate");
      knob.addEventListener("click", () => { own = true; set((at + 1) % N, true); });
      knob.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key] ?? (e.key === "Home" ? -N : e.key === "End" ? N : 0);
        if (!d) return; e.preventDefault(); own = true; set(at + d, true);
      });
      set(0);
    },
    frame(top) {
      const p = Board.arrive(top, 1.1);
      if (p === lastP) return; lastP = p;
      plate.style.transform = `translateY(${((1 - Board.out(Board.span(p, 0, 0.35))) * 80).toFixed(1)}px)`;
      if (p <= 0) own = false;
      if (own) return;
      // Detent by detent: the knob snaps between positions as scroll passes each step.
      const i = Board.env.reduced ? N - 1 : Math.floor(Board.span(p, 0.35, 0.95) * (N - 1) + 0.001);
      if (i !== at) set(i, true);
    },
  });
})();
