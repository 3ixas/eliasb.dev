/*
 * Board 8, Threshold, "Upfront and monthly stay separate": two till receipts, worked out by Threshold's own sums for the
 * site's costs scene (City of London, just me). Scroll brings them in as one slip, then pulls the monthly one away to
 * stand apart (backwards too). Property type reprints both: each feeds out again from the top.
 */
"use strict";
(() => {
  const at = { id: "city-of-london", occ: 1 };
  let el, slips, type = "1bed", lastP = -1;
  const rows = (o, keys) => Object.entries(keys).map(([k, l]) => `<p class="rc__row"><span>${l}</span><i></i><span>${TH.pounds(o[k])}</span></p>`).join("");
  function print(feed) {
    const u = TH.upfront(at.id, type), m = TH.monthly(at.id, type, at.occ);
    const set = [["Total upfront", u, TH.upKeys], ["Total monthly", m, TH.monKeys]];
    slips.forEach((s, i) => {
      const [label, o, keys] = set[i];
      s.print.innerHTML = `<p class="rc__head">${TH.typeName[type]} · City of London</p>${rows(o, keys)}<p class="rc__total"><span>${label}</span><b>${TH.pounds(o.total)}</b></p>`;
      s.slip.setAttribute("aria-label", `${label} ${TH.pounds(o.total)}: ${Object.entries(keys).map(([k, l]) => `${l} ${TH.pounds(o[k])}`).join(", ")}.`);
      if (feed && !Board.env.reduced) s.print.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], { duration: 520 + i * 160, easing: "cubic-bezier(.4,0,.2,1)" });
    });
  }
  Board.section("t-receipts-row", {
    init() {
      el = document.getElementById("t-receipts");
      el.innerHTML = `<div class="rc"><div class="rc__types" role="group" aria-label="Property type"><span class="label" aria-hidden="true">Property type</span>${TH.types.map((t) => `<button class="seg" type="button" data-t="${t}" aria-pressed="${t === type}">${TH.typeName[t]}</button>`).join("")}</div>
        <div class="rc__desk">${[0, 1].map(() => `<div class="rc__slip" role="img"><div class="rc__paper"><div class="rc__print"></div></div></div>`).join("")}</div>
        <figcaption class="cap rc__cap">Upfront and monthly totals, kept apart.</figcaption></div>`;
      slips = [...el.querySelectorAll(".rc__slip")].map((slip) => ({ slip, print: slip.querySelector(".rc__print") }));
      print(false);
      el.querySelectorAll(".seg").forEach((b) => b.addEventListener("click", () => {
        type = b.dataset.t;
        el.querySelectorAll(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        print(true);
      }));
    },
    measure() { const d = el.querySelector(".rc__desk"); this.gap = slips[1].slip.offsetLeft - slips[0].slip.offsetLeft; },
    frame(top) {
      const p = Board.arrive(top, 1);
      if (p === lastP) return; lastP = p;
      const lay = Board.out(Board.span(p, 0, 0.5)), apart = Board.out(Board.span(p, 0.45, 0.95)), g = this.gap || 300;
      // As one: the monthly slip lies on the upfront one, then is drawn away to its own place.
      slips[0].slip.style.transform = `translateY(${((1 - lay) * 90).toFixed(1)}px) rotate(${(-1.6 - (1 - lay) * 4).toFixed(2)}deg)`;
      slips[1].slip.style.transform = `translate(${(-(1 - apart) * g + (1 - apart) * 10).toFixed(1)}px,${((1 - lay) * 90 + (1 - apart) * 14).toFixed(1)}px) rotate(${(1.2 - (1 - apart) * 4.5).toFixed(2)}deg)`;
    },
  });
})();
