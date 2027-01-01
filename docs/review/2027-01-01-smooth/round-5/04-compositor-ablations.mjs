/*
 * Round 5 Test 4: Cost of the compositor itself (branch 8059b92, Retina dpr=2, Metal GPU).
 * Part A: LayerTree inventory at key scroll stops (layer count, estimated GPU memory MB, top layers & compositing reasons).
 * Part B: Stylesheet ablations (filters/SVG filters, shadows, masks/clip-paths, mix-blend-mode, will-change, and all combined)
 *         measured via PipelineReporter (presented / partial / dropped, intervals, raster & GPU time) at 1200 and 4000 px/s.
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
const pct = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] : 0);

async function waitUp(url) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await wait(200);
  }
  throw new Error(`Server did not come up: ${url}`);
}

const ABLATIONS = [
  { name: "control", css: "", stripSvgFilterAttr: false },
  { name: "no_filters", css: "*, *::before, *::after { filter: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }", stripSvgFilterAttr: true },
  { name: "no_shadows", css: "*, *::before, *::after { box-shadow: none !important; text-shadow: none !important; }", stripSvgFilterAttr: false },
  { name: "no_masks_clips", css: "*, *::before, *::after { mask: none !important; -webkit-mask: none !important; clip-path: none !important; }", stripSvgFilterAttr: false },
  { name: "no_blend", css: "*, *::before, *::after { mix-blend-mode: normal !important; }", stripSvgFilterAttr: false },
  { name: "no_will_change", css: "*, *::before, *::after { will-change: auto !important; }", stripSvgFilterAttr: false },
  {
    name: "no_all_fx",
    css: "*, *::before, *::after { filter: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; text-shadow: none !important; mask: none !important; -webkit-mask: none !important; clip-path: none !important; mix-blend-mode: normal !important; will-change: auto !important; }",
    stripSvgFilterAttr: true,
  },
];

async function scrollGesture(cdp, page, dir, speed) {
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  let moved = 0;
  while (moved < tall + 200) {
    const step = Math.min(2400, tall + 200 - moved);
    await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -dir * step, speed, gestureSourceType: "default", preventFling: true });
    moved += step;
    const atEdge = await page.evaluate((d) => (d > 0 ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 : window.scrollY <= 2), dir);
    if (atEdge) break;
  }
  await wait(300);
}

function summarizeTrace(events, from, to, mainPid) {
  // Pair PipelineReporter b/e events chronologically (Chromium reuses id2.local across frames!).
  const open = new Map();
  let all = 0, partial = 0, partialSmooth = 0, dropped = 0, droppedSmooth = 0, checkerRaster = 0;
  for (const e of events) {
    if (e.name !== "PipelineReporter" || e.pid !== mainPid) continue;
    const id = e.id2?.local ?? e.id;
    if (e.ph === "b" && e.args?.frame_reporter) {
      open.set(id, e);
    } else if (e.ph === "e") {
      const b = open.get(id);
      if (!b) continue;
      open.delete(id);
      if (b.ts < from || b.ts >= to) continue;
      const r = b.args.frame_reporter;
      if (r.frame_type === "FORKED") continue;
      if (r.checkerboarded_needs_raster) checkerRaster++;
      if (r.state === "STATE_PRESENTED_ALL") all++;
      else if (r.state === "STATE_PRESENTED_PARTIAL") { partial++; if (r.affects_smoothness) partialSmooth++; }
      else if (r.state === "STATE_DROPPED") { dropped++; if (r.affects_smoothness) droppedSmooth++; }
    }
  }
  const drawTs = events
    .filter((e) => e.name === "DrawFrame" && e.pid === mainPid && e.ts >= from && e.ts < to)
    .map((e) => e.ts)
    .sort((a, b) => a - b);
  const ints = [];
  for (let i = 1; i < drawTs.length; i++) {
    const dt = (drawTs[i] - drawTs[i - 1]) / 1000;
    if (dt > 0.5 && dt < 1000) ints.push(dt);
  }
  ints.sort((a, b) => a - b);

  let rasterMs = 0, gpuMs = 0, renderPasses = 0, layerizeMs = 0, paintMs = 0, commitMs = 0;
  for (const e of events) {
    if (e.ph !== "X" || !e.dur || e.ts < from || e.ts >= to) continue;
    const ms = e.dur / 1000;
    if (e.name === "RasterDecoderImpl::DoRasterCHROMIUM") rasterMs += ms;
    else if (e.name === "DirectRenderer::DrawRenderPass") { gpuMs += ms; renderPasses++; }
    else if (e.name === "Layerize") layerizeMs += ms;
    else if (e.name === "Paint") paintMs += ms;
    else if (e.name === "Commit") commitMs += ms;
  }

  return {
    all,
    partial,
    partialSmooth,
    dropped,
    droppedSmooth,
    checkerRaster,
    p50: +pct(ints, 0.5).toFixed(1),
    p95: +pct(ints, 0.95).toFixed(1),
    max: +(ints.at(-1) ?? 0).toFixed(1),
    over20ms: ints.filter((d) => d > 20).length,
    over33ms: ints.filter((d) => d > 33.4).length,
    rasterMs: +rasterMs.toFixed(1),
    gpuMs: +gpuMs.toFixed(1),
    avgPasses: drawTs.length ? +(renderPasses / drawTs.length).toFixed(1) : 0,
    paintMs: +paintMs.toFixed(1),
    layerizeMs: +layerizeMs.toFixed(1),
    commitMs: +commitMs.toFixed(1),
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

  // Part A: LayerTree inventory at key scroll stops
  const layerInventory = {};
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    let latestLayers = [];
    cdp.on("LayerTree.layerTreeDidChange", ({ layers }) => { if (layers) latestLayers = layers; });
    await cdp.send("LayerTree.enable");
    await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
    await wait(2500);

    for (const y of [0, 1400, 2000, 2600, 3400, 4300, 6200, 6689]) {
      await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
      await wait(600);
      const draws = latestLayers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
      const totalMB = draws.reduce((s, l) => s + (l.width * l.height * 4 * 4) / (1024 * 1024), 0); // dpr=2 => 4x pixels * 4B RGBA
      const sorted = [...draws].sort((a, b) => b.width * b.height - a.width * a.height).slice(0, 8);
      const top = [];
      for (const l of sorted) {
        let reasons = [];
        try {
          const r = await cdp.send("LayerTree.compositingReasons", { layerId: l.layerId });
          reasons = r.compositingReasonIds ?? r.compositingReasons ?? [];
        } catch {}
        top.push({ w: Math.round(l.width), h: Math.round(l.height), mb: +((l.width * l.height * 16) / (1024 * 1024)).toFixed(2), reasons });
      }
      layerInventory[`y_${y}`] = { totalLayers: latestLayers.length, drawingLayers: draws.length, estRetinaMB: +totalMB.toFixed(1), top };
      console.log(`[LayerTree y=${String(y).padStart(4)}] layers=${latestLayers.length} drawing=${draws.length} estRetinaMB=${totalMB.toFixed(1)}MB biggest=${top[0]?.w}x${top[0]?.h}(${top[0]?.mb}MB, ${top[0]?.reasons?.join("+")})`);
    }

    // Also count CSS effects present in the DOM
    const effectCounts = await page.evaluate(() => {
      let filters = 0, shadows = 0, masks = 0, clips = 0, blends = 0, willChange = 0;
      const svgFilterEls = document.querySelectorAll("[filter]").length;
      const svgFilterDefs = document.querySelectorAll("filter").length;
      for (const el of document.querySelectorAll("*")) {
        const s = getComputedStyle(el);
        if (s.filter !== "none" || (s.backdropFilter && s.backdropFilter !== "none")) filters++;
        if (s.boxShadow !== "none" || s.textShadow !== "none") shadows++;
        if ((s.maskImage && s.maskImage !== "none") || (s.webkitMaskImage && s.webkitMaskImage !== "none")) masks++;
        if (s.clipPath && s.clipPath !== "none") clips++;
        if (s.mixBlendMode && s.mixBlendMode !== "normal") blends++;
        if (s.willChange && s.willChange !== "auto") willChange++;
      }
      return { filters, svgFilterEls, svgFilterDefs, shadows, masks, clips, blends, willChange };
    });
    layerInventory.effectCounts = effectCounts;
    console.log("DOM effect counts:", effectCounts);
    await ctx.close();
  }

  // Part B: Controlled stylesheet ablations at 1200 px/s & 4000 px/s
  const ablations = {};
  for (const ab of ABLATIONS) {
    ablations[ab.name] = {};
    for (const speed of [1200, 4000]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
      await wait(2500);
      if (ab.css) await page.addStyleTag({ content: ab.css });
      if (ab.stripSvgFilterAttr) {
        await page.evaluate(() => {
          document.querySelectorAll("[filter]").forEach((el) => el.removeAttribute("filter"));
        });
      }
      await wait(200);

      const events = [];
      cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));
      await cdp.send("Tracing.start", {
        transferMode: "ReportEvents",
        traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
      });
      const mark = (n) => page.evaluate((m) => void performance.mark(`ab:${m}`), n);
      await mark("down:start");
      await scrollGesture(cdp, page, 1, speed);
      await mark("down:end");
      await wait(200);
      await mark("up:start");
      await scrollGesture(cdp, page, -1, speed);
      await mark("up:end");

      const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
      await cdp.send("Tracing.end");
      await done;
      await ctx.close();

      const marks = events.filter((e) => e.name.startsWith("ab:")).sort((a, b) => a.ts - b.ts);
      const { pid } = marks[0];
      const byName = Object.fromEntries(marks.map((m) => [m.name.slice(3), m.ts]));
      const down = summarizeTrace(events, byName["down:start"], byName["down:end"], pid);
      const up = summarizeTrace(events, byName["up:start"], byName["up:end"], pid);
      ablations[ab.name][speed] = { down, up };
      console.log(
        `[Ablation ${ab.name.padEnd(15)} ${speed}px/s] ` +
          `DOWN all=${down.all} part=${down.partial}(s=${down.partialSmooth}) drop=${down.dropped}(s=${down.droppedSmooth}) chk=${down.checkerRaster} p95/max=${down.p95}/${down.max}ms >20=${down.over20ms} passes=${down.avgPasses} raster=${down.rasterMs} gpu=${down.gpuMs} paint=${down.paintMs} lay=${down.layerizeMs} com=${down.commitMs} | ` +
          `UP all=${up.all} part=${up.partial} drop=${up.dropped} p95/max=${up.p95}/${up.max}ms`,
      );
    }
  }

  await browser.close();
  writeFileSync(`${OUT_DIR}/04-compositor-ablations.json`, JSON.stringify({ layerInventory, ablations }, null, 2));
  console.log("Saved", `${OUT_DIR}/04-compositor-ablations.json`);
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
