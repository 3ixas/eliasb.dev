/*
 * Board 6, what changed: two steel rules of the same make, each in its own unit (working days, minutes), with the before
 * and after laid along them as strips of green paper tape, to scale. 30–40 minutes is tape to 30 and a hatched run to 40;
 * under 5 stops short of its mark. Scroll lays each tape along its rule from zero (a clip, backwards too).
 */
"use strict";
(() => {
  const ROWS = [
    { what: "Integrating a pricer", max: 10, every: 1, label: [0, 5, 10], unit: "working days", tapes: [["Usually", "about two weeks", 10], ["With my phased agentic workflow", "a couple of days", 2]] },
    { what: "The competition dashboard’s data load", max: 40, every: 1, big: 5, label: [0, 10, 20, 30, 40], unit: "min", tapes: [["Before", "30–40 min", 40, 30], ["After", "under 5 min", 5, 0, true]] },
  ];
  let el, tapes = [], rules = [];
  function rule(r) {
    let t = "";
    for (let i = 0; i <= r.max; i += r.every) {
      const x = (i / r.max) * 1000, long = r.label.includes(i), mid = r.big && i % r.big === 0;
      t += `<path d="M${x.toFixed(1)} 0V${long ? 13 : mid ? 9 : 5.5}"/>`;
    }
    return `<svg class="ms__ticks" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2c3035" stroke-width="1.2" vector-effect="non-scaling-stroke">${t}</g></svg>`;
  }
  Board.section("changed", {
    init() {
      el = document.getElementById("measures");
      el.classList.add("dir-a");
      el.innerHTML = ROWS.map((r) => `
        <div class="ms__row">
          <p class="ms__what">${r.what}</p>
          ${r.tapes.map(([who, v, amt, least, under]) => `
            <p class="ms__say"><span>${who}</span> <b>${v}</b></p>
            <div class="ms__lane"><div class="ms__tape${least ? " ms__tape--range" : ""}${under ? " ms__tape--under" : ""}" style="--w:${(amt / r.max) * 100}%;--least:${least ? (least / amt) * 100 : 100}%"></div></div>`).join("")}
          <div class="ms__rule"><div class="ms__steel">${rule(r)}</div>
            <div class="ms__nums" aria-hidden="true">${r.label.map((n) => `<span style="left:${(n / r.max) * 100}%">${n}</span>`).join("")}</div>
          </div>
        </div>`).join("") + `<figcaption class="cap ms__cap">Bars to scale. Two weeks is taken as ten working days.</figcaption>`;
      tapes = [...el.querySelectorAll(".ms__tape")]; rules = [...el.querySelectorAll(".ms__rule")];
    },
    frame(top, env) {
      const p = env.reduced ? 1 : Board.clamp((env.vh - top) / (env.vh * 0.8));
      rules.forEach((r, i) => { const a = Board.out(Board.span(p, 0.05 + i * 0.25, 0.3 + i * 0.25)); r.style.transform = `translateX(${((1 - a) * 48).toFixed(1)}px)`; });
      tapes.forEach((t, i) => { const row = i >> 1, a = Board.out(Board.span(p, 0.2 + row * 0.25 + (i & 1) * 0.1, 0.55 + row * 0.25 + (i & 1) * 0.1)); t.style.clipPath = `inset(-6px ${((1 - a) * 100).toFixed(1)}% -6px -6px)`; });
    },
  });
})();
