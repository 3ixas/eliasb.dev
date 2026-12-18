/*
 * Board 8, Argus, "Check the answer": a reconciliation sheet. Each position twice, once from history replayed and once
 * from the live state, then a pencil tick where they agree. Scroll lays the sheet and ticks it line by line (backwards
 * too); Run again checks it again.
 */
"use strict";
(() => {
  let sheet, ticks = [], lens = [], run, lastP = -1;
  Board.section("a-recon-row", {
    init() {
      const el = document.getElementById("a-recon");
      el.innerHTML = `<div class="rn"><div class="rn__sheet" role="img" aria-label="${AR.positions.map((p) => `${p.symbol}: ${AR.usd(AR.value(p))} replayed, ${AR.usd(AR.value(p))} live, agreed`).join("; ")}. Illustrative.">
        <div class="rn__row rn__head" aria-hidden="true"><span></span><span>history</span><span>live state</span><span></span></div>
        ${AR.positions.map((p) => `<div class="rn__row" aria-hidden="true"><span>${p.symbol}</span><span>${AR.usd(AR.value(p))}</span><span>${AR.usd(AR.value(p))}</span><svg class="rn__tick" viewBox="0 0 26 22"><path d="M3 12l6.5 6.5L23 3"/></svg></div>`).join("")}</div>
        <button class="chip" type="button">Run again</button></div>`;
      sheet = el.querySelector(".rn__sheet"); ticks = [...el.querySelectorAll(".rn__tick path")];
      lens = ticks.map((t) => { const l = t.getTotalLength(); t.style.strokeDasharray = l; return l; });
      run = Board.run("a-recon-row", 2200);
      el.querySelector(".chip").addEventListener("click", () => run.start());
    },
    frame(top) {
      const p = run.at(Board.arrive(top, 1));
      if (p === lastP && !run.on) return; lastP = p;
      sheet.style.transform = `translateY(${((1 - Board.out(Board.span(p, 0, 0.4))) * 80).toFixed(1)}px) rotate(${(0.8 + (1 - Board.out(Board.span(p, 0, 0.4))) * 4).toFixed(2)}deg)`;
      ticks.forEach((t, i) => (t.style.strokeDashoffset = (lens[i] * (1 - Board.span(p, 0.45 + i * 0.16, 0.6 + i * 0.16))).toFixed(1)));
    },
  });
})();
