/*
 * Board 8, Argus, "The maths is plain functions": an adding-machine tape with each position's unrealised P&L worked as
 * Argus works it (quantity × (price − average cost) × FX rate), one line per figure. Scroll feeds it out line by line
 * (backwards too). Run again prints it again from the same inputs, and it comes out the same.
 */
"use strict";
(() => {
  let wrap, print, lines = [], run, lastP = -1;
  Board.section("a-sum-row", {
    init() {
      const el = document.getElementById("a-sum");
      el.innerHTML = `<div class="sm"><div class="sm__wrap"><div class="sm__tape" role="img" aria-label="${AR.positions.map((p) => { const [q, pr, c, r, v] = AR.sum(p); return `${p.symbol}: ${q} × (${pr} − ${c}) × ${r} = ${v}`; }).join("; ")}. Illustrative."><div class="sm__print">${AR.positions.map((p) => {
          const [q, pr, c, r, v] = AR.sum(p);
          return `<div class="sm__block"><p class="sm__sym">${p.symbol}</p><p><span></span><span>${q}</span></p><p><span>×</span><span>(${pr} − ${c})</span></p><p><span>×</span><span>${r}</span></p><p class="sm__eq"><span>=</span><span>${v}</span></p></div>`;
        }).join("")}</div></div></div>
        <div class="sm__side"><button class="chip" type="button">Run again</button><p class="cap" style="margin-top:14px">FIFO cost basis. Illustrative.</p></div></div>`;
      wrap = el.querySelector(".sm__wrap"); lines = [...el.querySelectorAll(".sm__block p")];
      run = Board.run("a-sum-row", 2600);
      el.querySelector(".chip").addEventListener("click", () => run.start());
    },
    frame(top) {
      const p = run.at(Board.arrive(top, 1));
      if (p === lastP && !run.on) return; lastP = p;
      // The tape feeds down as each line prints: the paper moves, the lines are uncovered by the print head's edge.
      const k = Board.span(p, 0.1, 0.95) * lines.length;
      lines.forEach((l, i) => (l.style.clipPath = `inset(0 ${((1 - Board.clamp(k - i)) * 100).toFixed(1)}% 0 0)`));
      wrap.style.transform = `translateY(${((1 - Board.out(Board.span(p, 0, 0.3))) * 60).toFixed(1)}px)`;
    },
  });
})();
