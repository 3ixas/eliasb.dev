/* Off the clock: the still life. Drawn in SVG, moved with transforms by the shared scroll driver (board.js). */
"use strict";
(() => {
const { clamp, span, lerp, out } = Board;
const r2 = (n) => Math.round(n * 100) / 100;
const rng = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const svg = (x, y, w, h, body, attrs = "") => `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false" ${attrs}>${body}</svg>`;
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("");
const lin = (id, x1, y1, x2, y2, list, unit = "") => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${unit ? ` gradientUnits="userSpaceOnUse"` : ""}>${stops(list)}</linearGradient>`;
const rad = (id, cx, cy, r, list) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${/* ground steel: the light falls across the whole stack from the upper left, so one plate carries on from the next */""}
${lin("s-face", 0, 0, 1, 0, [[0, "#8f9193"], [0.1, "#b7b9bb"], [0.24, "#cfd0d1"], [0.4, "#a8aaac"], [0.62, "#868889"], [0.84, "#6c6e71"], [1, "#55575b"]])}
${lin("s-shade", 0, 0, 0, 1, [[0, "#fff", 0.5], [0.07, "#fff", 0.16], [0.4, "#fff", 0], [0.6, "#15171b", 0], [0.9, "#15171b", 0.3], [1, "#0c0d10", 0.62]])}
${lin("s-top", 0, 0, 1, 0, [[0, "#b9bdc1"], [0.22, "#f2f3f4"], [0.5, "#cfd2d5"], [1, "#878b91"]])}
${lin("s-rod", 0, 0, 1, 0, [[0, "#6d7176"], [0.12, "#c9ccd0"], [0.26, "#ffffff"], [0.4, "#d9dbde"], [0.56, "#80848a"], [0.74, "#3e4147"], [0.88, "#85898f"], [1, "#4a4d53"]])}
${lin("s-stem", 0, 0, 1, 0, [[0, "#8f9399"], [0.2, "#eceeef"], [0.5, "#b3b7bb"], [0.85, "#6f7379"], [1, "#4c4f55"]])}
${lin("s-paint", 0, 0, 0, 1, [[0, "#5b5f66"], [0.12, "#3a3d43"], [0.55, "#25272c"], [1, "#101114"]])}
${lin("s-paint-x", 0, 0, 1, 0, [[0, "#fff", 0.04], [0.2, "#fff", 0.2], [0.36, "#fff", 0.04], [1, "#000", 0.32]])}
${lin("s-paint-top", 0, 0, 1, 0, [[0, "#5d6168"], [0.24, "#8b9098"], [0.5, "#5a5e65"], [1, "#34373c"]])}
${lin("s-rubber", 0, 0, 1, 0, [[0, "#1c1b1a"], [0.25, "#6b6764"], [0.45, "#383533"], [1, "#0c0b0b"]])}
${lin("s-cable", 0, 0, 1, 0, [[0, "#17181a"], [0.35, "#7e828a"], [0.6, "#2a2c30"], [1, "#0a0a0c"]])}
${rad("s-hole", 0.5, 0.42, 0.6, [[0, "#050506"], [0.75, "#0d0e10"], [1, "#2b2d31"]])}
${lin("s-sink", 0.15, 0.1, 0.85, 0.9, [[0, "#3d4046"], [0.45, "#7d8187"], [1, "#f4f5f6"]])}
${rad("s-screw", 0.36, 0.3, 0.8, [[0, "#ffffff"], [0.5, "#a9abaf"], [1, "#5c5e63"]])}
${rad("s-sheave", 0.36, 0.3, 0.85, [[0, "#f6f7f8"], [0.4, "#b7babe"], [0.8, "#74787e"], [1, "#44474d"]])}
${rad("p-knob", 0.36, 0.28, 0.82, [[0, "#ffb09a"], [0.16, "#f0654a"], [0.48, "#d23c22"], [0.8, "#97200e"], [1, "#641105"]])}
${rad("p-cap", 0.4, 0.34, 0.75, [[0, "#e9573c"], [0.6, "#c43219"], [1, "#8e1d0c"]])}
${lin("tp", 0, 0, 0, 1, [[0, "#faf3dc"], [0.25, "#f2e8c9"], [1, "#e2d3a6"]])}
<filter id="f-brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".003 1.15" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .055  0 0 0 0 .07  0 0 0 -2.6 1.5"/></filter>
<filter id="f-brush-l" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".005 1.4" numOctaves="2" seed="21"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -3.2 1.6"/></filter>
<filter id="f-paint" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.25"/></filter>
<filter id="f-fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .34  0 0 0 0 .27  0 0 0 0 .16  0 0 0 -1.5 .82"/></filter>
<filter id="b1" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1"/></filter>
${rad("s-floor", 0.5, 0.5, 0.5, [[0, "#f0e9dc", 0.15], [0.6, "#f0e9dc", 0.05], [1, "#f0e9dc", 0]])}
<filter id="b2" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="b6" x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b14" x="-40%" y="-300%" width="180%" height="700%"><feGaussianBlur stdDeviation="14 7"/></filter>
</defs></svg>`;

/* ======== The weight stack ======== */
const DAYS = [
  ["Mon", "Upper", "Monday", "Upper body gym"], ["Tue", "Lower", "Tuesday", "Lower body gym"], ["Wed", "Zone 2", "Wednesday", "Zone 2, assault bike"],
  ["Thu", "Upper", "Thursday", "Upper body gym"], ["Fri", "Lower", "Friday", "Lower body gym"], ["Sat", "Rope", "Saturday", "Skipping rope intervals"], ["Sun", "Bike", "Sunday", "Assault bike intervals"],
];
const today = (new Date().getDay() + 6) % 7;
const W = 372, H = 560, PX = 26, PW = 320, P = 44, PH = 43, FOOT = 508, CX = 186, RODS = [70, 302], LIFT = 38;
const plateY = (i) => FOOT - P * (7 - i);
const LUG = [324, plateY(0) + 15];

function plateFace(i) {
  const r = rng(40 + i), y = 0;
  const nick = Array.from({ length: 7 }, () => { const x = r2(r() * (PW - 12) + 4), l = r2(1.5 + r() * 5), low = r() > 0.6; return `<path d="M${x} ${low ? PH - 2.6 : 1.5}h${l}" stroke="#fff" stroke-opacity="${r2(low ? 0.3 : 0.5 + r() * 0.4)}" stroke-width="${r2(0.8 + r() * 0.8)}" stroke-linecap="round"/>`; }).join("");
  const scuff = Array.from({ length: 4 }, () => { const x = 185 + r() * 95, yy = 7 + r() * 28, l = 8 + r() * 26; return `<path d="M${r2(x)} ${r2(yy)}l${r2(l)} ${r2((r() - 0.5) * 5)}" stroke="${r() > 0.5 ? "#fff" : "#16181c"}" stroke-opacity="${r2(0.12 + r() * 0.16)}" stroke-width=".8" stroke-linecap="round"/>`; }).join("");
  const stamp = (x, t, size, weight, sp) => `<g font-size="${size}" font-weight="${weight}" letter-spacing="${sp}"><text x="${x}" y="28.6" fill="#fff" fill-opacity=".62" dy="1">${t}</text><text x="${x}" y="28.6" fill="#16171a">${t}</text></g>`;
  return svg(0, -8, PW, PH + 8, `
    <rect x="3" y="${PH - 4}" width="${PW - 6}" height="6" fill="#08090a"/><rect x=".5" y="0" width="${PW - 1}" height="${PH}" rx="3" fill="url(#s-face)"/>
    <g style="mix-blend-mode:normal"><rect x="1" y="1" width="${PW - 2}" height="${PH - 2}" rx="3" filter="url(#f-brush)" opacity="${r2(0.12 + r() * 0.08)}"/><rect x="1" y="1" width="${PW - 2}" height="${PH - 2}" rx="3" filter="url(#f-brush-l)" opacity=".22"/></g>
    <path d="M${r2(52 + r() * 34)} 2h${r2(40 + r() * 24)}l-22 ${PH - 4}h-44z" fill="#fff" opacity="${r2(0.1 + r() * 0.13)}" filter="url(#b2)"/>
    ${scuff}
    <rect x=".5" y="0" width="${PW - 1}" height="${PH}" rx="3" fill="url(#s-shade)"/>
    <path d="M3 .7H${PW - 3}" stroke="#fff" stroke-opacity=".95" stroke-width="1.3"/><path d="M3 2.6H${PW - 3}" stroke="#2c2e33" stroke-opacity=".18" stroke-width=".8"/>
    <path d="M3 ${PH - 3.1}H${PW - 3}" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/><path d="M2.6 ${PH - 1}H${PW - 2.6}" stroke="#0b0c0e" stroke-opacity=".8" stroke-width="1.8"/>
    <path d="M1.2 3V${PH - 3}" stroke="#fff" stroke-opacity=".75" stroke-width="1"/><path d="M${PW - 1.3} 3V${PH - 3}" stroke="#17181b" stroke-opacity=".65" stroke-width="1.6"/>
    ${nick}
    <ellipse cx="${CX - PX + 2}" cy="${PH / 2 + 2}" rx="13.5" ry="13" fill="#000" opacity=".2" filter="url(#b1)"/>
    <circle cx="${CX - PX}" cy="${PH / 2}" r="11.6" fill="url(#s-sink)"/><circle cx="${CX - PX}" cy="${PH / 2}" r="8.2" fill="url(#s-hole)"/><path d="M${CX - PX - 6.4} ${PH / 2 + 5.2}A8.2 8.2 0 0 0 ${CX - PX + 8} ${PH / 2 + 1.6}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/>
    ${stamp(20, DAYS[i][0], 21, 650, "-.2")}${stamp(74, DAYS[i][1], 16, 500, "0")}
    ${i === 0 ? `<g><circle cx="${LUG[0] - PX}" cy="15.6" r="7" fill="#000" opacity=".35" filter="url(#b1)"/><circle cx="${LUG[0] - PX}" cy="14.6" r="6" fill="url(#s-screw)" stroke="#3b3d42" stroke-width=".7"/><circle cx="${LUG[0] - PX}" cy="14.6" r="2.4" fill="#22242a"/></g>` : ""}`);
}
/* What is seen of a plate from above, when the one over it has gone up: its ground top, the rods' bushings, the stem's hole. */
const plateTop = (i) => svg(0, -9, PW, 14, `<path d="M6 -8.4H${PW - 6}L${PW - 0.6} 4H.6Z" fill="url(#s-top)"/><path d="M6 -8.4H${PW - 6}" stroke="#50545a" stroke-width=".8"/>
  ${RODS.map((x) => `<ellipse cx="${x - PX}" cy="-4" rx="13" ry="3.5" fill="#2a2b2f"/><ellipse cx="${x - PX}" cy="-4.4" rx="10.5" ry="2.6" fill="#0c0c0e"/>`).join("")}<ellipse cx="${CX - PX}" cy="-4" rx="13.5" ry="3.3" fill="#0b0b0d"/>
  <g class="st__ao"><rect x="4" y="-8.4" width="${PW - 8}" height="9" fill="#0b0c0e" opacity=".26"/></g>`);

function stackParts() {
  const tube = (x, y, w, h, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#s-paint)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#s-paint-x)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" filter="url(#f-paint)" opacity=".1"/><path d="M${x + 3} ${y + 0.8}H${x + w - 3}" stroke="#aeb3bb" stroke-opacity=".8" stroke-width="1.1"/><path d="M${x + 3} ${y + h - 0.8}H${x + w - 3}" stroke="#7d838c" stroke-opacity=".35" stroke-width=".8"/>`;
  const bolt = (x, y, r = 6, turn = 12) => `<g transform="translate(${x} ${y})"><circle r="${r + 2.4}" cx=".8" cy="1.4" fill="#000" opacity=".5" filter="url(#b1)"/><circle r="${r + 1.6}" fill="url(#s-screw)"/><path transform="rotate(${turn})" d="M${Array.from({ length: 6 }, (_, k) => `${r2(Math.cos(k * Math.PI / 3) * r)} ${r2(Math.sin(k * Math.PI / 3) * r)}`).join("L")}Z" fill="url(#s-sheave)" stroke="#33363b" stroke-width=".7"/><path d="M${-r * 0.5} ${-r * 0.62}H${r * 0.4}" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/></g>`;
  const base = `
    <g class="st__ground"><ellipse class="floor" cx="200" cy="562" rx="250" ry="17" fill="url(#s-floor)"/><ellipse cx="208" cy="562" rx="206" ry="9" fill="#14110c" opacity=".2" filter="url(#b14)"/><ellipse cx="194" cy="560.5" rx="180" ry="3.2" fill="#0e0b07" opacity=".5" filter="url(#b2)"/></g>
    ${[[24, 46], [302, 46]].map(([x, w]) => `<path d="M${x} 551H${x + w}L${x + w - 3} 560.4H${x + 3}Z" fill="url(#s-rubber)"/><path d="M${x + 3} 560H${x + w - 3}" stroke="#000" stroke-width="1"/>`).join("")}
    <path d="M18 518H354L368 529H4Z" fill="url(#s-paint-top)"/><path d="M18 518H354" stroke="#9aa0a8" stroke-opacity=".6" stroke-width=".7"/>
    <path d="M40 519.5H336L344 528H36Z" fill="#000" opacity=".42" filter="url(#b2)"/>
    ${tube(4, 528, 364, 25)}${bolt(30, 540.5, 5.4, 8)}${bolt(342, 540.5, 5.4, 24)}`;
  const rods = `${RODS.map((x) => `
    <rect x="${x - 6.5}" y="66" width="13" height="456" rx="2" fill="url(#s-rod)"/><ellipse cx="${x}" cy="66.5" rx="6.4" ry="2" fill="#f3f4f5"/>
    <path d="M${x - 17} 509C${x - 17} 505.600 ${x + 17} 505.600 ${x + 17} 509V518C${x + 17} 524 ${x - 17} 524 ${x - 17} 518Z" fill="url(#s-rubber)"/><path d="M${x - 16.4} 514.500C${x - 12} 518 ${x + 12} 518 ${x + 16.4} 514.500" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/>`).join("")}`;
  const holes = Array.from({ length: 7 }, (_, i) => `<circle cx="${CX}" cy="${plateY(i) + PH / 2}" r="5.6" fill="#0c0d0f"/><path d="M${CX - 4} ${plateY(i) + PH / 2 + 4}A5.6 5.6 0 0 0 ${CX + 5.4} ${plateY(i) + PH / 2 + 1}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9"/>`).join("");
  const head = `
    <rect x="${CX - 10.5}" y="168" width="21" height="334" rx="3" fill="url(#s-stem)"/><path d="M${CX - 9.800} 172V500" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>${holes}
    <ellipse cx="${CX + 4}" cy="199" rx="36" ry="3" fill="#000" opacity=".45" filter="url(#b1)"/>
    <path d="M${CX - 30} 190H${CX + 30}V200H${CX - 30}Z" fill="url(#s-face)"/><path d="M${CX - 30} 190H${CX + 30}V200H${CX - 30}Z" fill="url(#s-shade)"/><path d="M${CX - 29.500} 190.500H${CX + 29.500}" stroke="#fff" stroke-width="1"/>
    <path d="M${CX - 13} 178H${CX + 13}L${CX + 15} 190H${CX - 15}Z" fill="url(#s-rod)"/>${[-6, 4].map((d) => `<path d="M${CX + d} 178.500V189.500" stroke="#2a2c31" stroke-opacity=".4" stroke-width=".9"/>`).join("")}<path d="M${CX - 13} 178.400H${CX + 13}" stroke="#fff" stroke-opacity=".9" stroke-width="1"/>
    <rect x="${CX - 6}" y="154" width="12" height="25" rx="2.4" fill="url(#s-rod)"/>${[160, 165, 170].map((y) => `<path d="M${CX - 6} ${y}h12" stroke="#1f2125" stroke-opacity=".5" stroke-width="1.100"/><path d="M${CX - 6} ${y + 1.100}h12" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>`).join("")}`;
  const top = `
    <path d="M${CX + 2} 64L${CX + 8} 34A11.500 11.500 0 0 1 ${CX + 30} 34L${CX + 36} 64Z" fill="url(#s-paint)" stroke="#0c0d0f" stroke-width=".6"/>
    <g transform="translate(${CX + 19} 44)"><g class="st__sheave"><circle r="21.500" fill="#1d1f23"/><circle r="21" fill="url(#s-sheave)"/><circle r="16.500" fill="none" stroke="#2b2d32" stroke-opacity=".55" stroke-width="1"/>${[0, 72, 144, 216, 288].map((a) => `<circle transform="rotate(${a}) translate(0 -11.200)" r="3.100" fill="#24262b"/>`).join("")}</g>
      <path d="M-21.400 0A21.400 21.400 0 0 1 21.400 0" fill="none" stroke="#111214" stroke-width="4.600"/><path d="M-21.400 -1A21.400 21.400 0 0 1 6 -20.600" fill="none" stroke="#8b9098" stroke-width="1.200"/></g>
    ${bolt(CX + 19, 44, 4.400, 0)}
    <path d="M48 62H324L334 68H38Z" fill="url(#s-paint-top)"/>${tube(36, 67, 300, 24)}
    ${RODS.map((x) => `<rect x="${x - 13}" y="90" width="26" height="11" rx="2" fill="url(#s-rod)"/><path d="M${x - 13} 91.500h26" stroke="#000" stroke-opacity=".55" stroke-width="2"/><circle cx="${x}" cy="96.500" r="2.300" fill="#1b1c20"/>`).join("")}
    ${bolt(RODS[0], 79, 5.200, 30)}${bolt(RODS[1], 79, 5.200, 4)}<rect x="${CX - 7}" y="88.500" width="14" height="5.500" rx="1.600" fill="#0d0d0f"/>`;
  const cable = `<rect x="${CX + 35.8}" y="44" width="4.4" height="460" fill="url(#s-cable)"/><rect x="${CX - 2.4}" y="44" width="4.8" height="140" fill="url(#s-cable)"/>`;
  return { base, rods, head, top, cable };
}

const stack = {
  k: today, hover: today, lift: 0, pull: 0, pinY: plateY(today) + PH / 2, run: 0, arr: null,
  html() {
    const p = stackParts(), full = (b) => svg(0, 0, W, H, b);
    const box = (y, h) => `left:${r2((PX / W) * 100)}%;width:${r2((PW / W) * 100)}%;top:${r2((y / H) * 100)}%;height:${r2((h / H) * 100)}%`;
    return `<div class="st"><div class="st__base">${full(p.base)}</div><div class="st__cable fly">${full(p.cable)}</div>
      ${DAYS.map((_, i) => `<div class="st__back fly" style="${box(plateY(i) - 9, 14)}">${plateTop(i)}</div>`).join("")}
      <div class="st__rods">${full(p.rods)}</div><div class="st__head fly">${full(p.head)}</div>
      <div class="st__week" role="radiogroup" aria-label="My training week">${DAYS.map((d, i) => `<div class="st__plate fly" role="radio" aria-checked="${i === today}" tabindex="${i === today ? 0 : -1}" aria-label="${d[2]}: ${d[3]}" data-i="${i}" style="${box(plateY(i), PH)}">${plateFace(i).replace("<svg ", `<svg style="top:${r2((-8 / PH) * 100)}%;height:${r2(((PH + 8) / PH) * 100)}%" `)}</div>`).join("")}</div>
      <div class="st__top fly">${full(p.top)}</div>
      <div class="st__cord">${full(`<defs><path id="cord-d"/></defs><use href="#cord-d" class="cord-s" fill="none" stroke="#0c0906" stroke-opacity=".26" stroke-width="3.600" transform="translate(3.500 5)"/><use href="#cord-d" fill="none" stroke="#131316" stroke-width="3.900" stroke-linecap="round"/><use href="#cord-d" fill="none" stroke="#9a9fa8" stroke-width="1.200" stroke-linecap="round" transform="translate(-.5 -.7)"/>`)}</div>
      <div class="st__pin fly" style="left:${r2(((CX - 24) / W) * 100)}%;width:${r2((48 / W) * 100)}%;top:${r2((-24 / H) * 100)}%;height:${r2((48 / H) * 100)}%">${svg(-24, -24, 48, 48, `
        <g class="pin-cast"><circle cx="3.500" cy="5" r="16.500" fill="#0a0705" opacity=".5" filter="url(#b2)"/></g>
        <g class="pin-shank"><path d="M0 0L-9 -13" stroke="#3f4248" stroke-width="10.500"/><path d="M-1.600 1L-10.600 -12" stroke="#e7e9eb" stroke-width="3.400"/></g>
        <g class="pin-knob"><circle r="16.400" fill="#4d0c03"/>${Array.from({ length: 24 }, (_, n) => `<rect transform="rotate(${n * 15})" x="-1.500" y="-17.400" width="3" height="4" rx="1.200" fill="${n < 4 || n > 17 ? "#f08468" : "#7d1a0a"}"/>`).join("")}<circle r="15.200" fill="url(#p-knob)"/><circle r="9.600" fill="url(#p-cap)"/><circle r="9.600" fill="none" stroke="#5d1005" stroke-opacity=".6" stroke-width="1"/><path d="M-12 -3A12.400 12.400 0 0 1 -2 -12.200" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.200" stroke-linecap="round" filter="url(#b1)"/><circle cx="9.400" cy="9" r="2.700" fill="#33363b"/><circle cx="9" cy="8.600" r="1.500" fill="#d7d9dc"/></g>`)}</div></div>`;
  },
  init(el) {
    this.el = $(".st", el); this.plates = $$(".st__plate", el); this.backs = $$(".st__back", el); this.head = $(".st__head", el); this.top = $(".st__top", el); this.cable = $(".st__cable", el); this.pin = $(".st__pin", el);
    this.cord = $("#cord-d", el); this.knob = $(".pin-knob", el); this.cast = $(".pin-cast", el); this.shank = $(".pin-shank", el); this.sheave = $(".st__sheave", el); this.ao = $$(".st__ao", el);
    this.k_ = $(".wk__k", el); this.session = $(".wk__session", el); this.say(this.k);
    const pick = (i, focus) => { if (focus) this.plates[i].focus({ preventScroll: true }); this.select(i); };
    this.plates.forEach((p, i) => {
      p.addEventListener("click", () => pick(i));
      p.addEventListener("keydown", (e) => {
        const to = { ArrowDown: Math.min(6, i + 1), ArrowRight: Math.min(6, i + 1), ArrowUp: Math.max(0, i - 1), ArrowLeft: Math.max(0, i - 1), Home: 0, End: 6, " ": i, Enter: i }[e.key];
        if (to == null) return;
        e.preventDefault(); if (to !== i || e.key === " " || e.key === "Enter") pick(to, true);
      });
    });
    let from = null;
    this.pin.addEventListener("pointerdown", (e) => { if (e.button) return; from = { y: e.clientY, at: this.pinY, moved: false }; this.pin.setPointerCapture(e.pointerId); cancelAnimationFrame(this.run); e.preventDefault(); });
    this.pin.addEventListener("pointermove", (e) => {
      if (!from) return;
      const dy = (e.clientY - from.y) / this.u; if (Math.abs(dy) > 4) from.moved = true; if (!from.moved) return;
      this.lift = 0; this.pull = 1; this.pinY = Math.max(plateY(0) + PH / 2, Math.min(plateY(6) + PH / 2, from.at + dy));
      const near = Math.round((this.pinY - PH / 2 - plateY(0)) / P); if (near !== this.hover) { this.hover = near; this.say(near); }
      this.draw();
    });
    const drop = () => { if (!from) return; const moved = from.moved; from = null; const i = moved ? this.hover : this.k; this.plates[i].focus({ preventScroll: true, focusVisible: false }); this.select(i); };
    this.pin.addEventListener("pointerup", drop); this.pin.addEventListener("pointercancel", drop);
  },
  say(i) {
    this.k_.textContent = (i === today ? "Today" : DAYS[i][2]) + "’s workout";
    this.session.textContent = DAYS[i][3];
  },
  select(i) {
    cancelAnimationFrame(this.run);
    const changed = this.k !== i; this.k = this.hover = i;
    this.plates.forEach((p, n) => { p.setAttribute("aria-checked", n === i); p.tabIndex = n === i ? 0 : -1; });
    const to = plateY(i) + PH / 2;
    if (Board.env.reduced) { this.pinY = to; this.lift = this.pull = 0; this.say(i); this.draw(); return; }
    const y0 = this.pinY, pull0 = this.pull, lift0 = this.lift, far = Math.abs(to - y0);
    const goes = far > 1 || changed, A = goes ? (pull0 > 0.9 ? 0 : 130) : 0, B = goes ? 120 + far * 0.55 : 0, C = goes || pull0 ? 110 : 0;
    const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let t0 = 0, said = !changed && this.session.textContent === DAYS[i][3];
    if (!said) this.session.dataset.off = "";
    const step = (now) => {
      t0 ||= now; let t = now - t0;
      const down = clamp(t / 150); if (goes || lift0) this.lift = lift0 * (1 - down * down);
      this.pull = A && t < A ? lerp(pull0, 1, out(t / A)) : 1; this.pinY = y0;
      if (t >= A) this.pinY = lerp(y0, to, inOut(clamp((t - A) / (B || 1))));
      if (t >= A + B) this.pull = C ? 1 - Math.pow(clamp((t - A - B) / C), 2) : 0;
      if (!said && t > A + B * 0.6) { said = true; this.say(i); delete this.session.dataset.off; }
      t -= A + B + C + (lift0 && !goes ? 150 : 40);
      if (t > 0) {
        /* Up against the weight: the cable takes the strain, the plates come away slowly and then run; down under control, and the last of it drops. */
        const UP = 620, HOLD = 110, DN = 520, e = (x) => 1 - Math.pow(1 - x * x * (1.6 - 0.6 * x), 2.2);
        if (t < UP) this.lift = LIFT * e(t / UP);
        else if (t < UP + HOLD) this.lift = LIFT + 1.2 * Math.sin(((t - UP) / HOLD) * Math.PI);
        else if (t < UP + HOLD + DN) { const x = (t - UP - HOLD) / DN; this.lift = LIFT * (1 - x * x * (1.5 - 0.5 * x)); }
        else { const x = (t - UP - HOLD - DN) / 230; this.lift = x < 1 ? Math.abs(Math.sin(x * Math.PI * 2)) * 2.6 * (1 - x) * (1 - x) : 0; if (x >= 1) { this.draw(); return; } }
      }
      this.draw(); this.run = requestAnimationFrame(step);
    };
    this.run = requestAnimationFrame(step);
  },
  /* p: the stack's own progress; left: how far a part must go to be out of the window's left edge. Every part comes in over
     the tops of the rods, so nothing crosses a word, and is let down them: Sunday first. */
  scrub(p, left) {
    const a = { plates: [], tx: 0, ty: 0, hang: 0, bump: 0 }, down = (t) => t * t * (3 - 2 * t);
    for (let i = 0; i < 7; i++) {
      const t = span(p, (6 - i) * 0.085, (6 - i) * 0.085 + 0.2);
      a.plates[i] = [-(1 - out(span(t, 0, 0.55))) * (left + PW + 40), -(1 - down(span(t, 0.46, 1))) * (plateY(i) - 12)];
    }
    const t = span(p, 0.67, 0.85); a.tx = -(1 - out(span(t, 0, 0.66))) * (left + W); a.ty = -(1 - down(span(t, 0.6, 1))) * 44;
    const h = span(p, 0.84, 0.945); a.hang = 1 - down(h);
    a.bump = Math.sin(span(p, 0.945, 1) * Math.PI) * 16;
    this.arr = a; this.draw();
  },
  draw() {
    const u = this.u, a = this.arr; if (!u || !a) return;
    const lift = Math.max(this.lift, a.bump), px = (n) => r2(n * u) + "px";
    const up = this.k;
    for (let i = 0; i < 7; i++) {
      const [x, y0] = a.plates[i], y = y0 - (i <= up ? lift : 0), v = `translate3d(${px(x + [0.5, -0.8, 0.2, 0.9, -0.4, 0.6, 0][i])},${px(y)},0)`;
      this.plates[i].style.transform = v; this.backs[i].style.transform = v;
    }
    this.head.style.transform = `translate3d(${px(a.tx)},${px(a.ty - lift)},0)`; this.head.style.clipPath = a.ty ? "inset(-5% -5% 59% -5%)" : "";
    this.top.style.transform = this.cable.style.transform = `translate3d(${px(a.tx)},${px(a.ty)},0)`;
    this.sheave.setAttribute("transform", `rotate(${r2((lift / 21) * 57.3)})`);
    /* the pin: hanging from its cord until it is put in */
    const lug = [LUG[0] + a.plates[0][0], LUG[1] + a.plates[0][1] - lift], hang = [lug[0] + 4, lug[1] + 96];
    const pull = Math.max(this.pull, clamp(a.hang * 4)), home = [CX + pull * 8, this.pinY - lift + pull * 11];
    const x = lerp(home[0], hang[0], a.hang), y = lerp(home[1], hang[1], a.hang);
    this.pin.style.transform = `translate3d(${px(x - CX)},${px(y)},0)`;
    this.shank.setAttribute("opacity", a.hang > 0.02 ? 1 : 1); this.shank.setAttribute("transform", `scale(${r2(Math.max(0.01, pull))})`);
    this.cast.setAttribute("transform", `translate(${r2(pull * 5)} ${r2(pull * 8)})`); this.cast.setAttribute("opacity", r2(1 - pull * 0.45));
    this.cord.setAttribute("d", coil([x + 9.4, y + 9], lug, a.hang));
  },
};
/* A coiled cord from the pin's eye to its lug: a hanging curve with the coil wound along it. */
function coil(a, b, hang) {
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]), slack = Math.max(20, 150 - d * 0.5) * (1 - hang * 0.8), side = 36 * (1 - hang);
  const c1 = [a[0] + 34 * (1 - hang) + 6, a[1] + slack * 0.95 + 8], c2 = [b[0] + side * 0.9 + 4, b[1] + slack + d * 0.3];
  const N = 46 * 9; let s = "", q = null;
  for (let n = 0; n <= N; n++) {
    const t = n / N, m = 1 - t, A = m * m * m, B = 3 * m * m * t, C = 3 * m * t * t, D = t * t * t;
    const x = A * a[0] + B * c1[0] + C * c2[0] + D * b[0], y = A * a[1] + B * c1[1] + C * c2[1] + D * b[1];
    const tx = 3 * (m * m * (c1[0] - a[0]) + 2 * m * t * (c2[0] - c1[0]) + t * t * (b[0] - c2[0])), ty = 3 * (m * m * (c1[1] - a[1]) + 2 * m * t * (c2[1] - c1[1]) + t * t * (b[1] - c2[1]));
    const l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, w = (n / 9) * 2 * Math.PI, e = Math.min(1, t * 14, m * 14) * 4.3;
    s += `${n ? "L" : "M"}${r2(x + nx * Math.sin(w) * e + (tx / l) * Math.cos(w) * e * 0.55)} ${r2(y + ny * Math.sin(w) * e + (ty / l) * Math.cos(w) * e * 0.55)}`;
  }
  return s;
}

/* ======== The book: a paperback standing on its tail, turned so its spine meets the light ======== */
const arrow = `<span aria-hidden="true">↗︎</span>`;
const bookHtml = `<a class="thing bk" href="https://www.goodreads.com/user/show/171686303-elias-bennett" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1">
  <span class="bk__box"><span class="bk__front"><img src="img/book.jpg" alt="" draggable="false"><i></i></span>
  <span class="bk__spine" aria-hidden="true"><i></i><b>A Game of Thrones</b></span><span class="bk__pages"></span></span></a>`;

/* ======== The ticket: what is left of one when the usher has torn it, the poster printed on its card ======== */
function ticketHtml() {
  const r = rng(12), w = 96, h = 208;
  let top = `M0 9`; for (let x = 0; x < w; x += 4) { const rag = x > 56 && x < 78 ? r() * 4 - 1 : 0; top += `L${x + 0.9} ${r2(6 + r() * 1.6 + rag)}A1.500 1.500 0 0 0 ${x + 3.1} ${r2(6 + r() * 1.6 + rag)}`; } top += `L${w} 8`;
  const body = `${top}V143a4.500 4.500 0 0 0 0 9V${h - 3}Q${w} ${h} ${w - 3} ${h}H3Q0 ${h} 0 ${h - 3}V152a4.500 4.500 0 0 0 0 -9Z`;
  let bars = "", x = 10; while (x < 84) { const b = [1, 1, 2, 3][Math.floor(r() * 4)]; if (x + b > 86) break; bars += `<rect x="${x}" y="180" width="${b}" height="19"/>`; x += b + 1 + Math.floor(r() * 2.4); }
  return `<a class="thing tk" href="https://letterboxd.com/3lxas/film/dune-part-three/" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1">${svg(0, 0, w, h, `
    <defs><clipPath id="tk-c"><path d="${body}"/></clipPath>${lin("tk-l", 0, 0, 1, 1, [[0, "#fff", 0.34], [0.35, "#fff", 0.04], [0.7, "#000", 0], [1, "#2a1600", 0.2]])}</defs>
    <path d="${body}" transform="translate(1.500 1.600)" fill="#b3a27f"/><path d="${body}" fill="#f5eedd"/>
    <g clip-path="url(#tk-c)"><image href="img/film.jpg" x="0" y="4" width="${w}" height="144" preserveAspectRatio="xMidYMid slice"/><path d="${top}" fill="none" stroke="#fffdf4" stroke-width="5"/>
      <rect x="0" y="147" width="${w}" height="64" fill="#f3ead5"/><rect x="0" y="147" width="${w}" height="64" filter="url(#f-fibre)" opacity=".2"/>
      <path d="M6 147.500H${w - 6}" stroke="#8f7c58" stroke-width="1.300" stroke-dasharray="3 2.600"/>
      <text x="10" y="171" font-family="Instrument Sans" font-size="15" font-weight="600" fill="#2a2118">16 Dec</text>${`<g fill="#2a2118">${bars}</g>`}
      <rect width="${w}" height="${h}" fill="url(#tk-l)"/></g>
    <path d="M.6 10V142M.6 153V205" stroke="#fff" stroke-opacity=".8" stroke-width="1"/>`)}</a>`;
}

/* ======== Handwriting: one pen line a letter, from the jar's label (board 4's hand.js) ======== */
const GLYPHS = { a: [8.5, "M7 -8 C5 -10.6 1 -10 .8 -5 C.6 -.4 5 -.6 7 -4 M7.1 -9.6 L7.3 0"], c: [7.8, "M7 -8.4 C5 -10.6 .5 -10 .5 -5 C.5 0 5.6 .6 7.2 -2"], d: [8.6, "M7 -8 C5 -10.6 .8 -10 .8 -5 C.8 -.4 5 -.6 7 -4 M7.2 -17 L7.3 0"], e: [8.4, "M1 -5 L7.6 -5.6 C7.6 -10.2 1 -11 .8 -5 C.6 0 5.6 .7 7.6 -2"], l: [3.8, "M1.5 -17 L1.5 -1.6 C1.6 0 2.8 .2 3.6 -.6"], n: [8.6, "M1 -10 L1 0 M1 -6 C2 -10 7.5 -11 7.5 -6 L7.6 0"], o: [8.6, "M4.2 -10 C.4 -10 .4 0 4.2 0 C8 0 8 -10 4.2 -10"], r: [6.4, "M1 -10 L1 0 M1 -6 C2 -9.6 4.5 -10.6 6.5 -9.6"], t: [6, "M2.8 -15 L2.8 -1.6 C2.9 0 4.6 .2 5.6 -.8 M0 -9.6 L5.8 -9.9"], u: [8.6, "M1 -10 L1 -4 C1 .6 7 .6 7.3 -4 M7.3 -10 L7.4 0"], O: [12.4, "M6 -17 C0 -17 0 0 6 0 C12 0 12 -17 6 -17"], L: [9, "M1.6 -16.8 L1.2 -.2 L8.4 -.6"], ",": [3.4, "M1.6 -.6 L.4 3"], ".": [3, "M1.2 -.5 L1.3 0"] };
function hand(text, x, y, size, rot, seed) {
  const r = rng(seed); let adv = 0, s = "";
  for (const ch of text) { if (ch === " ") { adv += 5; continue; } const [w, d] = GLYPHS[ch], k = r2(0.94 + r() * 0.12); s += `<path d="${d}" transform="translate(${r2(adv)} ${r2((r() - 0.5) * 1.1)}) rotate(${r2((r() - 0.5) * 6)} ${w / 2} -5) scale(${k})"/>`; adv += w * k + 1.3; }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size / 10}) skewX(-9)" fill="none" stroke="#262b3c" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
}
const photoHtml = `<button type="button" class="thing ph" aria-expanded="false" aria-label="Elias mid-run on a rainy street in central London: Out on a run, central London. (view larger)"><span class="ph__print">
  <img src="img/run.webp" alt="" draggable="false">${svg(0, 0, 160, 208, `${hand("Out on a run,", 17, 180, 7.2, -1.4, 5)}${hand("central London.", 36, 197, 7.2, -1.2, 9)}`)}<i></i></span></button>`;

/* ======== The tear-off block: leaves on a cloth board under a tin strip ======== */
const FACTS = [
  { d: "14", m: "December", y: "1782", img: "img/montgolfier.jpg", at: "50% 12%", t: "The Montgolfier brothers first test fly an unmanned hot air balloon in France; it floats nearly 2.5 km (1.6 mi).", c: "Image: Unidentified painter · Public domain" },
  { d: "14", m: "December", y: "1907", img: "img/lawson.jpg", at: "50% 60%", t: "The Thomas W. Lawson, the largest ever ship without a heat engine, runs aground and founders near the Hellweather’s Reef within the Isles of Scilly in a gale. The pilot and 15 seamen die.", c: "Image: Unknown author · Public domain" },
  { d: "14", m: "December", y: "2004", t: "The Millau Viaduct, the tallest bridge in the world, is formally inaugurated near Millau, France.", c: "" },
];
const perf = (seed, deep) => { const r = rng(seed); let s = ""; for (let n = 0; n <= 54; n++) s += `${r2((n / 54) * 100)}% ${r2(n % 2 ? r() * deep * 0.3 : deep * (0.6 + r() * 0.4))}px,`; return s; };
const leafFace = (f) => `<span class="lf__date"><b>${f.d}</b><span>${f.m}<br>${f.y}</span></span>${f.img ? `<span class="lf__pic"><img src="${f.img}" alt="" style="object-position:${f.at}" draggable="false"></span>` : ""}<span class="lf__fact">${f.t}</span>`;
const calHtml = `<div class="thing cal"><div class="cal__board"><p class="cal__label">Odd but true, from this week in history</p>
  <div class="cal__pad"><div class="cal__deep"></div><div class="lf lf--under" aria-hidden="true"></div><div class="cal__stubs" aria-hidden="true">${[0, 1, 2].map((n) => `<i style="clip-path:polygon(0 0,100% 0,${perf(30 + n, 5).split(",").filter(Boolean).reverse().map((q) => { const [a, b] = q.split(" "); return `${a} calc(100% - ${b})`; }).join(",")})"></i>`).join("")}</div>
  <button type="button" class="lf lf--now" style="clip-path:polygon(${perf(8, 3)}100% 100%,0 100%)"></button><div class="cal__tin"><i></i><i></i></div></div></div></div>`;

const calendar = {
  n: 0, busy: false,
  init(el) {
    this.now = $(".lf--now", el); this.under = $(".lf--under", el); this.credit = $(".cap--cal", el); this.stubs = $(".cal__stubs", el); this.show();
    let from = null, dy = 0, dx = 0;
    const b = this.now;
    b.addEventListener("pointerdown", (e) => { if (this.busy || e.button) return; from = [e.clientX, e.clientY]; dx = dy = 0; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => { if (!from) return; dx = e.clientX - from[0]; dy = e.clientY - from[1]; const pull = Math.max(0, Math.min(1, Math.hypot(dx, Math.max(0, dy)) / 70)); if (!Board.env.reduced) b.style.transform = `translate3d(${r2(dx * 0.06)}px,${r2(pull * 5)}px,0) rotate(${r2(-pull * 3.4)}deg)`; if (pull >= 1) { from = null; this.skip = true; this.tear(); } });
    const up = () => { if (!from) return; from = null; if (!this.busy) b.animate([{ transform: b.style.transform || "none" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,1.5,.4,1)" }); b.style.transform = ""; };
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("click", () => { if (this.skip) { this.skip = false; return; } this.tear(); });
  },
  show() {
    const f = FACTS[this.n], g = FACTS[(this.n + 1) % FACTS.length];
    this.now.innerHTML = leafFace(f); this.under.innerHTML = leafFace(g);
    this.now.setAttribute("aria-label", `${f.d} ${f.m} ${f.y}. ${f.t} Next fact`);
    this.credit.innerHTML = `Live from Wikipedia${f.c ? `<br>${f.c}` : ""}`;
  },
  tear() {
    if (this.busy) return;
    const next = () => { this.n = (this.n + 1) % FACTS.length; this.show(); };
    if (Board.env.reduced) { this.stubs.dataset.n = Math.min(3, +(this.stubs.dataset.n || 0) + 1); next(); return; }
    this.busy = true;
    const b = this.now, start = b.style.transform || "none", r = b.getBoundingClientRect(), fall = innerHeight - r.top + 60;
    b.closest(".set").style.zIndex = 30;
    const g = FACTS[(this.n + 1) % FACTS.length]; this.credit.innerHTML = `Live from Wikipedia${g.c ? `<br>${g.c}` : ""}`;
    /* It rips along the holes from the right, hangs by its last corner, then drops and planes away. */
    const a = b.animate([
      { transform: start, transformOrigin: "0 0", easing: "cubic-bezier(.5,0,.8,.4)" },
      { transform: "translate3d(0,7px,0) rotate(5deg)", transformOrigin: "0 0", offset: 0.16, easing: "cubic-bezier(.2,.7,.5,1)" },
      { transform: "translate3d(2px,14px,0) rotate(13deg)", transformOrigin: "0 0", offset: 0.3, easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: `translate3d(-34px,${r2(fall * 0.42)}px,0) rotate(4deg) rotateX(28deg)`, transformOrigin: "0 0", offset: 0.66, easing: "cubic-bezier(.3,.3,.8,.8)" },
      { transform: `translate3d(-10px,${r2(fall)}px,0) rotate(-11deg) rotateX(50deg)`, transformOrigin: "0 0" },
    ], { duration: 1050, fill: "forwards" });
    this.stubs.dataset.n = Math.min(3, +(this.stubs.dataset.n || 0) + 1);
    a.finished.then(() => { b.style.transform = ""; next(); a.cancel(); b.closest(".set").style.zIndex = ""; this.busy = false; });
  },
};

/* ======== The year in punched tape: seven holes a week across eight channels, and the sprocket's between ======== */
const YEAR = "0011010 0000000 0111101 0111121 0000001 1111111 1110101 0100100 0111110 1110100 0111100 1111011 1101101 1101000 0000000 0000010 0000000 0010211 0111000 0000000 0000000 0111000 0000100 0000000 0000000 0000000 0000001 0000000 0000100 0000001 0000000 0000000 0112123 0111111 1110100 0011021 1111111 0011100 0000000 0220001 0111111 2121211 1111312 3411121 1212111 1222111 1011011 4111211 1121211 1112211 2111224 2211211 11121".split(" ");
function strip(from, to, LEAD, TAIL, cls) {
  const YR = YEAR.slice(from, to), A = 18, C = 7.2, N = LEAD + YR.length + TAIL, w = N * A, h = C * 10, hole = (x, y, rx, ry) => `M${r2(x - rx)} ${r2(y)}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
  let d = "", lips = "";
  const R = [0, 3.5, 4.9, 6.1, 7.2];
  for (let n = 0; n < N; n++) {
    const x = (n + 0.5) * A; d += hole(x, C * 4, 1.9, 1);
    const wk = YR[n - LEAD]; if (!wk) continue;
    [...wk].forEach((v, day) => { if (+v) { const y = C * (day < 3 ? day + 1 : day + 2), rx = R[+v], ry = r2(rx * 0.5); d += hole(x, y, rx, ry); lips += `M${r2(x - rx)} ${r2(y)}a${rx} ${ry} 0 0 0 ${rx * 2} 0`; } });
  }
  return `<div class="tape__strip ${cls}" style="--n:${N}">${svg(0, 0, w, h + 8, `<path d="M0 5H${w}V${h + 5}H0Z" fill="#120c04" opacity=".26" filter="url(#b2)"/><path d="M0 0H${w}V${h}H0Z${d}" transform="translate(.3 .9)" fill-rule="evenodd" fill="#9c8856"/><path d="M0 0H${w}V${h}H0Z${d}" fill-rule="evenodd" fill="url(#tp)"/><path d="${lips}" fill="none" stroke="#fffbe6" stroke-width=".8"/><path d="M0 .5H${w}" stroke="#fffdf0" stroke-opacity=".9"/>`)}</div>`;
}

/* One length on a wide window; on a phone the same year fan-folded into three. */
const tapeHtml = () => `<div class="tape" role="img" aria-label="GitHub, the past year" hidden>${strip(0, 53, 12, 70, "tape__one")}${[0, 1, 2].map((n) => strip(n * 18, n * 18 + 18, 6, 12, "tape__fold")).join("")}</div>`;

/* ======== The section ======== */
const HEADING = `<h2 id="clock-h" class="heading"><svg class="heading__mark" viewBox="0 0 48 36" aria-hidden="true" fill="currentColor">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x="${2 + k * 6.5}" y="${k % 2 ? 11 : 8}" width="4.400" height="${k % 2 ? 14 : 20}" rx="2" opacity="${k === today ? 1 : 0.35}"/>`).join("")}</svg>Off the clock</h2>`;
const CASTS = {
  bk: `<path d="M12 13L26 20L178 6L214 9L60 27Z" fill="#14100a" opacity=".24" filter="url(#b2)"/><path d="M8 12L23 17.6L164 3.500L166 7L24 20.500L8 14Z" fill="#0a0703" opacity=".62" filter="url(#b1)"/>`,
  tk: `<ellipse cx="62" cy="13" rx="58" ry="4.500" fill="#14100a" opacity=".22" filter="url(#b2)"/><path d="M4 11L70 9.500L4 15Z" fill="#0a0703" opacity=".7" filter="url(#b1)"/>`,
  cal: `<ellipse cx="142" cy="13" rx="146" ry="5" fill="#14100a" opacity=".24" filter="url(#b2)"/><path d="M4 11.500H262L270 14H6Z" fill="#0a0703" opacity=".6" filter="url(#b1)"/>`,
  ph: `<ellipse cx="106" cy="12.500" rx="84" ry="4.500" fill="#14100a" opacity=".2" filter="url(#b2)"/><path d="M168 11L72 9.500L168 15Z" fill="#0a0703" opacity=".66" filter="url(#b1)"/>`,
};
const shadow = (cls) => `<div class="sh ${cls}" aria-hidden="true">${svg(0, 0, 280, 30, `<ellipse class="floor" cx="${{ bk: 90, tk: 52, cal: 136, ph: 96 }[cls.slice(4)]}" cy="14" rx="${{ bk: 130, tk: 90, cal: 180, ph: 120 }[cls.slice(4)]}" ry="15" fill="url(#s-floor)"/>` + CASTS[cls.slice(4)])}</div>`;
const out_ = (site) => `${arrow}<span class="sr-only"> opens ${site} in a new tab</span>`;
/* The words are the real links; the thing over them is the same press for a pointer, and moves when its words have focus. */
const CAPS = {
  book: `<p class="cap cap--bk"><span class="quiet">Now reading</span><a class="pen" href="https://www.goodreads.com/user/show/171686303-elias-bennett" target="_blank" rel="noopener noreferrer">A Game of Thrones ${out_("Goodreads")}</a><span class="cap__l">George R.R. Martin</span></p>`,
  film: `<p class="cap cap--tk"><span class="quiet"><span aria-hidden="true">Last watched 16 Dec · ★★★</span><span class="sr-only">Last watched 16 December, rated 3 out of 5</span></span><a class="pen" href="https://letterboxd.com/3lxas/film/dune-part-three/" target="_blank" rel="noopener noreferrer">Dune: Part Three ${out_("Letterboxd")}</a></p>`,
  cal: `<p class="cap cap--cal quiet" aria-live="polite"></p>`,
  now: `<div class="cap cap--now"><p class="quiet cap__row"><span>What I’m building now</span><span>Live from GitHub</span></p><a class="pen" href="https://github.com/3ixas/ekit" target="_blank" rel="noopener noreferrer">ekit ${out_("GitHub")}</a><p class="cap__l">Elias’s personal agent skills and shared instructions for Codex, Claude Code and OpenCode.</p></div>`,
};
/* Each thing: when it is set down, how it leans once it stands, and the words that come with it. */
const SET = [
  { key: "bk", from: 0.5, to: 0.68, lean: 0 }, { key: "tk", from: 0.62, to: 0.77, lean: -6, phone: 6 },
  { key: "cal", from: 0.7, to: 0.87, lean: 0 }, { key: "ph", from: 0.82, to: 0.97, lean: 4.5, phone: -4.5 },
];
Board.addSwitch({ key: "tape", label: "GitHub, the past year", options: [["off", "Off"], ["on", "On"]], value: "off", onChange(v) { const t = $(".tape"); if (!t) return; if (v === "on") t.hidden = false; clearTimeout(t.off); t.getBoundingClientRect(); document.documentElement.classList.toggle("taped", v === "on"); if (v !== "on") t.off = setTimeout(() => (t.hidden = true), Board.env.reduced ? 0 : 900); } });

Board.section("clock", {
  init(el) {
    el.innerHTML = `${DEFS}<div class="ck"><div class="ck__scene">${HEADING}
      <div class="grp grp--st">${stack.html()}<div class="wk"><p class="k wk__k"></p><p class="wk__session"></p></div></div>
      <div class="grp grp--bk">${shadow("sh--bk")}<div class="set set--bk fly">${bookHtml}</div>${CAPS.book}${shadow("sh--tk")}<div class="set set--tk fly">${ticketHtml()}</div>${CAPS.film}</div>
      <div class="grp grp--cal">${shadow("sh--cal")}<div class="set set--cal fly">${calHtml}</div>${CAPS.cal}${shadow("sh--ph")}<div class="set set--ph fly">${photoHtml}</div></div>
      ${CAPS.now}${tapeHtml()}</div></div>`;
    stack.init(el); calendar.init(el); this.words = $(".wk", el); this.now = $(".cap--now", el);
    this.set = SET.map((s) => ({ ...s, el: $(".set--" + s.key, el), sh: $(".sh--" + s.key, el), cap: $(".cap--" + s.key, el) }));
    const ph = $(".ph", el), print = $(".ph__print", ph);
    const big = (on) => {
      ph.setAttribute("aria-expanded", on); ph.closest(".set").style.zIndex = on ? 40 : "";
      if (!on) { print.style.transform = ""; return; }
      print.style.transform = "none"; const tr = getComputedStyle(ph.closest(".set")).transform, m = new DOMMatrix(tr), r = ph.offsetParent && ph.getBoundingClientRect();
      const W0 = ph.offsetWidth, H0 = ph.offsetHeight, s = Math.min((innerHeight - 48) / H0, (innerWidth - 40) / W0, 4.4), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const want = [Math.max(W0 * s / 2 + 20, Math.min(innerWidth - W0 * s / 2 - 20, cx)), innerHeight / 2], a = Math.atan2(m.b, m.a), dx = want[0] - cx, dy = want[1] - cy;
      const to = `translate(${r2(dx * Math.cos(a) + dy * Math.sin(a))}px,${r2(-dx * Math.sin(a) + dy * Math.cos(a))}px) rotate(${r2((-a * 180) / Math.PI)}deg) scale(${r2(s)})`;
      print.style.transition = "none"; print.style.transform = ""; print.getBoundingClientRect(); print.style.transition = ""; print.style.transform = to;
    };
    /* Reached by keyboard before it has all been set down, the scene finishes, so focus is never on something not there yet. */
    el.addEventListener("focusin", (e) => {
      if (!e.target.matches(":focus-visible")) return;
      if (!this.wide) e.target.scrollIntoView({ block: "center" });
      else { const r = el.getBoundingClientRect(), end = r.bottom - innerHeight; if (end > 2) scrollBy(0, end); }
    });
    const open = () => ph.getAttribute("aria-expanded") === "true";
    ph.addEventListener("click", () => big(!open()));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && open()) big(false); });
    addEventListener("pointerdown", (e) => { if (open() && !ph.contains(e.target)) big(false); });
    addEventListener("scroll", () => { if (open() && Math.abs(scrollY - (this.at ?? scrollY)) > 60) big(false); if (!open()) this.at = scrollY; }, { passive: true });
  },
  measure(el, env) {
    const wide = env.vw >= 1025; document.documentElement.classList.toggle("wide", wide);
    const frame = Math.min(1216, env.vw - 2 * Math.max(20, Math.min(48, env.vw * 0.038)));
    const u = wide ? Math.max(0.8, Math.min(frame / 1216, env.vh / 850)) : Math.min(1.25, (env.vw - 12) / 372);
    this.room = env.reduced || !wide ? 0 : Math.round(env.vh * 1.7); this.u = stack.u = u; this.wide = wide;
    el.style.setProperty("--u", r2(u * 100) / 100 + "px"); el.style.setProperty("--room", this.room + "px");
    const box = el.getBoundingClientRect().top;
    for (const s of this.set) { const t = s.el.style.transform; s.el.style.transform = "none"; const r = s.el.getBoundingClientRect(); s.y = r.top - box; s.h = r.height; s.left = r.left; s.right = r.right; s.el.style.transform = t; }
    const r = stack.el.getBoundingClientRect(); this.stackAt = r.top - box; this.stackLeft = r.left;
  },
  frame(top, env) {
    const u = this.u, vh = env.vh;
    /* p of each thing: wide, its share of the one long scroll; on a phone, its own way up the window. */
    const total = vh * 0.4 + this.room, p = env.reduced ? 1 : clamp((vh * 0.4 - top) / total), stage = this.wide ? Math.max(0, top) : top;
    const sp = env.reduced ? 1 : this.wide ? span(p, 0.02, 0.6) : clamp((vh * 0.72 - (top + this.stackAt)) / (vh * 0.5));
    stack.scrub(sp, this.stackLeft / u);
    this.words.style.opacity = r2(span(sp, 0.8, 0.94)); this.now.style.opacity = r2(span(sp, 0.86, 1));
    for (const s of this.set) {
      const y = stage + s.y, t = env.reduced ? 1 : this.wide ? span(p, s.from, s.to) : clamp((vh * 0.96 - y - s.h * 0.35) / (vh * 0.42));
      /* In from the nearer side, a little off the ground, set down, and then let lean. */
      const L = this.wide ? s.lean : s.phone || s.lean, k = span(t, 0.8, 1), lean = L * k * k * (3 - 2 * k), far = !this.wide && s.key === "tk" ? -(s.right + 60) : env.vw - s.left + 60;
      const x = (1 - out(span(t, 0, 0.72))) * far, d = span(t, 0.6, 0.84), up = (1 - d * d * (3 - 2 * d)) * 26 * u;
      s.el.style.transform = t >= 1 ? (L ? `rotate(${L}deg)` : "none") : `translate3d(${r2(x)}px,${r2(-up)}px,0) rotate(${r2(lean)}deg)`;
      s.el.style.visibility = t > 0 ? "" : "hidden";
      s.sh.style.opacity = r2(0.25 + 0.75 * d); s.sh.style.transform = `translate3d(${r2(x * (this.wide || (s.key !== "tk" && s.key !== "ph") ? 1 : -1))}px,0,0)`; s.sh.style.visibility = s.el.style.visibility;
      if (s.cap) s.cap.style.opacity = r2(span(t, 0.6, 1));
    }
  },
});
})();
