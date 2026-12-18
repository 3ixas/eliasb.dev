/*
 * Board 8, Flowtime, "Time comes from a timestamp": a buff time card. The moment you reached this page is stamped on its
 * first line in a time clock's purple; the total under it is worked out every second as now minus that stamp, the way
 * Flowtime counts, so it stays right whatever the tab did meanwhile (leave and come back to see). Scroll lays the card
 * and prints the stamp from the left (backwards too).
 */
"use strict";
(() => {
  const t0 = Date.now();
  const hms = (d) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  let card, ink, total, side, lastP = -1;
  Board.section("f-card-row", {
    init() {
      const el = document.getElementById("f-card");
      el.innerHTML = `<div class="tc"><div class="tc__card" role="img" aria-label="Stamped at ${hms(new Date(t0))}"><span class="tc__notch"></span><div class="tc__band"></div>
          ${Array.from({ length: 6 }, (_, i) => `<div class="tc__row"><span>${i + 1}</span><span>${i === 0 ? `<span class="tc__ink">${hms(new Date(t0))}</span>` : ""}</span><span></span></div>`).join("")}
          <p class="tc__total" aria-hidden="true"><b>0:00</b></p></div>
        <div class="tc__side" aria-live="off"><p>${new Date(t0).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p><b class="tc__now">${hms(new Date())}</b></div></div>`;
      card = el.querySelector(".tc__card"); ink = el.querySelector(".tc__ink"); total = el.querySelector(".tc__total b"); side = el.querySelector(".tc__now");
      const tick = () => { const now = Date.now(); total.textContent = mmss((now - t0) / 1000); side.textContent = hms(new Date(now)); };
      tick(); setInterval(tick, 1000);
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      const a = Board.out(Board.span(p, 0, 0.5));
      card.style.transform = `translate(${((1 - a) * -30).toFixed(1)}px,${((1 - a) * 100).toFixed(1)}px) rotate(${(-1.5 - (1 - a) * 5).toFixed(2)}deg)`;
      ink.style.clipPath = `inset(0 ${((1 - Board.span(p, 0.5, 0.75)) * 100).toFixed(1)}% 0 0)`;
    },
  });
})();
