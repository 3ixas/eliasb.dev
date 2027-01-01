/*
 * Walks the site as a visitor does (opens it, wheels down, wheels up, follows a link, goes Back) and says how smooth each
 * part was, from Chrome's own trace: how long the main thread was held in each stretch, and by what.
 *   node walk.mjs <base-url> [--size=phone|laptop] [--slow=4] [--routes=/,/work/bnp-paribas] [--runs=1] [--json=file]
 * "held" is a main-thread task longer than a 60 Hz frame (16.7 ms); "late" is the sum of what ran past it.
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(`${process.cwd()}/`);
const { chromium } = require("@playwright/test");
const arg = (name, or) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? or;
const base = process.argv[2];
const phone = arg("size", "laptop") === "phone";
const slow = Number(arg("slow", phone ? 4 : 1));
const routes = arg("routes", "/,/work/bnp-paribas,/things-i-make,/things-i-make/threshold").split(",");
const runs = Number(arg("runs", 1));
const FRAME = 16.7;
const browser = await chromium.launch({ executablePath: arg("chrome") || undefined, args: (arg("flags", "") || "").split(" ").filter(Boolean) });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];

async function walk(route) {
  const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference", hasTouch: phone, isMobile: phone });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
  const events = [];
  cdp.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "blink.user_timing", "toplevel", "disabled-by-default-devtools.timeline"] } });
  const mark = (name) => page.evaluate((n) => void performance.mark(`walk:${n}`), name);
  await page.goto(base + route, { waitUntil: "load" });
  await mark("open");
  await wait(2500);
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const roll = async (way) => {
    // A steady hand: 100 px every 24 ms or so, never waiting for the page.
    const steps = Math.min(70, Math.ceil(tall / 100) + 4);
    const each = Math.ceil(tall / steps) + 2;
    for (let n = 0; n < steps; n++) {
      void cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 200, y: 400, deltaX: 0, deltaY: way * each }).catch(() => {});
      await wait(70);
    }
    await wait(700);
  };
  await mark("down");
  await roll(1);
  await mark("up");
  await roll(-1);
  await mark("click");
  const link = page.locator('main a[href^="/work/"], main a[href^="/things-i-make/"], a[href="/"]').first();
  const from = page.url();
  await link.evaluate((a) => a.click());
  await page.waitForURL((url) => String(url) !== from, { timeout: 8000 }).catch(() => {});
  await wait(1200);
  await mark("back");
  await page.goBack().catch(() => {});
  await wait(1000);
  await mark("end");
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await done;
  await context.close();
  return read(events);
}

function read(events) {
  const marks = events.filter((e) => e.name.startsWith("walk:")).sort((a, b) => a.ts - b.ts);
  const { pid, tid } = marks[0];
  const main = events.filter((e) => e.pid === pid && e.tid === tid && e.ph === "X" && e.dur);
  const tasks = main.filter((e) => e.name === "ThreadControllerImpl::RunTask" || e.name === "RunTask").sort((a, b) => a.ts - b.ts);
  const start = Math.min(...tasks.map((t) => t.ts));
  const stretches = [{ name: "load", from: start, to: marks[0].ts }, ...marks.slice(0, -1).map((m, n) => ({ name: m.name.slice(5), from: m.ts, to: marks[n + 1].ts }))];
  return stretches.map(({ name, from, to }) => {
    const mine = tasks.filter((t) => t.ts >= from && t.ts < to);
    const held = mine.filter((t) => t.dur / 1000 > FRAME);
    const why = {};
    for (const t of held)
      for (const e of main)
        if (e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && ["FunctionCall", "EvaluateScript", "UpdateLayoutTree", "Layout", "Paint", "PrePaint", "Layerize", "Commit", "ParseHTML", "HitTest", "MinorGC", "MajorGC", "FireIdleCallback"].includes(e.name)) {
          const where = e.args?.data?.functionName ? `:${e.args.data.functionName}` : "";
          why[e.name + where] = (why[e.name + where] ?? 0) + e.dur / 1000;
        }
    return {
      name,
      busy: mine.reduce((s, t) => s + t.dur / 1000, 0),
      held: held.length,
      late: held.reduce((s, t) => s + t.dur / 1000 - FRAME, 0),
      worst: Math.max(0, ...mine.map((t) => t.dur / 1000)),
      why: Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(", "),
    };
  });
}

const all = {};
for (const route of routes) {
  const walks = [];
  for (let n = 0; n < runs; n++) walks.push(await walk(route));
  all[route] = walks[0].map((_, i) => ({ name: walks[0][i].name, ...Object.fromEntries(["busy", "held", "late", "worst"].map((k) => [k, +median(walks.map((w) => w[i][k])).toFixed(1)])), why: walks[0][i].why }));
  console.log(`\n${route} (${phone ? "phone" : "laptop"}, ${slow}x slower)`);
  for (const s of all[route]) console.log(`  ${s.name.padEnd(6)} busy ${String(s.busy).padStart(7)}  held ${String(s.held).padStart(3)}  late ${String(s.late).padStart(7)}  worst ${String(s.worst).padStart(6)}  ${s.why}`);
}
if (arg("json")) writeFileSync(arg("json"), JSON.stringify(all, null, 1));
await browser.close();
