/* Say hello. A: the visitor's own pass, a printed paper insert in a clear holder, hung on a peg by its lanyard. It swings
   in as the section arrives, turns over, and takes a signature in ink. B: a brass desk bell that copies the address. */
"use strict";
(() => {
const { clamp, span, lerp } = Board;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const r2 = (n) => Math.round(n * 100) / 100;
const MAIL = "eliasthebennett@gmail.com";
const stops = (l) => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("");
const lin = (id, x1, y1, x2, y2, l) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(l)}</linearGradient>`;
const rad = (id, cx, cy, r, l, more = "") => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${more}>${stops(l)}</radialGradient>`;

/* ======== Handwriting: one pen line a letter, for a name that is typed (the site's hand, with the letters it lacked) ======== */
const HAND = {
  a: [8.5, "M7 -8C5 -10.6 1 -10 .8 -5C.6 -.4 5 -.6 7 -4L7.1 -9.6L7.3 0"], b: [8.8, "M1 -17L1 0L1 -5C2 -10 8 -10.6 8 -5C8 0 2 .5 1 -2"], c: [7.8, "M7 -8.4C5 -10.6 .5 -10 .5 -5C.5 0 5.6 .6 7.2 -2"],
  d: [8.6, "M7 -8C5 -10.6 .8 -10 .8 -5C.8 -.4 5 -.6 7 -4L7.2 -17L7.3 0"], e: [8.4, "M1 -5L7.6 -5.6C7.6 -10.2 1 -11 .8 -5C.6 0 5.6 .7 7.6 -2"], f: [6, "M6 -16C4 -17.6 2.5 -16 2.5 -13L2.5 0M0 -9.6L5.6 -9.8"],
  g: [8.6, "M7 -8C5 -10.6 .8 -10 .8 -5.6C.8 -1.5 5 -1.5 7 -5L7 -9.8L7 2C7 7.2 1.6 7.2 1 4"], h: [8.6, "M1 -17L1 0L1 -6C2 -10 7.5 -11 7.5 -6L7.6 0"], i: [3.4, "M1.5 -9.6L1.5 0M1.7 -13.8L1.8 -13.1"],
  j: [4.6, "M3 -9.6L3 3C3 6.6 0 6.6 -1 4.6M3.2 -13.8L3.3 -13.1"], k: [8, "M1 -17L1 0M7 -10L1.2 -4.4L3.3 -6.4L7.6 0"], l: [3.8, "M1.5 -17L1.5 -1.6C1.6 0 2.8 .2 3.6 -.6"],
  m: [12.4, "M1 -10L1 0L1 -6C2 -10 6 -11 6 -6L6 0L6 -6C7 -10 11.4 -11 11.4 -6L11.5 0"], n: [8.6, "M1 -10L1 0L1 -6C2 -10 7.5 -11 7.5 -6L7.6 0"], o: [8.6, "M4.2 -10C.4 -10 .4 0 4.2 0C8 0 8 -10 4.2 -10"],
  p: [8.8, "M1 -10L1 7L1 -6C2 -10.6 8 -10.6 8 -5C8 0 2 .5 1 -2.6"], q: [8.6, "M7 -8C5 -10.6 .8 -10 .8 -5C.8 -.4 5 -.6 7 -4L7 -9.8L7 7L9 5"], r: [6.4, "M1 -10L1 0L1 -6C2 -9.6 4.5 -10.6 6.5 -9.6"],
  s: [7.2, "M6.5 -9C5 -10.6 1 -10.4 1 -7.6C1 -5 6.6 -5.6 6.6 -2.6C6.6 .4 1.8 .4 .5 -1.4"], t: [6, "M2.8 -15L2.8 -1.6C2.9 0 4.6 .2 5.6 -.8M0 -9.6L5.8 -9.9"], u: [8.6, "M1 -10L1 -4C1 .6 7 .6 7.3 -4L7.3 -10L7.4 0"],
  v: [7.8, "M.5 -10L4 0L7.5 -10"], w: [11, "M.5 -10L3 0L5.6 -8L8 0L10.6 -10"], x: [7.6, "M.6 -10L7 0M7 -10L.6 0"], y: [7.8, "M.5 -10L4 -.5M7.5 -10L3.5 2C2.5 5 1 6.5 -.5 6"], z: [7.6, "M.8 -9.8L7 -9.8L.6 -.2L7.2 -.2"],
  A: [11, "M0 0L5 -17L10 0M1.8 -5.6L8.4 -5.8"], B: [10, "M1 0L1 -17C9 -18 9 -9.6 1.4 -9.2C11 -9.6 10.6 .8 1 0"], C: [11, "M10 -14C7 -18.6 .6 -17.6 .6 -8C.6 1 7.6 1.4 10.4 -2.6"], D: [11, "M1 0L1 -17C13 -17.6 13 0 1 0"],
  E: [9, "M8 -16.8L1 -16.8L1 0L8.4 0M1 -8.8L7 -9"], F: [8.6, "M1 0L1 -16.8L8.4 -16.8M1 -8.8L7 -9"], G: [11.6, "M10 -14C7 -18.6 .6 -17.6 .6 -8C.6 1.6 10.4 1.6 10.6 -7.4L6.4 -7.4"], H: [11, "M1 -17L1 0M9.4 -17L9.4 0M1 -8.6L9.4 -8.9"],
  I: [3.6, "M1.6 -17L1.6 0"], J: [8, "M6.6 -17L6.6 -4C6.4 1 1 1 .4 -3"], K: [10, "M1 -17L1 0M9 -17L1.2 -7.4L3.4 -9.6L9.4 0"], L: [8.6, "M1 -17L1 0L8.2 -.2"], M: [13, "M1 0L2 -17L6.6 -5L11 -17L12.2 0"], N: [11.4, "M1 0L1 -17L10 0L10 -17"],
  O: [12.4, "M6 -17C0 -17 0 0 6 0C12 0 12 -17 6 -17"], P: [10, "M1 0L1 -17C10.6 -18 10.4 -7.6 1.2 -8"], Q: [12.6, "M6 -17C0 -17 0 0 6 0C12 0 12 -17 6 -17M7.4 -4.6L12 1"], R: [10.4, "M1 0L1 -17C10.4 -18 10.2 -8.4 1.2 -8.6L9.4 0"],
  S: [9.6, "M8.4 -14.6C6.4 -18 1 -17.6 1 -13C1 -8.4 9 -9.6 9 -4.4C9 .8 2.4 1 .4 -2.6"], T: [10.2, "M0 -16.6L10 -16.9M5 -16.8L5.2 0"], U: [11, "M1 -17L1 -6C1 1.6 9.6 1.6 9.8 -6L9.8 -17"], V: [10.4, "M.4 -17L5 0L9.8 -17"], W: [14.6, "M.4 -17L4 0L7.2 -12L10.4 0L14 -17"], X: [10, "M.6 -17L9.4 0M9.4 -17L.6 0"], Y: [9.8, "M.4 -17L5 -8.4L9.4 -17M5 -8.4L5 0"], Z: [9.8, "M1 -16.8L9 -16.8L.6 -.2L9.4 -.2"],
  "-": [6, "M.6 -5.4L5.2 -5.6"], "'": [2.8, "M1.4 -17L1 -13.4"], "’": [2.8, "M1.4 -17L1 -13.4"], ".": [3, "M1.2 -.6L1.4 0"],
};

/* ======== Ink ======== */
const INK = "#1d2a5e", BOX = [220, 66];
/* A stroke is points of x, y, half-width and the time it was put down, in the line's own units. A slow pen leaves a wide
   line and a quick one a thin line; where it rests, at each end, the ink pools. */
const ink = {
  strokes: [], typed: "", canvas: null, ghost: null, busy: 0,
  load() { try { const s = JSON.parse(localStorage.getItem("board5:sign") || "null"); if (s) { this.strokes = s.strokes.map((k) => k.map(([x, y, w]) => [x, y, w, -1e9])); this.typed = s.typed || ""; } } catch {} },
  save() { try { this.strokes.length ? localStorage.setItem("board5:sign", JSON.stringify({ typed: this.typed, strokes: this.strokes.map((k) => k.map((p) => p.slice(0, 3).map(r2))) })) : localStorage.removeItem("board5:sign"); } catch {} },
  begin(x, y) { this.strokes.push([[x, y, 1.5, performance.now()]]); this.draw(); },
  move(x, y, t) {
    const s = this.strokes.at(-1), p = s.at(-1), d = Math.hypot(x - p[0], y - p[1]), now = performance.now(); if (d < 0.5) return;
    const speed = d / Math.max(4, t - (this.at || t - 8)); this.at = t;
    const want = lerp(1.95, 0.5, clamp(Math.pow(speed / 1.05, 0.75))), w = lerp(p[2], want, clamp(d / 9 + 0.1));
    s.push([lerp(p[0], x, 0.82), lerp(p[1], y, 0.82), w, now]); this.draw();
  },
  rest() { const s = this.strokes.at(-1), p = s?.at(-1); if (p && p[2] < 2.3) { p[2] += 0.035; p[3] = performance.now(); } },
  end() { this.at = 0; const s = this.strokes.at(-1); if (s && s.length > 3) for (let i = 1; i < 4; i++) s.at(-i)[2] = Math.max(0.35, s.at(-i)[2] * (0.42 + i * 0.17)); this.save(); this.draw(); },
  /* a typed letter is written: its line is followed at a pen's pace, slower in the bends */
  letter(ch) {
    if (this.width() > BOX[0] - 26) return; const g = HAND[ch] || HAND[ch.toLowerCase()]; this.typed += ch; if (!g) return;
    const x0 = this.width(this.typed.slice(0, -1)), size = 1.52, path = document.createElementNS("http://www.w3.org/2000/svg", "path"), n = this.typed.length, dy = Math.sin(n * 2.4) * 0.9; let t = Math.max(performance.now(), this.busy);
    for (const sub of g[1].split(/(?=M)/)) {
      path.setAttribute("d", sub); const L = path.getTotalLength(), N = Math.max(3, Math.ceil(L / 0.9)), s = []; let pa = null, w = 1.25;
      for (let i = 0; i <= N; i++) { const p = path.getPointAtLength((L * i) / N), a = path.getPointAtLength(Math.min(L, (L * i) / N + 0.4)), an = Math.atan2(a.y - p.y, a.x - p.x), bend = pa == null ? 0 : Math.abs(Math.atan2(Math.sin(an - pa), Math.cos(an - pa))); pa = an; const down = 0.5 + 0.5 * Math.sin(an); w = lerp(w, 0.62 + 0.62 * down + bend * 0.7, 0.35); t += Board.env.reduced ? 0 : 4.2 + bend * 14; s.push([x0 + p.x * size - p.y * 0.2 * size, 44 + dy + p.y * size, i < 2 || i > N - 1 ? w * 0.85 : w, t, ch]); }
      this.strokes.push(s); t += Board.env.reduced ? 0 : 40;
    }
    this.busy = t; this.save(); this.draw();
  },
  width(text = this.typed) { let x = 24; for (const c of text) x += c === " " ? 9 : ((HAND[c] || HAND[c.toLowerCase()] || [0])[0] + 1.5) * 1.52; return x; },
  back() { if (this.typed) { const c = this.typed.at(-1), g = HAND[c] || HAND[c.toLowerCase()]; this.typed = this.typed.slice(0, -1); if (g) this.strokes.splice(-g[1].split(/(?=M)/).length); } else this.strokes.pop(); this.busy = 0; this.save(); this.draw(); },
  clear() { this.strokes = []; this.typed = ""; this.busy = 0; this.save(); this.draw(); },
  draw() { if (!this.raf) this.raf = requestAnimationFrame(() => this.paint()); },
  paint() {
    this.raf = 0; const c = this.canvas; if (!c) return; const k = 3, now = performance.now(), g = c.getContext("2d");
    if (c.width !== BOX[0] * k) { c.width = BOX[0] * k; c.height = BOX[1] * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, ...BOX); let wet = false; const gloss = [];
    g.fillStyle = INK; g.beginPath();
    const dot = (x, y, w) => { g.moveTo(x + w, y); g.arc(x, y, w, 0, 7); };
    for (const s of this.strokes) {
      const P = s.filter((p) => p[3] <= now); if (P.length < s.length) wet = true; if (!P.length) continue;
      dot(P[0][0], P[0][1], P[0][2] * 1.12);
      for (let i = 1; i < P.length; i++) { /* a smooth line through the middles, in small overlapping dots */
        const a = P[i - 1], b = P[i], z = P[i - 2] || a, m0 = [(z[0] + a[0]) / 2, (z[1] + a[1]) / 2], m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = Math.max(1, Math.ceil(Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) / 0.34));
        for (let j = 1; j <= n; j++) { const t = j / n, q = 1 - t; dot(q * q * m0[0] + 2 * q * t * a[0] + t * t * m1[0], q * q * m0[1] + 2 * q * t * a[1] + t * t * m1[1], lerp((z[2] + a[2]) / 2, (a[2] + b[2]) / 2, t)); }
        const age = now - b[3]; if (age < 2200) { wet = true; gloss.push([a, b, 1 - age / 2200]); }
      }
      const e = P.at(-1); dot(e[0], e[1], e[2]);
    }
    g.globalAlpha = 0.93; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "source-atop";
    for (const s of this.strokes) { /* drier, paler where the pen ran fast; deep where it stopped */
      for (let i = 2; i < s.length - 1; i += 1) if (s[i][3] <= now && s[i][2] < 0.95) { g.fillStyle = `rgba(120,135,190,${r2((0.95 - s[i][2]) * 0.5)})`; g.beginPath(); g.arc(s[i][0], s[i][1], s[i][2] * 0.8, 0, 7); g.fill(); }
      for (const p of [s[0], s.at(-1)]) if (p[3] <= now) { const q = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 3.6); q.addColorStop(0, "rgba(6,10,38,.75)"); q.addColorStop(1, "rgba(6,10,38,0)"); g.fillStyle = q; g.fillRect(p[0] - 4, p[1] - 4, 8, 8); }
    }
    g.lineCap = "round"; for (const [a, b, o] of gloss) { g.strokeStyle = `rgba(214,226,255,${r2(o * 0.75)})`; g.lineWidth = Math.max(0.3, b[2] * 0.5); g.beginPath(); g.moveTo(a[0] - a[2] * 0.25, a[1] - a[2] * 0.35); g.lineTo(b[0] - b[2] * 0.25, b[1] - b[2] * 0.35); g.stroke(); }
    g.globalCompositeOperation = "source-over";
    const h = this.ghost; if (h) { if (h.width !== c.width) { h.width = c.width; h.height = c.height; } const q = h.getContext("2d"); q.clearRect(0, 0, h.width, h.height); q.drawImage(c, 0, 0); }
    c.closest(".vp").toggleAttribute("data-signed", this.strokes.length > 0);
    if (wet) this.draw();
  },
};

/* ======== The pass ======== */
const metal = (id) => lin(id, 0, 0, 1, 0, [[0, "#8d8e94"], [0.28, "#f6f6f7"], [0.55, "#b4b5ba"], [0.8, "#e9e9eb"], [1, "#7f8086"]]);
/* The peg in the wall, the lanyard's two plies over it, and the clip. Units are px; the peg is at 0, 0. */
const DROP = 214;
const ribbon = (d, shade) => `<path d="${d}" fill="#2c43ad"/><path d="${d}" fill="url(#vp-weave)"/><path d="${d}" fill="url(#vp-rib${shade ? "-b" : ""})"/>`;
const STRAP = `<svg class="vp__strap" viewBox="-60 -30 120 300" aria-hidden="true" focusable="false"><defs>${metal("vp-metal")}
  <pattern id="vp-weave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="scale(.7)"><path d="M0 4L4 0M-1 1L1 -1M3 5L5 3" stroke="#fff" stroke-opacity=".1" stroke-width="1"/><path d="M0 0L4 4" stroke="#000" stroke-opacity=".13" stroke-width="1"/></pattern>
  ${lin("vp-rib", 0, 0, 1, 0, [[0, "#000", 0.3], [0.16, "#fff", 0.16], [0.5, "#fff", 0.05], [0.84, "#000", 0.04], [1, "#000", 0.36]])}${lin("vp-rib-b", 0, 0, 1, 0, [[0, "#000", 0.5], [0.3, "#000", 0.28], [1, "#000", 0.5]])}
  ${lin("vp-over", 0, 0, 0, 1, [[0, "#fff", 0.34], [0.35, "#fff", 0.05], [1, "#000", 0.32]])}
  <filter id="vp-b" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <path d="M-11 4L-2 ${DROP - 12}H12L20 4Z" transform="translate(7 9)" fill="#14100a" opacity=".2" filter="url(#vp-b)"/>
  ${ribbon(`M4 -4L18 -3L8 ${DROP - 12}L-6 ${DROP - 12}Z`, true)}
  ${ribbon(`M-18 -2L-4 -4L7 ${DROP - 12}L-8 ${DROP - 12}Z`)}
  <path d="M-18 1C-18 -17 18 -17 18 1L5 5C5 -5 -4 -5 -4 5Z" fill="#2c43ad"/><path d="M-18 1C-18 -17 18 -17 18 1L5 5C5 -5 -4 -5 -4 5Z" fill="url(#vp-weave)"/><path d="M-18 1C-18 -17 18 -17 18 1L5 5C5 -5 -4 -5 -4 5Z" fill="url(#vp-over)"/>
  <path d="M-7 ${DROP - 40}h13M-7 ${DROP - 36}h13" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="2.200 1.600"/>
  <g transform="translate(-20 ${DROP - 22})"><g transform="translate(2 3)" opacity=".28" filter="url(#vp-b)"><rect x="9" y="0" width="22" height="16" rx="2.500"/></g>
  <rect x="9" y=".5" width="22" height="15" rx="2.500" fill="url(#vp-metal)" stroke="#4e4f55" stroke-width=".8"/><circle cx="20" cy="8" r="2.100" fill="#5d5e64"/><circle cx="19.500" cy="7.500" r=".8" fill="#e9e9eb"/><rect x="17.300" y="15" width="5.400" height="8" rx="2" fill="url(#vp-metal)" stroke="#4e4f55" stroke-width=".6"/></g></svg>`;
const LOOP = (cls, d) => `<svg class="vp__loop ${cls}" viewBox="-20 -10 40 70" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="#4e4f55" stroke-width="4.600" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9cace" stroke-width="3.200" stroke-linecap="round"/><path d="${d}" transform="translate(-.7 0)" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1" stroke-linecap="round"/></svg>`;
const PEG = `<svg class="vp__peg" viewBox="-30 -30 60 60" aria-hidden="true" focusable="false"><defs>${rad("vp-peg", 0.36, 0.3, 0.8, [[0, "#fff"], [0.3, "#d9dadd"], [0.65, "#8f9197"], [1, "#4b4d53"]])}${rad("vp-dish", 0.36, 0.3, 0.8, [[0, "#f4f4f5"], [0.6, "#a7a9ae"], [1, "#5f6167"]])}</defs>
  <ellipse cx="5" cy="8" rx="12" ry="11" fill="#14100a" opacity=".34" filter="url(#vp-b)"/><circle r="11" fill="url(#vp-dish)" stroke="#44464b" stroke-width=".6"/><circle r="7.600" fill="none" stroke="#3b3d42" stroke-opacity=".5" stroke-width=".8"/><circle r="6.800" fill="url(#vp-peg)"/><ellipse cx="-2.200" cy="-2.600" rx="2.400" ry="1.600" fill="#fff" opacity=".9" transform="rotate(-35)"/></svg>`;

const bars = (seed) => { let x = 0, s = seed * 2654435761 >>> 0, d = ""; while (x < 96) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; const w = [1, 1, 2, 3][(s >>> 16) & 3], g = [1, 1, 2, 2][(s >>> 20) & 3]; d += `M${x} 0h${w}v26h${-w}z`; x += w + g; } return d; };
const now = new Date(), DATE = now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const tiles = (a, b, c) => `<rect x="1" y="2" width="26" height="15" rx="4" fill="${a}"/><rect x="21" y="11" width="26" height="15" rx="4" fill="${b}"/><rect x="7" y="20" width="26" height="15" rx="4" fill="${c}"/>`;
const WAY = [
  ["https://eliasb.dev/#work", "Work", tiles("#00965e", "#2c2b33", "#07535b")], ["https://eliasb.dev/#things-i-make", "Things I make", tiles("#c58f5e", "#5f86e8", "#b5583a")],
  ["#headed", "Where I’m headed", `<g fill="#07535b"><rect x="2" y="6" width="38" height="4" rx="2"/><circle cx="41" cy="8" r="3.600"/></g><g fill="#00965e"><rect x="2" y="16" width="26" height="4" rx="2"/><circle cx="29" cy="18" r="3.600"/></g><g fill="#c58f5e"><rect x="2" y="26" width="33" height="4" rx="2"/><circle cx="36" cy="28" r="3.600"/></g>`],
  ["#clock", "Off the clock", [0, 1, 2, 3, 4, 5, 6].map((d) => `<rect x="${2 + d * 6.5}" y="${d % 2 ? 11 : 8}" width="4.400" height="${d % 2 ? 14 : 20}" rx="2" fill="${d === (now.getDay() + 6) % 7 ? "#141416" : "#a3a29c"}"/>`).join("")],
];
const PASS = `<div class="vp"><div class="vp__hang">${STRAP}${LOOP("vp__loop--back", "M0 4C8 4 10.500 10 10.500 17V34C10.500 38 7 39.500 1 39.500")}
  <div class="vp__turn"><div class="vp__side vp__front"><i class="vp__film"></i>
      <div class="vp__paper"><button type="button" class="vp__press" aria-pressed="false" aria-label="Visitor"></button>
        <p class="vp__title">Visitor</p><p class="vp__date">${DATE}</p>
        <div class="vp__did" aria-live="polite"><p>This visit:</p><p class="vp__num" data-paths>1,000 paths priced</p><p class="vp__num">0 flags flipped</p></div>
        <svg class="vp__bars" viewBox="0 0 97 26" preserveAspectRatio="none" aria-hidden="true"><path/></svg>
        <div class="vp__sign"><svg class="vp__rule" viewBox="0 0 220 66" aria-hidden="true"><path d="M6 45.500l7 7M13 45.500l-7 7" stroke="#26251f" stroke-width="1.300" stroke-linecap="round"/><path d="M20 54H214" stroke="#26251f" stroke-width="1"/></svg>
          <input class="vp__type" type="text" aria-label="Visitor" autocomplete="off" autocapitalize="words" spellcheck="false"><canvas class="vp__ink" aria-hidden="true"></canvas><button type="button" class="vp__wipe" aria-label="Clear" tabindex="-1"></button></div>
      </div><i class="vp__pouch"></i><i class="vp__glare"></i></div>
    <div class="vp__side vp__back" inert><i class="vp__film"></i>
      <div class="vp__paper"><button type="button" class="vp__press" aria-pressed="true" aria-label="Visitor"></button><canvas class="vp__ghost" aria-hidden="true"></canvas><span class="vp__through" aria-hidden="true">Visitor</span>
        <ul class="vp__way">${WAY.map(([h, t, m]) => `<li><a href="${h}"><svg viewBox="0 0 48 36" aria-hidden="true">${m}</svg>${t}</a></li>`).join("")}</ul></div><i class="vp__pouch"></i><i class="vp__glare"></i></div></div>
  ${LOOP("vp__loop--front", "M0 4C-8 4 -10.500 10 -10.500 17V33C-10.500 37.500 -6 39.500 2 39.500")}</div>${PEG}<button type="button" class="pen vp__seed">New seed</button></div>`;

/* ======== The bell ======== One light, upper left; brass over a black foot. */
const DOME = "M-104 0C-104 -70 -62 -112 0 -112C62 -112 104 -70 104 0Z";
const BELL = `<button type="button" class="bell" aria-label="Copy ${MAIL}"><svg viewBox="-150 -170 300 220" aria-hidden="true" focusable="false"><defs>
  ${lin("bl-b", 0, 0, 1, 0, [[0, "#6d430f"], [0.07, "#b67f2c"], [0.2, "#f2d183"], [0.3, "#fff0bd"], [0.42, "#e2b358"], [0.62, "#b37c2a"], [0.82, "#7d4f15"], [0.94, "#a8752c"], [1, "#5b370c"]])}
  ${lin("bl-v", 0, 0, 0, 1, [[0, "#fff6d2", 0.6], [0.26, "#ffe7a8", 0.1], [0.55, "#5a3408", 0], [0.8, "#4a2905", 0.42], [0.93, "#3a1f04", 0.62], [1, "#e0a954", 0.4]])}
  ${rad("bl-h", 0.31, 0.26, 0.4, [[0, "#fffdf0", 0.95], [0.35, "#fff3c4", 0.5], [1, "#fff3c4", 0]])}${rad("bl-d", 0.78, 0.66, 0.5, [[0, "#3c2004", 0.55], [1, "#3c2004", 0]])}
  ${lin("bl-lip", 0, 0, 1, 0, [[0, "#7a4e16"], [0.22, "#fff2c2"], [0.4, "#dcae55"], [0.7, "#9a6a23"], [0.9, "#c89645"], [1, "#5b370c"]])}${lin("bl-foot", 0, 0, 0, 1, [[0, "#4b4d52"], [0.2, "#26272a"], [0.7, "#131416"], [1, "#050506"]])}${lin("bl-footx", 0, 0, 1, 0, [[0, "#fff", 0], [0.2, "#fff", 0.34], [0.36, "#fff", 0.03], [1, "#000", 0.35]])}
  ${lin("bl-stem", 0, 0, 1, 0, [[0, "#6b6e74"], [0.3, "#fff"], [0.6, "#a6a9ae"], [1, "#44464b"]])}<clipPath id="bl-in"><path d="M-9 -170H9V-112.300A9 2 0 0 1 -9 -112.300Z"/></clipPath><clipPath id="bl-c"><path d="${DOME}"/></clipPath>
  <filter id="bl-s" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="5"/></filter><filter id="bl-s1" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="1.500"/></filter><filter id="bl-s0" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".7"/></filter></defs>
  <ellipse cx="22" cy="31" rx="128" ry="9" fill="#14100a" opacity=".26" filter="url(#bl-s)"/><ellipse cx="6" cy="29" rx="100" ry="4" fill="#0a0703" opacity=".7" filter="url(#bl-s1)"/>
  <path d="M-96 11C-96 7 96 7 96 11L100 23C100 32 -100 32 -100 23Z" fill="url(#bl-foot)"/><path d="M-96 11C-96 7 96 7 96 11L100 23C100 32 -100 32 -100 23Z" fill="url(#bl-footx)"/><path d="M-96 11.500C-60 14.500 60 14.500 96 11.500" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>
  <path d="M-92 4H92V11C60 14 -60 14 -92 11Z" fill="#070708"/>
  <g class="bell__push"><rect x="-5" y="-142" width="10" height="36" fill="url(#bl-stem)"/></g>
  <g class="bell__dome"><path d="${DOME}" fill="url(#bl-b)"/><g clip-path="url(#bl-c)"><path d="${DOME}" fill="url(#bl-v)"/><path d="${DOME}" fill="url(#bl-d)"/><path d="${DOME}" fill="url(#bl-h)"/>
    <path d="M-110 -22C-60 -34 60 -34 110 -22V-9C60 -20 -60 -20 -110 -9Z" fill="#2e1803" opacity=".42" filter="url(#bl-s1)"/><path d="M-110 -8C-60 -17 60 -17 110 -8V-3C60 -11 -60 -11 -110 -3Z" fill="#ffe9ad" opacity=".5" filter="url(#bl-s1)"/>
    <g filter="url(#bl-s0)"><path d="M-70 -52C-66 -72 -54 -86 -40 -94L-27 -86C-38 -78 -47 -66 -51 -49Z" fill="#fffef6" opacity=".93"/><path d="M-36 -96C-30 -99 -22 -101 -15 -102L-11 -92C-16 -91 -20 -89.500 -24 -87.500Z" fill="#fffef6" opacity=".8"/><path d="M78 -30C76 -50 68 -66 58 -76L62 -78C75 -66 84 -50 86 -30Z" fill="#ffe2a0" opacity=".6"/></g></g>
    <path d="M-108 -1C-108 -5 108 -5 108 -1V3C108 8 -108 8 -108 3Z" fill="url(#bl-lip)"/><path d="M-107 -2C-70 1.500 70 1.500 107 -2" fill="none" stroke="#fff7da" stroke-opacity=".8" stroke-width="1"/><path d="M-108 3.500C-70 8 70 8 108 3.500" fill="none" stroke="#3a1f04" stroke-opacity=".7" stroke-width="1.200"/>
    <ellipse cx="0" cy="-111" rx="13" ry="3.400" fill="#5f3c10"/><ellipse cx="0" cy="-112.300" rx="13" ry="3.200" fill="url(#bl-lip)"/><ellipse cx="0" cy="-112.300" rx="6.600" ry="1.700" fill="#2c1703"/></g>
  <g clip-path="url(#bl-in)"><g class="bell__push bell__push--over"><rect x="-5" y="-142" width="10" height="30" fill="url(#bl-stem)"/><rect x="-5" y="-139" width="10" height="6" fill="#1d1206" opacity=".5" filter="url(#bl-s0)"/></g></g><g class="bell__push"><path d="M-19 -141C-19 -154 -11 -159 0 -159C11 -159 19 -154 19 -141C19 -137.500 -19 -137.500 -19 -141Z" fill="url(#bl-b)"/><path d="M-19 -141C-19 -154 -11 -159 0 -159C11 -159 19 -154 19 -141C19 -137.500 -19 -137.500 -19 -141Z" fill="url(#bl-v)"/><ellipse cx="-6" cy="-152" rx="6" ry="2.600" fill="#fffdf2" opacity=".85" transform="rotate(-16 -6 -152)" filter="url(#bl-s0)"/><path d="M-19 -141C-19 -137.500 19 -137.500 19 -141" fill="none" stroke="#4a2c08" stroke-width="1"/></g></svg></button>`;

Board.addSwitch({ key: "hello", label: "Say hello", options: [["pass", "Visitor pass"], ["bell", "Desk bell"]], value: "pass" });

Board.section("hello", {
  init(el) {
    const heading = $(".heading", el).outerHTML;
    $(".frame", el).className = "frame he";
    $(".frame", el).innerHTML = `${heading}<div class="he__words"><p class="he__mail"><a href="mailto:${MAIL}">eliasthebennett<wbr>@gmail.com</a></p><p class="he__row"><button type="button" class="he__copy"><span>Copy</span><span aria-hidden="true">Copied</span></button><a class="pen" href="https://eliasb.dev/resume">Résumé <span aria-hidden="true">→</span></a><a class="pen" href="https://github.com/3ixas">GitHub <span aria-hidden="true">↗︎</span></a><a class="pen" href="https://linkedin.com/in/elias-t-bennett/">LinkedIn <span aria-hidden="true">↗︎</span></a></p><span class="sr-only" role="status"></span></div>${PASS}${BELL}`;
    this.el = el; const copyBtn = $(".he__copy", el), said = $("[role=status]", el); let back;
    const copy = async () => { try { await navigator.clipboard.writeText(MAIL); } catch { const r = document.createRange(); r.selectNodeContents($(".he__mail a", el)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); } catch {} s.removeAllRanges(); } copyBtn.dataset.done = ""; said.textContent = "Copied"; clearTimeout(back); back = setTimeout(() => { delete copyBtn.dataset.done; said.textContent = ""; }, 2200); };
    copyBtn.addEventListener("click", copy);
    const bell = this.bell = $(".bell", el); bell.addEventListener("click", () => { copy(); bell.classList.remove("is-rung"); void bell.offsetWidth; bell.classList.add("is-rung"); });
    this.pass(el);
  },
  pass(el) {
    const vp = this.vp = $(".vp", el), hang = this.hang = $(".vp__hang", vp), turn = $(".vp__turn", vp), [front, rear] = $$(".vp__side", vp), [toBack, toFront] = $$(".vp__press", vp), barPath = $(".vp__bars path", vp);
    const st = this.st = { a: 0, v: 0, y: 0, vy: 0, scrub: 1, hold: null };
    barPath.setAttribute("d", bars(now.getDate() * 37 + now.getMonth()));
    const flip = (on, key) => { vp.toggleAttribute("data-turned", on); front.inert = on; rear.inert = !on; if (key) (on ? toFront : toBack).focus({ preventScroll: true }); };
    for (const b of [toBack, toFront]) b.addEventListener("click", (e) => { if (e.detail && this.dragged) return; flip(!vp.hasAttribute("data-turned"), e.detail === 0); });
    /* Held, it swings about its peg and gives a little; let go, it swings to rest. */
    vp.addEventListener("pointerdown", (e) => { if (!e.target.closest(".vp__press") || e.button) return; this.dragged = false; st.hold = { x: e.clientX, y: e.clientY, a: st.a, id: e.pointerId }; });
    addEventListener("pointermove", (e) => { const h = st.hold; if (!h || e.pointerId !== h.id) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; if (!this.dragged && Math.hypot(dx, dy) > 6) { this.dragged = true; vp.dataset.held = ""; } if (this.dragged) { st.goal = h.a - Math.atan2(dx, 420) ; st.pull = dy > 0 ? 26 * (1 - Math.exp(-dy / 70)) : 0; this.swing(); } });
    const drop = (e) => { if (!st.hold || e.pointerId !== st.hold.id) return; st.hold = null; delete vp.dataset.held; this.swing(); }; addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    /* The line takes a pen. */
    const sign = $(".vp__sign", vp), pad = ink.canvas = $(".vp__ink", vp), type = $(".vp__type", vp); ink.ghost = $(".vp__ghost", vp);
    const at = (e) => { const r = pad.getBoundingClientRect(), a = -(this.angle || 0), cx = r.left + r.width / 2, cy = r.top + r.height / 2, x = e.clientX - cx, y = e.clientY - cy; return [(x * Math.cos(a) - y * Math.sin(a)) * (BOX[0] / pad.offsetWidth) + BOX[0] / 2, (x * Math.sin(a) + y * Math.cos(a)) * (BOX[0] / pad.offsetWidth) + BOX[1] / 2]; };
    let pen = null, dwell;
    pad.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); pen = e.pointerId; ink.at = e.timeStamp; ink.begin(...at(e)); dwell = setInterval(() => { ink.rest(); ink.draw(); }, 16); });
    pad.addEventListener("pointermove", (e) => { if (e.pointerId !== pen) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) ink.move(...at(q), q.timeStamp); });
    const lift = (e) => { if (e.pointerId !== pen) return; pen = null; clearInterval(dwell); ink.end(); }; pad.addEventListener("pointerup", lift); pad.addEventListener("pointercancel", lift);
    type.addEventListener("beforeinput", (e) => { e.preventDefault(); if (e.inputType.startsWith("delete")) ink.back(); else for (const c of e.data || "") ink.letter(c); type.value = ink.typed; });
    $(".vp__wipe", vp).addEventListener("click", () => { ink.clear(); type.value = ""; });
    ink.load(); type.value = ink.typed; ink.draw();
    let seeds = 1; const paths = $("[data-paths]", vp);
    $(".vp__seed", vp).addEventListener("click", () => { seeds++; paths.textContent = `${(seeds * 1000).toLocaleString("en-GB")} paths priced`; paths.classList.remove("is-new"); void paths.offsetWidth; paths.classList.add("is-new"); barPath.setAttribute("d", bars(now.getDate() * 37 + now.getMonth() + seeds * 101)); st.v += 0.16; this.swing(); });
  },
  measure(el, env) { const r = el.getBoundingClientRect(), v = this.vp.getBoundingClientRect(), b = this.bell.getBoundingClientRect(); this.pegAt = v.top - r.top; this.bellAt = b.top - r.top; this.bellOff = env.vw - b.left + 40; this.wide = env.vw >= 900; },
  /* It swings in from the side as the section arrives, less each way, and is still by the time it is read. */
  frame(top, env) {
    const p = env.reduced ? 1 : clamp((env.vh * 1.02 - (top + this.pegAt)) / (env.vh * 0.8)), q = 1 - p;
    this.st.scrub = (this.wide ? -1.15 : 0.9) * q * q * Math.cos(p * 8.2); if (env.reduced) { this.st.a = this.st.v = 0; } this.put();
    const b = env.reduced ? 1 : clamp((env.vh * 0.98 - (top + this.bellAt)) / (env.vh * 0.42)); this.bell.style.transform = b >= 1 ? "none" : `translate3d(${r2(Math.pow(1 - b, 2.2) * this.bellOff)}px,0,0)`; /* pushed along the desk to where it is rung */
  },
  swing() { if (!this.raf) { this.t = 0; this.raf = requestAnimationFrame((t) => this.step(t)); } },
  step(t) {
    this.raf = 0; const st = this.st, dt = Math.min(0.03, this.t ? (t - this.t) / 1000 : 0.016), still = Board.env.reduced; this.t = t;
    if (st.hold && this.dragged) { const a = lerp(st.a, st.goal, 1 - Math.exp(-dt * 18)); st.v = (a - st.a) / dt * 0.7; st.a = a; st.y = lerp(st.y, st.pull, 1 - Math.exp(-dt * 18)); }
    else { for (let i = 0; i < 2; i++) { const h = dt / 2; st.v += (-24 * Math.sin(st.a) - 1.7 * st.v) * h; st.a += st.v * h; st.vy += (-340 * st.y - 20 * st.vy) * h; st.y += st.vy * h; } if (still) { st.a = st.v = st.y = st.vy = 0; } }
    this.put(); if (st.hold || Math.abs(st.a) + Math.abs(st.v) * 0.3 > 0.0006 || Math.abs(st.y) > 0.05) this.raf = requestAnimationFrame((n) => this.step(n)); else { st.a = st.v = st.y = 0; this.put(); }
  },
  put() { const a = this.st.a + this.st.scrub; this.angle = a; this.hang.style.transform = `rotate(${r2(a * 5730) / 100}deg)`; this.vp.style.setProperty("--give", r2(this.st.y) + "px"); this.vp.style.setProperty("--glare", r2(clamp(0.5 + a * 1.3) * 100 - 50) + "%"); },
});
})();
