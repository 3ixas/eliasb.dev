/*
 * Board 7, "Test across browsers, then fix": five devices stood in a row, each showing the joveen.com homepage. Three
 * are broken the way real phones broke it: the page wider than the screen, a menu stuck open across it, the header lost
 * off the top. The testing pipeline pins a manila tag to each broken one; then each is fixed, its page drops into place
 * and its tag comes off. Scroll does it in that order (backwards too). Press any device to see it broken or fixed.
 */
"use strict";
(() => {
  const DEV = [
    { kind: "phone", w: 88, h: 178, bug: "wide" },
    { kind: "phone phone--tall", w: 90, h: 194 },
    { kind: "tablet", w: 168, h: 224, bug: "menu" },
    { kind: "phone phone--round", w: 94, h: 200, bug: "drop" },
    { kind: "phone phone--small", w: 82, h: 166 },
  ];
  let el, devs = [], own = DEV.map(() => null), lastK = DEV.map(() => 1);

  Board.section("devices-row", {
    init() {
      el = document.getElementById("devices");
      el.innerHTML = `<div class="dv" role="group" aria-label="Five devices; three were broken, and fixed">${DEV.map((d, i) => `
        <div class="dv__slot" style="--w:${d.w};--h:${d.h}">
          <button class="dv__dev dv__dev--${d.kind.split(" ").join(" dv__dev--")}" type="button" ${d.bug ? `aria-pressed="true" aria-label="fixed, ${i + 1}"` : `disabled aria-label="${i + 1}"`}>
            <span class="dv__screen"><span class="dv__page${d.bug ? " dv__page--" + d.bug : ""}"></span>${d.bug === "menu" ? `<span class="dv__menu"><i></i><i></i><i></i><i></i><i></i></span>` : ""}</span>
          </button>
          ${d.bug ? `<span class="dv__tag" aria-hidden="true"><svg viewBox="0 0 60 110"><path class="dv__string" d="M30 2C26 18 34 30 30 44" fill="none" stroke="#6b6152" stroke-width="1.1"/><g transform="translate(30 44) rotate(4)"><path d="M-17 6L-9 -4H9L17 6V58H-17Z" fill="#e2cc98"/><path d="M-17 6L-9 -4H9L17 6V58H-17Z" filter="url(#b7-fibre)" opacity=".5"/><circle cy="3" r="3.6" fill="#f2e7c8" stroke="#b39b62" stroke-width="1.4"/><path d="M-8 24l16 16M8 24L-8 40" stroke="#b3261e" stroke-width="2.6" stroke-linecap="round" filter="url(#b7-ink)"/></g><circle cx="30" cy="2.5" r="2.6" fill="url(#b7-dome)" stroke="#555" stroke-width=".5"/></svg></span>` : ""}
          <svg class="dv__tick" viewBox="0 0 20 16" aria-hidden="true"><path d="M3 9l5 4.5L17 2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>`).join("")}</div>`;
      devs = [...el.querySelectorAll(".dv__slot")].map((s, i) => ({ s, b: s.querySelector("button"), tag: s.querySelector(".dv__tag"), tick: s.querySelector(".dv__tick"), bug: !!DEV[i].bug }));
      devs.forEach((d, i) => d.bug && d.b.addEventListener("click", () => {
        own[i] = lastK[i] > 0.5 ? 0 : 1;
        d.s.classList.add("dv__slot--hand");
        apply(i, own[i]);
      }));
    },
    frame(top) {
      const p = Board.arrive(top, 1.05);
      devs.forEach((d, i) => {
        const a = Board.out(Board.span(p, i * 0.05, 0.25 + i * 0.05));
        d.s.style.transform = `translateY(${((1 - a) * 70).toFixed(1)}px)`;
        d.b.style.clipPath = a <= 0 ? "inset(0 0 100% 0)" : "none";
        if (!d.bug) return;
        const pin = Board.out(Board.span(p, 0.28 + i * 0.04, 0.48 + i * 0.04));
        d.tag.style.setProperty("--pin", pin.toFixed(3));
        if (own[i] === null) apply(i, Board.span(p, 0.62 + i * 0.07, 0.78 + i * 0.07));
      });
      // Scrolled back above it: the hand's choices are forgotten.
      if (p <= 0) devs.forEach((d, i) => { own[i] = null; d.s.classList.remove("dv__slot--hand"); });
    },
  });

  function apply(i, k) {
    const d = devs[i]; lastK[i] = k;
    d.s.style.setProperty("--k", k.toFixed(3));
    d.b.setAttribute("aria-pressed", String(k > 0.5));
  }
})();
