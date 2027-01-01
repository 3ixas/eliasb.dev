/*
 * Round 5 Quick Ablation: measure exact LayerTree & frame savings from dropping transform-style: preserve-3d
 * at rest (the #1 compositing reason: 146 drawing layers + cascading Overlap layers) and fixing w=3840 image sizes.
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
  throw new Error("Server did not start");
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

const FLAT_3D_CSS = `
  *, *::before, *::after {
    transform-style: flat !important;
    perspective: none !important;
    backface-visibility: visible !important;
  }
`;

const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: BRANCH_DIR,
  env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
  stdio: "ignore",
});

try {
  await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });
  const out = {};

  // 1. LayerTree before vs after transform-style: flat (and + [data-built] will-change: auto)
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

    const measure = () => {
      const draws = latestLayers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
      const mb = draws.reduce((s, l) => s + (l.width * l.height * 16) / (1024 * 1024), 0);
      return { total: latestLayers.length, drawing: draws.length, estRetinaMB: +mb.toFixed(1) };
    };
    out.layers_as_is = measure();
    await page.addStyleTag({ content: FLAT_3D_CSS });
    await wait(300);
    out.layers_flat_3d = measure();
    await page.addStyleTag({ content: "*, *::before, *::after { will-change: auto !important; }" });
    await wait(300);
    out.layers_flat_3d_no_wc = measure();
    console.log("LayerTree:", out);
    await ctx.close();
  }

  // 2. Scroll comparison (1200 px/s, COLD and 2xCPU): control vs flat_3d
  for (const variant of [
    { name: "COLD_flat3d", cold: true, cpuSlow: 1, flat3d: true },
    { name: "2xCPU_flat3d", cold: false, cpuSlow: 2, flat3d: true },
    { name: "settled_1200_flat3d", cold: false, cpuSlow: 1, flat3d: true },
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    if (variant.cpuSlow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: variant.cpuSlow });
    const events = [];
    cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));

    await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: variant.cold ? "domcontentloaded" : "load" });
    if (variant.flat3d) await page.addStyleTag({ content: FLAT_3D_CSS });
    await wait(variant.cold ? 300 : 2500);
    await cdp.send("Tracing.start", {
      transferMode: "ReportEvents",
      traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
    });
    await page.evaluate(() => performance.mark("r5:down:start"));
    await scrollDown(cdp, page, 1200);
    await page.evaluate(() => performance.mark("r5:down:end"));
    if (variant.name === "settled_1200_flat3d") {
      const loadedImgs = await page.evaluate(() =>
        [...document.querySelectorAll("img")].map((i) => ({
          src: (i.currentSrc || i.src).replace(location.origin, "").slice(0, 75),
          nat: `${i.naturalWidth}x${i.naturalHeight}`,
          box: `${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)}`,
          top: Math.round(i.getBoundingClientRect().top + window.scrollY),
        })),
      );
      console.log("=== Actual scrolled img.currentSrc ===");
      for (const im of loadedImgs) console.log(`  y=${String(im.top).padStart(4)} nat=${im.nat.padEnd(10)} box=${im.box.padEnd(8)} ${im.src}`);
      out.loadedImgs = loadedImgs;
    }
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await done;
    await ctx.close();

    const marks = events.filter((e) => e.name.startsWith("r5:")).sort((a, b) => a.ts - b.ts);
    const { pid, tid } = marks[0];
    const byName = Object.fromEntries(marks.map((m) => [m.name.slice(3), m.ts]));
    const down = analyzeStretch(events, byName["down:start"], byName["down:end"], pid, tid);
    out[variant.name] = down;
    console.log(
      `[${variant.name.padEnd(22)}] all=${down.presentedAll} partS=${down.partialSmooth} dropS=${down.droppedSmooth} chk=${down.checkerRaster} p95/max=${down.intervals.p95}/${down.intervals.max}ms >20=${down.intervals.over20ms} mainW=${down.mainWorst} passes=${down.avgPassesPerDraw} raster=${down.totalRasterMs} gpu=${down.totalGpuPassMs}`,
    );
  }

  await browser.close();
  writeFileSync(`${OUT_DIR}/07-preserve3d-ablation.json`, JSON.stringify(out, null, 2));
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
