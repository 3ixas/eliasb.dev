/*
 * Board 8, Argus, "Every change is an event": twelve price ticks printed on a paper tape coming off its roll, one
 * position at a time, as Argus's simulator publishes them (its seeded positions and fixed steps, illustrative). Move the
 * brass head along the tape (drag or arrow keys) and the three positions above are replayed to that point. Scroll
 * unrolls the tape and runs the head to the end (backwards too).
 */
"use strict";
(() => {
  const EV = AR.events(12);
  const start = AR.positions.map(AR.value);
  let el, tape, head, range, outs, n = 12, own = false, lastP = -1, phone = false;
  function show(k) {
    // k events replayed: 0 is the opening state.
    const vals = k === 0 ? start : EV[k - 1].values;
    outs.forEach((o, i) => (o.textContent = AR.usd(vals[i])));
    head.style.setProperty("--v", (k / n).toFixed(4));
    range.setAttribute("aria-valuetext", k === 0 ? "Before the first event" : `After event ${k}: ${EV[k - 1].symbol} at ${EV[k - 1].price.toFixed(2)} ${EV[k - 1].currency}`);
  }
  Board.section("a-tape-row", {
    init() {
      el = document.getElementById("a-tape");
      el.innerHTML = `<div class="tp"><div class="tp__read" aria-live="polite">${AR.positions.map((p) => `<div><span>${p.symbol}</span><b>—</b></div>`).join("")}</div>
        <div class="tp__desk"><span class="tp__roll" aria-hidden="true"></span><div class="tp__tape" aria-hidden="true">${EV.map((e) => `<span class="tp__ev">${e.symbol}<em>${e.price.toFixed(2)}</em></span>`).join("")}</div></div>
        <div class="tp__track" aria-hidden="true"><span class="tp__head"><i></i></span></div>
        <input class="tp__range" type="range" min="0" max="12" step="1" value="12" aria-label="Replay to event">
        <figcaption class="cap">Unrealised P&amp;L (USD). Illustrative.</figcaption></div>`;
      tape = el.querySelector(".tp__tape"); head = el.querySelector(".tp__head"); range = el.querySelector("input"); outs = [...el.querySelectorAll(".tp__read b")];
      range.addEventListener("input", () => { own = true; show(Math.min(n, +range.value)); });
      show(12);
    },
    measure(_, env) { phone = env.vw <= 760; n = phone ? 6 : 12; range.max = n; lastP = -1; },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      const u = Board.out(Board.span(p, 0, 0.45));
      tape.style.clipPath = `inset(-20px ${((1 - u) * 100).toFixed(1)}% -20px 0)`;
      if (p <= 0) own = false;
      if (own) return;
      const k = Math.round(Board.span(p, 0.35, 0.95) * n); range.value = k; show(k);
    },
  });
})();
