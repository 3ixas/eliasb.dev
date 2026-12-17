/* GitHub's year as a scarf still on the needles. Seven blocks across, Sunday to Saturday, a week to a block's length, nine
   stitches to a day, in cream for a day with nothing and four greens as GitHub's own levels.
   How it is drawn: one stitch is worked out pixel by pixel as two legs of plied wool under the board's light (upper left),
   in a few variants of each colour; the cloth is those stitches laid once on one canvas, which is then only uncovered.
   Everything is in the scarf's own directions: s along it (older to newer) and t across it (Sunday to Saturday). Wide, s runs
   right and t down; on a phone s runs down and t right. The light lies on the diagonal, so it is true both ways. */
"use strict";
const Wool = (() => {
const { clamp, lerp } = Board, TAU = Math.PI * 2;
const rng = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const LIGHT = [-0.46, -0.46, 0.76], PER = 3; /* stitches to a day, each way */
const PALETTE = {
  light: [[252, 243, 222], [158, 221, 156], [82, 186, 104], [42, 143, 72], [20, 92, 50]],
  dark: [[190, 183, 164], [128, 188, 128], [66, 160, 88], [36, 126, 64], [24, 94, 54]],
};
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/* The light on a strand of wool. u is across it (-1 to 1), l along it in widths, dir its direction; returns brightness. */
function strand(u, l, cos, sin, seed, plies = 2.1) {
  const z = Math.sqrt(Math.max(0, 1 - u * u)), a = Math.asin(clamp((u + 1) / 2) * 2 - 1);
  const ph = l * plies + a * 1.15 + seed, w = Math.sin(ph), groove = Math.pow(Math.abs(Math.cos(ph / 1)), 0.55);
  /* the ply's own roundness tips the surface along the strand */
  const nu = u * 0.9 + w * 0.14, nl = w * 0.3, nx = cos * nl - sin * nu, ny = sin * nl + cos * nu, nz = z * 0.85 + 0.2, m = Math.hypot(nx, ny, nz);
  const d = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / m);
  const fibre = noise(l * 3.1 + u * 1.6 + seed * 9, (u * 3.6 - l * 1.1) * 2.4 + seed * 5) - 0.5;
  return (0.5 + 0.66 * d) * (0.8 + 0.2 * groove) * (1 + fibre * 0.3) * (0.84 + 0.16 * z) + 0.07 * (1 - z);
}
const tone = (c, v) => { /* shade goes deeper in its own hue and light goes a little warm, as wool does */
  const k = Math.max(0, v); if (k < 1 && c[0] > c[1]) return [c[0] * Math.pow(k, 0.96), c[1] * Math.pow(k, 0.98), c[2] * Math.pow(k, 1.12)]; return k < 1 ? [c[0] * Math.pow(k, 1.12), c[1] * Math.pow(k, 1.0), c[2] * Math.pow(k, 1.08)] : [c[0] + (255 - c[0]) * (k - 1) * 0.75, c[1] + (252 - c[1]) * (k - 1) * 0.7, c[2] + (240 - c[2]) * (k - 1) * 0.6];
};

/* One stitch: a V whose foot is tucked into the row before. W across, H along, in device px. */
function stitch(W, H, color, seed) {
  const r = rng(seed * 977 + 13), x0 = H * 0.55, y0 = W * 0.75, w = Math.ceil(H * 2.5), h = Math.ceil(W * 1.5), c = canvas(w, h), g = c.getContext("2d"), im = g.createImageData(w, h), D = im.data;
  const legs = [-1, 1].map((side) => { const j = () => (r() - 0.5) * 0.07; const P = [[-0.28 + j(), side * 0.03], [0.3 + j(), side * (0.2 + j() * 0.6)], [0.8 + j(), side * (0.4 + j() * 0.5)], [1.22 + j(), side * (0.33 + j())]], n = 22, pts = [];
    let L = 0, px, py; for (let i = 0; i <= n; i++) { const t = i / n, q = 1 - t, b = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t], x = (P[0][0] * b[0] + P[1][0] * b[1] + P[2][0] * b[2] + P[3][0] * b[3]) * H, y = (P[0][1] * b[0] + P[1][1] * b[1] + P[2][1] * b[2] + P[3][1] * b[3]) * W; if (i) L += Math.hypot(x - px, y - py); px = x; py = y; pts.push([x, y, L, W * (0.13 + 0.125 * Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.82)), 0.7)), t]); }
    return { pts, seed: r() * 6, side }; });
  const fat = W * 0.24, bright = 0.95 + r() * 0.13;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = i + 0.5 - x0, Y = j + 0.5 - y0; let top = null, sh = 0;
    for (const leg of legs) {
      let best = 1e9, b = null; for (let k = 1; k < leg.pts.length; k++) { const A = leg.pts[k - 1], B = leg.pts[k], dx = B[0] - A[0], dy = B[1] - A[1], m = dx * dx + dy * dy, f = clamp(((X - A[0]) * dx + (Y - A[1]) * dy) / m), ex = X - A[0] - dx * f, ey = Y - A[1] - dy * f, d = ex * ex + ey * ey; if (d < best) { best = d; const len = Math.sqrt(m); b = [Math.sqrt(d) * Math.sign(dx * ey - dy * ex), lerp(A[2], B[2], f), lerp(A[3], B[3], f), dx / len, dy / len, lerp(A[4], B[4], f)]; } }
      const [d, l, rad, cos, sin, t] = b, fuzz = (noise(X * 0.9 + leg.seed * 20, Y * 0.9) - 0.5) * rad * 0.3, a = clamp((rad + fuzz - Math.abs(d)) * 1.1 + 0.5);
      if (a > 0 && (!top || a > top.a)) { const u = clamp(Math.abs(d) / rad) * Math.sign(d); top = { a, v: strand(u, l / fat, cos, sin, leg.seed) * (0.6 + 0.4 * clamp(t * 2.4)) * (1 - 0.2 * clamp((t - 0.72) * 3.4)) }; }
      const out = Math.max(0, Math.hypot(Math.max(0, Math.abs(d) - rad * 0.8)) / (W * 0.17)); sh = Math.max(sh, (1 - clamp(out)) * 0.42 * clamp(t * 3));
    }
    const o = (j * w + i) * 4, a = top ? top.a : 0, A = a + sh * (1 - a); if (A <= 0) continue;
    const t = top ? tone(color, top.v * bright) : [0, 0, 0], pale = color[0] > color[1] ? 1.5 : 1, deep = [color[0] * 0.36 * pale, color[1] * (pale > 1 ? 0.31 : 0.34) * pale, color[2] * (pale > 1 ? 0.22 : 0.27) * pale];
    for (let q = 0; q < 3; q++) D[o + q] = (t[q] * a + deep[q] * sh * (1 - a)) / A; D[o + 3] = A * 255;
  }
  g.putImageData(im, 0, 0); return { c, x0, y0 };
}

/* A length of loose yarn, lit for sixteen directions, laid along any line in short slices. */
const strips = new Map();
function strip(w, color, turn) {
  const key = w.toFixed(2) + color + turn; if (strips.has(key)) return strips.get(key);
  const P = Math.max(8, Math.round((TAU / 2.1) * w * 0.52 * 4)), h = Math.ceil(w * 1.5), c = canvas(P + 4, h), g = c.getContext("2d"), im = g.createImageData(P + 4, h), a = (turn / 16) * TAU, cos = Math.cos(a), sin = Math.sin(a), l1 = (TAU / 2.1) * 4 / P;
  for (let j = 0; j < h; j++) for (let i = 0; i < P + 4; i++) { const u = (j + 0.5 - h / 2) / (w / 2), al = clamp((1 - Math.abs(u)) * w * 0.55 + 0.5 + (noise((i % P) * 0.5, j * 0.8) - 0.5) * 0.5), t = tone(color, strand(clamp(Math.abs(u)) * Math.sign(u), (i % P) * l1, cos, sin, 0.4) * 1.02), o = (j * (P + 4) + i) * 4; im.data[o] = t[0]; im.data[o + 1] = t[1]; im.data[o + 2] = t[2]; im.data[o + 3] = al * 255; }
  g.putImageData(im, 0, 0); const s = { c, P, h }; strips.set(key, s); return s;
}
/* pts in the context's units; w the yarn's width in them; k device px to a unit */
function yarn(g, pts, w, color, k, from = 0) {
  const step = Math.max(1.2, w * 0.16), base = g.getTransform(); let left = 0, run = from;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay); if (!d) continue; const cos = (bx - ax) / d, sin = (by - ay) / d, turn = ((Math.round((Math.atan2(sin, cos) / TAU) * 16) % 16) + 16) % 16, s = strip(w * k, color, turn);
    let at = left; for (; at < d; at += step) { g.setTransform(base); g.transform(cos, sin, -sin, cos, ax + cos * at, ay + sin * at); const sx = ((run + at) * k) % s.P; g.drawImage(s.c, sx, 0, step * k + 2, s.h, 0, -s.h / k / 2, step + 2 / k, s.h / k); }
    left = at - d; run += d;
  }
  g.setTransform(base); return run;
}
const curve = (P, n = 24) => { /* a smooth line through points */ const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); } } return out; };
const trace = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
/* a soft dark line or shape under something, thrown to the lower right; off-canvas drawing with a shadow blurs everywhere */
function cast(g, draw, k, dx, dy, blur, alpha) { const far = 20000, m = g.getTransform(), flip = m.a === 0; g.save(); g.shadowColor = `rgba(${document.documentElement.dataset.theme === "dark" ? "0,0,0" : "18,12,5"},${alpha})`; g.shadowBlur = blur * k; g.shadowOffsetX = (flip ? dy : dx) * k + far; g.shadowOffsetY = (flip ? dx : dy) * k; g.setTransform(m.a, m.b, m.c, m.d, m.e - far, m.f); g.fillStyle = g.strokeStyle = "#000"; draw(g); g.restore(); }

return { rng, noise, canvas, stitch, strip, tone, yarn, curve, trace, cast, PALETTE, PER, TAU, strips };
})();

/* ======== PAGE ======== */
(() => {
const { clamp, span, lerp } = Board, { rng, canvas, stitch, strip, tone, yarn, curve, trace, cast, noise, PALETTE, PER, TAU } = Wool;
const $ = (s, el = document) => el.querySelector(s);
/* His public year, as github.com/users/3ixas/contributions gave it on 17 December 2026: the first day, each day's count, and
   GitHub's own level for it. The site's own query gives the same three things. */
const START = "2025-12-14", COUNTS = "0 0 2 5 0 6 0 0 0 0 0 0 0 0 0 2 1 1 1 0 3 0 3 10 16 10 32 2 0 0 0 0 0 0 4 7 11 4 4 3 7 4 4 3 3 0 2 0 8 0 5 0 0 6 0 0 0 5 4 2 8 5 0 2 6 9 0 9 0 0 0 1 18 28 5 0 0 1 18 3 7 0 1 2 12 7 0 6 2 0 2 3 8 0 27 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 5 0 46 2 13 0 6 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 17 1 3 0 0 0 0 0 0 0 8 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 13 43 8 42 73 0 10 29 4 21 5 2 27 3 2 0 8 0 0 0 0 3 16 0 40 21 4 11 11 2 5 1 2 0 0 8 22 3 0 0 0 0 0 0 0 0 0 0 54 30 0 0 0 2 0 2 27 6 20 28 14 30 5 31 12 40 21 6 1 6 4 20 73 28 40 72 96 21 3 16 54 22 8 47 7 32 17 6 14 6 37 31 33 22 23 6 29 0 14 2 0 22 24 113 7 6 2 37 20 10 6 26 31 23 57 20 5 14 21 20 32 53 14 16 33 23 17 6 45 43 119 51 33 21 20 58 16 11 25 25 14 39 1".split(" ").map(Number), LEVELS = "001101000000000111101011112100000011111111111010101001000111110111010001111001111011110110111010000000000000001000000000010211011100000000000000000011100000001000000000000000000000000000001000000000001000000001000000000000000112123011111111101000011021111111100111000000000022000101111112121211111131234111211212111122211110110114111211112121111122112111224221121111121";
const N = COUNTS.length, WEEKS = Math.ceil(N / 7), LASTROW = N - (WEEKS - 1) * 7, TOTAL = COUNTS.reduce((a, b) => a + b, 0), SUMS = []; COUNTS.reduce((a, b, i) => (SUMS[i] = a + b), 0);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = (i) => new Date(Date.parse(START + "T00:00:00Z") + i * 864e5), dated = (i, short) => { const d = day(i), m = MONTHS[d.getUTCMonth()]; return `${d.getUTCDate()} ${short ? m.slice(0, 3) : m} ${d.getUTCFullYear()}`; };
const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/* As github-year.tsx sets them: one at the week a month starts, left out where the next leaves it no room. */
const LABELS = (() => { const L = []; let was = -1; for (let i = 0; i < N; i++) { const m = day(i).getUTCMonth(); if (m !== was) L.push({ col: Math.floor(i / 7), text: MONTHS[m].slice(0, 3) }); was = m; } return L.filter((l, i) => l.col + 2 <= (L[i + 1]?.col ?? WEEKS)); })();

const year = {
  init(el) {
    el.innerHTML = `<div class="sf"><div class="sf__frame frame">
      <div class="sf__words"><h3 class="k">GitHub, the past year</h3><p class="sf__total"><span class="sr-only">${grouped(TOTAL)} contributions in the past year</span><span aria-hidden="true"><b>${grouped(TOTAL)}</b> contributions in the past year</span></p></div>
      <div class="sf__now"><p class="quiet"><span>What I’m building now</span><span>Live from GitHub</span></p><a class="pen" href="https://github.com/3ixas/ekit" target="_blank" rel="noopener noreferrer">ekit <span aria-hidden="true">↗︎</span><span class="sr-only"> opens GitHub in a new tab</span></a><p class="sf__about">Elias’s personal agent skills and shared instructions for Codex, Claude Code and OpenCode.</p></div></div>
      <div class="sf__ground"><div class="sf__day" aria-hidden="true"><div><canvas></canvas><b></b><span></span></div></div><canvas class="sf__cloth" aria-hidden="true"></canvas><div class="sf__months" aria-hidden="true">${LABELS.map((l) => `<span>${l.text}</span>`).join("")}</div>
        <div class="sf__hit" role="slider" tabindex="0" aria-label="GitHub contributions over the past year: ${grouped(TOTAL)}." aria-valuemin="1" aria-valuemax="${N}"></div>
        <canvas class="sf__yarn" aria-hidden="true"></canvas><div class="sf__ball" aria-hidden="true"><canvas class="sf__under"></canvas><canvas class="sf__wool"></canvas><i></i></div><canvas class="sf__pins" aria-hidden="true"></canvas><canvas class="sf__lift" aria-hidden="true"></canvas></div></div>`;
    this.el = el; for (const k of ["cloth", "yarn", "pins", "lift", "ball", "under", "wool", "ground", "hit", "day"]) this[k] = $(".sf__" + k, el);
    this.count = $(".sf__total b", el); this.num = $(".sf__day b", el); this.date = $(".sf__day span", el); this.swatch = $(".sf__day canvas", el); this.labels = [...el.querySelectorAll(".sf__months span")]; this.chosen = -1; this.shown = -1; this.top = 0;
    this.hands();
  },
  /* ---- the line it lies along: the middle's drift across, how far it is off the ground, and the way it leans ---- */
  mid(s) { const x = s / (this.b * WEEKS); return this.b * (this.wide ? 1 : 0.55) * (0.34 * Math.sin(x * 7.4 + 0.5) + 0.13 * Math.sin(x * 15 + 2)) - this.rise(s) * (this.wide ? 0.5 : 0.25); },
  rise(s) { const x = s / (this.b * WEEKS), hump = (c, w) => Math.exp(-(((x - c) / w) ** 2)); return this.b * (0.6 * hump(0.265, 0.062) + 0.5 * hump(0.7, 0.075)); },
  lean(s) { return (this.mid(s + 2) - this.mid(s - 2)) / 4; },
  at(s, t) { const k = this.lean(s); return [s - t * k, this.mid(s) + t]; },
  /* t of a stitch column's middle; blocks stand a hair apart and the outermost stitches roll under */
  col(q) { const d = Math.floor(q / PER), i = q % PER, t = ((d - 3) + ((i + 0.5) / PER - 0.5) * 0.93) * this.b, e = Math.abs(t) / (3.5 * this.b); return e > 0.94 ? t * (1 - (e - 0.94) * 0.55) : t; },
  row(r) { const w = Math.floor(r / PER); return (w + 0.5 + (((r % PER) + 0.02) / PER - 0.5) * 0.93) * this.b; },
  /* Draw a day's nine stitches, the same nine each time; grow them about their middle for the lifted one. */
  block(g, w, d, k, part) {
    const i = w * 7 + d, set = this.set[LEVELS[i]]; for (let r = w * PER; r < (w + 1) * PER; r++) { if (part != null && r !== part) continue; for (let q = d * PER; q < (d + 1) * PER; q++) {
      const R = rng(r * 211 + q * 7 + 3), [x, y] = this.at(this.row(r), this.col(q)), s = set[(R() * set.length) | 0], m = g.getTransform(), j = this.b * 0.018;
      g.translate(x + (R() - 0.5) * j, y + (R() - 0.5) * j); g.rotate(Math.atan(this.lean(x)) + (R() - 0.5) * 0.1); const z = 0.97 + R() * 0.08, edge = q === 0 || q === 7 * PER - 1 ? 0.84 : 1; g.scale(z, z * edge); g.drawImage(s.c, -s.x0 / k, -s.y0 / k, s.c.width / k, s.c.height / k); g.setTransform(m);
    } }
  },
  view(c, g, k, ox, oy) { this.wide ? g.setTransform(k, 0, 0, k, ox * k, oy * k) : g.setTransform(0, k, k, 0, oy * k, ox * k); },
  size(c, w, h, k) { if (!this.wide) [w, h] = [h, w]; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); c.style.width = w + "px"; c.style.height = h + "px"; return c.getContext("2d"); },
  put(el, s, t, more = "") { el.style.transform = this.wide ? `translate3d(${s.toFixed(2)}px,${t.toFixed(2)}px,0)${more}` : `translate3d(${t.toFixed(2)}px,${s.toFixed(2)}px,0)${more}`; },
  measure(el, env) {
    const wide = env.vw >= 1025, vw = env.vw, b = wide ? Math.min(27, vw / 65.4) : Math.min(44, (vw - 180) / 7), dark = document.documentElement.dataset.theme === "dark", k = Math.min(wide ? 2 : 2.5, Math.max(1.5, devicePixelRatio || 1));
    this.wide = wide; this.env = env; this.room = env.reduced || !wide ? 0 : Math.round(env.vh * 1.25);
    el.classList.toggle("is-down", !wide); el.style.setProperty("--b", b + "px"); el.style.setProperty("--room", this.room + "px"); el.style.setProperty("--run", WEEKS * b + "px");
    const key = [wide, b.toFixed(2), dark, k].join(); if (key !== this.key) { this.key = key; this.b = b; this.k = k; this.dark = dark; this.paint(); }
    const r = this.ground.getBoundingClientRect(), at = el.getBoundingClientRect(); this.groundAt = r.top - at.top; this.left = r.left; this.shown = -1; this.pinsAt = null;
  },
  /* ---- once: the cloth, the ball, the needles ---- */
  paint() {
    const { b, k } = this, pal = PALETTE[this.dark ? "dark" : "light"], W = b / PER; Wool.strips.clear(); this.pal = pal;
    this.set = pal.map((c, l) => Array.from({ length: 8 }, (_, i) => stitch(W * k, W * k, c, l * 31 + i + 1)));
    const OX = (this.ox = 3.4 * b), OY = (this.oy = 6 * b), cw = OX + (WEEKS + 1.6) * b, ch = 12.4 * b, g = this.size(this.cloth, cw, ch, k); this.cw = cw; this.ch = ch; this.view(this.cloth, g, k, OX, OY); this.put(this.cloth, -OX, -OY);
    const R = rng(77), end = (d) => (d < LASTROW ? WEEKS : WEEKS - 1) * b;
    /* ground yarn under the stitches, so a gap is deep wool */
    for (let w = 0; w < WEEKS; w++) for (let d = 0; d < 7; d++) { const i = w * 7 + d; if (i >= N) continue; const c = pal[LEVELS[i]], e = 0.1 * b; g.fillStyle = `rgb(${c.map((v, n) => (v * [0.46, 0.45, 0.4][n] * (c[0] > c[1] ? 1.3 : 1)) | 0)})`; const P = [[w * b - 0.5, (d - 3.5) * b - 0.5], [(w + 1) * b + 0.5, (d - 3.5) * b - 0.5], [(w + 1) * b + 0.5, (d - 2.5) * b + 0.5], [w * b - 0.5, (d - 2.5) * b + 0.5]].map(([s, t]) => this.at(w === WEEKS - 1 || (w === WEEKS - 2 && d >= LASTROW) ? Math.min(s, end(d) - e) : s, Math.max(-3.5 * b + e, Math.min(3.5 * b - e, t)))); trace(g, P); g.fill(); }
    for (let r = 0; r < WEEKS * PER; r++) { const w = Math.floor(r / PER); for (let d = 0; d < 7; d++) if (w * 7 + d < N) this.block(g, w, d, k, r); }
    g.globalCompositeOperation = "source-atop"; g.lineCap = "round";
    /* each day stands up a little from the next: a soft valley round it, lit on its far lip */
    const along = (t, off = 0) => { const P = []; for (let s = 0; s <= WEEKS * b; s += b / 2) P.push(this.at(s, t).map((v, i) => v + (i ? off : 0))); return P; };
    for (let d = 1; d < 7; d++) { trace(g, along((d - 3.5) * b)); g.strokeStyle = "rgba(24,16,6,.13)"; g.lineWidth = b * 0.13; g.stroke(); g.strokeStyle = "rgba(24,16,6,.1)"; g.lineWidth = b * 0.06; g.stroke(); trace(g, along((d - 3.5) * b, b * 0.09)); g.strokeStyle = "rgba(255,252,240,.13)"; g.lineWidth = b * 0.07; g.stroke(); }
    for (let w = 1; w < WEEKS; w++) { const A = this.at(w * b - b * 0.03, -3.5 * b), B = this.at(w * b - b * 0.03, 3.5 * b); trace(g, [A, B]); g.strokeStyle = "rgba(24,16,6,.12)"; g.lineWidth = b * 0.13; g.stroke(); g.strokeStyle = "rgba(24,16,6,.1)"; g.lineWidth = b * 0.06; g.stroke(); trace(g, [A, B].map(([x, y]) => [x + b * 0.09, y])); g.strokeStyle = "rgba(255,252,240,.11)"; g.lineWidth = b * 0.07; g.stroke(); }
    /* the edges roll away: the near edge catches light, the far one turns into shade */
    for (const [o, w, a] of [[0, 0.5, 0.1], [0, 0.3, 0.14], [0, 0.14, 0.2]]) { trace(g, along(3.42 * b)); g.strokeStyle = `rgba(22,15,6,${a})`; g.lineWidth = b * w; g.stroke(); }
    trace(g, along(-3.4 * b)); g.strokeStyle = "rgba(22,15,6,.16)"; g.lineWidth = b * 0.14; g.stroke(); trace(g, along(-3.16 * b)); g.strokeStyle = "rgba(255,252,240,.16)"; g.lineWidth = b * 0.2; g.stroke();
    /* the two rises: light on the side that faces it, shade going down the other */
    const q = g.createLinearGradient(0, 0, WEEKS * b, 0), hi = g.createLinearGradient(0, 0, WEEKS * b, 0); for (let i = 0; i <= 160; i++) { const s = (i / 160) * WEEKS * b, v = (this.rise(s + 3) - this.rise(s - 3)) / 6; q.addColorStop(i / 160, `rgba(26,17,6,${clamp(-v * 1.1).toFixed(3)})`); hi.addColorStop(i / 160, `rgba(255,246,214,${clamp(v * 0.5).toFixed(3)})`); }
    for (const f of [q, hi]) { g.fillStyle = f; g.fillRect(-b, -6 * b, (WEEKS + 2) * b, 12 * b); }
    g.globalCompositeOperation = "source-over";
    /* loose hairs: a bloom along the edges, and a few lying across the face */
    for (let i = 0; i < 1500; i++) { const edge = i < 900, s = R() * (WEEKS - 1) * b, side = R() < 0.5 ? -1 : 1, t = edge ? side * 3.36 * b : (R() * 2 - 1) * 3.3 * b, [x, y] = this.at(s, t), d = Math.max(0, Math.min(6, Math.floor(t / b + 3.5))), c = pal[LEVELS[Math.floor(s / b) * 7 + d]], a = edge ? (side * Math.PI) / 2 + (R() - 0.5) * 2 : R() * TAU, L = b * (0.07 + R() * 0.13); g.strokeStyle = `rgba(${tone(c, edge ? 1.02 : 1.25).map((v) => v | 0)},${(edge ? 0.5 : 0.3) * (0.5 + R() * 0.5)})`; g.lineWidth = b * 0.026; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6, x + Math.cos(a + 0.9) * L, y + Math.sin(a + 0.9) * L); g.stroke(); }
    this.fringe(g, R);
    /* what it throws on the ground, furthest where it is lifted, and none where it lies flat but the line of contact */
    g.globalCompositeOperation = "destination-over";
    const shape = (up) => (c) => { const P = along(-3.3 * b), Q = []; for (let s = WEEKS * b; s >= 0; s -= b / 2) { const [x, y] = this.at(s, 3.36 * b); Q.push([x + this.rise(s) * up * 0.4, y + this.rise(s) * up]); } trace(c, [...P, ...Q]); c.fill(); };
    cast(g, shape(0.5), k, b * 0.05, b * 0.08, b * 0.1, this.dark ? 0.9 : 0.5); cast(g, shape(1), k, b * 0.2, b * 0.26, b * 0.42, this.dark ? 0.8 : 0.28); cast(g, shape(1.3), k, b * 0.45, b * 0.62, b * 1.3, this.dark ? 0.7 : 0.17);
    g.globalCompositeOperation = "source-over";
    this.months(); this.needles(); this.windBall();
    /* every strand the needles and the lead will ask for, made now so that no scroll waits for one */
    for (let t = 0; t < 16; t++) { for (const c of pal) strip(W * 0.62 * k, c, t); strip(b * 0.185 * k, this.yarnColor, t); }
    this.hitPad = b * 0.6; Object.assign(this.hit.style, this.wide ? { left: "0px", top: -3.5 * b - this.hitPad + "px", width: WEEKS * b + "px", height: 7 * b + 2 * this.hitPad + "px" } : { top: "0px", left: -3.5 * b - this.hitPad + "px", height: WEEKS * b + "px", width: 7 * b + 2 * this.hitPad + "px" });
  },
  fringe(g, R) {
    const { b, k, pal } = this, w = b * 0.165, n = 14, cream = pal[0]; const strands = [];
    for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * (6.75 * b / n), drift = (R() - 0.5) * 0.5; for (const j of [-1, 1, 0]) { const L = b * (2.15 + R() * 0.4), P = [[0.02 * b, t + j * w * 0.4], [-0.34 * b, t + j * w * 0.35], [-0.8 * b, t + j * w * 0.95 + drift * b * 0.1], [-1.4 * b, t + j * w * 1.15 + drift * b * 0.3 + (R() - 0.5) * b * 0.12], [-L, t + j * w * (1.2 + R()) + drift * b * 0.62 + (R() - 0.5) * b * 0.22]].map(([s, u]) => [s, u + this.mid(0)]); strands.push(curve(P, 10)); } }
    g.lineCap = "round"; g.lineJoin = "round"; const stroke = (c) => { for (const P of strands) { trace(c, P); c.lineWidth = w; c.stroke(); } };
    cast(g, stroke, k, b * 0.03, b * 0.05, b * 0.08, this.dark ? 0.9 : 0.5); cast(g, stroke, k, b * 0.1, b * 0.14, b * 0.3, this.dark ? 0.6 : 0.2);
    strands.forEach((P, i) => { trace(g, P); g.strokeStyle = `rgba(${cream.map((v) => (v * 0.3) | 0)},.5)`; g.lineWidth = w * 1.2; g.stroke(); yarn(g, P, w, cream, k, i * 7.3); const e = P.at(-1); g.lineWidth = b * 0.028; for (let h = 0; h < 5; h++) { const a = Math.PI + (R() - 0.5) * 1.3, l = b * (0.08 + R() * 0.12); g.strokeStyle = `rgba(${tone(cream, 1).map((v) => v | 0)},.8)`; g.beginPath(); g.moveTo(e[0], e[1] + (R() - 0.5) * w * 0.7); g.lineTo(e[0] + Math.cos(a) * l, e[1] + Math.sin(a) * l); g.stroke(); } });
    for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * (6.75 * b / n) + this.mid(0); for (const x of [-0.42, -0.31]) { const P = curve([[(x + 0.07) * b, t - w * 1.12], [x * b, t - w * 0.5], [(x - 0.035) * b, t + w * 0.3], [(x + 0.04) * b, t + w * 1.12]], 5); trace(g, P); g.strokeStyle = `rgba(${cream.map((v) => (v * 0.28) | 0)},.55)`; g.lineWidth = w * 1.35; g.stroke(); yarn(g, P, w * 1.02, cream, k, i * 5); } }
    /* the cast-on edge: a chain, each link laid over the last */
    for (let t = -3.42 * b; t < 3.36 * b; t += b * 0.235) { const P = curve([[-0.1 * b, t - b * 0.02], [0.02 * b, t + b * 0.06], [0.03 * b, t + b * 0.2], [-0.1 * b, t + b * 0.3]].map(([s, u]) => [s, u + this.mid(0)]), 5); trace(g, P); g.strokeStyle = `rgba(${cream.map((v) => (v * 0.3) | 0)},.5)`; g.lineWidth = w * 1.35; g.stroke(); yarn(g, P, w * 0.98, cream, k, t + 99); }
  },
  months() { const { b } = this; this.labels.forEach((el, i) => { const s = LABELS[i].col * b, y = this.mid(s) - 3.5 * b; Object.assign(el.style, this.wide ? { left: s + "px", top: y - 12 + "px" } : { left: y - 10 + "px", top: s + b / 2 + "px" }); }); },
  /* Two turned rosewood needles with a black knob each; worked out like the wool, round and lacquered. Drawn point down. */
  needles() { this.needle = [1, -1].map((up) => this.turn(up)); this.pinsG = this.size(this.pins, 10 * this.b, 22 * this.b, this.k); },
  turn(up) {
    const { b, k } = this, d = b * 0.4, L = 10.6 * b, w = Math.ceil(b * 1 * k), h = Math.ceil(L * k), c = canvas(w, h), g = c.getContext("2d"), im = g.createImageData(w, h), D = im.data, knob = b * 0.42, dim = this.dark ? 0.86 : 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + 0.5) / k - b / 2, y = (j + 0.5) / k, o = (j * w + i) * 4; let col, a, kd = Math.hypot(x, y - knob);
      const tip = (L - y) / (1.9 * b), rad = (d / 2) * (tip < 1 ? Math.pow(Math.max(0, Math.sin(clamp(tip * 0.94 + 0.06) * Math.PI / 2)), 0.8) : 1);
      if (kd < knob + 0.5 && y < knob * 1.86) { a = clamp((knob - kd) * k + 0.5); const nx = x / knob, ny = (up * (y - knob)) / knob, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = Math.max(0, nx * -0.46 + ny * -0.46 + nz * 0.76), s = Math.pow(Math.max(0, nx * -0.28 + ny * -0.28 + nz * 0.92), 46), rim = Math.pow(1 - nz, 3) * 0.35 * clamp(nx + ny); const v = 18 + 52 * l; col = [v + 190 * s + 90 * rim, v * 0.95 + 186 * s + 86 * rim, v * 0.95 + 180 * s + 84 * rim]; }
      else { a = clamp((rad - Math.abs(x)) * k + 0.5); if (a <= 0 || y < knob) continue; const u = clamp(Math.abs(x) / Math.max(0.1, rad)) * Math.sign(x), nz = Math.sqrt(1 - u * u), l = Math.max(0, u * -0.62 + nz * 0.78), s = Math.pow(Math.max(0, u * -0.36 + nz * 0.93), 60), grain = noise(x * 2.6 + Math.sin(y * 0.02) * 2, y * 0.035) * 0.6 + noise(x * 8, y * 0.11) * 0.4, v = (0.3 + 0.82 * l) * (0.62 + grain * 0.72), collar = y < knob * 2.1 ? 0.62 : 1; col = [158 * v * collar + 78 * s, 95 * v * collar + 70 * s, 62 * v * collar + 60 * s]; }
      for (let q = 0; q < 3; q++) D[o + q] = col[q] * dim; D[o + 3] = a * 255;
    }
    g.putImageData(im, 0, 0); return { c, L, w: b, d };
  },
  needleAt(g, s, t, a, up) { const { c, L, w } = this.needle[up ? 1 : 0]; const m = g.getTransform(); g.translate(s, t); g.rotate(a); if (up) g.scale(1, -1); g.drawImage(c, -w / 2, -L, w, L); g.setTransform(m); },
  /* ---- the needles as they stand at X along it: points, the live loops on them, the yarn going off to the ball ---- */
  stand(X, tick) {
    const { b, k, pal } = this, g = this.pinsG, cv = this.pins, W = b / PER, r = this.needle[0].d / 2, wk = Math.min(WEEKS - 1, Math.max(0, Math.ceil(X / b - 0.02) - 1)), m = this.mid(X), lean = Math.atan(this.lean(X));
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); this.view(cv, g, k, 6 * b, 10 * b); this.put(this.pins, X - 6 * b, -10 * b + m); g.rotate(lean);
    const A = { a: -0.035 + tick, s: 0.17 * b, t: 2.75 * b }, B = { a: 0.235 - tick * 0.7, s: -0.14 * b, t: 0.55 * b }, on = (n, t) => n.s + (n.t - t) * Math.tan(n.a) * (n === A ? 1 : 1);
    /* rotate() turns the point's line: at t the needle's middle is at s + (t of the point - t) * tan(a) */
    this.lineA = (t) => X + on(A, t); this.lineB = (t) => X + on(B, t);
    const line = (n, t0, t1) => (c) => { trace(c, [[on(n, t0), t0], [on(n, t1), t1]]); c.lineWidth = r * 1.8; c.lineCap = "round"; c.stroke(); };
    const sa = this.dark ? 0.8 : 1; for (const l of [line(B, 0.9 * b, 10.5 * b), line(A, -7.35 * b, 2.4 * b)]) { cast(g, l, k, b * 0.08, b * 0.1, b * 0.12, 0.42 * sa); cast(g, l, k, b * 0.26, b * 0.34, b * 0.5, 0.2 * sa); }
    const loops = (n, from, to, week, edge) => { for (let q = from; q < to; q++) { const d = Math.floor(q / PER), i = Math.max(0, Math.min(N - 1, week * 7 + d)), c = pal[LEVELS[i]], t = this.col(q), s = on(n, t), wob = Math.sin(q * 5.3) * W * 0.06, P = curve([[Math.min(edge, s - r * 1.5), t + W * 0.2], [s - r * 1.15, t + W * 0.14 + wob], [s - r * 0.1, t - W * 0.08], [s + r * 1.02, t - W * 0.16 + wob], [s + r * 1.2, t - W * 0.02]], 5); trace(g, P); g.strokeStyle = "rgba(20,12,4,.5)"; g.lineCap = "butt"; g.lineWidth = W * 0.8; g.stroke(); yarn(g, P, W * 0.62, c, k, q * 3.1); } };
    this.needleAt(g, B.s, B.t, B.a, true); loops(B, LASTROW * PER, 7 * PER, Math.max(0, wk - 1), -b - W * 0.5);
    this.needleAt(g, A.s, A.t, A.a, false); loops(A, 0, LASTROW * PER, wk, -W * 0.4);
    this.from = [X + on(A, 1.62 * b) + r, m + 1.62 * b];
  },
  windBall() {
    const { b, k, pal } = this, r = (this.r = 2.75 * b), w = b * 0.2, c = pal[Math.max(1, +LEVELS[N - 1])], S = 2 * r + b, g = this.size(this.wool, S, S, k), R = rng(31); this.ballS = S; this.yarnColor = c; this.view(this.wool, g, k, S / 2, S / 2);
    g.save(); g.beginPath(); g.arc(0, 0, r - w * 0.1, 0, TAU); g.clip(); g.fillStyle = `rgb(${c.map((v) => (v * 0.42) | 0)})`; g.fill();
    const unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); }, cross = (a, e) => [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]];
    for (let n = 0; n < 17; n++) { /* a turn of winding: strands side by side round one axis, then the ball is turned and wound again */
      const ang = n * 2.399 + R() * 0.5, tilt = n < 13 ? 0.15 + R() * 0.75 : [0.3, 0.62, 0.2, 0.48][n - 13], ax = unit([Math.cos(ang), Math.sin(ang), tilt]), u = unit(cross(ax, [0.31, 0.2, 0.93])), v = cross(ax, u), wide = n < 13 ? 11 : 8, off = (R() - 0.5) * 0.7;
      for (let j = 0; j < wide; j++) { const f = off + (j - wide / 2) * (w / r) * 1.02 + (R() - 0.5) * 0.02, P = []; const flush = () => { if (P.length > 3) { trace(g, P); g.strokeStyle = `rgba(${c.map((x) => (x * 0.16) | 0)},.42)`; g.lineWidth = w * 1.42; g.stroke(); yarn(g, P, w, c, k, j * 9 + n * 4); } P.length = 0; };
        for (let a = 0; a <= 72; a++) { const th = (a / 72) * TAU + 0.4, p = [0, 1, 2].map((q) => ax[q] * Math.sin(f) + Math.cos(f) * (u[q] * Math.cos(th) + v[q] * Math.sin(th))); if (p[2] > -0.04) P.push([p[0] * (r - w * 0.4), p[1] * (r - w * 0.4)]); else flush(); } flush(); } }
    g.restore(); g.strokeStyle = `rgba(${tone(c, 0.8).map((v) => v | 0)},.75)`; g.lineWidth = w * 0.4; g.beginPath(); g.arc(0, 0, r - w * 0.26, 0, TAU); g.stroke(); for (let i = 0; i < 260; i++) { const a = R() * TAU, L = b * (0.1 + R() * 0.22), x = Math.cos(a) * r * 0.97, y = Math.sin(a) * r * 0.97, e = a + (R() - 0.5) * 2; g.strokeStyle = `rgba(${tone(c, 0.95).map((v) => v | 0)},.5)`; g.lineWidth = b * 0.026; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(e) * L * 0.6, y + Math.sin(e) * L * 0.6, x + Math.cos(e + 0.8) * L, y + Math.sin(e + 0.8) * L); g.stroke(); }
    const U = 2 * r + 5 * b, h = this.size(this.under, U, U, k); this.view(this.under, h, k, U / 2, U / 2); const disc = (f) => (q) => { q.beginPath(); q.arc(0, 0, r * f, 0, TAU); q.fill(); }, dk = this.dark ? 1.6 : 1; cast(h, disc(0.9), k, b * 0.42, b * 0.5, b * 0.35, Math.min(0.9, 0.42 * dk)); cast(h, disc(0.96), k, b * 0.8, b * 1, b * 1.1, Math.min(0.8, 0.24 * dk)); h.globalCompositeOperation = "destination-over"; 
    Object.assign(this.wool.style, { left: -S / 2 + "px", top: -S / 2 + "px" }); Object.assign(this.under.style, { left: -U / 2 + "px", top: -U / 2 + "px" }); this.ball.style.setProperty("--r", r - w * 0.15 + "px");
    if (this.wide) { const yw = (this.yw = WEEKS * b + 9 * b), yh = (this.yh = 9 * b); this.yarnG = this.size(this.yarn, yw, yh, k); this.put(this.yarn, 0, -2 * b); } else { this.yw = 8 * b; this.yh = 10 * b; this.yarnG = this.size(this.yarn, this.yw, this.yh, k); this.drawnYarn = false; }
  },
  /* The yarn lies slack along the ground from the last stitch to the ball, and is taken up as the year is knitted. */
  lead(X, ball, scale) {
    const { b, k } = this, g = this.yarnG, w = b * 0.185, ox = this.wide ? 0 : -X + b, oy = this.wide ? 2 * b : 5 * b;
    if (!this.wide) { this.put(this.yarn, X - b, -5 * b); if (this.drawnYarn === true) return; this.drawnYarn = true; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.yarn.width, this.yarn.height); this.view(this.yarn, g, k, ox, oy);
    const [x, y] = this.from, e = [ball[0] - this.r * 0.5, ball[1] + this.r * 0.58], D = e[0] - x, sl = clamp((D - 4.5 * b) / (9 * b));
    const P = curve([[x, y], [x + Math.min(0.9 * b, D * 0.14), y + 0.9 * b], [x + D * 0.34, lerp(3.2, 4.5, sl) * b], [x + D * 0.56, lerp(3.95, 3.1, sl) * b], [x + D * lerp(0.76, 0.8, sl), lerp(3.85, 4.7, sl) * b], e], 26), stroke = (c) => { trace(c, P); c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); };
    cast(g, stroke, k, b * 0.05, b * 0.07, b * 0.07, this.dark ? 0.8 : 0.45); cast(g, stroke, k, b * 0.1, b * 0.15, b * 0.28, this.dark ? 0.6 : 0.2); yarn(g, P, w, this.yarnColor, k);
  },
  frame(top, env) {
    const { b, wide } = this, full = WEEKS * b; let p, X;
    if (wide) { p = env.reduced ? 1 : clamp((env.vh * 0.16 - top) / (env.vh * 0.16 + this.room * 0.94)); X = lerp(1.2 * b, full, p); } else { X = env.reduced ? full : Math.max(0.6 * b, Math.min(full, env.vh * 0.64 - top - this.groundAt)); p = X / full; }
    this.X = X; const done = X >= full - 0.5, rows = (X / b) * PER, tick = done || env.reduced ? 0 : Math.sin(rows * Math.PI * 0.5) * 0.03 * clamp((full - X) / (2 * b));
    /* (on its way up the window it is redrawn though nothing has moved, so the first stitch never waits for the drawing) */
    if (this.pinsAt !== X || (wide && p === 0 && top < env.vh * 1.4)) { this.pinsAt = X;
      this.stand(X, tick);
      /* uncover the cloth up to the needles: past the last row nothing is drawn, so its own stitches are the edge */
      const step = (LASTROW - 3.5) * b, pt = (s, t) => (wide ? `${(s + this.ox).toFixed(1)}px ${(t + this.oy + this.mid(X)).toFixed(1)}px` : `${(t + this.oy + this.mid(X)).toFixed(1)}px ${(s + this.ox).toFixed(1)}px`), cut = (s, t) => s + (done ? 0.06 * b : 0);
      this.cloth.style.clipPath = `polygon(${[pt(-this.ox, -6.5 * b), pt(cut(this.lineA(-4 * b)), -6.5 * b), pt(cut(this.lineA(-4 * b)), -4 * b), pt(cut(this.lineA(step)), step), pt(this.lineB(step) - (done ? 0 : 0.1 * b), step), pt(cut(this.lineB(4 * b)), 4 * b), pt(cut(this.lineB(4 * b)), 7 * b), pt(-this.ox, 7 * b)].join()})`;
      const scale = 1 + 0.2 * (1 - p), ball = wide ? [full + 6.1 * b, 1.5 * b] : [X + 5.6 * b, 1.3 * b]; this.put(this.ball, ball[0], ball[1], ` scale(${scale.toFixed(3)})`); this.wool.style.transform = `rotate(${((1 - p) * (wide ? 200 : 900)).toFixed(1)}deg)`; this.lead(X, ball, scale);
      this.labels.forEach((el, i) => { el.style.opacity = clamp((X - LABELS[i].col * b) / b - 0.6).toFixed(2); });
      this.day.style.opacity = wide ? "" : clamp((env.vh * 0.64 - 0.28 * env.vh + 24 - Math.max(0, top + this.groundAt - env.vh * 0.28) - 235) / 60).toFixed(2);
    }
    const now = done ? N - 1 : Math.max(0, Math.min(N - 1, Math.floor((X / b) * 7) - 1)); if (this.now !== now) { this.now = now; this.count.textContent = grouped(SUMS[now]); }
    if (this.chosen > now) this.choose(-1); this.say();
  },
  /* ---- one day: its stitches come up off the cloth, and the words say which it is ---- */
  say() {
    const i = this.chosen >= 0 ? this.chosen : this.now; if (i === this.shown) return; this.shown = i; const short = !this.wide;
    this.num.textContent = grouped(COUNTS[i]); this.date.textContent = dated(i, short); this.hit.setAttribute("aria-valuenow", i + 1); this.hit.setAttribute("aria-valuetext", `${dated(i)}: ${grouped(COUNTS[i])}`);
    /* the same day's wool, large enough to see the stitches */
    const lv = LEVELS[i]; if (this.swatchOf !== lv + this.key) { this.swatchOf = lv + this.key; const c = this.swatch, B = short ? 48 : 62, k = this.k, W = B / PER, pad = 12; c.width = c.height = (B + pad * 2) * k; c.style.width = c.style.height = B + pad * 2 + "px"; const g = c.getContext("2d"); const set = (this.big ||= {})[lv + this.key] ||= Array.from({ length: 5 }, (_, n) => stitch(W * k, W * k, this.pal[lv], 400 + n + lv * 9)); short ? g.setTransform(0, k, k, 0, pad * k, pad * k) : g.setTransform(k, 0, 0, k, pad * k, pad * k); cast(g, (q) => q.fillRect(2, 2, B - 4, B - 4), k, 1.5, 2, 3, 0.45); cast(g, (q) => q.fillRect(2, 2, B - 4, B - 4), k, 3, 4, 9, 0.2); g.fillStyle = `rgb(${this.pal[lv].map((v) => (v * 0.44) | 0)})`; g.fillRect(1.5, 1.5, B - 3, B - 3); const R = rng(9); for (let r = 0; r < PER; r++) for (let q = 0; q < PER; q++) { const s = set[(r * 2 + q * 3) % 5], m = g.getTransform(); g.translate((r + 0.06) * W, (q + 0.5) * W); g.rotate((R() - 0.5) * 0.08); g.drawImage(s.c, -s.x0 / k, -s.y0 / k, s.c.width / k, s.c.height / k); g.setTransform(m); } }
  },
  choose(i, key) {
    i = Math.min(i, this.now); if (i === this.chosen && !!key === !!this.ring) return; this.ring = !!key; this.chosen = i; this.say(); const L = this.lift; if (i < 0) { L.style.visibility = "hidden"; return; }
    const { b, k } = this, w = Math.floor(i / 7), d = i % 7, z = 1.42, S = 2.8 * b, g = this.size(L, S, S, k), [x, y] = this.at((w + 0.5) * b, (d - 3) * b), a = Math.atan(this.lean(x)), box = (c) => { c.save(); c.rotate(a); c.beginPath(); c.roundRect(-0.47 * b * z, -0.47 * b * z, 0.94 * b * z, 0.94 * b * z, b * 0.12); c.fill(); c.restore(); };
    this.view(L, g, k, S / 2, S / 2); if (key) { g.save(); g.rotate(a); g.beginPath(); g.roundRect(-0.56 * b * z, -0.56 * b * z, 1.12 * b * z, 1.12 * b * z, b * 0.2); g.strokeStyle = this.dark ? "#8c9eff" : "#2443d6"; g.lineWidth = 2.5; g.stroke(); g.restore(); } cast(g, box, k, b * 0.1, b * 0.14, b * 0.16, 0.6); cast(g, box, k, b * 0.24, b * 0.34, b * 0.5, 0.42); g.fillStyle = `rgb(${this.pal[LEVELS[i]].map((v) => (v * 0.44) | 0)})`; box(g); g.scale(z, z); g.translate(-x, -y); this.block(g, w, d, k * 1);
    this.put(L, x - S / 2 - b * 0.08, y - S / 2 - b * 0.12); L.style.visibility = "visible";
    if (!this.env.reduced) L.animate([{ scale: 0.72 }, { scale: 1.05, offset: 0.6 }, { scale: 1 }], { duration: 200, easing: "cubic-bezier(.22,1,.36,1)" });
  },
  hands() {
    const hit = this.hit, find = (e) => { const r = this.ground.getBoundingClientRect(), { b } = this, px = e.clientX - r.left, py = e.clientY - r.top; let s = this.wide ? px : py, t = (this.wide ? py : px) - this.mid(this.wide ? px : py); s += t * this.lean(s); const w = Math.max(0, Math.min(WEEKS - 1, Math.floor(s / b))), d = Math.max(0, Math.min(6, Math.floor(t / b + 3.5))); return Math.max(0, w * 7 + d > this.now ? (s > this.X - b && w * 7 + d - this.now < 8 ? (w * 7 + d - 7 <= this.now && d > this.now % 7 ? w * 7 + d - 7 : this.now) : this.now) : w * 7 + d); };
    hit.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") this.choose(find(e)); });
    hit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !this.kept) this.choose(-1); });
    hit.addEventListener("click", (e) => { this.choose(find(e)); });
    hit.addEventListener("blur", () => { this.kept = false; this.choose(-1); });
    /* A finger: a tap takes the nearest day; held a moment, it can be drawn along the cloth while the page stays still. */
    let timer = 0, held = false, at = null; hit.addEventListener("touchstart", (e) => { if (e.touches.length > 1) return; at = e.touches[0]; held = false; const t = at; timer = setTimeout(() => { held = true; this.choose(find(t)); }, 220); }, { passive: true });
    hit.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (held) { if (e.cancelable) e.preventDefault(); this.choose(find(t)); } else { const dx = Math.abs(t.clientX - at.clientX), dy = Math.abs(t.clientY - at.clientY); if (dx > 8 && dx > dy * 1.2) { clearTimeout(timer); held = true; if (e.cancelable) e.preventDefault(); this.choose(find(t)); } else if (dy > 8) clearTimeout(timer); } }, { passive: false });
    const up = () => { clearTimeout(timer); held = false; }; hit.addEventListener("touchend", up); hit.addEventListener("touchcancel", up); hit.addEventListener("contextmenu", (e) => { if (matchMedia("(pointer: coarse)").matches) e.preventDefault(); });
    hit.addEventListener("focus", () => { if (!hit.matches(":focus-visible")) return; this.kept = true; const r = this.el.getBoundingClientRect(); if (this.wide) { const end = r.bottom - innerHeight; if (end > 2) scrollBy(0, end); } else { const g = this.ground.getBoundingClientRect(), want = g.top + WEEKS * this.b - innerHeight * 0.62; if (want > 0) scrollBy(0, want); } requestAnimationFrame(() => requestAnimationFrame(() => this.choose(N - 1, true))); });
    hit.addEventListener("keydown", (e) => { const week = this.wide ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"], one = this.wide ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"], by = { [week[0]]: -7, [week[1]]: 7, [one[0]]: -1, [one[1]]: 1, Home: -N, End: N, PageUp: -28, PageDown: 28 }[e.key]; if (e.key === "Escape") { this.choose(-1); return; } if (!by || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); const from = this.chosen < 0 ? this.now : this.chosen; this.choose(Math.max(0, Math.min(this.now, Math.abs(by) === 7 && (from + by < 0 || from + by > this.now) ? from : from + by)), true);
      if (!this.wide) { const y = this.ground.getBoundingClientRect().top + (Math.floor(this.chosen / 7) + 0.5) * this.b, lo = innerHeight * 0.25, hi = innerHeight * 0.58; if (y < lo || y > hi) { const keep = this.chosen; scrollBy(0, y - (y < lo ? lo : hi)); this.chosen = keep; } } });
  },
};
Board.section("year", year);
})();
