/*
 * Board 7, "Measure the database": a card catalogue drawer pulled open, seen from the front and above. Thirty-four cards
 * stand in it, with a taller guide card and its tab every few. Slow queries go through it the slow way: card after card
 * lifted from the front until the right one comes up; indexes go to the guide tab and the card behind it comes up at
 * once. The pencil tally beside the drawer counts the cards touched. Scroll pulls the drawer open and looks it up by
 * index (backwards too); the two buttons run either way.
 */
"use strict";
(() => {
  const N = 34, TARGET = 9, GUIDE = 7, STEP = 7, Y0 = 128, X0 = 88, X1 = 612, CH = 150;
  const guide = (i) => i % 5 === 2;
  const TAB = [140, 300, 460];
  const ORDER = { scan: Array.from({ length: N - TARGET }, (_, k) => N - 1 - k), index: [GUIDE, TARGET] };
  let el, svg, cards = [], drawer, tally, tallyMarks = [], btns = {}, mode = "index", hand = null, lastP = 0;

  function draw() {
    let c = "";
    for (let i = 0; i < N; i++) {
      const y = Y0 + i * STEP, g = guide(i), top = g ? y - 14 : y, tx = TAB[((i / 5) | 0) % 3];
      const tab = g ? `<path d="M${X0 + 6} ${y}H${tx}l6 -14H${tx + 66}l6 14H${X1 - 6}" fill="#e4e0d4" stroke="#a9a496" stroke-width=".7"/>` : "";
      const body = g ? `<rect x="${X0 + 6}" y="${y}" width="${X1 - X0 - 12}" height="${CH}" fill="#e4e0d4"/>` : `<rect x="${X0 + 8}" y="${y}" width="${X1 - X0 - 16}" height="${CH}" rx="2" fill="${i === TARGET ? "#fbf9f2" : "#f6f3ea"}"/>`;
      c += `<g class="cg__card" data-i="${i}">
        <rect x="${X0 + 8}" y="${top - 5}" width="${X1 - X0 - 16}" height="7" fill="#000" opacity=".16" filter="url(#b7-soft)"/>
        ${tab}${body}
        <path d="M${X0 + 10} ${y + 0.6}H${X1 - 10}" stroke="#fff" stroke-opacity=".9" stroke-width=".8"/>
        ${i === TARGET ? `<path d="M${X0 + 20} ${y + 12}H${X1 - 20}" stroke="#b3261e" stroke-opacity=".55" stroke-width=".8"/>${[22, 32].map((d) => `<path d="M${X0 + 20} ${y + d}H${X1 - 20}" stroke="#7b8894" stroke-opacity=".4" stroke-width=".6"/>`).join("")}<path class="cg__ok" d="M${X1 - 64} ${y + 20}l7 7 14 -15" fill="none" stroke="#b3261e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#b7-ink)"/>` : ""}
        ${i === N - 1 ? [12, 22].map((d) => `<path d="M${X0 + 20} ${y + d}H${X1 - 20}" stroke="#7b8894" stroke-opacity=".35" stroke-width=".6"/>`).join("") : ""}
      </g>`;
    }
    const fy = Y0 + (N - 1) * STEP + 30;
    return `
    <svg class="cg__art" viewBox="0 0 860 ${fy + 96}" aria-hidden="true" focusable="false">
      <g class="cg__drawer">
        <rect x="${X0 - 18}" y="${Y0 - 6}" width="${X1 - X0 + 36}" height="${fy - Y0 + 86}" rx="3" fill="var(--cast)" filter="url(#b7-blur6)" transform="translate(10 14)"/>
        <rect x="${X0 - 18}" y="${Y0 - 30}" width="${X1 - X0 + 36}" height="${fy - Y0 + 30}" rx="2" fill="#5b3c1c"/>
        <rect x="${X0}" y="${Y0 - 24}" width="${X1 - X0}" height="${fy - Y0 + 24}" fill="#3b2612"/>
        <rect x="${X0}" y="${Y0 - 24}" width="${X1 - X0}" height="18" fill="url(#b7-oak)"/><rect x="${X0}" y="${Y0 - 24}" width="${X1 - X0}" height="18" filter="url(#b7-wood)" opacity=".6"/>
        <path d="M${X0} ${Y0 - 6}H${X1}" stroke="#2a1a0b" stroke-width="1.4"/>
        <clipPath id="cg-in"><rect x="0" y="-400" width="860" height="${fy + 470}"/></clipPath><g clip-path="url(#cg-in)"><g class="cg__cards">${c}</g></g>
        <path d="M${X0 - 18} ${Y0 - 30}V${fy}M${X1 + 18} ${Y0 - 30}V${fy}" stroke="#8a5f31" stroke-width="2"/>
        <rect x="${X0 - 18}" y="${Y0 - 30}" width="18" height="${fy - Y0 + 30}" fill="url(#b7-oakside)"/><rect x="${X1}" y="${Y0 - 30}" width="18" height="${fy - Y0 + 30}" fill="url(#b7-oakside)" opacity=".85"/>
        <rect x="${X0 - 18}" y="${Y0 - 30}" width="${X1 - X0 + 36}" height="${fy - Y0 + 30}" fill="url(#b7-wood)" filter="url(#b7-wood)" opacity="0"/>
        <g transform="translate(0 ${fy})">
          <rect x="${X0 - 22}" y="0" width="${X1 - X0 + 44}" height="78" rx="3" fill="url(#b7-oak)"/>
          <rect x="${X0 - 22}" y="0" width="${X1 - X0 + 44}" height="78" rx="3" filter="url(#b7-wood)" opacity=".7"/>
          <path d="M${X0 - 20} 1.2H${X1 + 20}" stroke="#f3d7a8" stroke-width="1.4"/><path d="M${X0 - 20} 77H${X1 + 20}" stroke="#5a3a17" stroke-width="1.6"/>
          <g transform="translate(${(X0 + X1) / 2} 26)">
            <rect x="-46" y="-14" width="92" height="28" rx="2" fill="url(#b7-brass)" stroke="#6d4b16" stroke-width=".8"/>
            <rect x="-40" y="-9" width="80" height="18" fill="#fbf8ee"/><rect x="-40" y="-9" width="80" height="18" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".6"/>
            <circle cx="-43" cy="0" r="1.6" fill="#6d4b16"/><circle cx="43" cy="0" r="1.6" fill="#6d4b16"/>
            <path d="M-30 26Q0 50 30 26Z" fill="url(#b7-brass)" stroke="#6d4b16" stroke-width=".8"/>
            <path d="M-30 26Q0 44 30 26" fill="none" stroke="#fff3c9" stroke-width="1" stroke-opacity=".8"/>
          </g>
        </g>
      </g>
      <g class="cg__tally" fill="none" stroke="#5f5e5a" stroke-width="2.6" stroke-linecap="round" filter="url(#b7-ink)">${Array.from({ length: 30 }, (_, k) => {
        const gate = (k / 5) | 0, j = k % 5, x = 672 + (gate % 3) * 54, y = Y0 + ((gate / 3) | 0) * 56;
        return j < 4 ? `<path class="cg__mark" d="M${x + j * 9} ${y}l${(k * 7) % 3 - 1} 34"/>` : `<path class="cg__mark" d="M${x - 5} ${y + 26}L${x + 33} ${y + 6}"/>`;
      }).join("")}</g>
    </svg>`;
  }

  /** Lay the drawer at `t` (0 to 1) through `m`'s cards. */
  function render(m, t) {
    const order = ORDER[m], n = order.length, f = t * (n - 0.001 + 0.6);
    const lift = new Array(N).fill(0);
    order.forEach((i, j) => {
      const d = f - j;
      if (i === TARGET) lift[i] = d <= 0 ? 0 : Board.out(Board.clamp(d / 0.6)) * 132;
      else lift[i] = d <= 0 || d > 1.4 ? 0 : Math.sin(Math.PI * Math.min(1, d / 1.4)) * 16;
    });
    cards.forEach((c, i) => { c.style.transform = `translateY(${(-lift[i]).toFixed(1)}px)`; });
    const touched = Math.min(n, Math.ceil(Math.max(0, f)));
    tallyMarks.forEach((mk, k) => { mk.style.clipPath = k < touched ? "inset(-4px)" : "inset(0 0 100% 0)"; });
    el.querySelector(".cg__ok").style.clipPath = `inset(-4px ${f >= n ? -4 : 100}% -4px -4px)`;
  }

  function play(m) {
    mode = m;
    for (const [k, b] of Object.entries(btns)) b.setAttribute("aria-pressed", String(k === m));
    const t0 = performance.now(), ms = Board.env.reduced ? 0 : m === "scan" ? 4200 : 1300;
    hand = { m, t: 0 };
    const loop = () => { if (!hand) return; hand.t = ms ? Board.clamp((performance.now() - t0) / ms) : 1; render(hand.m, hand.t); if (hand.t < 1) requestAnimationFrame(loop); };
    loop();
  }

  Board.section("catalogue-row", {
    init() {
      el = document.getElementById("catalogue");
      el.innerHTML = `<div class="cg" role="img" aria-label="A card catalogue drawer: the slow way lifts card after card; an index goes straight to the card.">${draw()}</div>
        <div class="cg__btns"><button class="chip" type="button" data-m="scan" aria-pressed="false">slow queries</button><button class="chip" type="button" data-m="index" aria-pressed="true">indexes</button></div>`;
      cards = [...el.querySelectorAll(".cg__card")];
      drawer = el.querySelector(".cg__drawer");
      tallyMarks = [...el.querySelectorAll(".cg__mark")];
      for (const b of el.querySelectorAll(".cg__btns button")) { btns[b.dataset.m] = b; b.addEventListener("click", () => play(b.dataset.m)); }
    },
    frame(top) {
      const p = Board.arrive(top, 0.95);
      if (p <= 0 && lastP > 0) { hand = null; mode = "index"; btns.index.setAttribute("aria-pressed", "true"); btns.scan.setAttribute("aria-pressed", "false"); }
      lastP = p;
      const a = Board.out(Board.span(p, 0, 0.4));
      drawer.style.transform = `translateY(${((1 - a) * -60).toFixed(1)}px)`;
      drawer.style.clipPath = `inset(${((1 - a) * 70).toFixed(1)}% -40px -40px -40px)`;
      if (!hand) render("index", Board.span(p, 0.45, 0.95));
    },
  });
})();
