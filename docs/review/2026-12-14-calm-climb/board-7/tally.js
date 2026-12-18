/*
 * Board 7, what I took with me: a ruled pad with a thousand reviewed code items tallied on it in pencil, two hundred
 * gates of five, ten to a line, and at the foot the count and the precision ringed in red. Scroll lays the pad down and
 * tallies it line by line (backwards too); the ring is drawn last.
 */
"use strict";
(() => {
  const ROWS = 20, GATES = 10, X0 = 54, Y0 = 52, GW = 27, RH = 20;
  let el, pad, rows = [], ring, words;
  function rng(seed) { let s = seed >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function art() {
    const r = rng(7), j = (a) => (r() - 0.5) * a;
    let lines = "";
    for (let y = Y0 - 6; y < Y0 + ROWS * RH + 60; y += RH) lines += `<path d="M14 ${y}H326"/>`;
    let marks = "";
    for (let row = 0; row < ROWS; row++) {
      let d = "";
      for (let g = 0; g < GATES; g++) {
        const x = X0 + g * GW + j(1.2), y = Y0 + row * RH;
        for (let k = 0; k < 4; k++) { const sx = x + k * 4.6 + j(0.8); d += `M${sx.toFixed(1)} ${(y - 6.5 + j(1)).toFixed(1)}L${(sx + j(1.4)).toFixed(1)} ${(y + 6.5 + j(1)).toFixed(1)}`; }
        d += `M${(x - 3 + j(1)).toFixed(1)} ${(y + 4 + j(1.5)).toFixed(1)}L${(x + 17 + j(1)).toFixed(1)} ${(y - 4 + j(1.5)).toFixed(1)}`;
      }
      marks += `<path class="ty__row" d="${d}"/>`;
    }
    const fy = Y0 + ROWS * RH + 22;
    return `
    <svg class="ty__art" viewBox="-30 -20 420 600" aria-hidden="true" focusable="false">
      <g class="ty__pad">
        <rect x="6" y="10" width="340" height="536" fill="var(--cast)" filter="url(#b7-blur6)"/>
        <rect x="1" y="2" width="340" height="536" fill="var(--contact)" filter="url(#b7-soft)"/>
        <rect x="0" y="0" width="340" height="536" fill="#f8f6ef"/>
        <rect x="0" y="0" width="340" height="536" filter="url(#b7-grain)" opacity=".22"/>
        <rect x="0" y="0" width="340" height="536" filter="url(#b7-fibre)" opacity=".1"/>
        <g stroke="#8fa7c4" stroke-width=".6" stroke-opacity=".55">${lines}</g>
        <path d="M40 0V536" stroke="#d98585" stroke-width=".8" stroke-opacity=".8"/>
        <rect x="0" y="0" width="340" height="12" fill="#3a3b40"/><path d="M0 12.5H340" stroke="#000" stroke-opacity=".3"/>
        <g fill="none" stroke="#3b3a37" stroke-width="1.15" stroke-linecap="round" opacity=".88" filter="url(#b7-ink)">${marks}</g>
        <g class="ty__words" font-family="Newsreader, Georgia, serif" font-style="italic" fill="#2d2c29">
          <text x="${X0 - 2}" y="${fy + 24}" font-size="24">1,000</text>
          <text x="${X0 + 150}" y="${fy + 24}" font-size="24" fill="#a3271f">97%</text>
        </g>
        <path class="ty__ring" d="M${X0 + 196} ${fy + 4}C${X0 + 184} ${fy - 4} ${X0 + 140} ${fy - 2} ${X0 + 138} ${fy + 16}C${X0 + 136} ${fy + 36} ${X0 + 196} ${fy + 38} ${X0 + 206} ${fy + 20}C${X0 + 212} ${fy + 8} ${X0 + 196} ${fy - 2} ${X0 + 180} ${fy - 1}" fill="none" stroke="#b3261e" stroke-width="2" stroke-linecap="round" filter="url(#b7-ink)"/>
      </g>
    </svg>`;
  }

  Board.section("j-took", {
    init() {
      el = document.getElementById("tally");
      el.innerHTML = `<div class="ty" role="img" aria-label="A tally of 1,000 code items reviewed, at 97% QA precision.">${art()}</div>`;
      pad = el.querySelector(".ty__pad");
      rows = [...el.querySelectorAll(".ty__row")];
      ring = el.querySelector(".ty__ring");
      words = el.querySelector(".ty__words");
    },
    frame(top) {
      const p = Board.arrive(top, 1);
      const a = Board.out(Board.span(p, 0, 0.3));
      pad.style.transform = `translate(${((1 - a) * -60).toFixed(1)}px, ${((1 - a) * 30).toFixed(1)}px) rotate(${(-2.2 - (1 - a) * 5).toFixed(2)}deg)`;
      rows.forEach((r, i) => { const k = Board.span(p, 0.2 + i * 0.03, 0.23 + i * 0.03); r.style.clipPath = `inset(-10px ${((1 - k) * 100).toFixed(1)}% -10px -10px)`; });
      words.style.opacity = Board.span(p, 0.78, 0.86).toFixed(3);
      ring.style.clipPath = `inset(-6px ${((1 - Board.span(p, 0.86, 0.98)) * 100).toFixed(1)}% -6px -6px)`;
    },
  });
})();
