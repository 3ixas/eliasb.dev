/*
 * Board 7, Joveen's role: the three layers it spanned as one cutaway, drawn in isometric and pulled apart a little so
 * each can be seen: the MySQL database underneath (a graphite block with its tables cut into the top), the Java API
 * behind the front end (a brushed steel plate of endpoints), the React front end on top (the joveen.com page under
 * glass). Scroll drops them onto one another, bottom first; backwards lifts them off. Each layer's name is a button that
 * slides that layer out of the stack and back.
 */
"use strict";
(() => {
  const W = 236, D = 150, CX = 160, CY = 150, C = 0.866;
  const LAYERS = [
    { key: "db", z: 0, t: 30, name: "the MySQL database underneath" },
    { key: "api", z: 72, t: 16, name: "the Java API behind it" },
    { key: "fe", z: 130, t: 9, name: "the React front end" },
  ];
  const iso = (x, y, z) => [CX + (x - y) * C, CY + (x + y) * 0.5 - z];
  const pts = (...p) => p.map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ");
  const face = (z) => `matrix(${C} .5 ${-C} .5 ${CX} ${CY - z})`;
  let el, groups = [], shades = [], btns = [];

  function slab(L, top, left, right, content, edge) {
    const h = L.z + L.t;
    return `
      <polygon points="${pts(iso(0, D, h), iso(W, D, h), iso(W, D, L.z), iso(0, D, L.z))}" fill="${left}"/>
      <polygon points="${pts(iso(W, 0, h), iso(W, D, h), iso(W, D, L.z), iso(W, 0, L.z))}" fill="${right}"/>
      <polygon points="${pts(iso(0, 0, h), iso(W, 0, h), iso(W, D, h), iso(0, D, h))}" fill="${top}"/>
      <g transform="${face(h)}">${content}</g>
      ${edge || ""}
      <path d="M${iso(0, D, h).join(" ")}L${iso(W, D, h).join(" ")}" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>
      <path d="M${iso(W, D, h).join(" ")}L${iso(W, 0, h).join(" ")}" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/>`;
  }

  function art() {
    const [db, api, fe] = LAYERS;
    // Graphite: the database, its tables cut into the top, its side banded where the block was built up.
    let tables = "";
    [[14, 14, 92, 56, 5], [122, 14, 100, 40, 3], [14, 84, 70, 52, 4], [100, 70, 122, 66, 6]].forEach(([x, y, w, h, n]) => {
      tables += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#1c1d20" stroke="#57595f" stroke-width=".8"/>`;
      tables += `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2" fill="#3a3c41"/>`;
      for (let i = 1; i < n; i++) tables += `<path d="M${x + 3} ${y + 9 + (i * (h - 9)) / n}H${x + w - 3}" stroke="#6d7075" stroke-width=".5"/>`;
      tables += `<path d="M${x + w * 0.38} ${y + 9}V${y + h - 2}" stroke="#6d7075" stroke-width=".5"/>`;
    });
    const strata = [6, 13, 20, 26].map((k) => `<path d="M${iso(0, D, k).join(" ")}L${iso(W, D, k).join(" ")}L${iso(W, 0, k).join(" ")}" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width=".8"/>`).join("");
    const dbArt = slab(db, "#34363b", "#4a4c52", "#1f2024", `<rect width="${W}" height="${D}" filter="url(#b7-grain)" opacity=".35"/>${tables}`, strata);

    // Steel: the API, rows of endpoint slots and four screws.
    let slots = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
      const x = 30 + c * 31, y = 28 + r * 21;
      slots += `<rect x="${x}" y="${y}" width="20" height="7" rx="3.5" fill="#55595f"/><rect x="${x}" y="${y + 1.3}" width="20" height="5.7" rx="2.85" fill="#24272b"/>`;
    }
    const screws = [[11, 11], [W - 11, 11], [11, D - 11], [W - 11, D - 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#b7-dome)" stroke="#5a5f65" stroke-width=".6"/><path d="M${x - 3.4} ${y}H${x + 3.4}" stroke="#454a50" stroke-width="1.2" transform="rotate(${x * 7 % 90} ${x} ${y})"/>`).join("");
    const apiArt = slab(api, "url(#b7-plate)", "#d3d6da", "#8f949a", `<rect width="${W}" height="${D}" filter="url(#b7-fibre)" opacity=".55"/>${slots}${screws}`);

    // Glass: the front end, the joveen.com page under it in a black bezel.
    const feArt = slab(fe, "#0b0b0d", "#2b2c30", "#050506", `
      <image href="img/home-desktop.webp" x="9" y="${(D - (W - 18) / 2) / 2}" width="${W - 18}" height="${(W - 18) / 2}" preserveAspectRatio="xMidYMid slice"/>
      <path d="M0 0H${W}L${W * 0.42} ${D}H0Z" fill="#fff" opacity=".07"/>
      <rect x="9" y="${(D - (W - 18) / 2) / 2}" width="${W - 18}" height="${(W - 18) / 2}" fill="none" stroke="#000" stroke-width="1.2"/>`);

    const shadowOf = (L, onZ, dx, dy) => `<polygon class="st__shade" points="${pts(iso(4, 4, onZ), iso(W - 4, 4, onZ), iso(W - 4, D - 4, onZ), iso(4, D - 4, onZ))}" transform="translate(${dx} ${dy})" fill="#000" filter="url(#b7-blur6)"/>`;
    const lead = (z0, z1) => [[0, D], [W, D], [W, 0]].map(([x, y]) => `<path d="M${iso(x, y, z0).join(" ")}L${iso(x, y, z1).join(" ")}"/>`).join("");
    return `
      <svg class="st__art" viewBox="0 0 600 390" aria-hidden="true" focusable="false">
        <g class="st__ground">${shadowOf(db, 0, 10, 8)}</g>
        <g class="st__lead" fill="none" stroke="var(--muted)" stroke-width=".8" stroke-dasharray="2 3">${lead(db.t, api.z)}${lead(api.z + api.t, fe.z)}</g>
        <g class="st__layer" data-k="db"><g class="st__pull">${dbArt}</g></g>
        <g class="st__layer" data-k="api"><g class="st__onto">${shadowOf(api, db.t, 14, 10)}</g><g class="st__pull">${apiArt}</g></g>
        <g class="st__layer" data-k="fe"><g class="st__onto">${shadowOf(fe, api.z + api.t, 12, 9)}</g><g class="st__pull">${feArt}</g></g>
      </svg>`;
  }

  Board.section("j-role", {
    init() {
      el = document.getElementById("stack");
      el.innerHTML = `<div class="st">${art()}
        <ul class="st__names">${LAYERS.map((L) => {
          const [x, y] = iso(W, 0, L.z + L.t * 0.5);
          return `<li style="--x:${((x + 22) / 600) * 100}%;--y:${(y / 390) * 100}%"><button class="st__name" type="button" aria-pressed="false" data-k="${L.key}">${L.name}</button></li>`;
        }).reverse().join("")}</ul></div>`;
      groups = LAYERS.map((L) => el.querySelector(`.st__layer[data-k=${L.key}]`));
      shades = [...el.querySelectorAll(".st__onto, .st__ground")];
      btns = [...el.querySelectorAll(".st__name")];
      for (const b of btns) b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        for (const o of btns) { o.setAttribute("aria-pressed", String(o === b && on)); el.querySelector(`.st__layer[data-k=${o.dataset.k}]`).toggleAttribute("data-out", o === b && on); }
      });
    },
    frame(top) {
      const p = Board.arrive(top, 0.75);
      LAYERS.forEach((L, i) => {
        const a = Board.out(Board.span(p, i * 0.22, 0.34 + i * 0.22));
        groups[i].style.transform = `translateY(${(-(1 - a) * (150 + i * 30)).toFixed(1)}px)`;
        groups[i].style.clipPath = a <= 0 ? "inset(0 0 100% 0)" : "none";
      });
      // A layer's shadow on the one below darkens as it comes down onto it.
      const sh = [0.26, 0.3, 0.36];
      shades.forEach((s, i) => { const k = i === 0 ? 0 : i; const a = Board.span(p, k * 0.22 + 0.1, 0.34 + k * 0.22); s.style.opacity = (sh[i] * a).toFixed(3); });
      el.style.setProperty("--names", Board.span(p, 0.7, 1).toFixed(3));
    },
  });
})();
