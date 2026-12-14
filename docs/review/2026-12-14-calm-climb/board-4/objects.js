/* Board 4: the six objects. Every word printed on an object is quoted from the site's content files. */
"use strict";

const W = 700, H = 415;
const r2 = (v) => Math.round(v * 100) / 100;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = (inner, vb = `0 0 ${W} ${H}`) => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
/* Hover light, clipped to the object's own outline. */
const lit = (id, clip) => `<clipPath id="${id}-sil">${clip}</clipPath><circle class="lit" data-lit cx="350" cy="120" r="230" fill="url(#lightspot)" clip-path="url(#${id}-sil)"/>`;
/* Paper: base, grain and fibre, an edge that catches light on top and shows its thickness below. */
function paper(x, y, w, h, fill, extra = "", rx = 0.6) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" filter="url(#grain)" opacity=".55"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" filter="url(#fibre)" opacity=".22"/>
  ${extra}
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".35"/>
  <path d="M${x + 0.6} ${y + h - 0.2}H${x + w - 0.6}" stroke="#000" stroke-opacity=".14" stroke-width=".5"/>`;
}
/* A rubber stamp: a ruled box, its word, inked unevenly. */
function stamp(x, y, word, { ink = "#0d6b45", size = 5.2, rot = -7, pad = 2.4, w } = {}) {
  const width = w ?? word.length * size * 0.56 + pad * 2.4;
  const h = size + pad * 2;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#stampink)" opacity=".95">
    <rect x="${-width / 2}" y="${-h / 2}" width="${width}" height="${h}" rx="1.1" fill="none" stroke="${ink}" stroke-width=".9"/>
    <rect x="${-width / 2 + 1.1}" y="${-h / 2 + 1.1}" width="${width - 2.2}" height="${h - 2.2}" rx=".6" fill="none" stroke="${ink}" stroke-width=".35"/>
    <text x="0" y="${size * 0.36}" text-anchor="middle" font-size="${size}" font-weight="700" letter-spacing=".08em" fill="${ink}" class="svgtext">${esc(word.toUpperCase())}</text>
  </g>`;
}

/* ================================================================ BNP Paribas: the plotter sheet */
const SIM = { paths: "Paths", price: "One price", spread: "10th–90th spread", start: "Today", end: "Horizon", mark: "Illustrative" };
const formatSpread = (spread) => `${(spread * 100).toFixed(1)}%`;
const formatPrice = (change) => { const size = Math.abs(change * 100).toFixed(1); return size === "0.0" ? "level with today" : `${size}% ${change > 0 ? "above" : "below"} today`; };

/* 1,000 paths. The first run is held to the site's readout (1.8% above today, a 10th–90th spread of 86.9%); a run
   again prints whatever its own paths give, in the site's own wording. */
function simulate(seed, hold) {
  const r = rng(seed), N = 1000, S = 56, sig = 0.34;
  const paths = [];
  for (let i = 0; i < N; i++) { let c = 0; const p = [0]; for (let s = 1; s <= S; s++) { c += gauss(r) * sig / Math.sqrt(S) - (sig * sig) / (2 * S); p.push(Math.exp(c) - 1); } paths.push(p); }
  const q = (arr, f) => { const a = [...arr].sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
  let ends = paths.map((p) => p[S]);
  let mean = ends.reduce((a, b) => a + b, 0) / N;
  if (hold) {
    const k = 0.869 / (q(ends, 0.9) - q(ends, 0.1));
    for (const p of paths) for (let s = 0; s <= S; s++) p[s] = 0.018 * (s / S) + k * (p[s] - mean * (s / S));
    ends = paths.map((p) => p[S]);
    mean = ends.reduce((a, b) => a + b, 0) / N;
  }
  return { paths, S, ends, mean, spread: q(ends, 0.9) - q(ends, 0.1) };
}

function plotInk(sim, seed, limit = 1000) {
  const X0 = 26, X1 = 226, YC = 118, K = 58, Ymin = 50, Ymax = 184;
  const px = (s) => r2(X0 + (X1 - X0) * (s / sim.S));
  const py = (v) => r2(Math.max(Ymin, Math.min(Ymax, YC - v * K)));
  const r1 = (v) => Math.round(v * 10) / 10;
  const line = (p) => p.map((v, s) => `${s ? "L" : "M"}${r1(px(s))} ${r1(py(v))}`).join("");
  const cloud = sim.paths.slice(0, limit).map(line).join("");
  const r = rng(seed + 7);
  const picks = [3, 41, 77, 150, 260, 333, 512, 640, 777].map((i) => sim.paths[i]);
  const pens = picks.map((p, i) => {
    const w = r2(0.42 + r() * 0.3);
    const len = 420;
    return `<path class="pen" d="${line(p)}" fill="none" stroke="#0a7a4e" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".82" style="--len:${len};--at:${(1.2 + i * 0.35).toFixed(2)}s;--d:.9s"/>`;
  }).join("");
  const blots = picks.slice(0, 4).map((p, i) => { const s = 8 + Math.floor(r() * 40); return `<circle cx="${px(s)}" cy="${py(p[s])}" r="${r2(0.45 + r() * 0.5)}" fill="#0a6b44" opacity=".75" filter="url(#blot)"/>`; }).join("") + `<circle cx="${X0}" cy="${YC}" r="1.4" fill="#0a6b44" opacity=".85" filter="url(#blot)"/>`;
  /* the end of every path, stacked as dots at the right edge */
  const bins = {};
  for (const e of sim.ends) { const b = Math.round(py(e) / 3.6); bins[b] = (bins[b] || 0) + 1; }
  const dots = Object.entries(bins).map(([b, n]) => { const count = Math.max(1, Math.round(n / 9)); let d = ""; for (let i = 0; i < count; i++) d += `<circle cx="${r2(X1 + 5 + i * 1.75)}" cy="${r2(b * 3.6)}" r=".5"/>`; return d; }).join("");
  const yP = py(sim.mean);
  return `<g class="ink">
    <path class="cloud" d="${cloud}" fill="none" stroke="#00965e" stroke-width=".16" stroke-opacity=".085" style="--at:.1s"/>
    ${pens}${blots}
    <g fill="#0a6b44" class="cloud" style="--at:3.6s">${dots}</g>
    <path d="M${X0} ${yP}H${X1}" stroke="#064d31" stroke-width=".55" stroke-dasharray="2.2 1.5" class="cloud" style="--at:3.8s"/>
    <g class="cloud" style="--at:4s"><rect x="${X1 - 29}" y="${yP - 8.4}" width="28" height="6.8" rx=".8" fill="#f7f5ee" opacity=".9"/>
    <text x="${X1 - 2}" y="${yP - 2.6}" text-anchor="end" font-size="4.8" font-weight="600" fill="#064d31" class="svgtext">${SIM.price}</text></g>
  </g>`;
}

function readout(sim) {
  const cells = [[SIM.paths, "1,000"], [SIM.price, formatPrice(sim.mean)], [SIM.spread, formatSpread(sim.spread)]];
  let x = 18, out = "";
  const widths = [[17, 17], [24, 44], [44, 20]];
  cells.forEach(([k, v], i) => {
    const [a, b] = widths[i];
    out += `<rect x="${x}" y="22" width="${a}" height="11" fill="#00965e" fill-opacity=".09" stroke="#1d3b2f" stroke-width=".25"/>
      <rect x="${x + a}" y="22" width="${b}" height="11" fill="none" stroke="#1d3b2f" stroke-width=".25"/>
      <text x="${x + 2}" y="29.3" font-size="4.6" fill="#1d3b2f" class="svgtext">${esc(k)}</text>
      <text x="${x + a + 2}" y="29.3" font-size="4.6" font-weight="600" fill="#0c1a14" class="svgtext" data-cell="${i}">${esc(v)}</text>`;
    x += a + b + 4;
  });
  return out;
}

function bulldog(cx, y0, k = 1.3) {
  /* Seen from above, lying on the sheet: the black spring-steel body, its folded lip biting the paper, and the two flat
     wire handles folded back, their loops lying out past the hinge. */
  const wires = ["M-29.4 -6 C-29 -11.5 -24.5 -18.4 -18 -19.6 Q0 -21.6 18 -19.6 C24.5 -18.4 29 -11.5 29.4 -6", "M-26.6 -6 C-26.2 -10.2 -22.4 -15.6 -16.8 -16.8 Q0 -18.6 16.8 -16.8 C22.4 -15.6 26.2 -10.2 26.6 -6"];
  return `<g transform="translate(${cx} ${y0}) rotate(-1.1) scale(${k})">
    <path d="M-33 -4 H33 L31.4 17 Q0 19.6 -31.4 17 Z" fill="#000" opacity=".32" filter="url(#soft)" transform="translate(1 2.6)"/>
    ${wires.map((d) => `<path d="${d}" fill="none" stroke="#000" stroke-width="1.8" opacity=".24" filter="url(#soft)" transform="translate(.9 1.6)"/>`).join("")}
    <path d="M-33 -5 H33 L31.4 13.4 Q0 15.8 -31.4 13.4 Z" fill="url(#bdBody)"/>
    <path d="M-33 -5 H33 L31.4 13.4 Q0 15.8 -31.4 13.4 Z" filter="url(#grain)" opacity=".25"/>
    <path d="M-32.2 1.8 Q0 3.4 32.2 1.8" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".7"/>
    <path d="M-32.2 2.7 Q0 4.3 32.2 2.7" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".7"/>
    <path d="M-31.4 12 Q0 14.6 31.4 12 L30.8 16.8 Q0 19.8 -30.8 16.8 Z" fill="url(#bdLip)"/>
    <path d="M-31.2 12.6 Q0 15.2 31.2 12.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".55"/>
    <path d="M-30.8 16.8 Q0 19.8 30.8 16.8" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".5"/>
    <rect x="-34.4" y="-9.6" width="68.8" height="7.4" rx="3.7" fill="url(#bdRoll)"/>
    <path d="M-32 -8 H32" stroke="#fff" stroke-opacity=".45" stroke-width=".55"/>
    ${wires.map((d) => `<path d="${d}" fill="none" stroke="#4a4c52" stroke-width="2.1" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#steel)" stroke-width="1.35" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".32" transform="translate(-.2 -.25)"/>`).join("")}
    ${[-29.4, -26.6, 26.6, 29.4].map((x) => `<ellipse cx="${x}" cy="-6" rx="1.4" ry="1.1" fill="#121316"/>`).join("")}
  </g>`;
}

function bnp(id, seed = 1, hold = true) {
  const sim = simulate(seed, hold);
  const s = 1.72, ox = 95, oy = 47, rot = -1.1;
  const clipX = ox + 148 * s, clipY = oy - 148 * s * Math.sin((1.1 * Math.PI) / 180) + 2;
  const grid = (() => { let g = ""; for (let x = 10; x <= 287; x += 5) g += `<path d="M${x} 10V200" stroke="#2f8a7a" stroke-opacity="${x % 25 === 10 ? 0.22 : 0.09}" stroke-width=".18"/>`; for (let y = 10; y <= 200; y += 5) g += `<path d="M10 ${y}H287" stroke="#2f8a7a" stroke-opacity="${y % 25 === 10 ? 0.22 : 0.09}" stroke-width=".18"/>`; return g; })();
  const ticks = Array.from({ length: 15 }, (_, i) => `<path d="M${r2(26 + i * (200 / 14))} 186v${i % 7 === 0 ? 3 : 1.6}" stroke="#1d3b2f" stroke-width=".25"/>`).join("");
  const outline = `<path d="M0 0H297V206Q294 210 289 210H0Z" transform="translate(${ox} ${oy}) rotate(${rot}) scale(${s})"/>`;
  const sheet = `<path d="M0 0H297V203Q295 209.6 288 210H0Z" fill="#f7f5ee"/>
      <path d="M0 0H297V203Q295 209.6 288 210H0Z" filter="url(#grain)" opacity=".5"/>
      <path d="M0 0H297V203Q295 209.6 288 210H0Z" filter="url(#fibre)" opacity=".12"/>`;
  const front = svg(`
    <g class="lift"><g transform="translate(${ox} ${oy}) rotate(${rot}) scale(${s})">
      ${sheet}
      ${grid}
      <path d="M287 196Q291 205 297 203Q295 209.6 288 210Q286 203 287 196Z" fill="#fff" opacity=".7"/>
      <path d="M0 .2H297" stroke="#fff" stroke-width=".5" opacity=".8"/>
      <g data-readout>${readout(sim)}</g>
      <path d="M26 186H226" stroke="#1d3b2f" stroke-width=".3"/>${ticks}
      <path d="M226 50V186" stroke="#1d3b2f" stroke-opacity=".5" stroke-width=".25"/>
      <g data-ink>${plotInk(sim, seed)}</g>
      <text x="26" y="196" font-size="5" font-weight="600" fill="#0a6b44" class="svgtext">${SIM.start}</text>
      <text x="226" y="196" text-anchor="end" font-size="5" font-weight="600" fill="#0a6b44" class="svgtext">${SIM.end}</text>
      ${stamp(262, 30, SIM.mark, { size: 5.6, rot: -7 })}
    </g></g>
    ${bulldog(clipX, clipY)}
    ${lit(id + "f", outline)}`);
  /* The back: the same sheet turned over, the pen lines showing through, a routing slip stapled to it. */
  const phases = ["Grill the problem", "Plan", "Build test-first", "Self-review", "Health review"];
  const labels = [["Each phase", "its own scoped agent"], ["The engine", "around 70 projects"], ["Integrating a pricer", "a couple of days, not two weeks"]];
  const sr = rng(seed + 31);
  const ink = "#0b6e47";
  const rows = phases.map((p, i) => {
    const y = 44 + i * 15;
    const a = r2(-16 + sr() * 32), op = r2(0.62 + sr() * 0.3), nx = r2(sr() * 2 - 1), ny = r2(sr() * 1.6 - 0.8);
    const ring = `<circle r="5.6" fill="none" stroke="${ink}" stroke-width=".8"/><circle r="3.9" fill="none" stroke="${ink}" stroke-width=".35"/>
      ${Array.from({ length: 24 }, (_, t) => { const an = (t / 24) * Math.PI * 2; return `<path d="M${r2(Math.cos(an) * 4.3)} ${r2(Math.sin(an) * 4.3)}L${r2(Math.cos(an) * 5.1)} ${r2(Math.sin(an) * 5.1)}" stroke="${ink}" stroke-width=".3"/>`; }).join("")}
      <text y="1.6" text-anchor="middle" font-size="4.4" font-weight="700" fill="${ink}" class="rcpt">${i + 1}</text>`;
    const bar = `<rect x="-9.5" y="-4.2" width="19" height="8.4" rx="1.2" fill="none" stroke="${ink}" stroke-width=".75"/>
      <path d="M-7 -1.4 H3.5 M-7 1.8 H1" stroke="${ink}" stroke-width="1"/>
      <text x="7" y="1.7" text-anchor="middle" font-size="4.6" font-weight="700" fill="${ink}" class="rcpt">${i + 1}</text>`;
    const mark = i % 2 === 0 ? ring : bar;
    return `<path d="M8 ${y + 7.5}H112" stroke="#0a6b44" stroke-opacity=".35" stroke-width=".25"/>
      <text x="9" y="${y + 3.4}" font-size="3.2" fill="#0a6b44" class="rcpt">${i + 1}</text>
      <text x="16" y="${y + 3.4}" font-size="4.4" fill="#111b16" class="svgtext">${esc(p)}</text>
      <rect x="84" y="${y - 4}" width="26" height="10.5" fill="none" stroke="#0a6b44" stroke-opacity=".4" stroke-width=".25"/>
      ${i === 3 ? `<g transform="translate(${97 + nx + 0.9} ${y + 1.6 + ny}) rotate(${a + 2})" filter="url(#stampink)" opacity=".22">${mark}</g>` : ""}
      <g transform="translate(${97 + nx} ${y + 1.2 + ny}) rotate(${a})" filter="url(#stampink)" opacity="${op}">${mark}</g>`;
  }).join("");
  const slip = `<g transform="translate(28 13) rotate(1.4) scale(1.1)">
    <rect x="1" y="2" width="120" height="164" fill="#000" opacity=".16" filter="url(#soft)"/>
    ${paper(0, 0, 120, 164, "#eaf2ea")}
    <rect x="0" y="0" width="120" height="9" fill="#00965e"/>
    <rect x="0" y="0" width="120" height="9" filter="url(#grain)" opacity=".4"/>
    <text x="8" y="21" font-size="6.2" fill="#0c1a14" class="serif">A pricer, a phase at a time,</text>
    <text x="8" y="29" font-size="6.2" fill="#0c1a14" class="serif">into the engine.</text>
    <path d="M8 34H112" stroke="#0a6b44" stroke-width=".5"/>
    ${rows}
    ${labels.map(([k, v], i) => `<text x="8" y="${130 + i * 9}" font-size="3.3" fill="#0a6b44" class="svgtext" font-weight="600">${esc(k)}</text><text x="40" y="${130 + i * 9}" font-size="3.3" fill="#1d2a24" class="svgtext">${esc(v)}</text>`).join("")}
    <path d="M8 156H112" stroke="#0a6b44" stroke-opacity=".3" stroke-width=".25" stroke-dasharray="1 1"/>
    <g transform="translate(10 4)"><rect x="-.4" y="-1" width="13" height="1.8" rx=".7" fill="url(#steelv)" stroke="#5a5b60" stroke-width=".2"/></g>
    <g transform="translate(97 4)"><rect x="-.4" y="-1" width="13" height="1.8" rx=".7" fill="url(#steelv)" stroke="#5a5b60" stroke-width=".2"/></g>
  </g>`;
  const back = svg(`
    <g class="lift"><g transform="translate(${W - ox} ${oy}) rotate(${-rot}) scale(${-s} ${s})">
      <path d="M0 0H297V203Q295 209.6 288 210H0Z" fill="#f4f2ea"/>
      <path d="M0 0H297V203Q295 209.6 288 210H0Z" filter="url(#grain)" opacity=".5"/>
      <g opacity=".1"><g data-ghost>${plotInk(sim, seed, 0)}</g></g>
    </g>
    <g transform="translate(${ox} ${oy}) rotate(${rot}) scale(${s})">${slip}</g></g>
    ${bulldog(W - clipX, oy + 148 * s * Math.sin((1.1 * Math.PI) / 180) + 2)}`);
  return { front, back, sim };
}

/* ================================================================ Joveen: two strips of 35 mm film on a lightbox */
function joveen(id) {
  const s = 2.8, BW = 214, BH = 138; /* a 214 × 138 mm lightbox */
  const ox = r2((W - BW * s) / 2), oy = r2((H - BH * s) / 2);
  const frame = (k, fx, fy, uid) => {
    const f = Math.max(0, Math.min(1, (k - 1) / 5));
    const clip = `${uid}-c${k}`;
    const shown = r2(24 * f);
    const skeleton = k >= 2 && k < 6 ? `<rect x="${fx + 3}" y="${fy + shown + 2}" width="${r2(30 - k * 3)}" height="2.2" rx=".4" fill="#dcdcdf"/><rect x="${fx + 3}" y="${fy + shown + 6}" width="${r2(22 - k * 2)}" height="1.6" rx=".4" fill="#e6e6e8"/><rect x="${fx + 3}" y="${fy + shown + 9.4}" width="14" height="${r2(Math.max(0, 10 - shown))}" rx=".5" fill="#ececee"/>` : "";
    return `<clipPath id="${clip}"><rect x="${fx}" y="${fy}" width="36" height="24" rx=".9"/></clipPath>
      <g clip-path="url(#${clip})">
        <rect x="${fx}" y="${fy}" width="36" height="24" fill="#fcfcfb"/>
        ${k > 1 ? `<clipPath id="${clip}t"><rect x="${fx}" y="${fy}" width="36" height="${shown}"/></clipPath><image href="img/joveen.webp" x="${fx}" y="${fy}" width="36" height="24" preserveAspectRatio="xMidYMin slice" clip-path="url(#${clip}t)"/>` : ""}
        ${skeleton}
        <rect x="${fx}" y="${fy}" width="36" height="24" fill="url(#${uid}-emul)"/>
      </g>
      <rect x="${fx}" y="${fy}" width="36" height="24" rx=".9" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".3"/>`;
  };
  const strip = (from, x, y, rot, uid) => {
    let perfs = "", edge = "", frames = "";
    const len = 5 * 38 + 10;
    for (let i = 0; i < len / 4.75 - 1; i++) { const px = 3 + i * 4.75; perfs += `<rect x="${r2(px)}" y="1.5" width="2.8" height="1.98" rx=".5"/><rect x="${r2(px)}" y="31.52" width="2.8" height="1.98" rx=".5"/>`; }
    for (let j = 0; j < 5; j++) {
      const k = from + j, fx = 6 + j * 38;
      frames += frame(k, fx, 5.5, uid);
      edge += `<text x="${fx + 15}" y="34.7" font-size="1.7" fill="#e0a23c" class="rcpt" font-weight="700">${k}</text><path d="M${fx + 20} 33.9l1.2 -.6v1.2z" fill="#e0a23c"/><text x="${fx + 30}" y="34.7" font-size="1.4" fill="#e0a23c" class="rcpt" opacity=".8">${k + 24}</text>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="0" y="0" width="${len}" height="35" fill="#1a1a1f" fill-opacity=".93"/>
      <rect x="0" y="0" width="${len}" height="35" fill="url(#${uid}-film)"/>
      <g fill="#fdfdfb">${perfs}</g>
      ${frames}
      <g>${edge}</g>
      <path d="M0 .2H${len}M0 34.8H${len}" stroke="#fff" stroke-opacity=".18" stroke-width=".25"/>
    </g>`;
  };
  const uid = id;
  const defs = `<defs>
    <radialGradient id="${uid}-glow" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f7f8f6"/><stop offset="1" stop-color="#e7e9e6"/></radialGradient>
    <linearGradient id="${uid}-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset=".08" stop-color="#26262c"/><stop offset=".9" stop-color="#1a1a1f"/><stop offset="1" stop-color="#0c0c0f"/></linearGradient>
    <linearGradient id="${uid}-film" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
    <linearGradient id="${uid}-emul" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2d8" stop-opacity=".1"/><stop offset="1" stop-color="#2a1d10" stop-opacity=".06"/></linearGradient>
  </defs>`;
  const S1 = { x: 7, y: 15, r: -0.6 }, S2 = { x: 8, y: 66, r: 0.4 };
  /* frame 6: the second strip's first frame */
  const fx = S2.x + 6, fy = S2.y + 5.5;
  const ring = `<g filter="url(#grease)" fill="none" stroke="#d2401f" stroke-linecap="round">
      <path d="M${fx - 6} ${fy + 4} C${fx - 9} ${fy + 20} ${fx + 4} ${fy + 31} ${fx + 20} ${fy + 30} C${fx + 38} ${fy + 29} ${fx + 45} ${fy + 18} ${fx + 42} ${fy + 7} C${fx + 39} ${fy - 4} ${fx + 24} ${fy - 8} ${fx + 10} ${fy - 6} C${fx} ${fy - 4} ${fx - 6} ${fy} ${fx - 5} ${fy + 9}" stroke-width="1.5"/>
      <path d="M${fx - 4} ${fy + 2} C${fx - 8} ${fy + 18} ${fx + 6} ${fy + 29} ${fx + 22} ${fy + 28} C${fx + 36} ${fy + 27} ${fx + 43} ${fy + 16} ${fx + 40} ${fy + 5}" stroke-width=".8" opacity=".6"/>
      <path d="M${fx + 50} ${fy + 44} Q${fx + 40} ${fy + 41} ${fx + 36} ${fy + 31}" stroke-width=".9"/>
    </g>
    ${hand("page load −40%", fx + 52, fy + 48, 4.4, { color: "#c8361a", width: 2.3, rot: -3, seed: 6, filter: "url(#grease)" })}`;
  const front = svg(`${defs}
    <rect x="${ox - 16}" y="${oy - 16}" width="${BW * s + 32}" height="${BH * s + 32}" rx="60" fill="#eef2ff" style="opacity:var(--glow, 0)" filter="url(#halo)"/>
    <g class="lift"><g transform="translate(${ox} ${oy}) scale(${s})">
      <rect x="0" y="0" width="${BW}" height="${BH}" rx="5" fill="url(#${uid}-frame)"/>
      <rect x=".4" y=".4" width="${BW - 0.8}" height="${BH - 0.8}" rx="4.6" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".45"/>
      <rect x="7" y="7" width="${BW - 14}" height="${BH - 14}" rx="1.4" fill="url(#${uid}-glow)"/>
      <rect x="7" y="7" width="${BW - 14}" height="${BH - 14}" rx="1.4" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".6"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${r2(7 + i * ((BW - 14) / 8))} 7V${BH - 7}" stroke="#7aa0b8" stroke-opacity=".07" stroke-width=".2"/>`).join("")}
      ${Array.from({ length: 6 }, (_, i) => `<path d="M7 ${r2(7 + i * ((BH - 14) / 5))}H${BW - 7}" stroke="#7aa0b8" stroke-opacity=".07" stroke-width=".2"/>`).join("")}
      <g filter="url(#soft)" opacity=".3"><rect x="${S1.x + 1}" y="${S1.y + 1.6}" width="200" height="35" transform="rotate(${S1.r} ${S1.x} ${S1.y})" fill="#000"/><rect x="${S2.x + 1}" y="${S2.y + 1.6}" width="200" height="35" transform="rotate(${S2.r} ${S2.x} ${S2.y})" fill="#000"/></g>
      ${strip(1, S1.x, S1.y, S1.r, uid + "a")}
      ${strip(6, S2.x, S2.y, S2.r, uid + "b")}
      ${ring}
      <path d="M7 7H${BW - 7}" stroke="#fff" stroke-opacity=".9" stroke-width=".5"/>
      <rect x="${BW - 1}" y="56" width="4" height="9" rx="1" fill="#26262c"/>
    </g></g>
    <path d="M${ox + BW * s + 8} ${oy + 60 * s} C${W - 14} ${oy + 60 * s} ${W - 30} ${H - 40} ${W - 22} ${H}" fill="none" stroke="#1a1a1f" stroke-width="3" stroke-linecap="round"/>
    ${lit(id + "f", `<rect x="${ox}" y="${oy}" width="${BW * s}" height="${BH * s}" rx="13"/>`)}`);
  /* The back: the lightbox's underside, a card taped to it with the cross-section. */
  const bands = [["React", "#e9e8e4", ""], ["PHP to Spring Boot", "#cfcdc6", "hatch"], ["MySQL", "#b7b4ab", "dots"]];
  const card = `<g transform="translate(22 13) rotate(-.8)">
    <rect x="1" y="2" width="170" height="112" fill="#000" opacity=".25" filter="url(#soft)"/>
    ${paper(0, 0, 170, 112, "#f4f2ec")}
    <text x="10" y="17" font-size="8" fill="#1a1a1f" class="serif">Under the shop window.</text>
    <defs><pattern id="${uid}-h" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".4" height="2.2" fill="#1a1a1f" fill-opacity=".35"/></pattern>
    <pattern id="${uid}-d" width="1.8" height="1.8" patternUnits="userSpaceOnUse"><circle cx=".9" cy=".9" r=".28" fill="#1a1a1f" fill-opacity=".4"/></pattern></defs>
    ${bands.map(([name, fill, pat], i) => {
      const y = 28 + i * 24;
      return `<path d="M58 ${y} C90 ${y - 1.5} 120 ${y + 1.5} 160 ${y} V${y + 20} C120 ${y + 21.5} 90 ${y + 18.5} 58 ${y + 20} Z" fill="${fill}" stroke="#1a1a1f" stroke-width=".35"/>
        ${pat ? `<path d="M58 ${y} C90 ${y - 1.5} 120 ${y + 1.5} 160 ${y} V${y + 20} C120 ${y + 21.5} 90 ${y + 18.5} 58 ${y + 20} Z" fill="url(#${uid}-${pat === "hatch" ? "h" : "d"})"/>` : `<g fill="#1a1a1f">${[0, 1, 2, 3, 4, 5].map((j) => `<rect x="${64 + j * 15.5}" y="${y + 5}" width="11" height="${j % 2 ? 7 : 10}" rx=".6" fill-opacity="${0.18 + (j % 3) * 0.12}"/>`).join("")}</g>`}
        ${i === 1 ? `<path d="M60 ${y + 10}H158" stroke="#1a1a1f" stroke-width=".3" stroke-dasharray="1.4 1.2"/>${[0, 1, 2, 3, 4, 5].map((j) => `<rect x="${63 + j * 16}" y="${y + 4}" width="12" height="12" rx=".6" fill="${j < 3 ? "#1a1a1f" : "#f4f2ec"}" fill-opacity="${j < 3 ? 0.75 : 1}" stroke="#1a1a1f" stroke-width=".3"/>`).join("")}` : ""}
        ${i === 2 ? `<path d="M62 ${y + 12}H156" stroke="#1a1a1f" stroke-width=".9" stroke-opacity=".7"/>` : ""}
        <path d="M10 ${y + 10.5}H54" stroke="#1a1a1f" stroke-opacity=".3" stroke-width=".25" stroke-dasharray=".8 .8"/>
        <text x="10" y="${y + 9}" font-size="4.6" fill="#1a1a1f" class="svgtext" font-weight="500">${esc(name)}</text>`;
    }).join("")}
    <g opacity=".85"><rect x="-6" y="-3" width="22" height="9" fill="#efe6c8" fill-opacity=".7" transform="rotate(-32 5 1)"/><rect x="154" y="104" width="22" height="9" fill="#efe6c8" fill-opacity=".7" transform="rotate(-32 165 108)"/></g>
  </g>`;
  const back = svg(`<g class="lift"><g transform="translate(${ox} ${oy}) scale(${s})">
      <rect x="0" y="0" width="${BW}" height="${BH}" rx="5" fill="url(#${uid}-frame)"/>
      <rect x="4" y="4" width="${BW - 8}" height="${BH - 8}" rx="3" fill="#202026"/>
      <rect x="4" y="4" width="${BW - 8}" height="${BH - 8}" rx="3" filter="url(#grain)" opacity=".25"/>
      ${[[12, 12], [BW - 12, 12], [12, BH - 12], [BW - 12, BH - 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#0d0d10"/><circle cx="${x}" cy="${y - 0.5}" r="3.8" fill="#2b2b31"/>`).join("")}
      ${card}
    </g></g>`);
  return { front, back };
}

/* ================================================================ Optegra: a trial lens over a print */
function optegra(id) {
  /* An optician's trial lens at true size over a 5 × 3.5 in print: a 38 mm ring (100 units here), a 25 mm tab. */
  const RO = 50, RG = 44.2;
  const ticks = Array.from({ length: 100 }, (_, i) => {
    const a = (i / 100) * 2 * Math.PI - Math.PI / 2;
    const key = i === 62 || i === 88, long = i % 10 === 0;
    const r0 = RG + 0.6, r1 = key ? RG + 3.4 : long ? RG + 2.2 : RG + 1.4;
    return `<path d="M${r2(Math.cos(a) * r0)} ${r2(Math.sin(a) * r0)}L${r2(Math.cos(a) * r1)} ${r2(Math.sin(a) * r1)}" stroke="${key ? "#07535b" : "#33383b"}" stroke-width="${key ? 0.6 : 0.22}"/>`;
  }).join("");
  const engrave = (text, path, offset, fill) => `<text font-size="2.7" class="svgtext" font-weight="600" letter-spacing=".04em" text-anchor="middle" fill="#fff" fill-opacity=".55" transform="translate(.12 .16)"><textPath href="#${id}-${path}" startOffset="${offset}">${text}</textPath></text>
    <text font-size="2.7" class="svgtext" font-weight="600" letter-spacing=".04em" text-anchor="middle" fill="${fill}"><textPath href="#${id}-${path}" startOffset="${offset}">${text}</textPath></text>`;
  const rim = `
    <defs>
      <path id="${id}-cw" d="M0 -47.6 A47.6 47.6 0 1 1 -.01 -47.6"/>
      <path id="${id}-ccw" d="M0 -49.4 A49.4 49.4 0 1 0 .01 -49.4"/>
      <radialGradient id="${id}-glass" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#0b3a3f" stop-opacity=".14"/><stop offset="1" stop-color="#0b3a3f" stop-opacity=".42"/></radialGradient>
      <linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f6f4"/><stop offset=".28" stop-color="#a2a4a8"/><stop offset=".5" stop-color="#ececea"/><stop offset=".74" stop-color="#7d7f84"/><stop offset="1" stop-color="#d9d9d6"/></linearGradient>
      <linearGradient id="${id}-tab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1ef"/><stop offset=".45" stop-color="#b9bbbe"/><stop offset=".55" stop-color="#9fa1a5"/><stop offset="1" stop-color="#d3d3d0"/></linearGradient>
    </defs>
    <g transform="rotate(-12)">
      <path d="M45 -11.5 Q52 -8.6 60 -8.6 H108 Q110.5 -8.6 110.5 -6.1 V6.1 Q110.5 8.6 108 8.6 H60 Q52 8.6 45 11.5 Z" fill="#000" opacity=".24" filter="url(#soft)" transform="translate(1.6 3.4)"/>
      <path d="M45 -11.5 Q52 -8.6 60 -8.6 H108 Q110.5 -8.6 110.5 -6.1 V6.1 Q110.5 8.6 108 8.6 H60 Q52 8.6 45 11.5 Z" fill="url(#${id}-tab)" stroke="#55585c" stroke-width=".35"/>
      <path d="M47 -10.6 Q53 -8 60 -8 H108 Q109.9 -8 109.9 -6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".35"/>
      <path d="M60 8 H108" stroke="#5d6064" stroke-opacity=".5" stroke-width=".3"/>
      <text x="61" y="1.1" font-size="3.05" class="svgtext" font-weight="600" fill="#fff" fill-opacity=".6" transform="translate(.12 .18)" letter-spacing=".02em">Core Web Vitals pass rate</text>
      <text x="61" y="1.1" font-size="3.05" class="svgtext" font-weight="600" fill="#07535b" letter-spacing=".02em">Core Web Vitals pass rate</text>
    </g>
    <circle r="${RO}" fill="none" stroke="#000" stroke-width="2.6" opacity=".3" filter="url(#soft)" transform="translate(2.2 4)"/>
    <path d="M0 -${RO}A${RO} ${RO} 0 1 1 -.01 -${RO}ZM0 -${RG}A${RG} ${RG} 0 1 0 .01 -${RG}Z" fill="url(#${id}-rim)" fill-rule="evenodd"/>
    <circle r="${RO}" fill="none" stroke="#4a4d51" stroke-width=".45"/>
    <circle r="${RO - 0.5}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".3"/>
    <circle r="${RG}" fill="none" stroke="#2b2e30" stroke-width=".5"/>
    ${ticks}
    ${engrave("After 88%", "cw", "88%", "#07535b")}
    ${engrave("Before 62%", "ccw", "38%", "#2a2e31")}
    <circle r="${RG}" fill="url(#${id}-glass)"/>
    <circle r="${RG - 0.45}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".45"/>
    <path d="M-30 -27 A40 40 0 0 1 4 -40" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" filter="url(#soft)"/>
    <path d="M27 30 A40 40 0 0 0 38 14" fill="none" stroke="#c9f4ef" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/>`;
  const front = `<div class="optegra" data-optegra>
      <div class="print"><div class="print__img"></div></div>
      <div class="lens" data-lens>
        <div class="lens__glass"><div class="through"></div></div>
        <svg viewBox="-90 -90 180 180" aria-hidden="true">${rim}</svg>
      </div>
    </div>`;
  /* The back: the print turned over, its back printed with the hundred squares. */
  let squares = "";
  for (let i = 0; i < 100; i++) { const c = i % 10, r = Math.floor(i / 10); const n = (9 - r) * 10 + c; squares += `<rect x="${c * 10.4}" y="${r * 10.4}" width="8.8" height="8.8" rx=".8" fill="${n < 62 ? "#07535b" : n < 88 ? "#4aa8ae" : "none"}" stroke="#07535b" stroke-width=".4" stroke-opacity="${n < 88 ? 0 : 0.5}"/>`; }
  const changes = [["p95 page load", "−30%", 100, 70], ["Consultation conversion", "+15%", 100, 115]];
  const back = svg(`<g class="lift"><g transform="translate(${W - 91 - 462} 37)">
      <clipPath id="${id}-pc"><rect width="462" height="289"/></clipPath>${paper(0, 0, 462, 289, "#fbfaf6", `<g opacity=".05" clip-path="url(#${id}-pc)">${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 24 - 120} 0 L${i * 24 + 40} 289" stroke="#07535b" stroke-width="5"/>`).join("")}</g>`, 1.5)}
      <text x="30" y="46" font-size="21" fill="#0b2a2d" class="serif">Measured first, then built.</text>
      <g transform="translate(30 70)">${squares}</g>
      <text x="30" y="200" font-size="24" fill="#07535b" class="serif">88%</text>
      <text x="78" y="199" font-size="10" fill="#0b2a2d" class="svgtext">Core Web Vitals passing</text>
      ${changes.map(([what, v, a, b], i) => { const y = 86 + i * 56; const sc = 1.5; return `<text x="160" y="${y}" font-size="10" fill="#0b2a2d" class="svgtext">${esc(what)}</text><text x="430" y="${y}" text-anchor="end" font-size="12" font-weight="600" fill="#07535b" class="svgtext">${v}</text><rect x="160" y="${y + 8}" width="${a * sc}" height="7" fill="#07535b" fill-opacity=".18"/><rect x="160" y="${y + 18}" width="${b * sc}" height="7" fill="#07535b"/>`; }).join("")}
      ${[["Each fix", "scoped with the engineers, then ticketed"], ["What to build next", "shown by split tests"]].map(([k, v], i) => `<text x="30" y="${236 + i * 18}" font-size="9.5" font-weight="600" fill="#07535b" class="svgtext">${esc(k)}</text><text x="128" y="${236 + i * 18}" font-size="9.5" fill="#33494b" class="svgtext">${esc(v)}</text>`).join("")}
    </g></g>`);
  return { front, back, html: true };
}

/* ================================================================ Threshold: the savings jar */
const JAR = { saved: "£2,500", surplus: "£1,496", keys: ["City", "District", "Place"], host: "threshold-beta.vercel.app/", parts: ["london", "?district=hackney", "&type=room"] };
function banknote(uid, x, y, w, h, rot, amount, tint, ink) {
  /* A note folded once: the left leaf lies flat, the right leaf lifts at the crease. */
  const c = r2(w * 0.5);
  const ros = (() => { let d = ""; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; const rr = 9 + 3 * Math.sin(a * 7); d += `${i ? "L" : "M"}${r2(Math.cos(a) * rr)} ${r2(Math.sin(a) * rr)}`; } return d + "Z"; })();
  const right = `M${c} 0 L${w - 2} -5 Q${w + 1} ${h / 2 - 3} ${w - 1} ${h - 6} L${c} ${h} Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <path d="M2 4 H${w} V${h + 3} H2 Z" fill="#000" opacity=".25" filter="url(#soft)"/>
    <rect width="${c}" height="${h}" rx="1.4" fill="${tint}"/>
    <rect width="${c}" height="${h}" rx="1.4" fill="url(#${uid}-guil)" opacity=".5"/>
    <rect x="3" y="3" width="${c - 3}" height="${h - 6}" rx="1" fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width=".6"/>
    <text x="8" y="${h * 0.5 + 6}" font-size="17" fill="${ink}" class="serif" font-weight="500">${amount}</text>
    <path d="${right}" fill="${tint}"/>
    <path d="${right}" fill="url(#${uid}-guil)" opacity=".5"/>
    <path d="${right}" fill="url(#${uid}-leaf)"/>
    <g transform="translate(${c + (w - c) * 0.5} ${h / 2 - 2}) scale(.92 1)" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width=".5"><path d="${ros}"/><path d="${ros}" transform="rotate(7) scale(.72)"/><circle r="4"/></g>
    <path d="M${c + 9} -1.4 L${c + 9} ${h - 0.6}" stroke="${ink}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 2"/>
    <path d="M${c} 0 L${c} ${h}" stroke="#000" stroke-opacity=".28" stroke-width="1.1"/>
    <path d="M${c + 1} 0 L${c + 1} ${h}" stroke="#fff" stroke-opacity=".55" stroke-width=".7"/>
    <path d="M1 .5 H${c - 1}" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>
    <path d="M${c + 1} -.4 L${w - 2} -5" stroke="#fff" stroke-opacity=".8" stroke-width=".6"/>
    <rect width="${w}" height="${h}" filter="url(#grain)" opacity=".35"/>
  </g>`;
}
function threshold(id) {
  const cx = 300;
  const body = `M${cx - 92} 128 C${cx - 92} 104 ${cx - 70} 100 ${cx - 66} 94 L${cx - 66} 84 L${cx + 66} 84 L${cx + 66} 94 C${cx + 70} 100 ${cx + 92} 104 ${cx + 92} 128 L${cx + 92} 378 C${cx + 92} 394 ${cx + 80} 400 ${cx + 60} 400 L${cx - 60} 400 C${cx - 80} 400 ${cx - 92} 394 ${cx - 92} 378 Z`;
  const defs = `<defs>
    <pattern id="${id}-guil" width="12" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 Q3 0 6 3 T12 3" fill="none" stroke="#5a3b1c" stroke-width=".3" stroke-opacity=".5"/></pattern>
    <linearGradient id="${id}-leaf" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".35" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
    <linearGradient id="${id}-glass" x1="0" x2="1"><stop offset="0" stop-color="#cfe2dd" stop-opacity=".5"/><stop offset=".07" stop-color="#fff" stop-opacity=".3"/><stop offset=".14" stop-color="#fff" stop-opacity=".04"/><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#fff" stop-opacity=".18"/><stop offset=".93" stop-color="#cfe2dd" stop-opacity=".1"/><stop offset="1" stop-color="#9fbab4" stop-opacity=".5"/></linearGradient>
    <linearGradient id="${id}-lid" x1="0" x2="1"><stop offset="0" stop-color="#7d5532"/><stop offset=".18" stop-color="#e2b88b"/><stop offset=".35" stop-color="#c58f5e"/><stop offset=".7" stop-color="#a87444"/><stop offset=".88" stop-color="#e8c49c"/><stop offset="1" stop-color="#6e4826"/></linearGradient>
    <linearGradient id="${id}-kraft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcc29b"/><stop offset="1" stop-color="#cfb184"/></linearGradient>
    <linearGradient id="${id}-labelwrap" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".14" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="${id}-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeeea" stop-opacity=".1"/><stop offset="1" stop-color="#9dbab3" stop-opacity=".55"/></linearGradient>
    <clipPath id="${id}-in"><path d="${body}"/></clipPath>
  </defs>`;
  /* the back wall: the label's reverse seen through the glass, higher and mirrored */
  const reflection = `<g clip-path="url(#${id}-in)" opacity=".32">
      <path d="M${cx - 76} 112 Q${cx} 106 ${cx + 76} 112 V150 Q${cx} 144 ${cx - 76} 150 Z" fill="#c9ad82"/>
      <g transform="translate(${2 * cx} 0) scale(-1 1)" opacity=".5">${hand("Threshold", cx, 136, 9, { color: "#3a2413", width: 1.4, seed: 3, filter: "url(#soft)" })}</g>
    </g>`;
  const notes = `<g clip-path="url(#${id}-in)"><g filter="url(#wobble)">
      <g data-note="0" class="note-in">${banknote(id, cx - 80, 320, 154, 60, -3, JAR.saved, "#ead2b0", "#6b4422")}</g>
      <g data-note="1" class="note-in">${banknote(id, cx - 72, 264, 148, 56, 5, JAR.surplus, "#d9e0c8", "#3f5230")}</g>
      <g data-note="2" class="note-in">${banknote(id, cx - 76, 206, 150, 56, -6, JAR.surplus, "#d9e0c8", "#3f5230")}</g>
    </g>
    <rect x="${cx - 92}" y="84" width="184" height="316" fill="#d6e8e2" opacity=".16"/></g>`;
  const label = `<g>
      <path d="M${cx - 90} 140 Q${cx} 150 ${cx + 90} 140 V188 Q${cx} 198 ${cx - 90} 188 Z" fill="url(#${id}-kraft)"/>
      <path d="M${cx - 90} 140 Q${cx} 150 ${cx + 90} 140 V188 Q${cx} 198 ${cx - 90} 188 Z" filter="url(#fibre)" opacity=".5"/>
      <path d="M${cx - 90} 140 Q${cx} 150 ${cx + 90} 140" fill="none" stroke="#fff" stroke-opacity=".35"/>
      <path d="M${cx - 90} 188 Q${cx} 198 ${cx + 90} 188" fill="none" stroke="#6e4f2c" stroke-opacity=".35"/>
      ${hand("Threshold", cx, 177, 11.5, { color: "#2e1c0e", width: 1.55, rot: -2, seed: 3, anchor: "middle", filter: "url(#rough)" })}
      <path d="M${cx - 90} 140 Q${cx} 150 ${cx + 90} 140 V188 Q${cx} 198 ${cx - 90} 188 Z" fill="url(#${id}-labelwrap)"/>
    </g>`;
  const tag = `<g transform="translate(${cx + 70} 98) rotate(10)" data-tag>
      <path d="M-6 -4 C20 -2 40 6 58 14" fill="none" stroke="#8a7250" stroke-width="1.1"/>
      <g transform="translate(58 10)">
        <path d="M0 8 L10 0 H168 V58 H10 L0 50 Z" fill="#000" opacity=".2" filter="url(#soft)" transform="translate(2 4)"/>
        <path d="M0 8 L10 0 H168 V58 H10 L0 50 Z" fill="url(#${id}-kraft)"/>
        <path d="M0 8 L10 0 H168 V58 H10 L0 50 Z" filter="url(#fibre)" opacity=".55"/>
        <path d="M10 .4 H168" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/>
        <circle cx="10" cy="29" r="3" fill="var(--page)" stroke="#a88a5c" stroke-width="1.4"/>
        <text x="20" y="18" font-size="8.6" class="rcpt" fill="#2a1a0c">${esc(JAR.host)}</text>
        ${JAR.parts.map((p, i) => `<text x="20" y="${30 + i * 10}" font-size="8.6" class="rcpt" fill="#2a1a0c" font-weight="600" data-part="${i}">${esc(p)}</text>`).join("")}
      </g>
    </g>`;
  const front = svg(`${defs}
    <ellipse cx="${cx}" cy="402" rx="104" ry="9" fill="rgb(var(--cast))" opacity=".3" filter="url(#softer)"/>
    <ellipse cx="${cx}" cy="400" rx="88" ry="4" fill="rgb(var(--cast))" opacity=".35" filter="url(#soft)"/>
    <path d="${body}" fill="#e9f1ee" fill-opacity=".12"/>
    ${reflection}
    ${notes}
    <path d="${body}" fill="url(#${id}-glass)"/>
    <path d="${body}" fill="none" stroke="#56756e" stroke-opacity=".32" stroke-width="16" clip-path="url(#${id}-in)"/>
    <path d="${body}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" clip-path="url(#${id}-in)" transform="translate(${cx} 240) scale(.955 .975) translate(${-cx} -240)"/>
    <path d="M${cx - 88} 372 C${cx - 88} 392 ${cx - 74} 396 ${cx - 56} 396 H${cx + 56} C${cx + 74} 396 ${cx + 88} 392 ${cx + 88} 372 Q${cx} 380 ${cx - 88} 372 Z" fill="url(#${id}-base)"/>
    <path d="M${cx - 84} 373 Q${cx} 381 ${cx + 84} 373" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>
    ${label}
    <path d="M${cx - 80} 118 C${cx - 82} 200 ${cx - 82} 300 ${cx - 78} 372" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" filter="url(#soft)"/>
    <path d="M${cx - 72} 200 C${cx - 73} 250 ${cx - 73} 300 ${cx - 71} 340" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M${cx + 77} 210 C${cx + 80} 260 ${cx + 80} 320 ${cx + 77} 352" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>
    <path d="${body}" fill="none" stroke="#48665f" stroke-opacity=".6" stroke-width="1.2"/>
    ${[0, 1, 2].map((i) => `<path d="M${cx - 66} ${96 - i * 4} Q${cx} ${100 - i * 4} ${cx + 66} ${92 - i * 4}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`).join("")}
    <g>
      <rect x="${cx - 72}" y="56" width="144" height="32" rx="3" fill="url(#${id}-lid)"/>
      ${Array.from({ length: 36 }, (_, i) => `<path d="M${cx - 70 + i * 4} 60V86" stroke="#000" stroke-opacity=".08" stroke-width="1"/>`).join("")}
      <path d="M${cx - 72} 58 H${cx + 72}" stroke="#fff" stroke-opacity=".5"/>
      <rect x="${cx - 74}" y="50" width="148" height="10" rx="3" fill="url(#${id}-lid)"/>
      <path d="M${cx - 72} 51.5 H${cx + 72}" stroke="#fff" stroke-opacity=".6"/>
      <path d="M${cx - 72} 87.5 H${cx + 72}" stroke="#3a2412" stroke-opacity=".5"/>
    </g>
    ${tag}
    ${lit(id + "f", `<path d="${body}"/><rect x="${cx - 74}" y="50" width="148" height="40"/>`)}`);
  /* The back: a spiral-bound notebook page, written and tallied in pencil. */
  const tally = (n, x, y, sd) => { const r = rng(sd); const per = 20, gap = 17, lh = 16; let d = ""; const at = (k) => [x + (k % per) * gap, y + Math.floor(k / per) * lh]; let i = 0; for (; i + 5 <= n; i += 5) { const [gx, gy] = at(i / 5); for (let j = 0; j < 4; j++) d += `M${r2(gx + j * 2.9 + r() * 0.5)} ${r2(gy + r() * 0.8)}l${r2(r() * 0.8 - 0.4)} 9.5`; d += `M${r2(gx - 1.6)} ${r2(gy + 7.6)}L${r2(gx + 10.6)} ${r2(gy + 1.4 + r() * 0.6)}`; } const [gx, gy] = at(i / 5); for (let j = 0; j < n - i; j++) d += `M${r2(gx + j * 2.9)} ${r2(gy + r() * 0.8)}l${r2(r() * 0.8 - 0.4)} 9.5`; return `<path d="${d}" fill="none" stroke="#2f333c" stroke-width="1.1" stroke-linecap="round" filter="url(#pencil)"/>`; };
  const rows = [["57 user stories", 57], ["13 slices, built in a day", 13], ["182 tests", 182]];
  const coils = Array.from({ length: 14 }, (_, i) => { const hx = 30 + i * 38.5; return `<circle cx="${hx}" cy="15" r="3.6" fill="var(--page)"/><circle cx="${hx}" cy="15" r="3.6" fill="none" stroke="#000" stroke-opacity=".18" stroke-width=".6"/>
      <path d="M${hx + 0.8} 14 C${hx + 2} 2 ${hx - 4} -8 ${hx - 6} -4" fill="none" stroke="#3f4146" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M${hx + 0.8} 14 C${hx + 2} 2 ${hx - 4} -8 ${hx - 6} -4" fill="none" stroke="url(#steel)" stroke-width="1.7" stroke-linecap="round"/>`; }).join("");
  const backInner = `<g transform="translate(70 30) rotate(-.6)">
      ${paper(0, 0, 560, 362, "#fbfaf4", `${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${66 + i * 24}H560" stroke="#7aa6c9" stroke-opacity=".45" stroke-width=".6"/>`).join("")}<path d="M52 0V362" stroke="#d9706a" stroke-opacity=".55" stroke-width=".8"/><path d="M0 26 H560" stroke="#000" stroke-opacity=".06" stroke-dasharray="2 2"/>`, 2)}
      ${coils}
      ${hand("On paper first, then a day of slices.", 64, 57, 9.5, { width: 1.5, seed: 11, color: "#23262f" })}
      ${rows.map(([t, n], i) => { const y = 112 + i * 72; return `${hand(t, 64, y, 8, { width: 1.45, seed: 20 + i, color: "#23262f" })}${tally(n, 66, y + 12, 40 + i)}`; }).join("")}
      ${hand("The link is the save file", 330, 330, 7.4, { width: 1.4, seed: 31, color: "#23262f" })}
      ${hand("no account, no backend", 336, 350, 6.2, { width: 1.3, seed: 32, color: "#454b5c" })}
      <path d="M322 326 q-14 -6 -24 4" fill="none" stroke="#3d414b" stroke-width=".9" filter="url(#pencil)"/>
    </g>`;
  const back = svg(`<g class="lift">${backInner}</g>`);
  return { front, back };
}

/* ================================================================ Argus Risk: three swing tags */
const ARGUS = {
  label: "Unrealised P&L (USD)", from: "From", age: "Age", stale: "Stale", mark: "Illustrative",
  positions: [
    { symbol: "AAPL", currency: "USD", quantity: 120, cost: 171.2, price: 182.4, age: 1 },
    { symbol: "HSBA.L", currency: "GBP", quantity: 2000, cost: 6.31, price: 6.52, age: 3 },
    { symbol: "TTE.PA", currency: "EUR", quantity: 150, cost: 64.1, price: 61.85, age: 7 },
  ],
  usdPer: { USD: 1, GBP: 1.27, EUR: 1.08 },
  steps: [0.004, -0.006, 0.009, -0.003, 0.005, -0.008],
};
const usdFmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "always" });
const pnl = (p) => usdFmt.format(Math.round(p.quantity * (p.price - p.cost) * ARGUS.usdPer[p.currency])).replace("-", "−");
function tagFace(p, i, id) {
  const stale = Math.floor(p.age) > 5;
  const conv = p.currency === "USD" ? "" : `Converted at ${p.currency}/USD ${ARGUS.usdPer[p.currency].toFixed(2)}`;
  let bars = ""; const r = rng(i + 5); let bx = 14; while (bx < 104) { const w = r() < 0.5 ? 0.8 : 1.7; bars += `<rect x="${r2(bx)}" y="194" width="${w}" height="12" fill="#1c2233"/>`; bx += w + 0.9 + r() * 1.4; }
  return `<path d="M14 0 H106 L120 14 V220 H0 V14 Z" fill="#f7f4ec"/>
    <path d="M14 0 H106 L120 14 V220 H0 V14 Z" filter="url(#grain)" opacity=".55"/>
    <path d="M14 0 H106 L120 14 V220 H0 V14 Z" filter="url(#fibre)" opacity=".3"/>
    <path d="M0 34 H120 V62 H0 Z" fill="#4f86f7"/>
    <path d="M0 34 H120 V62 H0 Z" filter="url(#grain)" opacity=".3"/>
    <text x="60" y="53.5" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" class="rcpt" letter-spacing=".06em">${esc(p.symbol)}</text>
    <text x="10" y="79" font-size="7.4" fill="#3c4560" class="rcpt">${esc(ARGUS.label)}</text>
    <text x="10" y="101" font-size="21" font-weight="700" fill="#111726" class="rcpt" data-v="pnl">${pnl(p)}</text>
    <path d="M10 112 H110" stroke="#1c2233" stroke-width=".7" stroke-dasharray="1.6 1.6"/>
    <text x="10" y="126" font-size="7.4" fill="#3c4560" class="rcpt">${ARGUS.from}</text>
    <text x="10" y="137" font-size="8.6" fill="#111726" class="rcpt" data-v="from">${esc(`${p.symbol} at ${p.price.toFixed(2)} ${p.currency}`)}</text>
    <text x="10" y="148" font-size="6.8" fill="#3c4560" class="rcpt">${esc(conv)}</text>
    <text x="10" y="166" font-size="7.4" fill="#3c4560" class="rcpt">${ARGUS.age}</text>
    <text x="110" y="166" text-anchor="end" font-size="11" font-weight="700" fill="#111726" class="rcpt" data-v="age">${Math.floor(p.age)} s</text>
    <path d="M10 178 H110" stroke="#1c2233" stroke-width=".7" stroke-dasharray="1.6 1.6"/>
    ${bars}
    <text x="60" y="215" text-anchor="middle" font-size="6" fill="#5a6278" class="rcpt" letter-spacing=".06em">${ARGUS.mark}</text>
    ${stale ? stamp(78, 122, ARGUS.stale, { ink: "#c4352b", size: 13, rot: -10, pad: 3.2 }) : ""}
    <circle cx="60" cy="17" r="11.5" fill="#fff"/><circle cx="60" cy="17" r="11.5" filter="url(#grain)" opacity=".35"/>
    <circle cx="60" cy="17" r="11.5" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".6"/>
    <circle cx="60" cy="17" r="5.2" fill="var(--hole)"/>
    <path d="M55.4 18.8 A5.2 5.2 0 0 0 64.6 18.8" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/>
    <path d="M14 0 H106 L120 14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/>`;
}
function argus(id, positions) {
  const xs = [150, 290, 430], rots = [-3, 1.5, 4.5], ty = 92;
  const cord = (d, w = 1.3) => `<path d="${d}" fill="none" stroke="#a59d8b" stroke-width="${w + 0.7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#efe9da" stroke-width="${w}" stroke-linecap="round"/>`;
  const tags = positions.map((p, i) => {
    const x = xs[i];
    /* the string loops through the hole and is knotted above it; this part turns with the tag */
    const back = `<path d="M60 -6 C64 -1 66.5 6 63.6 13" fill="none" stroke="#b9b1a0" stroke-width="1.3" stroke-linecap="round"/>`;
    const front = `${cord("M60 -6 C56 -1 54.6 8 57.2 15.6", 1.2)}
      <ellipse cx="60" cy="-6.4" rx="2.6" ry="2" fill="#efe9da" stroke="#a59d8b" stroke-width=".6"/>
      ${cord("M58.4 -5.2 q-2.6 3.4 -1.6 7", 0.9)}${cord("M61.6 -5 q2.4 2.6 2.8 5.8", 0.9)}`;
    return `<g class="tag" data-tag="${i}" style="transform-origin:${x + 60}px ${ty + 17}px">
      <g transform="translate(${x} ${ty}) rotate(${rots[i]} 60 17)">
        ${back}
        <path d="M6 6 H114 V226 H6Z" fill="#000" opacity=".2" filter="url(#softer)" transform="translate(4 8)"/>
        <g class="tagface">${tagFace(p, i, id)}</g>
        ${front}
      </g>
    </g>`;
  }).join("");
  /* each string from the rail's hook down to its knot */
  const strings = xs.map((x, i) => {
    const a = (rots[i] * Math.PI) / 180;
    const kx = r2(x + 60 + 23 * Math.sin(a)), ky = r2(ty + 17 - 23 * Math.cos(a) - 0.4);
    return cord(`M${x + 60} 30 C${x + 59} 52 ${kx - 1} ${ky - 30} ${kx} ${ky}`);
  }).join("");
  const mount = (x) => `<g transform="translate(${x} 0)">
      <rect x="-9" y="4" width="18" height="40" rx="3" fill="#000" opacity=".25" filter="url(#soft)" transform="translate(1 2)"/>
      <rect x="-9" y="4" width="18" height="40" rx="3" fill="url(#steelv)" stroke="#55575c" stroke-width=".7"/>
      <rect x="-9" y="4" width="18" height="40" rx="3" filter="url(#grain)" opacity=".2"/>
      ${[11, 37].map((y) => `<circle cx="0" cy="${y}" r="3" fill="#6e7076"/><circle cx="0" cy="${y}" r="2.4" fill="url(#steel)"/><path d="M-1.6 ${y}h3.2M0 ${y - 1.6}v3.2" stroke="#4a4c51" stroke-width=".7"/>`).join("")}
      <path d="M-6 25 h12 v6 h-12z" fill="#3a3c41"/>
      <circle cx="0" cy="25" r="6.4" fill="url(#steelv)" stroke="#55575c" stroke-width=".7"/>
      <circle cx="0" cy="25" r="3.4" fill="#2c2f36"/>
    </g>`;
  const rail = `<rect x="104" y="27" width="492" height="5" fill="#000" opacity=".14" filter="url(#soft)" transform="translate(0 3)"/>
    <rect x="100" y="22" width="500" height="6" rx="3" fill="url(#steelv)" stroke="#5c5e63" stroke-width=".6"/>
    <path d="M102 23.6 H598" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>
    ${mount(96)}${mount(604)}
    ${xs.map((x) => `<path d="M${x + 53} 25 C${x + 53} 33 ${x + 67} 33 ${x + 67} 25" fill="none" stroke="#a59d8b" stroke-width="2.2"/><path d="M${x + 53} 25 C${x + 53} 33 ${x + 67} 33 ${x + 67} 25" fill="none" stroke="#efe9da" stroke-width="1.5"/>`).join("")}`;
  const front = svg(`<g style="--hole:var(--page)" transform="translate(350 4) scale(1.13) translate(-350 0)">${rail}${strings}${tags}</g>${lit(id + "f", xs.map((x, i) => `<rect x="${x}" y="92" width="120" height="220" transform="rotate(${rots[i]} ${x + 60} 109)"/>`).join(""))}`);
  /* The back: the wiring card the tags came on. */
  const box = (x, y, w, t) => `<g><rect x="${x + 1}" y="${y + 2}" width="${w}" height="26" rx="3" fill="#000" opacity=".15" filter="url(#soft)"/><rect x="${x}" y="${y}" width="${w}" height="26" rx="3" fill="#fbf9f3" stroke="#1c2233" stroke-width=".8"/><text x="${x + w / 2}" y="${y + 16.6}" text-anchor="middle" font-size="10" class="rcpt" fill="#111726" font-weight="700">${esc(t)}</text></g>`;
  const wire = (d) => `<path d="${d}" fill="none" stroke="#2c4fa8" stroke-width="2.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7fa8ff" stroke-width="1" stroke-linecap="round" transform="translate(-.4 -.6)"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#c7c9cf" stroke="#6d7078" stroke-width=".5"/>`;
  const sv = { sims: ["Prices and FX", "Trades"], pipe: "Kafka", engine: "Risk engine", push: "SignalR", dash: "Dashboard", store: "PostgreSQL" };
  const back = svg(`<g class="lift"><g transform="translate(70 36)">
      ${paper(0, 0, 560, 340, "#e7dcc3", `<circle cx="18" cy="18" r="6" fill="var(--page)"/><circle cx="542" cy="18" r="6" fill="var(--page)"/>`, 4)}
      <text x="40" y="52" font-size="22" fill="#1c2233" class="serif">Four services and a stream.</text>
      <path d="M40 64 H520" stroke="#1c2233" stroke-opacity=".3"/>
      ${wire("M158 103 C190 103 190 132 214 132")}${wire("M158 161 C190 161 190 132 214 132")}
      ${wire("M284 132 H318")}${wire("M418 132 C432 132 432 103 446 103")}${wire("M368 145 V186")}
      ${wire("M500 116 V150 H476")}
      ${box(40, 90, 118, sv.sims[0])}${box(40, 148, 118, sv.sims[1])}
      <g><rect x="214" y="119" width="70" height="26" rx="13" fill="#4f86f7"/><rect x="214" y="119" width="70" height="10" rx="5" fill="#fff" opacity=".25"/><text x="249" y="136" text-anchor="middle" font-size="10" fill="#fff" font-weight="700" class="rcpt">${sv.pipe}</text></g>
      ${box(318, 119, 100, sv.engine)}
      ${box(446, 90, 80, sv.push)}${box(414, 150, 86, sv.dash)}
      <g transform="translate(320 186)"><path d="M0 6 V30 A48 6 0 0 0 96 30 V6" fill="#fbf9f3" stroke="#1c2233" stroke-width=".8"/><ellipse cx="48" cy="6" rx="48" ry="6" fill="#fbf9f3" stroke="#1c2233" stroke-width=".8"/><text x="48" y="27" text-anchor="middle" font-size="10" font-weight="700" class="rcpt" fill="#111726">${sv.store}</text></g>
      ${dot(158, 103)}${dot(158, 161)}${dot(214, 132)}${dot(284, 132)}${dot(318, 132)}${dot(418, 132)}${dot(446, 103)}${dot(368, 145)}${dot(368, 186)}${dot(500, 116)}${dot(476, 150)}
      ${[["A snapshot", "every second"], ["History", "replays at up to 60 times speed"]].map(([k, v], i) => `<text x="40" y="${266 + i * 20}" font-size="10" font-weight="700" class="rcpt" fill="#2c4fa8">${esc(k)}</text><text x="136" y="${266 + i * 20}" font-size="10" class="rcpt" fill="#1c2233">${esc(v)}</text>`).join("")}
    </g></g>`);
  return { front, back };
}

/* ================================================================ Flowtime: a wind-up kitchen timer */
const FLOW = { focus: "Focus", break: "Break", slider: "How long you focused", minutes: (m) => `${m} min` };
const breakMinutes = (m) => Math.ceil((m * 60) / 5 / 60);
function sector(r0, r1, a0, a1) {
  const p = (r, a) => `${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
}
function dialArcs(v) {
  const toA = (m) => (m / 90) * Math.PI * 2 - Math.PI / 2;
  const b = breakMinutes(v);
  return `<path d="${sector(88, 104, toA(0), toA(v))}" fill="#2a211b" fill-opacity=".92" filter="url(#rough)"/>
    <path d="${sector(88, 104, toA(v), toA(Math.min(89.9, v + b)))}" fill="#2a211b" fill-opacity=".28" filter="url(#rough)"/>`;
}
function flowtime(id, v = 38) {
  const cx = 350, cy = 196;
  const ticks = Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2 - Math.PI / 2; const major = i % 10 === 0, mid = i % 5 === 0; const r0 = major ? 106 : mid ? 112 : 116; return `<path d="M${r2(Math.cos(a) * r0)} ${r2(Math.sin(a) * r0)}L${r2(Math.cos(a) * 124)} ${r2(Math.sin(a) * 124)}" stroke="#2a211b" stroke-width="${major ? 1.8 : mid ? 1.1 : 0.6}"/>`; }).join("");
  const nums = Array.from({ length: 9 }, (_, i) => { const m = i * 10; const a = (m / 90) * Math.PI * 2 - Math.PI / 2; return `<text x="${r2(Math.cos(a) * 72)}" y="${r2(Math.sin(a) * 72 + 7)}" text-anchor="middle" font-size="20" class="serif" fill="#2a211b" font-weight="500" transform="rotate(${m * 4} ${r2(Math.cos(a) * 72)} ${r2(Math.sin(a) * 72)})">${m}</text>`; }).join("");
  const knurl = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return `<path d="M${r2(Math.cos(a) * 30)} ${r2(Math.sin(a) * 30)}L${r2(Math.cos(a) * 34)} ${r2(Math.sin(a) * 34)}" stroke="#000" stroke-opacity=".35" stroke-width="1"/>`; }).join("");
  const defs = `<defs>
    <radialGradient id="${id}-plate" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#eeede9"/><stop offset=".55" stop-color="#bebdb7"/><stop offset="1" stop-color="#8d8c87"/></radialGradient>
    <radialGradient id="${id}-enamel" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#fbf8f0"/><stop offset=".75" stop-color="#f1eadb"/><stop offset="1" stop-color="#ddd2bc"/></radialGradient>
    <radialGradient id="${id}-knob" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#6b5646"/><stop offset=".45" stop-color="#2a211b"/><stop offset="1" stop-color="#120d0a"/></radialGradient>
    <radialGradient id="${id}-shell" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="#7a6150"/><stop offset=".3" stop-color="#3f3128"/><stop offset=".7" stop-color="#2a211b"/><stop offset="1" stop-color="#110c09"/></radialGradient>
    <linearGradient id="${id}-foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2d24"/><stop offset=".5" stop-color="#241b16"/><stop offset="1" stop-color="#0f0b08"/></linearGradient>
    <linearGradient id="${id}-bez" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeab5"/><stop offset=".22" stop-color="#c99a3d"/><stop offset=".45" stop-color="#f3dc98"/><stop offset=".7" stop-color="#8f6a20"/><stop offset=".86" stop-color="#e4c77e"/><stop offset="1" stop-color="#6b4d15"/></linearGradient>
  </defs>`;
  const front = svg(`${defs}
    <ellipse cx="${cx}" cy="${cy + 190}" rx="150" ry="13" fill="rgb(var(--cast))" opacity=".34" filter="url(#softer)"/>
    <g transform="translate(${cx} ${cy})">
      <path d="M-104 150 Q-112 186 -84 190 H84 Q112 186 104 150 Z" fill="url(#${id}-foot)"/>
      <path d="M-96 186 Q0 194 96 186" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/>
      <path d="M-102 156 Q0 166 102 156" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.2"/>
      <circle cy="8" r="162" fill="url(#${id}-shell)"/>
      <circle cy="8" r="162" filter="url(#grain)" opacity=".18"/>
      <path d="M-150 -30 A162 162 0 0 1 -30 -150" transform="translate(0 8)" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3.4" stroke-linecap="round" filter="url(#soft)"/>
      <path d="M111.7 111.7 A158 158 0 0 1 59.2 146.5" transform="translate(0 8)" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2" stroke-linecap="round"/>
      <circle r="150" fill="#000" opacity=".35" filter="url(#soft)" transform="translate(0 4)"/>
      <circle r="150" fill="url(#${id}-bez)"/>
      <circle r="150" fill="none" stroke="#5a4010" stroke-width="1"/>
      <circle r="148" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>
      <circle r="134" fill="#6b4d15"/>
      <g class="dialface" data-dial style="transform:rotate(${-v * 4}deg)">
        <circle r="132" fill="url(#${id}-enamel)"/>
        <circle r="132" filter="url(#grain)" opacity=".28"/>
        <g data-arcs>${dialArcs(v)}</g>
        ${ticks}${nums}
        <circle r="131" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
      </g>
      <path d="M-120 -60 A132 132 0 0 1 -40 -126" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" filter="url(#soft)"/>
      <path d="M0 -133 L-9 -150 H9 Z" fill="url(#${id}-bez)" stroke="#5a4010" stroke-width=".8"/>
      <path d="M0 -136 L-4.5 -146 H4.5 Z" fill="#2a211b"/>
      <circle r="38" fill="#000" opacity=".3" filter="url(#soft)" transform="translate(3 5)"/>
      <circle r="34" fill="url(#${id}-knob)"/>
      ${knurl}
      <circle r="27" fill="url(#${id}-knob)"/>
      <ellipse cx="-9" cy="-11" rx="10" ry="6" fill="#fff" opacity=".22" transform="rotate(-30 -9 -11)"/>
    </g>
    ${lit(id + "f", `<circle cx="${cx}" cy="${cy}" r="150"/>`)}`);
  /* The back: the shell's underside, a stamped steel base plate with screws and vents, two cards held under a clip. */
  const card = (x, y, rot, name, line, focus, rest, cut) => {
    const u = 2.2;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="1" y="2" width="118" height="70" rx="2" fill="#000" opacity=".28" filter="url(#soft)"/>
      ${paper(0, 0, 118, 70, "#f6f1e4", "", 2)}
      <text x="9" y="27" font-size="13" class="serif" fill="#2a211b">${esc(name)}</text>
      <text x="9" y="40" font-size="7" class="svgtext" fill="#4a3d33">${esc(line)}</text>
      <rect x="9" y="49" width="${focus * u}" height="9" fill="#2a211b"/>
      <rect x="${9 + focus * u + 1.5}" y="49" width="${rest * u}" height="9" fill="#2a211b" fill-opacity=".3"/>
      ${cut ? `<path d="M${9 + focus * u + 0.6} 45 v17" stroke="#c4352b" stroke-width="1.2"/>` : ""}
    </g>`;
  };
  const vents = (() => { let d = ""; [[64, 96], [78, 84], [92, 68], [106, 44]].forEach(([y, half]) => { for (let x = -half; x + 14 <= half; x += 19) d += `<rect x="${x}" y="${y}" width="14" height="4.4" rx="2.2" fill="#2b2a27"/><path d="M${x + 2} ${y + 4.9} h10" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>`; }); return d; })();
  const back = svg(`${defs}<ellipse cx="${cx}" cy="${cy + 176}" rx="150" ry="12" fill="rgb(var(--cast))" opacity=".3" filter="url(#softer)"/>
    <g transform="translate(${cx} ${cy})">
      <circle r="162" fill="url(#${id}-shell)"/>
      <circle r="162" filter="url(#grain)" opacity=".18"/>
      <circle r="148" fill="url(#${id}-plate)"/>
      ${Array.from({ length: 28 }, (_, i) => `<circle r="${146 - i * 5}" fill="none" stroke="${i % 2 ? "#fff" : "#000"}" stroke-opacity=".045" stroke-width="2.5"/>`).join("")}
      <circle r="148" filter="url(#grain)" opacity=".22"/>
      <circle r="148" fill="none" stroke="#5e5d58" stroke-width="1.4"/>
      <circle r="130" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" transform="translate(-.8 -.8)"/>
      <circle r="130" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.4" transform="translate(.8 .8)"/>
      ${[45, 135, 225, 315].map((deg) => { const a = (deg * Math.PI) / 180, x = r2(Math.cos(a) * 139), y = r2(Math.sin(a) * 139); return `<circle cx="${x}" cy="${y}" r="5.4" fill="#000" opacity=".3" transform="translate(.6 .9)"/><circle cx="${x}" cy="${y}" r="5" fill="url(#steel)" stroke="#55565b" stroke-width=".5"/><path d="M${x - 2.6} ${y}h5.2M${x} ${y - 2.6}v5.2" stroke="#3e3f44" stroke-width="1.1" transform="rotate(${deg / 3} ${x} ${y})"/>`; }).join("")}
      ${vents}
      <text x="0" y="40" text-anchor="middle" font-size="13" class="serif" fill="#1b1512">Pomodoro kept cutting me off mid-flow.</text>
      <text x="0" y="54" text-anchor="middle" font-size="8.4" class="svgtext" fill="#2a211b" letter-spacing=".03em">Illustrative: one 38-minute session</text>
    </g>
    ${card(cx - 125, cy - 70, -2.5, "Pomodoro", "cut off at 25 min, then 5 off", 25, 5, true)}
    ${card(cx + 7, cy - 68, 2, "Flowtime", "all 38 min, then 8 off", 38, 8, false)}
    <g transform="translate(${cx} ${cy - 70})">
      <rect x="-122" y="-6" width="244" height="13" rx="3" fill="#000" opacity=".3" filter="url(#soft)" transform="translate(1 3)"/>
      <rect x="-122" y="-6" width="244" height="12" rx="3" fill="url(#steelv)" stroke="#55565b" stroke-width=".7"/>
      <path d="M-119 -4.6 H119" stroke="#fff" stroke-opacity=".8" stroke-width=".6"/>
      ${[-113, 113].map((x) => `<circle cx="${x}" cy="0" r="3.4" fill="url(#steel)" stroke="#4a4b50" stroke-width=".6"/><circle cx="${x - 0.8}" cy="-.8" r="1" fill="#fff" opacity=".7"/>`).join("")}
    </g>`);
  return { front, back };
}

window.OBJECTS = { bnp, joveen, optegra, threshold, argus, flowtime, ARGUS, dialArcs, breakMinutes, FLOW, JAR, simulate, plotInk, readout };
