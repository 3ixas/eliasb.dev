/*
 * Round 5 Deep Dive:
 *  A. Real LayerTree inventory (with DOM.enable + LayerTree.enable) + full census of the 174 will-change, 95 CSS filter,
 *     and 74 SVG [filter] elements on /fixtures/home (branch 8059b92).
 *  B. Exact scrollY & blame for every checkerboarded, dropped, partial, and >20ms DrawFrame frame on branch (settled, COLD,
 *     and under GPU load via a background WebGL shader fill simulating Aside's extra GPU load).
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/`);
const { chromium } = require("@playwright/test");
import { analyzeStretch } from "./01-pipeline.mjs";

const CHROME = "/Users/elias/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const MAIN_DIR = "/Users/elias/.t3/userdata/providers/antigravity/ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32/antigravity-acp/brain/394fd006-91cb-43ef-9422-6431626c455f/scratch/bench/main";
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
  await wait(350);
}

// Inject a lightweight off-screen WebGL GPU-load canvas (simulates Aside's extra GPU/compositor competition without touching page layout).
async function injectGpuLoad(page, passes = 24) {
  await page.evaluate((nPasses) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    c.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1";
    document.body.appendChild(c);
    const gl = c.getContext("webgl2");
    if (!gl) return;
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}");
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, "#version 300 es\nprecision mediump float;uniform float t;out vec4 o;void main(){vec2 uv=gl_FragCoord.xy/512.0;float v=0.0;for(int i=0;i<64;i++){v+=sin(uv.x*float(i)+t)*cos(uv.y*float(i)-t);}o=vec4(v,v,v,1.0);}");
    gl.compileShader(fs);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(prog, "t");
    let frame = 0;
    const tick = () => {
      frame++;
      gl.uniform1f(uT, frame * 0.05);
      for (let i = 0; i < nPasses; i++) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, passes);
}

const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: BRANCH_DIR,
  env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
  stdio: "ignore",
});

try {
  await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--use-angle=metal", "--enable-gpu"] });

  // Part A: LayerTree + DOM census of filters, will-change, shadows, clips
  const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
  const pageA = await ctxA.newPage();
  const cdpA = await ctxA.newCDPSession(pageA);
  let latestLayers = [];
  cdpA.on("LayerTree.layerTreeDidChange", ({ layers }) => { if (layers) latestLayers = layers; });
  await cdpA.send("DOM.enable");
  await cdpA.send("LayerTree.enable");
  await pageA.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
  await wait(2500);

  const layersByY = {};
  for (const y of [0, 1400, 2000, 2600, 3400, 4300, 6200, 6689]) {
    await pageA.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
    await wait(500);
    const draws = latestLayers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
    const totalMB = draws.reduce((s, l) => s + (l.width * l.height * 16) / (1024 * 1024), 0);
    const top = [];
    for (const l of [...draws].sort((a, b) => b.width * b.height - a.width * a.height).slice(0, 6)) {
      let reasons = [];
      try { reasons = (await cdpA.send("LayerTree.compositingReasons", { layerId: l.layerId })).compositingReasonIds ?? []; } catch {}
      top.push({ w: Math.round(l.width), h: Math.round(l.height), mb: +((l.width * l.height * 16) / (1024 * 1024)).toFixed(2), reasons });
    }
    layersByY[`y_${y}`] = { totalLayers: latestLayers.length, drawingLayers: draws.length, estRetinaMB: +totalMB.toFixed(1), top };
    console.log(`[LayerTree y=${String(y).padStart(4)}] layers=${latestLayers.length} drawing=${draws.length} estRetinaMB=${totalMB.toFixed(1)}MB top0=${top[0]?.w}x${top[0]?.h}(${top[0]?.mb}MB, ${top[0]?.reasons?.join("+")})`);
  }

  const census = await pageA.evaluate(() => {
    const bucket = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
    const wcBySection = new Map();
    const filterBySection = new Map();
    const svgFilterBySection = new Map();
    const sectionOf = (el) => {
      const s = el.closest("[id]")?.id || el.closest(".scarf")?.className || "root";
      return `${s}::${el.tagName.toLowerCase()}.${(typeof el.className === "string" ? el.className : el.className?.baseVal || "").split(/\s+/).filter(Boolean).slice(0, 2).join(".")}`;
    };
    for (const el of document.querySelectorAll("*")) {
      const s = getComputedStyle(el);
      if (s.willChange && s.willChange !== "auto") bucket(wcBySection, `${sectionOf(el)} [${s.willChange}]`);
      if (s.filter && s.filter !== "none") bucket(filterBySection, `${sectionOf(el)} [${s.filter.slice(0, 40)}]`);
      if (el.hasAttribute("filter")) bucket(svgFilterBySection, `${sectionOf(el)} [${el.getAttribute("filter")}]`);
    }
    const topOf = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18);
    return { willChange: topOf(wcBySection), cssFilters: topOf(filterBySection), svgFilters: topOf(svgFilterBySection) };
  });
  console.log("\n=== Top will-change groups ===", census.willChange);
  console.log("\n=== Top CSS filter groups ===", census.cssFilters);
  console.log("\n=== Top SVG [filter] groups ===", census.svgFilters);
  await ctxA.close();

  // Part B: Detailed checkerboard + GPU-under-load + filter-ablation-under-GPU-load test (1200 px/s down)
  const gpuLoadResults = {};
  for (const variant of [
    { name: "branch_1200_clean", gpuLoad: false, noFilters: false, noWillChange: false },
    { name: "branch_1200_gpuLoad", gpuLoad: true, noFilters: false, noWillChange: false },
    { name: "branch_1200_gpuLoad_noFilters", gpuLoad: true, noFilters: true, noWillChange: false },
    { name: "branch_1200_gpuLoad_noWillChange", gpuLoad: true, noFilters: false, noWillChange: true },
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
    await page.evaluate(() => window.addEventListener("scroll", () => performance.mark(`y:${Math.round(window.scrollY)}`), { passive: true }));
    await wait(2500);
    if (variant.noFilters) {
      await page.addStyleTag({ content: "*, *::before, *::after { filter: none !important; backdrop-filter: none !important; }" });
      await page.evaluate(() => document.querySelectorAll("[filter]").forEach((el) => el.removeAttribute("filter")));
    }
    if (variant.noWillChange) {
      await page.addStyleTag({ content: "*, *::before, *::after { will-change: auto !important; }" });
    }
    if (variant.gpuLoad) await injectGpuLoad(page, 24);
    await wait(200);

    const events = [];
    cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));
    await cdp.send("Tracing.start", {
      transferMode: "ReportEvents",
      traceConfig: { includedCategories: ["cc", "benchmark", "viz", "devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel", "blink.user_timing", "gpu"] },
    });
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

    // Also map checkerboarded frames and >25ms DrawFrame gaps to exact scrollY!
    const scrollMarks = events.filter((e) => e.pid === pid && e.tid === tid && e.name.startsWith("y:")).map((e) => ({ ts: e.ts, y: Number(e.name.slice(2)) })).sort((a, b) => a.ts - b.ts);
    const yAt = (ts) => { let y = 0; for (const m of scrollMarks) { if (m.ts <= ts) y = m.y; else break; } return y; };
    const open = new Map();
    const checkerYs = [];
    for (const e of events) {
      if (e.name !== "PipelineReporter" || e.pid !== pid) continue;
      const id = e.id2?.local ?? e.id;
      if (e.ph === "b" && e.args?.frame_reporter) open.set(id, e);
      else if (e.ph === "e") {
        const b = open.get(id); open.delete(id);
        if (!b || b.ts < byName["down:start"] || b.ts >= byName["down:end"]) continue;
        if (b.args.frame_reporter.checkerboarded_needs_raster) checkerYs.push(yAt(b.ts));
      }
    }
    const drawTs = events.filter((e) => e.name === "DrawFrame" && e.pid === pid && e.ts >= byName["down:start"] && e.ts < byName["down:end"]).map((e) => e.ts).sort((a, b) => a - b);
    const bigGaps = [];
    for (let i = 1; i < drawTs.length; i++) {
      const dt = (drawTs[i] - drawTs[i - 1]) / 1000;
      if (dt > 24) bigGaps.push({ dt: +dt.toFixed(1), y: yAt(drawTs[i]) });
    }
    gpuLoadResults[variant.name] = { down, checkerYs, bigGaps };
    console.log(
      `[${variant.name.padEnd(32)}] all=${down.presentedAll} part=${down.presentedPartial}(s=${down.partialSmooth}) drop=${down.dropped}(s=${down.droppedSmooth}) chk=${down.checkerRaster} p50/p95/max=${down.intervals.p50}/${down.intervals.p95}/${down.intervals.max}ms >20=${down.intervals.over20ms} passes=${down.avgPassesPerDraw} raster=${down.totalRasterMs} gpu=${down.totalGpuPassMs}`,
    );
    if (bigGaps.length) console.log("   bigGaps(>24ms):", bigGaps.slice(0, 12));
    if (checkerYs.length) console.log("   checkerYs:", checkerYs.slice(0, 15));
  }

  await browser.close();
  writeFileSync(`${OUT_DIR}/05-deep-dive.json`, JSON.stringify({ layersByY, census, gpuLoadResults }, null, 2));
  console.log("Saved", `${OUT_DIR}/05-deep-dive.json`);
} finally {
  if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
}
