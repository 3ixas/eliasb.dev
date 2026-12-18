/*
 * Board 7, what changed: BNP's steel rules, one family, each rule in its own unit and to scale: a brass slide above for
 * before and one below for after, each with a red hairline cut at its value. A change in per cent is drawn from 100, so
 * those rules run to 140 with before at 100. Under 2 is a bound, so its slide carries an arrow toward zero. Scroll lays
 * each rule and carries its slides out from zero (backwards too); Run again carries them again.
 */
"use strict";
(() => {
  const pct = { max: 140, every: 5, big: 10, label: [0, 50, 100], unit: "" };
  const SETS = {
    "j-changed": { fig: "j-rules", rows: [
      { what: "Key API p95", max: 600, every: 10, big: 50, label: [0, 200, 400, 600], before: [520, "520 ms"], after: [230, "230 ms"] },
      { what: "Time to deploy", max: 10, every: 0.5, big: 1, label: [0, 5, 10], before: [10, "10 min"], after: [2, "under 2 min", true] },
      { what: "Page load", ...pct, before: [100, ""], after: [60, "−40%"] },
      { what: "Mobile retention", ...pct, before: [100, ""], after: [130, "+30%"] },
      { what: "Cloud costs", ...pct, before: [100, ""], after: [82, "−18%"] },
    ], cap: "Bars to scale. A change in per cent is drawn from 100." },
    "o-changed": { fig: "o-rules", rows: [
      { what: "Core Web Vitals pass rate", max: 100, every: 2, big: 10, label: [0, 50, 100], before: [62, "62%"], after: [88, "88%"] },
      { what: "p95 page load", ...pct, before: [100, ""], after: [70, "−30%"] },
      { what: "Consultation conversion", ...pct, before: [100, ""], after: [115, "+15%"] },
    ], cap: "Bars to scale. A change in per cent is drawn from 100." },
  };
  const ticks = (r) => { let t = ""; for (let v = 0; v <= r.max + 1e-9; v += r.every) { const x = (v / r.max) * 1000, l = r.label.includes(Math.round(v * 100) / 100), m = Math.abs(v / r.big - Math.round(v / r.big)) < 1e-6; t += `<path d="M${x.toFixed(1)} 0V${l ? 13 : m ? 9 : 5.5}"/>`; } return t; };

  for (const [id, set] of Object.entries(SETS)) {
    let el, rows = [], run;
    Board.section(id, {
      init() {
        el = document.getElementById(set.fig);
        el.innerHTML = `<div class="mr">${set.rows.map((r) => `
          <div class="mr__row" role="img" aria-label="${r.what}: ${r.before[1] ? `from ${r.before[1]} to ${r.after[1]}` : r.after[1] + ". A change in per cent is drawn from 100"}.">
            <p class="mr__what" aria-hidden="true">${r.what}</p>
            <p class="mr__say" aria-hidden="true"><span>Before</span><b>${r.before[1]}</b></p>
            <div class="mr__rule" aria-hidden="true">
              <div class="mr__steel"><svg class="mr__ticks" viewBox="0 0 1000 14" preserveAspectRatio="none"><g stroke="#2c3035" stroke-width="1.2" vector-effect="non-scaling-stroke">${ticks(r)}</g></svg>
                <div class="mr__nums">${r.label.map((n) => `<span style="--n:${n / r.max}">${n}</span>`).join("")}</div></div>
              <div class="mr__track">
                <span class="mr__slide mr__slide--before" style="--v:${r.before[0] / r.max}"><i></i></span>
                <span class="mr__slide mr__slide--after${r.after[2] ? " mr__slide--under" : ""}" style="--v:${r.after[0] / r.max}"><i></i></span>
              </div>
            </div>
            <p class="mr__say" aria-hidden="true"><span>After</span><b>${r.after[1]}</b></p>
          </div>`).join("")}
          <button class="chip again" type="button">Run again</button>
          <figcaption class="cap mr__cap">${set.cap}</figcaption></div>`;
        rows = [...el.querySelectorAll(".mr__row")].map((n) => ({ rule: n.querySelector(".mr__rule"), b: n.querySelector(".mr__slide--before"), a: n.querySelector(".mr__slide--after") }));
        run = Board.run(id, 2800);
        el.querySelector(".again").addEventListener("click", () => run.start());
      },
      frame(top) {
        const p = run.at(Board.arrive(top, 0.95)), n = rows.length, w = 0.62 / n;
        rows.forEach((r, i) => {
          const s0 = i * w * 0.8;
          const laid = Board.out(Board.span(p, s0, s0 + 0.3));
          r.rule.style.transform = `translateX(${((1 - laid) * 48).toFixed(1)}px)`;
          r.b.style.setProperty("--go", Board.out(Board.span(p, s0 + 0.12, s0 + 0.45)).toFixed(4));
          r.a.style.setProperty("--go", Board.out(Board.span(p, s0 + 0.24, s0 + 0.6)).toFixed(4));
        });
      },
    });
  }
})();
