/*
 * Board 6, the records: the commodity loader's ten file types as ten index cards (ruled, a red head line, a brass
 * eyelet), tied to each other with waxed thread where one record links to another. One is tied to nothing. The check
 * walks the threads from the first card and ticks each it reaches in green ink; the one it cannot reach is ringed: caught
 * on load. Scroll deals the cards, ties the threads and runs the check (backwards too); Run again runs it by hand.
 */
"use strict";
(() => {
  const CW = 104, CH = 64, ORPHAN = 6;
  const LINKS = [[0, 1], [1, 2], [0, 5], [2, 3], [3, 4], [5, 7], [7, 8], [8, 9], [2, 7], [4, 9]];
  // The order the check reaches them: along the threads from the first card.
  const ORDER = (() => { const seen = [0], q = [0]; while (q.length) { const a = q.shift(); for (const [x, y] of LINKS) { const b = x === a ? y : y === a ? x : -1; if (b >= 0 && !seen.includes(b)) { seen.push(b); q.push(b); } } } return seen; })();
  const LAYOUT = {
    wide: { w: 700, h: 370, at: [[40, 36, -3], [178, 22, 2], [318, 40, -1.5], [456, 26, 3], [586, 46, -2], [62, 186, 2.5], [196, 290, -7], [330, 192, -2], [468, 206, 1.5], [588, 196, -3]], from: [330, 440] },
    narrow: { w: 350, h: 650, at: [[24, 20, -3], [208, 30, 2], [212, 126, -2], [206, 222, 1.5], [210, 318, -2], [28, 124, 2], [40, 522, -6], [22, 226, -1.5], [30, 326, 2.5], [204, 420, -1]], from: [175, 700] },
  };
  let el, svg, mode = "", cards = [], threads, ticks = [], ring, btn, lab, words;
  const eye = (i, at) => { const [x, y, r] = at[i]; const a = (r * Math.PI) / 180, ex = CW / 2, ey = 9; return [x + ex * Math.cos(a) - ey * Math.sin(a), y + ex * Math.sin(a) + ey * Math.cos(a)]; };
  function card(i, [x, y, r]) {
    let lines = ""; for (let k = 0; k < 4; k++) lines += `<path d="M6 ${30 + k * 8}H${CW - 6}" stroke="#8fb3cf" stroke-width=".7" stroke-opacity=".8"/>`;
    return `<g class="rc__card" data-i="${i}" style="--x:${x}px;--y:${y}px;--r:${r}deg">
      <rect x="2.5" y="5" width="${CW}" height="${CH}" rx="2" fill="var(--cast)" filter="url(#b6-blur3)"/>
      <rect x=".4" y="1" width="${CW}" height="${CH}" rx="1.6" fill="var(--contact)" filter="url(#b6-soft)"/>
      <rect width="${CW}" height="${CH}" rx="1.6" fill="#f6f1e1"/>
      <rect width="${CW}" height="${CH}" rx="1.6" filter="url(#b6-grain)" opacity=".22"/>
      <path d="M0 .4H${CW}" stroke="#fff" stroke-opacity=".9" stroke-width=".8"/>
      <path d="M4 21H${CW - 4}" stroke="#d0685a" stroke-width=".9"/>${lines}
      <text x="8" y="16" class="rc__n">${String(i + 1).padStart(2, "0")}</text>
      <circle cx="${CW / 2}" cy="9" r="4.2" fill="url(#b6-brass)" stroke="#6d4f1c" stroke-width=".6"/><circle cx="${CW / 2}" cy="9" r="1.9" fill="#3a3326"/><path d="M${CW / 2 - 2.6} 6.8a3.2 3.2 0 0 1 3.6 -1" stroke="#fff6d8" stroke-width=".8" fill="none"/>
      ${i === ORPHAN ? "" : `<g class="rc__tick" style="--k:${ORDER.indexOf(i)}"><path d="M${CW - 34} 40l7 8 15 -20" fill="none" stroke="#0b6a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#b6-ink)"/></g>`}
    </g>`;
  }
  function build(m) {
    mode = m; const L = LAYOUT[m];
    let th = "";
    for (const [a, b] of LINKS) {
      const [x1, y1] = eye(a, L.at), [x2, y2] = eye(b, L.at), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + Math.max(14, Math.hypot(x2 - x1, y2 - y1) * 0.12);
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      th += `<path d="${d}" stroke="#000" stroke-opacity=".25" stroke-width="2" transform="translate(2 3)" filter="url(#b6-soft)"/><path d="${d}" stroke="#9c4430" stroke-width="1.7"/><path d="${d}" stroke="#e7a18c" stroke-width=".5" stroke-opacity=".8" transform="translate(-.3 -.4)"/>`;
    }
    const [ox, oy, orr] = L.at[ORPHAN];
    svg.setAttribute("viewBox", `0 0 ${L.w} ${L.h}`);
    svg.innerHTML = L.at.map((at, i) => card(i, at)).join("") +
      `<g class="rc__threads" fill="none" stroke-linecap="round">${th}</g>` +
      `<g class="rc__ring" transform="translate(${ox + CW / 2} ${oy + CH / 2}) rotate(${orr})"><path d="M-66 4C-68 -26 -30 -44 8 -42C48 -40 70 -22 68 2C66 30 30 46 -6 44C-40 42 -64 28 -66 4C-65 -8 -60 -16 -54 -22" fill="none" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round" filter="url(#b6-ink)"/></g>`;
    cards = [...svg.querySelectorAll(".rc__card")]; threads = svg.querySelector(".rc__threads");
    ticks = [...svg.querySelectorAll(".rc__tick")]; ring = svg.querySelector(".rc__ring");
    if (m === "wide") { lab.style.left = `${((ox + CW + 120) / L.w) * 100}%`; lab.style.top = `${((oy + CH / 2 - 8) / L.h) * 100}%`; }
    else { lab.style.left = `${((ox + CW / 2) / L.w) * 100}%`; lab.style.top = `${((oy + CH + 40) / L.h) * 100}%`; }
  }
  Board.section("records", {
    init() {
      el = document.getElementById("records-obj");
      el.classList.add("dir-a");
      el.innerHTML = `<div class="rc" role="img" aria-label="Ten file types as records linked to each other; one orphaned record is caught on load.">
          <svg class="rc__art" aria-hidden="true" focusable="false"></svg>
          <span class="rc__lab">caught on load</span>
        </div>
        <div class="rc__foot"><button class="chip" type="button" aria-label="Run again: check the links">Run again</button><p class="cap">ten file types · records linked to each other</p></div>`;
      svg = el.querySelector(".rc__art"); btn = el.querySelector("button"); lab = el.querySelector(".rc__lab");
      words = el.querySelectorAll(".rc__lab");
      btn.addEventListener("click", () => {
        el.removeAttribute("data-run"); void el.offsetWidth; el.setAttribute("data-run", "");
        clearTimeout(btn.t); btn.t = setTimeout(() => el.removeAttribute("data-run"), 2600);
      });
    },
    measure(_, env) { const m = env.vw <= 760 ? "narrow" : "wide"; if (m !== mode) build(m); },
    frame(top, env) {
      const p = env.reduced ? 1 : Board.clamp((env.vh - top) / (env.vh * 0.75));
      const L = LAYOUT[mode];
      cards.forEach((c, i) => {
        const t = Board.out(Board.span(p, i * 0.035, 0.25 + i * 0.035));
        const [x, y, r] = L.at[i];
        c.style.transform = `translate(${Board.lerp(L.from[0] - CW / 2, x, t).toFixed(1)}px, ${Board.lerp(L.from[1], y, t).toFixed(1)}px) rotate(${Board.lerp(r - 14, r, t).toFixed(2)}deg)`;
      });
      threads.style.clipPath = `inset(-20px ${((1 - Board.span(p, 0.42, 0.62)) * 100).toFixed(1)}% -20px -20px)`;
      const c = Board.span(p, 0.62, 0.92);
      ticks.forEach((tk) => { const k = +tk.style.getPropertyValue("--k"); const t = Board.clamp(c * ORDER.length - k); tk.style.clipPath = `inset(-6px ${((1 - t) * 100).toFixed(1)}% -6px -6px)`; });
      const g = Board.span(p, 0.9, 1);
      ring.style.clipPath = `inset(-8px ${((1 - g) * 100).toFixed(1)}% -8px -8px)`;
      lab.style.opacity = g.toFixed(3);
    },
  });
})();
