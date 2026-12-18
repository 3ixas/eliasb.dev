/*
 * Board 8, Argus, "Freshness sits next to the value": TTE.PA's tag hanging from its hook, the price it came from and
 * that price's age beside the value. The age counts in real seconds; past 5 (Argus's rule) a Stale stamp comes down on
 * it. New event brings a new price: the tag swings, turns on its string and comes back with the new price at 0 s.
 * Scroll swings it in (backwards too).
 */
"use strict";
(() => {
  const STEPS = [0.004, -0.006, 0.009, -0.003, 0.005, -0.008];
  const pos = { ...AR.positions[2] };
  let el, swing, tag, val, from, age, stamp, said, t0 = performance.now() - 7000, k = 0, lastP = -1, turning = false;
  const secs = () => Math.floor((performance.now() - t0) / 1000);
  function face() { val.textContent = AR.usd(AR.value(pos)); from.textContent = `${pos.price.toFixed(2)} ${pos.currency}`; }
  function tick() {
    const s = secs(); age.textContent = `${s} s`;
    const stale = s > 5;
    if (stale && stamp.hidden) {
      stamp.hidden = false;
      if (!Board.env.reduced) stamp.animate([{ transform: "translate(-30px,-60px) rotate(-18deg) scale(1.5)", clipPath: "inset(0 0 100% 0)" }, { transform: "rotate(-7deg) scale(.96)", clipPath: "inset(0)", offset: .8 }, { transform: "rotate(-7deg)" }], { duration: 380, easing: "cubic-bezier(.5,0,.75,0)" });
    }
  }
  Board.section("a-fresh-row", {
    init() {
      el = document.getElementById("a-fresh");
      el.innerHTML = `<div class="fr"><span class="fr__hook" aria-hidden="true"></span><div class="fr__swing"><span class="fr__string" aria-hidden="true"></span>
        <div class="fr__tag"><span class="fr__eye" aria-hidden="true"></span><p class="fr__band">${pos.symbol}</p><p class="fr__lab">Unrealised P&amp;L (USD)</p><p class="fr__val"></p>
          <p class="fr__line"><span>From</span><b class="fr__from"></b></p><p class="fr__line"><span>Age</span><b class="fr__age"></b></p><p class="fr__topic">A price tick on market-data.prices</p>
          <span class="fr__stamp" hidden>Stale</span></div><span class="fr__shadow"></span></div>
        <button class="chip" type="button">New event</button><p class="sr-only" role="status"></p></div>`;
      swing = el.querySelector(".fr__swing"); tag = el.querySelector(".fr__tag"); val = el.querySelector(".fr__val"); from = el.querySelector(".fr__from"); age = el.querySelector(".fr__age"); stamp = el.querySelector(".fr__stamp"); said = el.querySelector("[role=status]");
      face(); tick(); setInterval(tick, 250);
      el.querySelector(".chip").addEventListener("click", () => {
        const swap = () => { pos.price = Math.round(pos.price * (1 + STEPS[k++ % 6]) * 100) / 100; face(); t0 = performance.now(); stamp.hidden = true; tick(); said.textContent = `${pos.symbol}: a new price of ${pos.price.toFixed(2)} ${pos.currency}, unrealised P&L ${AR.usd(AR.value(pos))}`; };
        if (Board.env.reduced) return swap();
        if (turning) return; turning = true;
        // Turned edge-on at the top of its swing, it comes back round with the new price.
        tag.animate([{ transform: "rotateY(0)" }, { transform: "rotateY(90deg)", offset: .5 }, { transform: "rotateY(0)" }], { duration: 700, easing: "ease-in-out" });
        swing.animate([{ transform: "rotate(0)" }, { transform: "rotate(-9deg)", offset: .35 }, { transform: "rotate(5deg)", offset: .7 }, { transform: "rotate(-2deg)", offset: .88 }, { transform: "rotate(0)" }], { duration: 1300, easing: "ease-in-out" });
        setTimeout(() => { swap(); }, 350); setTimeout(() => (turning = false), 1300);
      });
    },
    frame(top) {
      const p = Board.arrive(top, 0.9);
      if (p === lastP) return; lastP = p;
      const a = Board.span(p, 0, 0.8), e = Board.out(a);
      // Hung from the left, it swings across and settles: a damped swing in the scroll.
      const ang = Board.env.reduced ? 0 : (1 - e) * 40 * Math.cos(a * Math.PI * 2.2);
      if (!turning) swing.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    },
  });
})();
