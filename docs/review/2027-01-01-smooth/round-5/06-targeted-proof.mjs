/*
 * Round 5 Targeted Proof & Ablation of Top 3 Root Causes:
 *  1. Identifies the remaining 152 drawing layers (beyond the 182 static will-change layers) and every image causing
 *     the 95-300 ms imageDecode stalls at y=1530..1590 and y=4800..5930.
 *  2. Ablates each top cause individually AND combined under the two conditions Elias hits in Aside:
 *       - COLD scroll down (300ms after domcontentloaded, 1200 px/s, Retina dpr=2)
 *       - Settled scroll down under Aside-like 2x CPU load (1200 px/s, Retina dpr=2)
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

async function waitUp(url) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await wait(200);
  }
  throw new Error(`Server did not come up: ${url}`);
}

async function scrollDown(cdp, page, speed) {
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  let moved = 0;
  while (moved < tall + 200) {
    const step = Math.min(2400, tall + 200 - moved);
    await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -step, speed, gestureSourceType: "default", preventFling: true });
    moved += step;
    if (await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)) break;
  }
}

const NO_STATIC_WC_CSS = `
  .gj__p, .gj__note, .gj__leaf, .lb__run, .lb__film, .tl__p,
  .sw__card, .sw__ink, .sw__own, .sw__cast, .sw__cast-turn,
  .wt__part, .sheet__p, .pl-p, .scarf canvas, .scarf__ball {
    will-change: auto !important;
  }
  [data-built] * { will-change: auto !important; }
`;

const NO_HEAVY_FILTERS_CSS = `
  *, *::before, *::after { filter: none !important; backdrop-filter: none !important; }
`;

const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: BRANCH_DIR,
  env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
  stdio: "ignore",
});

try {
  await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });

  // Part 1: Inspect remaining layers (reasons) + every <img> on /fixtures/home
  let layerReasons = {};
  let images = [];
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

    const bucketReasons = async () => {
      const draws = latestLayers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
      const map = new Map();
      const big = [];
      for (const l of draws) {
        let r = [];
        try { r = (await cdp.send("LayerTree.compositingReasons", { layerId: l.layerId })).compositingReasonIds ?? []; } catch {}
        const key = r.join("+") || "none";
        map.set(key, (map.get(key) ?? 0) + 1);
        const mb = (l.width * l.height * 16) / (1024 * 1024);
        if (mb >= 3) big.push({ w: Math.round(l.width), h: Math.round(l.height), mb: +mb.toFixed(1), reasons: key });
      }
      return { drawing: draws.length, totalMB: +draws.reduce((s, l) => s + (l.width * l.height * 16) / (1024 * 1024), 0).toFixed(1), byReason: [...map.entries()].sort((a, b) => b[1] - a[1]), big: big.sort((a, b) => b.mb - a.mb).slice(0, 12) };
    };

    layerReasons.as_is = await bucketReasons();
    await page.addStyleTag({ content: NO_STATIC_WC_CSS });
    await wait(300);
    layerReasons.no_static_wc = await bucketReasons();

    images = await page.evaluate(() =>
      [...document.querySelectorAll("img")].map((img) => {
        const r = img.getBoundingClientRect();
        return {
          src: (img.currentSrc || img.src).replace(location.origin, "").slice(0, 70),
          loading: img.loading,
          decoding: img.decoding,
          complete: img.complete,
          nat: `${img.naturalWidth}x${img.naturalHeight}`,
          box: `${Math.round(r.width)}x${Math.round(r.height)}`,
          top: Math.round(r.top + window.scrollY),
        };
      }),
    );
    console.log("=== Layers as-is ===", JSON.stringify(layerReasons.as_is));
    console.log("=== Layers no_static_wc ===", JSON.stringify(layerReasons.no_static_wc));
    console.log("=== Images on /fixtures/home ===");
    for (const im of images) console.log(`  y=${String(im.top).padStart(4)} ${im.loading.padEnd(5)} ${im.decoding.padEnd(5)} done=${String(im.complete).padEnd(5)} nat=${im.nat.padEnd(10)} box=${im.box.padEnd(9)} ${im.src}`);
    await ctx.close();
  }

  // Part 2: Targeted ablations on COLD (1200 px/s) and 2xCPU (1200 px/s)
  const cases = [
    // COLD (first visit, scroll 300ms after domcontentloaded)
    { name: "COLD_control", cold: true, cpuSlow: 1, noStaticWc: false, noFilters: false, noLanyard: false, preDecode: false },
    { name: "COLD_noStaticWc", cold: true, cpuSlow: 1, noStaticWc: true, noFilters: false, noLanyard: false, preDecode: false },
    { name: "COLD_noFilters", cold: true, cpuSlow: 1, noStaticWc: false, noFilters: true, noLanyard: false, preDecode: false },
    { name: "COLD_noLanyardOverlap", cold: true, cpuSlow: 1, noStaticWc: false, noFilters: false, noLanyard: true, preDecode: false },
    { name: "COLD_allThree", cold: true, cpuSlow: 1, noStaticWc: true, noFilters: true, noLanyard: true, preDecode: false },
    // Settled under Aside-like 2x CPU load
    { name: "2xCPU_control", cold: false, cpuSlow: 2, noStaticWc: false, noFilters: false, noLanyard: false, preDecode: false },
    { name: "2xCPU_noStaticWc", cold: false, cpuSlow: 2, noStaticWc: true, noFilters: false, noLanyard: false, preDecode: false },
    { name: "2xCPU_noFilters", cold: false, cpuSlow: 2, noStaticWc: false, noFilters: true, noLanyard: false, preDecode: false },
    { name: "2xCPU_preDecodeImgs", cold: false, cpuSlow: 2, noStaticWc: false, noFilters: false, noLanyard: false, preDecode: true },
    { name: "2xCPU_allThree", cold: false, cpuSlow: 2, noStaticWc: true, noFilters: true, noLanyard: false, preDecode: true },
  ];

  const ablationResults = {};
  for (const c of cases) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    if (c.noLanyard) {
      await page.route("**/lanyard/webbing.webp", (route) => route.abort());
    }
    const cdp = await ctx.newCDPSession(page);
    if (c.cpuSlow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: c.cpuSlow });

    const events = [];
    cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));

    if (c.cold) {
      await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "domcontentloaded" });
      if (c.noStaticWc) await page.addStyleTag({ content: NO_STATIC_WC_CSS });
      if (c.noFilters) {
        await page.addStyleTag({ content: NO_HEAVY_FILTERS_CSS });
        await page.evaluate(() => document.querySelectorAll("[filter]").forEach((el) => el.removeAttribute("filter")));
      }
      await wait(300);
      await cdp.send("Tracing.start", {
        transferMode: "ReportEvents",
        traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
      });
    } else {
      await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
      await wait(2500);
      if (c.noStaticWc) await page.addStyleTag({ content: NO_STATIC_WC_CSS });
      if (c.noFilters) {
        await page.addStyleTag({ content: NO_HEAVY_FILTERS_CSS });
        await page.evaluate(() => document.querySelectorAll("[filter]").forEach((el) => el.removeAttribute("filter")));
      }
      if (c.preDecode) {
        await page.evaluate(async () => {
          await Promise.all([...document.querySelectorAll("img")].map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); }));
        });
      }
      await wait(200);
      await cdp.send("Tracing.start", {
        transferMode: "ReportEvents",
        traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
      });
    }

    await page.evaluate(() => performance.mark("r5:down:start"));
    await scrollDown(cdp, page, 1200);
    await page.evaluate(() => performance.mark("r5:down:end"));
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await done;
    await ctx.close();

    const marks = events.filter((e) => e.name.startsWith("r5:")).sort((a, b) => a.ts - b.ts);
    const { pid, tid } = marks[0];
    const byName = Object.fromEntries(marks.map((m) => [m.name.slice(3), m.ts]));
    const down = analyzeStretch(events, byName["down:start"], byName["down:end"], pid, tid);
    ablationResults[c.name] = down;
    console.log(
      `[${c.name.padEnd(22)}] all=${down.presentedAll} partS=${String(down.partialSmooth).padStart(2)} dropS=${down.droppedSmooth} chk=${String(down.checkerRaster).padStart(2)} p95/max=${down.intervals.p95}/${down.intervals.max}ms >20=${String(down.intervals.over20ms).padStart(2)} mainW=${down.mainWorst} passes=${down.avgPassesPerDraw} raster=${down.totalRasterMs} gpu=${down.totalGpuPassMs} imgDec=${down.missedBlameMs.imageDecode} layCom=${down.missedBlameMs.mainPaintLayerCommit}`,
    );
  }

  await browser.close();
  writeFileSync(`${OUT_DIR}/06-targeted-proof.json`, JSON.stringify({ layerReasons, images, ablationResults }, null, 2));
  console.log("Saved", `${OUT_DIR}/06-targeted-proof.json`);
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
