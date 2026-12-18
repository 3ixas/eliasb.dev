/*
 * Board 8, Threshold, "The answer is one of three": set the pay and the savings on two steel rules (drag the brass slide,
 * or arrow keys), and Threshold's own sums pick one of three rubber stamps (Move now; the months until you can move in;
 * your income doesn't cover the monthly costs). The chosen stamp lifts from the row, presses on the slip and goes back,
 * so the answer is only ever printed by a stamp, never faded in. Scroll lays the rules and the slip and gives the first
 * press (backwards too). A room in Hackney with two others: the site's own scenario.
 */
"use strict";
(() => {
  const sc = { id: "hackney", type: "room", occ: 3 };
  const up = TH.upfront(sc.id, sc.type).total, mon = TH.monthly(sc.id, sc.type, sc.occ).total;
  const INK = { now: "#0b6a45", saving: "#24489c", short: "#b3261e" };
  const RULES = [
    { key: "pay", what: "Monthly take-home pay", max: 5000, step: 50, v: 2400, label: [0, 1000, 2000, 3000, 4000, 5000] },
    { key: "savings", what: "Current savings", max: 8000, step: 100, v: 2500, label: [0, 2000, 4000, 6000, 8000] },
  ];
  let el, rules, slip, mark, stamps, figs, said, stamped = null, busy = null, settle = 0, lastP = -1, scrollPress = 0;
  const answer = () => TH.afford(RULES[0].v, RULES[1].v, mon, up);
  const words = (a) => a.status === "now" ? ["Move now", ""] : a.status === "short" ? ["Your income doesn’t cover", "the monthly costs"] : [TH.months(a.months), "until you can move in"];
  const idx = { now: 0, saving: 1, short: 2 };
  const ticks = (r) => { let t = ""; for (let v = 0; v <= r.max; v += r.max / 40) { const x = (v / r.max) * 1000, l = r.label.includes(v); t += `<path d="M${x.toFixed(1)} 0V${l ? 12 : v % (r.max / 10) === 0 ? 8 : 5}"/>`; } return t; };

  function ink(a) {
    const [b, s] = words(a);
    mark.style.setProperty("--inkc", INK[a.status]);
    mark.innerHTML = `<b>${b}</b>${s ? `<span>${s}</span>` : ""}`;
    stamped = JSON.stringify([a.status, a.months]);
  }
  function figures() {
    const a = answer();
    RULES.forEach((r, i) => { rules[i].b.textContent = TH.pounds(r.v); rules[i].slide.style.setProperty("--v", (r.v / r.max).toFixed(4)); rules[i].range.setAttribute("aria-valuetext", TH.pounds(r.v)); });
    figs.innerHTML = (a.status === "saving" ? `<span><b>${TH.pounds(a.shortfall)}</b> still needed upfront</span>` : "") + (a.status === "short" ? `<span><b>${TH.pounds(-a.surplus)}</b> monthly shortfall</span>` : `<span><b>${TH.pounds(a.surplus)}</b> monthly surplus</span>`);
    const n = stamps[1].querySelector("em"); n.textContent = a.status === "saving" ? a.months : "–";
  }
  // The chosen stamp lifts, travels over the slip, presses, and the ink is there when it lifts away.
  function press() {
    const a = answer(), key = JSON.stringify([a.status, a.months]);
    if (key === stamped) return;
    const s = stamps[idx[a.status]];
    if (Board.env.reduced) { ink(a); said.textContent = words(a).join(" "); return; }
    busy?.cancel();
    const sr = s.getBoundingClientRect(), mr = slip.getBoundingClientRect();
    const dx = mr.left + mr.width / 2 - (sr.left + sr.width / 2), dy = mr.top + mr.height * 0.44 - (sr.top + sr.height / 2);
    const lift = `translate(${dx * 0.5}px,${dy * 0.5 - 30}px) rotate(-6deg) scale(1.14)`, over = `translate(${dx}px,${dy}px) rotate(-2.4deg) scale(1.1)`, down = `translate(${dx}px,${dy}px) rotate(-2.4deg) scale(.985)`;
    s.style.zIndex = 3;
    busy = s.animate([{ transform: "none" }, { transform: lift, offset: 0.22 }, { transform: over, offset: 0.42 }, { transform: down, offset: 0.52 }, { transform: down, offset: 0.58 }, { transform: over, offset: 0.66 }, { transform: lift, offset: 0.82 }, { transform: "none" }], { duration: 1500, easing: "cubic-bezier(.45,0,.3,1)" });
    s.querySelector(".st__shadow").animate([{ transform: "none", opacity: 1 }, { transform: "translate(14px,22px) scale(1.06)", opacity: .7, offset: 0.42 }, { transform: "none", opacity: 1, offset: 0.52 }, { transform: "none", offset: 0.58 }, { transform: "translate(14px,22px) scale(1.06)", opacity: .7, offset: 0.66 }, { transform: "none", opacity: 1 }], { duration: 1500 });
    setTimeout(() => { ink(a); mark.hidden = false; said.textContent = words(a).join(" "); }, 1500 * 0.54);
    busy.onfinish = () => { s.style.zIndex = ""; busy = null; };
  }
  Board.section("t-stamp-row", {
    init() {
      el = document.getElementById("t-stamp");
      el.innerHTML = `<div class="st">${RULES.map((r) => `
        <div class="st__rule"><p class="st__say"><label for="st-${r.key}">${r.what}</label><b aria-hidden="true"></b></p>
          <div class="st__steel"><svg class="st__ticks" viewBox="0 0 1000 13" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2c3035" stroke-width="1.2" vector-effect="non-scaling-stroke">${ticks(r)}</g></svg>
            <div class="st__nums" aria-hidden="true">${r.label.map((n) => `<span style="--n:${n / r.max}">${n ? n / 1000 + "k" : 0}</span>`).join("")}</div>
            <div class="st__track" aria-hidden="true"><span class="st__slide"><i></i></span></div>
            <input class="st__range" id="st-${r.key}" type="range" min="0" max="${r.max}" step="${r.step}" value="${r.v}"></div></div>`).join("")}
        <div class="st__desk"><div class="st__slip"><div class="st__mark" hidden></div><p class="st__figs"></p></div>
          <div class="st__stamps" aria-hidden="true">${["now", "saving", "short"].map((k) => { const [b, s] = k === "saving" ? ["", "until you can move in"] : words({ status: k }); return `<div class="st__stamp" style="--inkc:${INK[k]}"><span class="st__shadow"></span><span class="st__rubber"></span><span class="st__mount"></span><span class="st__label">${k === "saving" ? "<em>3</em>" : ""}${b} ${s}</span><span class="st__knob"></span></div>`; }).join("")}</div></div>
        <p class="sr-only" role="status"></p>
        <figcaption class="cap st__cap">Room · Hackney · With 2 others</figcaption></div>`;
      rules = [...el.querySelectorAll(".st__rule")].map((n) => ({ n, b: n.querySelector(".st__say b"), slide: n.querySelector(".st__slide"), range: n.querySelector("input") }));
      slip = el.querySelector(".st__slip"); mark = el.querySelector(".st__mark"); figs = el.querySelector(".st__figs"); said = el.querySelector("[role=status]");
      stamps = [...el.querySelectorAll(".st__stamp")];
      rules.forEach((r, i) => {
        r.range.addEventListener("input", () => { RULES[i].v = +r.range.value; figures(); clearTimeout(settle); settle = setTimeout(press, 420); });
        r.range.addEventListener("change", () => { clearTimeout(settle); press(); });
      });
      figures(); ink(answer());
    },
    frame(top) {
      const p = Board.arrive(top, 1.05);
      if (p === lastP) return; lastP = p;
      rules.forEach((r, i) => { r.n.style.transform = `translateX(${((1 - Board.out(Board.span(p, i * 0.08, 0.35 + i * 0.08))) * -60).toFixed(1)}px)`; });
      slip.style.transform = `translateY(${((1 - Board.out(Board.span(p, 0.15, 0.5))) * 70).toFixed(1)}px) rotate(${(-0.8 + (1 - Board.out(Board.span(p, 0.15, 0.5))) * 3).toFixed(2)}deg)`;
      stamps.forEach((s, i) => { if (s.getAnimations().length) return; const a = Board.out(Board.span(p, 0.3 + i * 0.06, 0.6 + i * 0.06)); s.style.transform = `translateY(${((1 - a) * 80).toFixed(1)}px) rotate(${((1 - a) * (i - 1) * 6).toFixed(1)}deg)`; });
      // The first press is scroll's: the saving stamp comes over at 0.66–0.9 and the ink is under it when it lifts.
      const s = stamps[1], a = answer();
      if (s.getAnimations().length || busy) return;
      const go = Board.span(p, 0.66, 0.8), back = Board.span(p, 0.86, 1);
      if (Board.env.reduced) { mark.hidden = false; return; }
      mark.hidden = p < 0.83;
      if (go > 0 && back < 1) {
        const sr = this.sr || (this.sr = { dx: 0, dy: 0 });
        const t = go < 1 ? Board.out(go) : 1 - Board.out(back), d = (go >= 1 && back <= 0) ? Math.min(1, Math.abs(p - 0.83) * 30) : 1;
        s.style.zIndex = 3;
        s.style.transform = `translate(${(sr.dx * t).toFixed(1)}px,${(sr.dy * t - 30 * Math.sin(Math.PI * Math.min(1, go)) * (back > 0 ? 0 : 1)).toFixed(1)}px) rotate(${(-2.4 * t).toFixed(2)}deg) scale(${(1 + 0.12 * t * d - 0.12 * t * (1 - d) * 1.1).toFixed(3)})`;
      } else s.style.zIndex = "";
    },
    measure() {
      const s = stamps[1]; s.style.transform = "none";
      const sr = s.getBoundingClientRect(), mr = slip.getBoundingClientRect();
      this.sr = { dx: mr.left + mr.width / 2 - (sr.left + sr.width / 2), dy: mr.top + mr.height * 0.44 - (sr.top + sr.height / 2) };
      lastP = -1;
    },
  });
})();
