"use strict";
const O = window.OBJECTS;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");

/* The six subjects: name, pale field (light, dark), its gesture, and the object's maker. */
const SUBJECTS = [
  { key: "bnp", name: "BNP Paribas", fc: ["#d6ebe1", "#13281f"], gesture: "Run again: the plotter redraws, a pen line at a time.", controls: (k) => `<button type="button" class="key" data-run="${k}">Run again</button>` },
  { key: "joveen", name: "Joveen", fc: ["#e2e2e5", "#1e1e23"], gesture: "No gesture of its own: the light follows the pointer, and it turns over when pressed." },
  { key: "optegra", name: "Optegra", fc: ["#d3e4e5", "#11292c"], gesture: "Drag the lens: the print is sharp where the glass is. With reduced motion it rests." },
  { key: "threshold", name: "Threshold", fc: ["#f0e1d2", "#2c2219"], gesture: "City, District, Place: each builds a part of the link and drops a note into the jar.", controls: (k) => O.JAR.keys.map((w, i) => `<button type="button" class="key" data-jar="${k}" data-n="${i + 1}" aria-pressed="${i === 2}">${w}</button>`).join("") },
  { key: "argus", name: "Argus Risk", fc: ["#dce6fb", "#141d33"], gesture: "New event: the oldest price is replaced, and its tag swings as its values change.", controls: (k) => `<button type="button" class="key" data-event="${k}">New event</button>` },
  { key: "flowtime", name: "Flowtime", fc: ["#ebe2da", "#231c17"], gesture: "The focus slider winds the dial; the pale arc after it is the break.", controls: (k) => `<label>How long you focused <input type="range" min="5" max="90" step="1" value="38" data-wind="${k}"></label><output data-out="${k}">Focus 38 min · Break 8 min</output>` },
];

const state = { argus: {} };

function make(key, uid) {
  if (key === "argus") { state.argus[uid] = O.ARGUS.positions.map((p) => ({ ...p })); return O.argus(uid, state.argus[uid]); }
  return O[key](uid);
}

function objectMarkup(key, uid, surface) {
  const o = make(key, uid);
  return `<div class="stage stage--${surface}" data-uid="${uid}" data-key="${key}">
    <div class="obj" role="button" tabindex="0" aria-pressed="false" aria-label="Turn over">
      <div class="side side--front">${o.front}</div>
      <div class="side side--back">${o.back}</div>
    </div>
  </div>`;
}
function backMarkup(key, uid) {
  return objectMarkup(key, uid, "back").replace('aria-pressed="false" aria-label="Turn over"', 'aria-pressed="true" aria-label="Turn over"');
}

const host = document.getElementById("subjects");
host.innerHTML = SUBJECTS.map((s) => `
  <section class="subject" id="${s.key}" style="--fc:light-dark(${s.fc[0]}, ${s.fc[1]})">
    <h2>${s.name}</h2>
    <p class="gesture">${s.gesture}</p>
    <div class="row">
      <div class="cell"><p class="cap">A · On the ground</p>${objectMarkup(s.key, s.key + "A", "ground")}<div class="controls">${s.controls ? s.controls(s.key + "A") : ""}</div></div>
      <div class="cell"><p class="cap">B · On its pale field</p>${objectMarkup(s.key, s.key + "B", "field")}<div class="controls">${s.controls ? s.controls(s.key + "B") : ""}</div></div>
    </div>
    <div class="row row--back">
      <div class="cell"><p class="cap">Back</p>${backMarkup(s.key, s.key + "K")}</div>
    </div>
  </section>`).join("");

document.querySelectorAll(".site__pic[data-object]").forEach((el) => { el.innerHTML = objectMarkup(el.dataset.object, el.dataset.key, el.dataset.surface); });

/* ---- turn over on press (not after a drag) ---- */
let dragged = false;
document.addEventListener("click", (e) => {
  const obj = e.target.closest(".obj");
  if (!obj || dragged) { dragged = false; return; }
  obj.setAttribute("aria-pressed", obj.getAttribute("aria-pressed") === "true" ? "false" : "true");
});
document.addEventListener("keydown", (e) => {
  const obj = e.target.closest?.(".obj");
  if (obj && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); obj.click(); }
});

/* ---- light follows a fine pointer ---- */
document.addEventListener("pointermove", (e) => {
  if (!fine.matches || still.matches) return;
  const svgEl = e.target.closest?.(".side--front svg");
  if (!svgEl) return;
  const c = svgEl.querySelector("[data-lit]");
  if (!c) return;
  const pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svgEl.getScreenCTM().inverse());
  c.setAttribute("cx", p.x); c.setAttribute("cy", p.y);
}, { passive: true });

/* ---- BNP Paribas: run again ---- */
let seedN = 1;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-run]");
  if (!b) return;
  const stage = document.querySelector(`.stage[data-uid="${b.dataset.run}"]`);
  if (!stage) return;
  const sim = O.simulate(++seedN * 97, false);
  const front = stage.querySelector(".side--front");
  front.querySelector("[data-ink]").innerHTML = O.plotInk(sim, seedN);
  front.querySelector("[data-readout]").innerHTML = O.readout(sim);
  const ghost = stage.querySelector("[data-ghost]");
  if (ghost) ghost.innerHTML = O.plotInk(sim, seedN, 0);
  const ink = front.querySelector("[data-ink]");
  ink.classList.remove("plotting"); void ink.getBoundingClientRect(); ink.classList.add("plotting");
});

/* ---- Threshold: City, District, Place ---- */
function jar(uid, n) {
  const stage = document.querySelector(`.stage[data-uid="${uid}"]`);
  stage.querySelectorAll("[data-note]").forEach((g) => g.classList.toggle("note-out", Number(g.dataset.note) >= n));
  stage.querySelectorAll("[data-part]").forEach((t) => t.setAttribute("opacity", Number(t.dataset.part) < n ? 1 : 0));
  document.querySelectorAll(`[data-jar="${uid}"]`).forEach((k) => k.setAttribute("aria-pressed", String(Number(k.dataset.n) === n)));
}
document.addEventListener("click", (e) => { const k = e.target.closest("[data-jar]"); if (k) jar(k.dataset.jar, Number(k.dataset.n)); });

/* ---- Argus Risk: new event ---- */
let step = 0;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-event]");
  if (!b) return;
  const uid = b.dataset.event;
  const ps = state.argus[uid];
  let oldest = 0; ps.forEach((p, i) => { if (p.age > ps[oldest].age) oldest = i; });
  ps.forEach((p, i) => { if (i !== oldest) p.age += 2; });
  const p = ps[oldest];
  p.price = Math.round(p.price * (1 + O.ARGUS.steps[step++ % O.ARGUS.steps.length]) * 100) / 100;
  p.age = 0;
  const stage = document.querySelector(`.stage[data-uid="${uid}"]`);
  const fresh = O.argus(uid, ps);
  stage.querySelector(".side--front").innerHTML = fresh.front;
  const tag = stage.querySelector(`[data-tag="${oldest}"]`);
  if (!still.matches) { tag.classList.add("swing"); }
});

/* ---- Flowtime: wind the dial ---- */
document.addEventListener("input", (e) => {
  const r = e.target.closest("[data-wind]");
  if (!r) return;
  const v = Number(r.value), uid = r.dataset.wind;
  const stage = document.querySelector(`.stage[data-uid="${uid}"]`);
  const dial = stage.querySelector("[data-dial]");
  dial.style.transform = `rotate(${-v * 4}deg)`;
  dial.querySelector("[data-arcs]").innerHTML = O.dialArcs(v);
  document.querySelector(`[data-out="${uid}"]`).textContent = `${O.FLOW.focus} ${O.FLOW.minutes(v)} · ${O.FLOW.break} ${O.FLOW.minutes(O.breakMinutes(v))}`;
  r.setAttribute("aria-valuetext", `${v} minutes of focus, ${[8, 11, 18].includes(O.breakMinutes(v)) ? "an" : "a"} ${O.breakMinutes(v)}-minute break`);
});

/* ---- Optegra: drag the lens; the print is sharp through the glass ---- */
function placeThrough(root) {
  const img = root.querySelector(".print__img").getBoundingClientRect();
  const glass = root.querySelector(".lens__glass");
  const g = glass.getBoundingClientRect();
  if (!g.width) return;
  const t = glass.querySelector(".through");
  const m = 1.12;
  t.style.left = `${img.left - g.left}px`; t.style.top = `${img.top - g.top}px`;
  t.style.width = `${img.width}px`; t.style.height = `${img.height}px`;
  t.style.transformOrigin = `${g.width / 2 - (img.left - g.left)}px ${g.height / 2 - (img.top - g.top)}px`;
  t.style.transform = `scale(${m})`;
}
document.querySelectorAll("[data-optegra]").forEach((root) => {
  const lens = root.querySelector("[data-lens]");
  placeThrough(root);
  let start = null;
  lens.addEventListener("pointerdown", (e) => {
    const box = root.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, l: lens.offsetLeft / box.width, t: lens.offsetTop / box.height, w: box.width, h: box.height, moved: false };
    lens.setPointerCapture(e.pointerId);
  });
  lens.addEventListener("pointermove", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) start.moved = true;
    lens.style.left = `${Math.max(-5, Math.min(75, (start.l + dx / start.w) * 100))}%`;
    lens.style.top = `${Math.max(-10, Math.min(70, (start.t + dy / start.h) * 100))}%`;
    placeThrough(root);
  });
  lens.addEventListener("pointerup", () => { if (start?.moved) dragged = true; start = null; });
});
addEventListener("resize", () => document.querySelectorAll("[data-optegra]").forEach(placeThrough));

/* ---- theme ---- */
const themeBtn = document.querySelector(".theme");
function setTheme(t) { document.documentElement.dataset.theme = t; themeBtn.setAttribute("aria-pressed", String(t === "dark")); themeBtn.textContent = t === "dark" ? "Light" : "Dark"; }
themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
const q = new URLSearchParams(location.search);
if (q.get("theme") === "dark") setTheme("dark");
if (q.get("flip")) document.querySelectorAll(".obj").forEach((o) => o.setAttribute("aria-pressed", "true"));
