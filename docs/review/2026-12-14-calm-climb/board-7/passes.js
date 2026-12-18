/*
 * Board 7, Optegra's role: two staff passes, one after the other: Kensington Medical from September 2021, then Optegra
 * from October 2022, laid on top of it. Scroll lays the first, then the second over it (backwards too).
 */
"use strict";
(() => {
  let el, cards = [];
  const pass = (cls, who, when) => `
    <div class="ps__card ps__card--${cls}">
      <i class="ps__slot"></i>
      <span class="ps__band"></span>
      <span class="ps__who">${who}</span>
      <span class="ps__when">${when}</span>
      <span class="ps__bar"></span>
    </div>`;
  Board.section("o-role", {
    init() {
      el = document.getElementById("passes");
      el.innerHTML = `<div class="ps">${pass("km", "Kensington Medical", "September 2021")}${pass("op", "Optegra", "October 2022")}</div>`;
      cards = [...el.querySelectorAll(".ps__card")];
    },
    frame(top) {
      const p = Board.arrive(top, 0.8);
      cards.forEach((c, i) => {
        const a = Board.out(Board.span(p, i * 0.35, 0.45 + i * 0.35));
        const [x, y, r] = i ? [64, 46, 4] : [0, 0, -5];
        c.style.transform = `translate(${(x + (1 - a) * (i ? 140 : -120)).toFixed(1)}px, ${(y + (1 - a) * 30).toFixed(1)}px) rotate(${(r + (1 - a) * (i ? 9 : -8)).toFixed(2)}deg)`;
        c.style.clipPath = a <= 0 ? "inset(0 0 100% 0)" : "none";
      });
    },
  });
})();
