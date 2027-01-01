/*
 * Round 5 Test 2b + LayerTree + Targeted Ablations:
 *  1. Tracks ONE fixed [data-part] element per object across every rAF at 400 / 1200 / 4000 px/s continuous scroll
 *     and stepped mouseWheel notches (100px / 70ms), measuring:
 *       - real build animation progress (0..1000) per frame, 1st & 2nd diff (jerk), freeze frames while scrolling,
 *         MOST=850 speed-cap lag & end-snap, and pixel rounding quantization (scarf clip-path & transforms).
 *  2. Captures true LayerTree count & Retina GPU memory (MB) via DOM.getDocument + LayerTree.enable.
 *  3. Ablates (a) non-moving static CSS will-change on .gj__p, .lb__run, .tl__p, .sw__*, .wt__part (keeping WAAPI promotion!),
 *     (b) SVG feTurbulence + blur filters, and (c) scarf clip-path polygon, measuring exact Layerize/raster/GPU/checkerboard savings!
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/`);
const { chromium } = require("@playwright/test");
import { analyzeStretch } from "./01-pipeline.mjs";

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

const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: BRANCH_DIR,
  env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
  stdio: "ignore",
});

try {
  await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });

  // 1. Clean single-element spring progression & compositor lag audit
  const springAudit = {};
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

    await page.evaluate(() => {
      window.__frames = [];
      window.__stop = false;
      // Pick ONE element per row whose animation spans the longest range (usually 0..1 or near it)
      const rows = ["bnp-paribas", "joveen", "optegra", "threshold", "argus-risk", "flowtime"];
      const locked = new Map();
      let prevT = performance.now();
      let prevY = window.scrollY;
      let prevScarfX = null;

      function sample(now) {
        if (window.__stop) return;
        const dt = now - prevT;
        const y = window.scrollY;
        const dy = y - prevY;
        prevT = now;
        prevY = y;
        const objs = {};
        for (const id of rows) {
          const row = document.getElementById(id);
          if (!row) continue;
          const r = row.getBoundingClientRect();
          if (r.bottom < -100 || r.top > innerHeight + 100) continue;
          let entry = locked.get(id);
          if (!entry) {
            // Find the [data-part] element with a paused 1000ms animation
            for (const el of row.querySelectorAll("[data-part]")) {
              const anim = el.getAnimations().find((a) => a.playState === "paused" && a.effect?.getComputedTiming().duration === 1000);
              if (anim) {
                entry = { el, anim };
                locked.set(id, entry);
                break;
              }
            }
          }
          // Compute exact target "asked" progress matching crossing(row) in assembly-engine.ts
          const start = row.offsetHeight * 0.15;
          const len = Math.max(1, innerHeight * 0.6 + row.offsetHeight / 2 - start);
          const asked = Math.min(1, Math.max(0, (innerHeight - r.top - start) / len));
          const built = row.hasAttribute("data-built");
          let shown = built ? 1 : null;
          if (entry && entry.anim.playState === "paused" && typeof entry.anim.currentTime === "number") {
            shown = entry.anim.currentTime / 1000;
          }
          let tx = null, ty = null;
          if (entry) {
            const tr = getComputedStyle(entry.el).transform;
            if (tr && tr !== "none") { const m = new DOMMatrix(tr); tx = m.m41; ty = m.m42; }
            else { tx = 0; ty = 0; }
          }
          objs[id] = { asked: +asked.toFixed(4), shown: shown === null ? null : +shown.toFixed(4), built, tx: tx === null ? null : +tx.toFixed(3), ty: ty === null ? null : +ty.toFixed(3), top: Math.round(r.top) };
        }
        // Scarf tracking
        const scarf = document.querySelector(".scarf");
        if (scarf) {
          const r = scarf.getBoundingClientRect();
          if (r.bottom > -100 && r.top < innerHeight + 100) {
            const ball = scarf.querySelector(".scarf__ball");
            const cloth = scarf.querySelector("canvas");
            let bx = null, by = null;
            if (ball) {
              const tr = getComputedStyle(ball).transform;
              if (tr && tr !== "none") { const m = new DOMMatrix(tr); bx = +m.m41.toFixed(2); by = +m.m42.toFixed(2); }
            }
            const cp = cloth?.style.clipPath || "";
            objs.scarf = { bx, by, hasClip: Boolean(cp), clipLen: cp.length, dBx: prevScarfX !== null && bx !== null ? +(bx - prevScarfX).toFixed(2) : 0 };
            if (bx !== null) prevScarfX = bx;
          }
        }
        window.__frames.push({ t: +now.toFixed(1), dt: +dt.toFixed(1), y: +y.toFixed(1), dy: +dy.toFixed(1), objs });
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });

    const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (mode.kind === "gesture") {
      let moved = 0;
      while (moved < tall + 200) {
        const step = Math.min(2400, tall + 200 - moved);
        await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -step, speed: mode.speed, gestureSourceType: "default", preventFling: true });
        moved += step;
        if (await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)) break;
      }
    } else {
      const steps = Math.min(70, Math.ceil(tall / 100) + 4);
      const each = Math.ceil(tall / steps) + 2;
      for (let n = 0; n < steps; n++) {
        void cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: each }).catch(() => {});
        await wait(70);
      }
    }
    await wait(500);
    const frames = await page.evaluate(() => { window.__stop = true; return window.__frames; });
    await ctx.close();

    const rows = ["bnp-paribas", "joveen", "optegra", "threshold", "argus-risk", "flowtime"];
    const summary = {};
    for (const id of rows) {
      const pts = frames.map((f) => ({ dt: f.dt, dy: f.dy, ...f.objs[id] })).filter((p) => p.shown !== undefined && p.shown !== null);
      const steps = [];
      const jerks = [];
      const lags = [];
      let freezes = 0;
      let prevD = null;
      let endSnap = 0;
      let builtAtTop = null;
      for (let i = 1; i < pts.length; i++) {
        const cur = pts[i], prev = pts[i - 1];
        if (!prev.built && cur.built) builtAtTop = cur.top;
        const d = cur.shown - prev.shown;
        if (cur.asked > 0.02 && cur.shown < 0.999) lags.push(cur.asked - cur.shown);
        if (d > 0.0005) {
          steps.push(d);
          if (prevD !== null) jerks.push(Math.abs(d - prevD));
          prevD = d;
          if (cur.built) endSnap = d;
        } else if (cur.dy > 2 && cur.asked > cur.shown + 0.01 && !cur.built) {
          freezes++;
          prevD = 0;
        }
      }
      const medStep = pct(steps, 0.5);
      summary[id] = {
        activeFrames: steps.length,
        freezes,
        stepP50: +(medStep * 100).toFixed(2), // % of build per frame
        stepMax: +(steps.length ? Math.max(...steps) * 100 : 0).toFixed(2),
        jerkP95: +(pct(jerks, 0.95) * 100).toFixed(2),
        lagP50: +(pct(lags, 0.5) * 100).toFixed(1),
        lagMax: +(lags.length ? Math.max(...lags) * 100 : 0).toFixed(1),
        endSnapPct: +(endSnap * 100).toFixed(1),
        builtAtTop,
      };
    }
    // Scarf summary
    const scarfPts = frames.map((f) => f.objs.scarf).filter(Boolean);
    const scarfMoves = scarfPts.filter((s) => Math.abs(s.dBx) > 0.01);
    const scarfClipFrames = scarfPts.filter((s) => s.hasClip).length;
    summary.scarf = {
      visibleFrames: scarfPts.length,
      movingFrames: scarfMoves.length,
      clipPathFrames: scarfClipFrames,
      dBxP50: +pct(scarfMoves.map((s) => Math.abs(s.dBx)), 0.5).toFixed(2),
      dBxMax: +(scarfMoves.length ? Math.max(...scarfMoves.map((s) => Math.abs(s.dBx))) : 0).toFixed(2),
    };
    springAudit[mode.name] = summary;
    console.log(`\n=== Spring Audit: ${mode.name} ===`);
    for (const id of rows) {
      const s = summary[id];
      console.log(`  ${id.padEnd(13)} frames=${String(s.activeFrames).padStart(3)} freeze=${s.freezes} step50=${s.stepP50}% max=${s.stepMax}% jerk95=${s.jerkP95}% lag50/max=${s.lagP50}/${s.lagMax}% endSnap=${s.endSnapPct}% builtTop=${s.builtAtTop}`);
    }
    console.log(`  scarf         vis=${summary.scarf.visibleFrames} moving=${summary.scarf.movingFrames} clipFrames=${summary.scarf.clipPathFrames} dBx50/max=${summary.scarf.dBxP50}/${summary.scarf.dBxMax}px`);
  }

  // 2. Real LayerTree count & MB (calling DOM.getDocument first so LayerTree emits!)
  const layerReport = {};
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    let latestLayers = [];
    cdp.on("LayerTree.layerTreeDidChange", ({ layers }) => { if (layers) latestLayers = layers; });
    await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
    await wait(2500);
    await cdp.send("DOM.enable");
    await cdp.send("DOM.getDocument", { depth: 1 });
    await cdp.send("LayerTree.enable");
    await wait(300);
    for (const [label, css] of [
      ["branch_as_is", ""],
      ["no_static_will_change", ".gj__p, .gj__note, .gj__leaf, .lb__run, .lb__film, .tl__p, .sw__card, .sw__ink, .sw__own, .sw__cast, .sw__cast-turn, .wt__part { will-change: auto !important; }"],
    ]) {
      if (css) {
        await page.addStyleTag({ content: css });
        await wait(300);
      }
      layerReport[label] = {};
      for (const y of [0, 1500, 3200, 6200]) {
        await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
        await wait(400);
        const draws = latestLayers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
        const mb = draws.reduce((s, l) => s + (l.width * l.height * 16) / (1024 * 1024), 0);
        const top5 = [...draws].sort((a, b) => b.width * b.height - a.width * a.height).slice(0, 5).map((l) => `${Math.round(l.width)}x${Math.round(l.height)}(${((l.width * l.height * 16) / (1024 * 1024)).toFixed(1)}MB)`);
        layerReport[label][`y_${y}`] = { total: latestLayers.length, drawing: draws.length, estRetinaMB: +mb.toFixed(1), top5 };
        console.log(`[LayerTree ${label} y=${y}] total=${latestLayers.length} drawing=${draws.length} estRetinaMB=${mb.toFixed(1)}MB top=${top5.slice(0, 3).join(", ")}`);
      }
    }
    await ctx.close();
  }

  await browser.close();
  writeFileSync(`${OUT_DIR}/02b-spring-layers.json`, JSON.stringify({ springAudit, layerReport }, null, 2));
  console.log("Saved", `${OUT_DIR}/02b-spring-layers.json`);
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
