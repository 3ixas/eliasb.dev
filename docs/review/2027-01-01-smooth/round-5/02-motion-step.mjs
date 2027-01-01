/*
 * Round 5 Test 2: Objects out of step with the page.
 * Samples every rAF during continuous trackpad scroll (400, 1200, 4000 px/s) and stepped wheel notches (100px / 70ms):
 * records scrollY, each object's build progress/transform/clipPath, first & second differences (jerk),
 * freeze frames (scroll moved while part stood still), end-snap ratio, and rounding quantization.
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/`);
const { chromium } = require("@playwright/test");

const CHROME = "/Users/elias/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const BRANCH_DIR = process.cwd();
const OUT_DIR = `${process.cwd()}/docs/review/2027-01-01-smooth/round-5`;
const PORT = 3116;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (arr, p) => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};

async function waitUp(url) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await wait(200);
  }
  throw new Error(`Server did not come up: ${url}`);
}

const PROBES = [
  { id: "bnp-caliper", row: "#bnp-paribas", sel: "#bnp-paribas [data-part]" },
  { id: "joveen-strip", row: "#joveen", sel: "#joveen [data-part]" },
  { id: "optegra-lens", row: "#optegra", sel: "#optegra [data-part]" },
  { id: "threshold-jar", row: "#threshold", sel: "#threshold [data-part]" },
  { id: "argus-tags", row: "#argus-risk", sel: "#argus-risk [data-part]" },
  { id: "flowtime-timer", row: "#flowtime", sel: "#flowtime [data-part]" },
  { id: "scarf-pins", row: ".scarf", sel: ".scarf canvas" },
];

function analyzeSeries(samples, probeId) {
  // Find frames where the object is moving (part transform/currentTime/clipPath changing)
  const pts = [];
  for (const f of samples) {
    const p = f.parts[probeId];
    if (!p) continue;
    pts.push({ t: f.t, dt: f.dt, y: f.y, dy: f.dy, ...p });
  }
  // Extract primary scalar: prefer WAAPI currentTime (0..1000) if present, else parsed translate x/y
  const moving = [];
  let prevVal = null;
  let prevDx = null;
  let freezeWhileScrolling = 0;
  let activeFrames = 0;
  let integerOnlyCount = 0;
  let subpixelCount = 0;
  let clipPathFrames = 0;
  const dxs = [];
  const d2xs = [];
  const ratios = [];
  let maxStep = 0;
  let lastStep = 0;

  for (let i = 1; i < pts.length; i++) {
    const cur = pts[i];
    const prev = pts[i - 1];
    if (!cur.inView) continue;
    if (cur.clipChanged) clipPathFrames++;
    const val = cur.animTime !== null ? cur.animTime : cur.tx !== null ? cur.tx + cur.ty : null;
    const pVal = prev.animTime !== null ? prev.animTime : prev.tx !== null ? prev.tx + prev.ty : null;
    if (val === null || pVal === null) continue;
    const dx = Math.abs(val - pVal);
    if (dx > 0.001) {
      activeFrames++;
      dxs.push(dx);
      if (dx > maxStep) maxStep = dx;
      lastStep = dx;
      if (prevDx !== null) {
        d2xs.push(Math.abs(dx - prevDx));
        if (prevDx > 0.01) ratios.push(Math.max(dx / prevDx, prevDx / dx));
      }
      prevDx = dx;
      // Check rounding quantization on tx/ty
      if (cur.tx !== null) {
        const fracX = Math.abs(cur.tx - Math.round(cur.tx));
        const fracY = Math.abs(cur.ty - Math.round(cur.ty));
        if (fracX < 1e-4 && fracY < 1e-4) integerOnlyCount++;
        else subpixelCount++;
      }
      moving.push({ t: cur.t, y: cur.y, dy: cur.dy, val: +val.toFixed(2), dx: +dx.toFixed(2), dt: +cur.dt.toFixed(1) });
    } else if (cur.dy > 1 && !cur.built && cur.animTime !== null && cur.animTime > 0 && cur.animTime < 999) {
      freezeWhileScrolling++;
      prevDx = 0;
    }
    prevVal = val;
  }

  const medDx = pct(dxs, 0.5);
  return {
    activeFrames,
    freezeWhileScrolling,
    clipPathRewrites: clipPathFrames,
    stepPxOrTime: { p50: +medDx.toFixed(2), p95: +pct(dxs, 0.95).toFixed(2), max: +maxStep.toFixed(2) },
    secondDiffJerk: { p50: +pct(d2xs, 0.5).toFixed(2), p95: +pct(d2xs, 0.95).toFixed(2), max: +(d2xs.length ? Math.max(...d2xs) : 0).toFixed(2) },
    stepJumpRatioP95: +pct(ratios, 0.95).toFixed(2),
    endSnapRatio: medDx > 0 ? +(lastStep / medDx).toFixed(2) : 0,
    quantization: { integerOnly: integerOnlyCount, subpixel: subpixelCount },
  };
}

const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: BRANCH_DIR,
  env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
  stdio: "ignore",
});

try {
  await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });
  const results = {};

  for (const mode of [
    { name: "gesture_400", kind: "gesture", speed: 400 },
    { name: "gesture_1200", kind: "gesture", speed: 1200 },
    { name: "gesture_4000", kind: "gesture", speed: 4000 },
    { name: "wheel_notches", kind: "wheel", speed: 1200 },
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
    await wait(2500);

    // Install per-rAF sampler
    await page.evaluate((probes) => {
      window.__samples = [];
      window.__stopSampling = false;
      let prevT = performance.now();
      let prevY = window.scrollY;
      const prevClip = new Map();

      function readMatrix(el) {
        const st = getComputedStyle(el);
        const tr = st.transform;
        if (!tr || tr === "none") return { tx: 0, ty: 0 };
        const m = new DOMMatrix(tr);
        return { tx: m.m41, ty: m.m42 };
      }

      function sample(now) {
        if (window.__stopSampling) return;
        const dt = now - prevT;
        const y = window.scrollY;
        const dy = y - prevY;
        prevT = now;
        prevY = y;
        const parts = {};
        for (const p of probes) {
          const row = document.querySelector(p.row);
          if (!row) continue;
          const box = row.getBoundingClientRect();
          const inView = box.bottom > -200 && box.top < window.innerHeight + 200;
          if (!inView) continue;
          const els = [...document.querySelectorAll(p.sel)];
          // Find first element with an active paused WAAPI animation, or first canvas for scarf
          let animTime = null;
          let target = els[0] || null;
          for (const el of els) {
            const anims = el.getAnimations();
            const paused = anims.find((a) => a.playState === "paused" && a.effect?.getComputedTiming().duration === 1000);
            if (paused && typeof paused.currentTime === "number") {
              animTime = paused.currentTime;
              target = el;
              break;
            }
          }
          // For scarf, check cloth clipPath and pins transform
          let clipChanged = false;
          if (p.id === "scarf-pins") {
            const cloth = row.querySelector("canvas");
            const cp = cloth ? cloth.style.clipPath : "";
            if (cp && cp !== prevClip.get(p.id)) {
              clipChanged = true;
              prevClip.set(p.id, cp);
            }
            const ball = row.querySelector(".scarf__ball");
            if (ball) target = ball;
          }
          const { tx, ty } = target ? readMatrix(target) : { tx: null, ty: null };
          parts[p.id] = { inView, built: row.hasAttribute("data-built"), animTime, tx, ty, clipChanged };
        }
        window.__samples.push({ t: now, dt, y, dy, parts });
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }, PROBES);

    const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (mode.kind === "gesture") {
      let moved = 0;
      while (moved < tall + 200) {
        const step = Math.min(2400, tall + 200 - moved);
        await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -step, speed: mode.speed, gestureSourceType: "default", preventFling: true });
        moved += step;
        const atEnd = await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2);
        if (atEnd) break;
      }
    } else {
      const steps = Math.min(70, Math.ceil(tall / 100) + 4);
      const each = Math.ceil(tall / steps) + 2;
      for (let n = 0; n < steps; n++) {
        void cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: each }).catch(() => {});
        await wait(70);
      }
    }
    await wait(600);
    const samples = await page.evaluate(() => {
      window.__stopSampling = true;
      return window.__samples;
    });
    await ctx.close();

    // Scroll smoothness itself (rAF dt & scrollY dy/d2y)
    const dts = samples.map((s) => s.dt).filter((d) => d > 1);
    const scrollMoves = samples.filter((s) => Math.abs(s.dy) > 0.1);
    const d2y = [];
    for (let i = 1; i < scrollMoves.length; i++) d2y.push(Math.abs(scrollMoves[i].dy - scrollMoves[i - 1].dy));
    const scrollZeroGaps = samples.filter((s, i) => i > 10 && i < samples.length - 40 && s.dy === 0).length;

    const perObject = {};
    for (const p of PROBES) perObject[p.id] = analyzeSeries(samples, p.id);

    results[mode.name] = {
      frames: samples.length,
      rafDt: { p50: +pct(dts, 0.5).toFixed(1), p95: +pct(dts, 0.95).toFixed(1), p99: +pct(dts, 0.99).toFixed(1), max: +Math.max(...dts).toFixed(1), over20ms: dts.filter((d) => d > 20).length },
      scrollDy: { p50: +pct(scrollMoves.map((s) => s.dy), 0.5).toFixed(1), p95: +pct(scrollMoves.map((s) => s.dy), 0.95).toFixed(1), d2yP95: +pct(d2y, 0.95).toFixed(1), zeroScrollFramesMidRun: scrollZeroGaps },
      perObject,
    };
    console.log(`\n=== ${mode.name} (frames=${samples.length}, rAF p50/p95/max=${results[mode.name].rafDt.p50}/${results[mode.name].rafDt.p95}/${results[mode.name].rafDt.max}ms, >20ms=${results[mode.name].rafDt.over20ms}) ===`);
    for (const [id, st] of Object.entries(perObject)) {
      console.log(`  ${id.padEnd(16)} active=${String(st.activeFrames).padStart(3)} freeze=${String(st.freezeWhileScrolling).padStart(2)} step50/95/max=${st.stepPxOrTime.p50}/${st.stepPxOrTime.p95}/${st.stepPxOrTime.max} d2_p95=${st.secondDiffJerk.p95} jump95=${st.stepJumpRatioP95}x endSnap=${st.endSnapRatio}x clip=${st.clipPathRewrites} int/sub=${st.quantization.integerOnly}/${st.quantization.subpixel}`);
    }
  }
  await browser.close();
  writeFileSync(`${OUT_DIR}/02-motion-step.json`, JSON.stringify(results, null, 2));
  console.log("Saved", `${OUT_DIR}/02-motion-step.json`);
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
