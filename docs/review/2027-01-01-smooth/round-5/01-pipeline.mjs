/*
 * Round 5 Test 1: What reaches the screen (Chromium 153 + Metal GPU, 1440x900 @ 60Hz, Retina dpr=2).
 * Uses CDP Input.synthesizeScrollGesture at 400 px/s (slow read), 1200 px/s (normal wheel) and 4000 px/s (fling),
 * down and up, testing:
 *   - main vs branch (8059b92) settled (after 2500ms) at dpr=2
 *   - main vs branch COLD (scrolled down 300ms after domcontentloaded, overlapping hydration & setup) at dpr=2
 *   - branch settled at dpr=1 (comparing Retina 4x pixel load)
 *   - branch on live `/` once (dpr=2, settled)
 *   - branch settled under load (2x CPU throttling to approximate Aside's scroll overhead) at dpr=2
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/`);
const { chromium } = require("@playwright/test");

const CHROME = "/Users/elias/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const MAIN_DIR = "/Users/elias/.t3/userdata/providers/antigravity/ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32/antigravity-acp/brain/394fd006-91cb-43ef-9422-6431626c455f/scratch/bench/main";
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

async function scrollGesture(cdp, page, dir, speed) {
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  const chunk = Math.min(2400, tall);
  let moved = 0;
  while (moved < tall + 200) {
    const step = Math.min(chunk, tall + 200 - moved);
    await cdp.send("Input.synthesizeScrollGesture", {
      x: 720,
      y: 450,
      yDistance: -dir * step,
      speed,
      gestureSourceType: "default",
      preventFling: true,
    });
    moved += step;
    const atEdge = await page.evaluate((d) => (d > 0 ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 : window.scrollY <= 2), dir);
    if (atEdge) break;
  }
}

export function analyzeStretch(events, from, to, mainPid, mainTid) {
  // Pair PipelineReporter b/e events chronologically (Chromium reuses id2.local across frames).
  const open = new Map();
  const frames = [];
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
      frames.push({
        id,
        ts: b.ts,
        endTs: e.ts,
        durMs: (e.ts - b.ts) / 1000,
        state: r.state,
        smooth: Boolean(r.affects_smoothness),
        forked: r.frame_type === "FORKED",
        backfill: r.frame_type === "BACKFILL",
        checkerRaster: Boolean(r.checkerboarded_needs_raster),
        checkerRecord: Boolean(r.checkerboarded_needs_record),
        missing: Boolean(r.has_missing_content),
        hasMain: Boolean(r.has_main_animation),
        scroll: r.scroll_state,
      });
    }
  }
  frames.sort((a, b) => a.ts - b.ts);

  let presentedAll = 0;
  let presentedPartial = 0;
  let partialNonForked = 0;
  let partialSmooth = 0;
  let dropped = 0;
  let droppedSmooth = 0;
  let checkerRaster = 0;
  let missingContent = 0;
  let noUpdate = 0;
  const missedWindows = [];

  for (const f of frames) {
    if (f.checkerRaster) checkerRaster++;
    if (f.missing) missingContent++;
    if (f.state === "STATE_PRESENTED_ALL") {
      presentedAll++;
    } else if (f.state === "STATE_PRESENTED_PARTIAL") {
      presentedPartial++;
      if (!f.forked) partialNonForked++;
      if (f.smooth) partialSmooth++;
      if (!f.forked || f.smooth) missedWindows.push({ state: "partial", ts: f.ts, endTs: f.endTs });
    } else if (f.state === "STATE_DROPPED") {
      dropped++;
      if (f.smooth) droppedSmooth++;
      missedWindows.push({ state: "dropped", ts: f.ts, endTs: f.endTs });
    } else {
      noUpdate++;
    }
  }

  // Presentation intervals from DrawFrame (ph="I" on mainPid) — exact compositor frame cadence reaching viz
  const drawTs = events
    .filter((e) => e.name === "DrawFrame" && e.pid === mainPid && e.ts >= from && e.ts < to)
    .map((e) => e.ts)
    .sort((a, b) => a - b);
  const intervals = [];
  for (let i = 1; i < drawTs.length; i++) {
    const dt = (drawTs[i] - drawTs[i - 1]) / 1000;
    if (dt > 0.5 && dt < 1000) intervals.push(dt);
  }
  intervals.sort((a, b) => a - b);

  // Attribute what sat inside missed (dropped / smooth partial) windows AND total stretch GPU/raster/main costs
  const mainX = events.filter((e) => e.pid === mainPid && e.tid === mainTid && e.ph === "X" && e.dur && e.ts >= from && e.ts < to);
  const allX = events.filter((e) => e.ph === "X" && e.dur && e.ts >= from && e.ts < to);
  const rasterX = allX.filter((e) => e.name.includes("RasterCHROMIUM") || e.name.includes("RasterTask") || e.name.includes("TileTask") || e.name.includes("Decode"));
  const gpuX = allX.filter((e) => e.name === "DirectRenderer::DrawRenderPass" || e.name === "Display::DrawAndSwap" || e.name === "GLES2DecoderImpl::DoCommands" || e.name === "SkiaOutputSurfaceImplOnGpu::SwapBuffers");

  const blame = { mainScript: 0, mainStyleLayout: 0, mainPaintLayerCommit: 0, raster: 0, imageDecode: 0, gpuDraw: 0 };
  // Merge overlapping missed windows so we don't double-count work
  missedWindows.sort((a, b) => a.ts - b.ts);
  const merged = [];
  for (const w of missedWindows) {
    const prev = merged.at(-1);
    if (prev && w.ts <= prev.endTs) prev.endTs = Math.max(prev.endTs, w.endTs);
    else merged.push({ ...w });
  }
  const inMissed = (e) => merged.some((w) => e.ts + e.dur >= w.ts && e.ts <= w.endTs);

  for (const e of mainX) {
    if (!inMissed(e)) continue;
    const ms = e.dur / 1000;
    if (e.name === "FireAnimationFrame" || e.name === "EvaluateScript") blame.mainScript += ms;
    else if (e.name === "UpdateLayoutTree" || e.name === "Layout" || e.name === "HitTest") blame.mainStyleLayout += ms;
    else if (e.name === "Paint" || e.name === "PrePaint" || e.name === "Layerize" || e.name === "Commit") blame.mainPaintLayerCommit += ms;
  }
  for (const e of rasterX) {
    if (!inMissed(e)) continue;
    const ms = e.dur / 1000;
    if (e.name.includes("Decode")) blame.imageDecode += ms;
    else if (e.name === "RasterDecoderImpl::DoRasterCHROMIUM" || e.name.includes("RasterTask")) blame.raster += ms;
  }
  for (const e of gpuX) {
    if (!inMissed(e)) continue;
    blame.gpuDraw += e.dur / 1000;
  }

  // Whole-stretch totals for GPU & raster & main
  const totalRasterMs = rasterX.filter((e) => e.name === "RasterDecoderImpl::DoRasterCHROMIUM").reduce((s, e) => s + e.dur / 1000, 0);
  const totalGpuPassMs = gpuX.filter((e) => e.name === "DirectRenderer::DrawRenderPass").reduce((s, e) => s + e.dur / 1000, 0);
  const totalRenderPasses = gpuX.filter((e) => e.name === "DirectRenderer::DrawRenderPass").length;
  const runTasks = mainX.filter((e) => e.name === "ThreadControllerImpl::RunTask");
  const heldMain = runTasks.filter((t) => t.dur / 1000 > 16.7);
  const worstMain = Math.max(0, ...runTasks.map((t) => t.dur / 1000));

  // Scroll positions of dropped / smooth-partial frames (if scroll marks exist)
  const scrollMarks = events
    .filter((e) => e.pid === mainPid && e.tid === mainTid && e.name.startsWith("y:"))
    .map((e) => ({ ts: e.ts, y: Number(e.name.slice(2)) }))
    .sort((a, b) => a.ts - b.ts);
  const yAt = (ts) => {
    let y = 0;
    for (const m of scrollMarks) { if (m.ts <= ts) y = m.y; else break; }
    return y;
  };
  const droppedYs = frames.filter((f) => f.state === "STATE_DROPPED" && f.smooth).map((f) => yAt(f.ts));
  const partialSmoothYs = frames.filter((f) => f.state === "STATE_PRESENTED_PARTIAL" && f.smooth).map((f) => yAt(f.ts));

  return {
    presentedAll,
    presentedPartial,
    partialNonForked,
    partialSmooth,
    dropped,
    droppedSmooth,
    checkerRaster,
    missingContent,
    noUpdate,
    drawFrames: drawTs.length,
    intervals: {
      p50: +pct(intervals, 0.5).toFixed(1),
      p90: +pct(intervals, 0.9).toFixed(1),
      p95: +pct(intervals, 0.95).toFixed(1),
      p99: +pct(intervals, 0.99).toFixed(1),
      max: +(intervals.at(-1) ?? 0).toFixed(1),
      over20ms: intervals.filter((d) => d > 20).length,
      over33ms: intervals.filter((d) => d > 33.4).length,
    },
    mainHeld: heldMain.length,
    mainWorst: +worstMain.toFixed(1),
    totalRasterMs: +totalRasterMs.toFixed(1),
    totalGpuPassMs: +totalGpuPassMs.toFixed(1),
    avgPassesPerDraw: drawTs.length ? +(totalRenderPasses / drawTs.length).toFixed(1) : 0,
    missedBlameMs: Object.fromEntries(Object.entries(blame).map(([k, v]) => [k, +v.toFixed(1)])),
    droppedYs: droppedYs.slice(0, 20),
    partialSmoothYs: partialSmoothYs.slice(0, 20),
  };
}

async function runScenario(label, dir, route, { dpr = 2, cold = false, cpuSlow = 1, speeds = [400, 1200, 4000] }) {
  const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: dir,
    env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
    stdio: "ignore",
  });
  try {
    await waitUp(`http://127.0.0.1:${PORT}${route}`);
    const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });
    const out = {};

    for (const speed of speeds) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr, reducedMotion: "no-preference" });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      if (cpuSlow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuSlow });

      const events = [];
      cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));

      if (cold) {
        await cdp.send("Tracing.start", {
          transferMode: "ReportEvents",
          traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
        });
        await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: "domcontentloaded" });
        await page.evaluate(() => window.addEventListener("scroll", () => performance.mark(`y:${Math.round(window.scrollY)}`), { passive: true }));
        await wait(300);
      } else {
        await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: "load" });
        await page.evaluate(() => window.addEventListener("scroll", () => performance.mark(`y:${Math.round(window.scrollY)}`), { passive: true }));
        await wait(2500);
        await cdp.send("Tracing.start", {
          transferMode: "ReportEvents",
          traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
        });
      }

      const mark = (n) => page.evaluate((m) => void performance.mark(`r5:${m}`), n);
      await mark("down:start");
      await scrollGesture(cdp, page, 1, speed);
      await mark("down:end");
      await wait(450);
      await mark("up:start");
      await scrollGesture(cdp, page, -1, speed);
      await mark("up:end");
      await wait(250);

      const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
      await cdp.send("Tracing.end");
      await done;
      await ctx.close();

      const marks = events.filter((e) => e.name.startsWith("r5:")).sort((a, b) => a.ts - b.ts);
      const { pid, tid } = marks[0];
      const byName = Object.fromEntries(marks.map((m) => [m.name.slice(3), m.ts]));
      const down = analyzeStretch(events, byName["down:start"], byName["down:end"], pid, tid);
      const up = analyzeStretch(events, byName["up:start"], byName["up:end"], pid, tid);
      out[speed] = { down, up };
      console.log(
        `[${label.padEnd(20)} ${String(speed).padStart(4)}px/s] ` +
          `DOWN all=${down.presentedAll} part=${down.presentedPartial}(s=${down.partialSmooth}) drop=${down.dropped}(s=${down.droppedSmooth}) chk=${down.checkerRaster} p50/p95/max=${down.intervals.p50}/${down.intervals.p95}/${down.intervals.max}ms >20=${down.intervals.over20ms} mainW=${down.mainWorst} raster=${down.totalRasterMs} gpu=${down.totalGpuPassMs}(${down.avgPassesPerDraw}p/f) | ` +
          `UP drop=${up.dropped}(s=${up.droppedSmooth}) part=${up.presentedPartial}(s=${up.partialSmooth}) p95/max=${up.intervals.p95}/${up.intervals.max}ms`,
      );
    }
    await browser.close();
    return out;
  } finally {
    if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
    await wait(300);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const results = {
    main_settled_dpr2: await runScenario("main settled dpr2", MAIN_DIR, "/fixtures/home", { dpr: 2, cold: false }),
    branch_settled_dpr2: await runScenario("branch settled dpr2", BRANCH_DIR, "/fixtures/home", { dpr: 2, cold: false }),
    main_cold_dpr2: await runScenario("main COLD dpr2", MAIN_DIR, "/fixtures/home", { dpr: 2, cold: true, speeds: [1200, 4000] }),
    branch_cold_dpr2: await runScenario("branch COLD dpr2", BRANCH_DIR, "/fixtures/home", { dpr: 2, cold: true, speeds: [1200, 4000] }),
    branch_settled_dpr1: await runScenario("branch settled dpr1", BRANCH_DIR, "/fixtures/home", { dpr: 1, cold: false, speeds: [1200, 4000] }),
    branch_load2x_dpr2: await runScenario("branch 2xCPU dpr2", BRANCH_DIR, "/fixtures/home", { dpr: 2, cold: false, cpuSlow: 2, speeds: [1200, 4000] }),
    branch_live_slash: await runScenario("branch live / dpr2", BRANCH_DIR, "/", { dpr: 2, cold: false, speeds: [1200] }),
  };
  writeFileSync(`${OUT_DIR}/01-pipeline.json`, JSON.stringify(results, null, 2));
  console.log("Saved", `${OUT_DIR}/01-pipeline.json`);
}
