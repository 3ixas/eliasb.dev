/*
 * Board 7, "Move PHP to Spring Boot in pieces": two steel drawer cabinets of the same make, PHP on the left with its
 * eight modules, Spring Boot on the right with eight empty bays. Each module is a drawer, numbered on a card in its
 * brass holder. They go across one at a time, lifted, carried and slid home into the same bay, and each one is ticked
 * off in the release log under the new cabinet before the next goes. Scroll moves them (backwards too); the button moves
 * the next one, and once all eight are across, puts them back.
 */
"use strict";
(() => {
  const N = 8;
  let el, box, drawers = [], ticks = [], btn, geo = null, shown = 0, manual = false, anim = null, lastP = 0;

  function slot(side, i) {
    const { cw, gap, dw, dh, pad, top } = geo;
    const x0 = side ? geo.w - cw : 0, c = i % 2, r = i >> 1;
    return [x0 + pad + c * (dw + gap), top + pad + r * (dh + gap)];
  }

  function place(m) {
    if (!geo) return;
    drawers.forEach((d, i) => {
      const k = Board.clamp((m - i) / 0.72), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const [x0, y0] = slot(0, i), [x1, y1] = slot(1, i);
      const pull = Math.min(1, k * 6) * (1 - Math.max(0, (k - 0.84) / 0.16)); // out of the bay, then home
      const lift = Math.sin(Math.PI * e) * 34;
      const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - lift;
      d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + pull * 0.05).toFixed(3)})`;
      d.style.setProperty("--lift", pull.toFixed(3));
      d.style.zIndex = k > 0 && k < 1 ? 5 : 1;
    });
    ticks.forEach((t, i) => { const k = Board.clamp((m - i - 0.72) / 0.22); t.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(1)}% 0 0)`; });
  }

  function go(to) {
    const from = shown, t0 = performance.now(), ms = Board.env.reduced ? 0 : 1100 * Math.max(1, Math.abs(to - from) > 1 ? 1.4 : 1);
    manual = true;
    anim = () => {
      const t = ms ? Board.clamp((performance.now() - t0) / ms) : 1;
      shown = from + (to - from) * t; place(shown);
      if (t < 1) requestAnimationFrame(anim); else anim = null;
    };
    anim();
  }

  Board.section("drawers-row", {
    init() {
      el = document.getElementById("drawers");
      const cab = (side, name) => `<div class="dw__cab dw__cab--${side}"><span class="dw__plate">${name}</span>${Array.from({ length: N }, () => `<i class="dw__bay"></i>`).join("")}</div>`;
      el.innerHTML = `
        <div class="dw" role="img" aria-label="Eight PHP modules moved to Spring Boot one at a time, each released before the next.">
          <div class="dw__box">
            ${cab("php", "PHP")}${cab("sb", "Spring Boot")}
            ${Array.from({ length: N }, (_, i) => `<div class="dw__drawer"><i class="dw__face"></i><span class="dw__card">${i + 1}</span><i class="dw__pull"></i></div>`).join("")}
          </div>
          <ol class="dw__log" aria-hidden="true">${Array.from({ length: N }, (_, i) => `<li><span>${i + 1}</span><svg viewBox="0 0 20 16"><path d="M3 9l5 4.5L17 2.5" fill="none" stroke="#1c1d20" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#b7-ink)"/></svg></li>`).join("")}</ol>
        </div>
        <button class="chip again dw__btn" type="button">module by module <span aria-hidden="true">→</span></button>`;
      box = el.querySelector(".dw__box");
      drawers = [...el.querySelectorAll(".dw__drawer")];
      ticks = [...el.querySelectorAll(".dw__log svg")];
      btn = el.querySelector(".dw__btn");
      btn.addEventListener("click", () => { const now = Math.round(shown * 1000) / 1000; go(now >= N ? 0 : Math.floor(now) + 1); });
    },
    measure() {
      const w = box.clientWidth, cw = w * (w < 500 ? 0.47 : 0.4), pad = cw * 0.075, gap = cw * 0.04, dw = (cw - 2 * pad - gap) / 2, dh = dw * 0.42;
      geo = { w, cw, pad, gap, dw, dh, top: 26 };
      box.style.setProperty("--cw", cw + "px"); box.style.setProperty("--pad", pad + "px"); box.style.setProperty("--gap", gap + "px");
      box.style.setProperty("--dw", dw + "px"); box.style.setProperty("--dh", dh + "px");
      box.style.height = 26 + pad * 2 + dh * 4 + gap * 3 + "px";
      place(shown);
    },
    frame(top) {
      const p = Board.arrive(top, 0.9);
      if (p < 0.05 && lastP >= 0.05) manual = false;
      lastP = p;
      if (manual) return;
      shown = Board.span(p, 0.12, 1) * N; place(shown);
    },
  });
})();
