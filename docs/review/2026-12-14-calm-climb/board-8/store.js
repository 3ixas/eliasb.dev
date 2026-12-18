/*
 * Board 8, Flowtime, "Everything stays in your browser": a wooden card index box on the ground, its four dividers the
 * four things Flowtime keeps on your device (sessions, tags, notes, settings), and the CSV export as a printed sheet
 * leaning on it. Scroll drops the dividers in one after another and leans the sheet (backwards too); press a divider's
 * tab to lift it out.
 */
"use strict";
(() => {
  const DIV = [["Sessions", "0%"], ["Tags", "26%"], ["Notes", "50%"], ["Settings", "70%"]];
  let divs = [], csv, up = -1, lastP = -1;
  Board.section("flowtime-built", {
    init() {
      const el = document.getElementById("f-store");
      el.innerHTML = `<div class="sx"><div class="sx__box"><span class="sx__back"></span><div class="sx__cards">${DIV.map(([n, x], i) => `<div class="sx__div" style="--x:${x};bottom:${(3 - i) * 7}px"><button class="sx__tab" type="button" aria-pressed="false">${n}</button>${[30, 52, 74, 96, 118].map((y) => `<i style="top:${y}px"></i>`).join("")}</div>`).join("")}</div>
        <span class="sx__front"><span class="sx__pull"></span></span></div>
        <div class="sx__csv" aria-hidden="true"><b>CSV</b>${Array.from({ length: 9 }, () => "<i></i>").join("")}</div></div>`;
      divs = [...el.querySelectorAll(".sx__div")]; csv = el.querySelector(".sx__csv");
      divs.forEach((d, i) => d.querySelector("button").addEventListener("click", () => {
        up = up === i ? -1 : i;
        divs.forEach((x, k) => { x.querySelector("button").setAttribute("aria-pressed", String(k === up)); x.style.transition = Board.env.reduced ? "none" : "transform .45s cubic-bezier(.3,1.3,.45,1)"; x.style.transform = k === up ? "translateY(-56px)" : "none"; });
      }));
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      if (p <= 0) up = -1;
      divs.forEach((d, i) => {
        d.style.transition = "none";
        const a = Board.out(Board.span(p, 0.1 + i * 0.12, 0.4 + i * 0.12));
        d.style.transform = up === i ? "translateY(-56px)" : `translateY(${((1 - a) * -240).toFixed(1)}px)`;
        d.style.clipPath = a <= 0 ? "inset(0 0 100% 0)" : "none";
      });
      const c = Board.out(Board.span(p, 0.6, 0.95));
      csv.style.transform = `translateX(${((1 - c) * 80).toFixed(1)}px) rotate(${(6 + (1 - c) * 20).toFixed(1)}deg)`;
    },
  });
})();
