import { createRequire } from "node:module";
const require = createRequire("/Users/elias/.t3/worktrees/eliasb.dev/prototype-calm-climb-4fc8867d368a8476/package.json");
const { chromium } = require("@playwright/test");
import fs from "node:fs";
const out = process.argv[2];
const b = await chromium.launch({ channel: "chromium", headless: true, args: ["--enable-gpu", "--use-angle=metal"] });
const c = await b.newContext({ viewport: { width: 1432, height: 850 }, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto("http://127.0.0.1:3645/?v=1", { waitUntil: "load" });
await p.waitForTimeout(4000);
console.log("gpu", await p.evaluate(() => { const g = document.createElement("canvas").getContext("webgl2"); const i = g?.getExtension("WEBGL_debug_renderer_info"); return i && g.getParameter(i.UNMASKED_RENDERER_WEBGL); }));
const ids = ["bnp-paribas","joveen","optegra","threshold","argus-risk","flowtime"];
const cdp = await c.newCDPSession(p);
for (const id of ids) {
  const top = await p.evaluate((id) => { const e = document.querySelector(`#${id} .plate__pic`); return e ? e.getBoundingClientRect().top + scrollY : null; }, id);
  if (top == null) { console.log(id, "missing"); continue; }
  await p.evaluate((y) => scrollTo(0, y), top - 900);
  await p.waitForTimeout(700);
  await p.mouse.move(400, 420);
  const ev = [];
  const on = (e) => ev.push(...e.value);
  cdp.on("Tracing.dataCollected", on);
  await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] } });
  await p.evaluate(() => { window.__f = []; let l = performance.now(); const t = (n) => { window.__f.push(n - l); l = n; window.__r = requestAnimationFrame(t); }; requestAnimationFrame(t); });
  // a trackpad-like flick: 60 small wheel events, about 700 px
  for (let i = 0; i < 60; i++) { await p.mouse.wheel(0, 12); await p.waitForTimeout(12); }
  const f = await p.evaluate(() => { cancelAnimationFrame(window.__r); return window.__f.slice(2); });
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
  const sum = {}; for (const e of ev) if (e.ph === "X" && ["UpdateLayoutTree","Layout","PrePaint","Paint","RasterTask","Layerize","Commit","FunctionCall"].includes(e.name)) { sum[e.name] = (sum[e.name] || 0) + e.dur / 1000; }
  f.sort((a, b) => a - b);
  const q = (x) => f[Math.min(f.length - 1, Math.floor(f.length * x))].toFixed(1);
  const n = f.length;
  const els = await p.evaluate((id) => { const e = document.querySelector(`#${id} .plate__pic`); return { nodes: e.querySelectorAll("*").length, filters: [...e.querySelectorAll("*")].filter((x) => getComputedStyle(x).filter !== "none").length, blends: [...e.querySelectorAll("*")].filter((x) => getComputedStyle(x).mixBlendMode !== "normal").length }; }, id);
  console.log(id, JSON.stringify({ frames: n, p50: q(.5), p95: q(.95), worst: f[n - 1].toFixed(0), over20: f.filter((x) => x > 20).length, perFrame: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, +(v / n).toFixed(1)])), ...els }));
}
await b.close();
