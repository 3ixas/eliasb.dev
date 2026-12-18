/*
 * Board 8, Threshold, "Each city keeps its own rules": the deposit as weeks of rent on a planner strip, 1 to 13. Notes
 * come off the savings pile at the strip's end and are laid a week at a time: five in London, thirteen (three months) in
 * Basel or Zurich. Pick a city and the notes move to match, laid or lifted back onto the pile. Scroll lays London's five.
 */
"use strict";
(() => {
  const WEEKS = { london: 5, basel: 13, zurich: 13 };
  let el, strip, notes = [], city = "london", own = null, lastP = -1, shown = 0;
  function place(n, k, laid) {
    // A laid note sits on its week, a little askew; an unlaid one is squared on the pile past week 13.
    const w = strip.clientWidth / 13, pile = strip.clientWidth + 8;
    const x = Board.lerp(pile + (k % 3) * 1.5, k * w + w * 0.02, laid), y = Board.lerp(-k * 1.2, ((k * 37) % 7) - 3, laid);
    n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Board.lerp(-2 + (k % 3), ((k * 53) % 9) / 2 - 2, laid).toFixed(2)}deg)`;
    n.style.zIndex = laid > 0.01 ? 20 - k : 30 - k;
  }
  function lay(count, animate) {
    notes.forEach((n, k) => {
      const want = k < count ? 1 : 0;
      if (animate && !Board.env.reduced && n.dataset.laid !== String(want)) {
        n.style.transition = `transform .6s cubic-bezier(.3,1.25,.4,1) ${(want ? k - shown : count + (notes.length - k)) * 0.03 + 0.02}s`;
      } else n.style.transition = "none";
      n.dataset.laid = want; place(n, k, want);
    });
    shown = count;
  }
  Board.section("t-deposit-row", {
    init() {
      el = document.getElementById("t-deposit");
      el.innerHTML = `<div class="dp"><div class="dp__cities" role="group" aria-label="City">${[["london", "London"], ["basel", "Basel"], ["zurich", "Zurich"]].map(([c, n]) => `<button class="seg" type="button" data-c="${c}" aria-pressed="${c === city}">${n}</button>`).join("")}</div>
        <div class="dp__desk" role="img" aria-label="Five weeks’ deposit in London, three months’ in Switzerland."><div class="dp__strip">${Array.from({ length: 13 }, (_, i) => `<span class="dp__wk${i === 5 ? " dp__wk--m" : ""}">${i + 1}</span>`).join("")}</div>
          <div class="dp__notes">${Array.from({ length: 13 }, () => `<i class="dp__note"></i>`).join("")}</div></div>
        <figcaption class="cap">Five weeks’ deposit in London, three months’ in Switzerland.</figcaption></div>`;
      strip = el.querySelector(".dp__strip"); notes = [...el.querySelectorAll(".dp__note")];
      el.querySelectorAll(".seg").forEach((b) => b.addEventListener("click", () => {
        city = b.dataset.c; own = WEEKS[city];
        el.querySelectorAll(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        lay(own, true);
      }));
    },
    measure() { lastP = -1; notes.forEach((n, k) => place(n, k, +(n.dataset.laid || 0))); },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      strip.style.transform = `translateY(${((1 - Board.out(Board.span(p, 0, 0.4))) * 60).toFixed(1)}px)`;
      el.querySelector(".dp__notes").style.transform = strip.style.transform;
      if (p <= 0) { own = null; city = "london"; el.querySelectorAll(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.c === "london"))); }
      if (own !== null) return;
      // Scroll lays London's five, one after another, and lifts them back going up.
      notes.forEach((n, k) => { n.style.transition = "none"; const t = k < 5 ? Board.out(Board.span(p, 0.35 + k * 0.08, 0.55 + k * 0.08)) : 0; n.dataset.laid = t > 0.5 ? 1 : 0; place(n, k, t); });
      shown = 5;
    },
  });
})();
