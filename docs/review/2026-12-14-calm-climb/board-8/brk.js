/*
 * Board 8, Flowtime, "The break follows the focus": how long you focused, set on a steel rule from 0 to 90 minutes, and
 * the break it earns on a second rule to the same scale, worked out by Flowtime's own rule (focus ÷ ratio, rounded up to
 * the minute). The ratio from a third to an eighth; a fifth is the default. Red hairlines mark a Pomodoro's 25 and 5.
 * Scroll lays the rules and carries the focus to 45 minutes (backwards too); after that it is yours.
 */
"use strict";
(() => {
  const RATIOS = [[3, "a third"], [4, "a quarter"], [5, "a fifth"], [6, "a sixth"], [7, "a seventh"], [8, "an eighth"]];
  const MAX = 90;
  let focus = 45, ratio = 5, own = false, lastP = -1, el, slides, says, big, range, rules;
  const brk = (f) => Math.ceil((f * 60) / ratio / 60);
  const ticks = () => { let t = ""; for (let v = 0; v <= MAX; v += 1) { const x = (v / MAX) * 1000; t += `<path d="M${x.toFixed(1)} 0V${v % 10 === 0 ? 12 : v % 5 === 0 ? 8 : 4}"/>`; } return t; };
  const steel = (marks) => `<div class="st__steel"><svg class="st__ticks" viewBox="0 0 1000 13" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2c3035" stroke-width="1" vector-effect="non-scaling-stroke">${ticks()}</g></svg>
    <div class="st__nums" aria-hidden="true">${[0, 30, 60, 90].map((n) => `<span style="--n:${n / MAX}">${n}</span>`).join("")}</div>${marks}
    <div class="st__track" aria-hidden="true"><span class="st__slide"><i></i></span></div>`;
  function draw(f) {
    const b = brk(f);
    slides[0].style.setProperty("--v", (f / MAX).toFixed(4)); slides[1].style.setProperty("--v", (b / MAX).toFixed(4));
    says[0].textContent = `${Math.round(f)} min`; says[1].textContent = `${b} min`;
    big.textContent = `Break ${b} min`;
    range.setAttribute("aria-valuetext", `${Math.round(f)} minutes of focus, ${[8, 11, 18].includes(b) ? "an" : "a"} ${b}-minute break`);
  }
  Board.section("f-break-row", {
    init() {
      el = document.getElementById("f-break");
      el.innerHTML = `<div class="bk"><p class="bk__big" aria-hidden="true"></p>
        <div class="bk__rule"><p class="st__say"><label for="bk-f">How long you focused</label><b></b></p>${steel(`<span class="bk__mark" style="--n:${25 / MAX}"></span>`)}<input class="st__range" id="bk-f" type="range" min="1" max="90" step="1" value="45"></div></div>
        <div class="bk__rule bk__rule--break"><p class="st__say"><span>Break</span><b></b></p>${steel(`<span class="bk__mark" style="--n:${5 / MAX}"></span>`)}</div></div>
        <div class="bk__ratios" role="group" aria-label="Break">${RATIOS.map(([r, n]) => `<button class="seg" type="button" data-r="${r}" aria-pressed="${r === ratio}">${n}</button>`).join("")}</div>
        <figcaption class="cap">Flowtime’s break is a fifth of your focus, rounded up to the minute. A Pomodoro is 25 and 5, however the work is going.</figcaption></div>`;
      rules = [...el.querySelectorAll(".bk__rule")]; slides = [...el.querySelectorAll(".st__slide")]; says = [...el.querySelectorAll(".st__say b")]; big = el.querySelector(".bk__big"); range = el.querySelector("input");
      range.addEventListener("input", () => { own = true; focus = +range.value; draw(focus); });
      el.querySelectorAll(".seg").forEach((b) => b.addEventListener("click", () => { ratio = +b.dataset.r; el.querySelectorAll(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(own ? focus : focus); }));
      draw(focus);
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      rules.forEach((r, i) => { r.style.transform = `translateX(${((1 - Board.out(Board.span(p, i * 0.1, 0.4 + i * 0.1))) * -56).toFixed(1)}px)`; });
      if (p <= 0) own = false;
      if (own) return;
      const f = 1 + 44 * Board.out(Board.span(p, 0.35, 0.95)); focus = Math.round(f); range.value = focus; draw(f);
    },
  });
})();
