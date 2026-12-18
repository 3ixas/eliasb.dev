/*
 * Board 8, Threshold, "Suggestions show what would help": a 1-bed in Hackney, just you, and the three kinds of help,
 * each on its own steel rule of the month's cost to scale: the slide above is now, the slide below is the suggestion,
 * the red length between is what it saves. Worked out by Threshold's sums; which district, which place and which
 * flatmate are the board's picks, so it is marked Illustrative. Scroll carries each slide down in turn (backwards too).
 */
"use strict";
(() => {
  const base = TH.monthly("hackney", "1bed", 1).total, MAX = 3500;
  const ROWS = [
    { what: "A cheaper district", m: TH.monthly("lewisham", "1bed", 1).total, at: "Lewisham · 1-bed · Just me" },
    { what: "A smaller place", m: TH.monthly("hackney", "studio", 1).total, at: "Hackney · Studio · Just me" },
    { what: "A flatmate", m: TH.monthly("hackney", "2bed", 2).total, at: "Hackney · 2-bed · With 1 other" },
  ];
  const ticks = () => { let t = ""; for (let v = 0; v <= MAX; v += 100) { const x = (v / MAX) * 1000; t += `<path d="M${x.toFixed(1)} 0V${v % 1000 === 0 ? 12 : v % 500 === 0 ? 8 : 5}"/>`; } return t; };
  let rows = [], run, lastP = -1;
  Board.section("t-suggest-row", {
    init() {
      const el = document.getElementById("t-suggest");
      el.innerHTML = `<div class="sg">${ROWS.map((r) => `
        <div class="sg__row" role="img" aria-label="${r.what}: ${r.at}, ${TH.pounds(r.m)} a month, from ${TH.pounds(base)}; ${TH.pounds(r.m - base)}.">
          <p class="sg__what" aria-hidden="true"><span>${r.what}</span><b>${TH.pounds(r.m - base)}</b></p>
          <div class="st__steel" aria-hidden="true"><svg class="st__ticks" viewBox="0 0 1000 13" preserveAspectRatio="none"><g stroke="#2c3035" stroke-width="1.2" vector-effect="non-scaling-stroke">${ticks()}</g></svg>
            <div class="st__nums">${[0, 1000, 2000, 3000].map((n) => `<span style="--n:${n / MAX}">${n ? TH.pounds(n) : 0}</span>`).join("")}</div>
            <div class="sg__track" style="--b:${base / MAX};--v:${r.m / MAX}"><span class="sg__slide sg__slide--b" style="--v:${base / MAX}"><i></i></span><span class="sg__gap"></span><span class="sg__slide sg__slide--a"><i></i></span></div></div>
          <p class="sg__say" aria-hidden="true"><span>${r.at}</span><span>${TH.pounds(base)} → ${TH.pounds(r.m)}</span></p>
        </div>`).join("")}
        <button class="chip again" type="button">Run again</button>
        <figcaption class="cap" style="margin-top:14px">1-bed · Hackney · Just me. Illustrative.</figcaption></div>`;
      rows = [...el.querySelectorAll(".sg__row")];
      run = Board.run("t-suggest-row", 2400);
      el.querySelector(".again").addEventListener("click", () => run.start());
    },
    frame(top) {
      const p = run.at(Board.arrive(top, 1));
      if (p === lastP && !run.on) return; lastP = p;
      rows.forEach((r, i) => {
        const laid = Board.out(Board.span(p, i * 0.1, 0.35 + i * 0.1)), k = Board.out(Board.span(p, 0.3 + i * 0.15, 0.6 + i * 0.15));
        r.style.transform = `translateX(${((1 - laid) * 56).toFixed(1)}px)`;
        r.style.setProperty("--k", k.toFixed(4));
      });
    },
  });
})();
