/*
 * Board 7, "Scope the fix so it can be built": a ticket rail, the aluminium kind a kitchen hangs its orders on. Each
 * scoped fix is a ticket slid in under the rail: a number, its scope pencilled in, a gauge to read and two boxes at the
 * foot. Built, the first box is ticked; measured, the gauge's needle is read and the second is ticked. Scroll slides
 * the tickets in one at a time and then works through them (backwards too); Run again does it again.
 */
"use strict";
(() => {
  const N = 5;
  let el, tickets = [], run;
  const rng = (seed) => { let s = seed >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  function ticket(i) {
    const r = rng(31 + i * 7), lines = [0, 1, 2, 3].map((k) => { const w = 54 + r() * 40; return `<path d="M14 ${52 + k * 11}h${w.toFixed(0)}"/>`; }).join("");
    const tick = (x) => `<path class="rl__tick" d="M${x + 2} 160l4 4.5 9 -11" fill="none" stroke="#1d1c1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#b7-ink)"/>`;
    return `
      <div class="rl__t" style="--i:${i}">
        <svg viewBox="0 0 120 180" aria-hidden="true">
          <path d="M0 0H120V172l-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4Z" fill="#fbfaf5"/>
          <path d="M0 0H120V172l-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4Z" filter="url(#b7-fibre)" opacity=".35"/>
          <rect y="14" width="120" height="22" fill="#006765"/>
          <text x="12" y="30" font-family="Instrument Sans, system-ui, sans-serif" font-weight="600" font-size="14" fill="#f0fbf9">#${i + 1}</text>
          <g stroke="#8a877d" stroke-width="2.6" stroke-linecap="round">${lines}</g>
          <g transform="translate(60 118)">
            <path d="M-26 0A26 26 0 0 1 26 0" fill="none" stroke="#2b2a27" stroke-width="1.2"/>
            ${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 -26V-21" stroke="#2b2a27" stroke-width="1" transform="rotate(${a})"/>`).join("")}
            <path d="M-26 0A26 26 0 0 1 -13 -22.5" fill="none" stroke="#b3261e" stroke-width="3"/>
            <path d="M22.5 -13A26 26 0 0 1 26 0" fill="none" stroke="#00aa90" stroke-width="3"/>
            <g class="rl__needle"><path d="M0 2V-22" stroke="#1d1c1a" stroke-width="1.6" stroke-linecap="round"/></g>
            <circle r="2.6" fill="#1d1c1a"/>
          </g>
          <rect x="22" y="152" width="14" height="14" fill="none" stroke="#2b2a27" stroke-width="1.1"/>
          <rect x="84" y="152" width="14" height="14" fill="none" stroke="#2b2a27" stroke-width="1.1"/>
          ${tick(20)}${tick(82)}
        </svg>
      </div>`;
  }

  Board.section("spike-row", {
    init() {
      el = document.getElementById("spike");
      el.innerHTML = `
        <div class="rl" role="img" aria-label="Five fixes, each scoped and ticketed, then built and measured.">
          <div class="rl__rail"><i></i></div>
          <div class="rl__row">${Array.from({ length: N }, (_, i) => ticket(i)).join("")}</div>
        </div>
        <button class="chip again" type="button">Run again</button>`;
      tickets = [...el.querySelectorAll(".rl__t")].map((t) => ({ t, ticks: t.querySelectorAll(".rl__tick"), needle: t.querySelector(".rl__needle") }));
      run = Board.run("spike-row", 4200);
      el.querySelector(".again").addEventListener("click", () => run.start());
    },
    frame(top) {
      const p = run.at(Board.arrive(top, 0.95));
      tickets.forEach(({ t, ticks, needle }, i) => {
        const a = Board.out(Board.span(p, i * 0.07, 0.2 + i * 0.07));
        const sw = Math.sin(Board.span(p, 0.2 + i * 0.07, 0.4 + i * 0.07) * Math.PI * 2) * (1 - Board.span(p, 0.2 + i * 0.07, 0.4 + i * 0.07)) * 3;
        t.style.transform = `translateX(${((1 - a) * -(i + 1) * 130).toFixed(1)}px) rotate(${((1 - a) * -6 + sw).toFixed(2)}deg)`;
        t.style.clipPath = a <= 0 ? "inset(0 0 0 100%)" : "none";
        const b = Board.span(p, 0.5 + i * 0.09, 0.56 + i * 0.09), m = Board.span(p, 0.56 + i * 0.09, 0.64 + i * 0.09);
        ticks[0].style.clipPath = `inset(-4px ${((1 - b) * 100).toFixed(1)}% -4px -4px)`;
        ticks[1].style.clipPath = `inset(-4px ${((1 - Board.span(m, 0.6, 1)) * 100).toFixed(1)}% -4px -4px)`;
        needle.style.transform = `rotate(${(-62 + Board.out(Board.span(m, 0, 0.7)) * 118).toFixed(1)}deg)`;
      });
    },
  });
})();
