/*
 * Round 5 Test 3: Playwright WebKit (Safari engine) headless on this Mac, main vs branch (8059b92),
 * Retina dpr=2, 1440x900, at 400 px/s, 1200 px/s, 4000 px/s (down & up) plus click and Back.
 * Measures rAF presentation intervals (p50/p95/p99/max, >20ms, >33ms, total late ms past 16.7ms) and click/Back stall.
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/`);
const { webkit } = require("@playwright/test");

const MAIN_DIR = "/Users/elias/.t3/userdata/providers/antigravity/ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32/antigravity-acp/brain/394fd006-91cb-43ef-9422-6431626c455f/scratch/bench/main";
const BRANCH_DIR = process.cwd();
const OUT_DIR = `${process.cwd()}/docs/review/2027-01-01-smooth/round-5`;
const PORT = 3116;
const FRAME = 16.7;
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

function summarizeDts(dts) {
  const valid = dts.filter((d) => d > 1 && d < 2000);
  const held = valid.filter((d) => d > 20); // > 20ms (~missed 60Hz frame)
  const over33 = valid.filter((d) => d > 33.4);
  const over50 = valid.filter((d) => d > 50);
  const late = valid.filter((d) => d > FRAME).reduce((s, d) => s + (d - FRAME), 0);
  return {
    frames: valid.length,
    p50: +pct(valid, 0.5).toFixed(1),
    p95: +pct(valid, 0.95).toFixed(1),
    p99: +pct(valid, 0.99).toFixed(1),
    max: +(valid.length ? Math.max(...valid) : 0).toFixed(1),
    over20ms: held.length,
    over33ms: over33.length,
    over50ms: over50.length,
    lateMs: +late.toFixed(1),
  };
}

async function wheelAtSpeed(page, dir, speedPxPerSec) {
  const tall = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  // Dispatch smooth wheel events every ~16ms matching target px/s so WebKit scrolls smoothly at the exact requested speed.
  const tickMs = 16;
  const stepPx = Math.max(4, Math.round((speedPxPerSec * tickMs) / 1000));
  const totalTicks = Math.ceil((tall + 200) / stepPx);
  await page.mouse.move(720, 450);
  const start = Date.now();
  for (let i = 0; i < totalTicks; i++) {
    await page.mouse.wheel(0, dir * stepPx);
    const target = start + (i + 1) * tickMs;
    const rem = target - Date.now();
    if (rem > 1) await wait(rem);
    if (i % 12 === 0) {
      const done = await page.evaluate((d) => (d > 0 ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 : window.scrollY <= 2), dir);
      if (done) break;
    }
  }
  await wait(450);
}

async function runWebKit(label, dir) {
  const srv = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: dir,
    env: { ...process.env, PATH: `/usr/local/bin:${process.env.PATH}`, BOARD_FIXTURES: "1" },
    stdio: "ignore",
  });
  try {
    await waitUp(`http://127.0.0.1:${PORT}/fixtures/home`);
    const browser = await webkit.launch({ headless: true });
    const out = {};

    for (const speed of [400, 1200, 4000]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${PORT}/fixtures/home`, { waitUntil: "load" });
      await wait(2500);

      const startMeter = () =>
        page.evaluate(() => {
          window.__dts = [];
          window.__running = true;
          let last = performance.now();
          const tick = (now) => {
            if (!window.__running) return;
            window.__dts.push(now - last);
            last = now;
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      const stopMeter = () =>
        page.evaluate(() => {
          window.__running = false;
          return window.__dts;
        });

      await startMeter();
      await wheelAtSpeed(page, 1, speed);
      const down = summarizeDts(await stopMeter());

      await wait(200);
      await startMeter();
      await wheelAtSpeed(page, -1, speed);
      const up = summarizeDts(await stopMeter());

      // Also check click & back on 1200 px/s run
      let click = null;
      let back = null;
      if (speed === 1200) {
        await page.locator("#bnp-paribas .plate__link").scrollIntoViewIfNeeded();
        await wait(400);
        await startMeter();
        await page.locator("#bnp-paribas .plate__link").click();
        await page.waitForURL(/\/work\/bnp-paribas$/, { timeout: 10000 });
        await wait(700);
        click = summarizeDts(await stopMeter());

        await startMeter();
        await page.goBack();
        await page.waitForURL(/\/fixtures\/home$/, { timeout: 10000 });
        await wait(700);
        back = summarizeDts(await stopMeter());
      }

      await ctx.close();
      out[speed] = { down, up, ...(click ? { click, back } : {}) };
      console.log(
        `[WebKit ${label.padEnd(6)} ${String(speed).padStart(4)}px/s] ` +
          `DOWN p50/p95/max=${down.p50}/${down.p95}/${down.max}ms >20ms=${down.over20ms} >33ms=${down.over33ms} late=${down.lateMs}ms | ` +
          `UP p50/p95/max=${up.p50}/${up.p95}/${up.max}ms >20ms=${up.over20ms} >33ms=${up.over33ms} late=${up.lateMs}ms`,
      );
      if (click) {
        console.log(`  [WebKit ${label.padEnd(6)} nav] CLICK max=${click.max}ms >20ms=${click.over20ms} late=${click.lateMs}ms | BACK max=${back.max}ms >20ms=${back.over20ms} late=${back.lateMs}ms`);
      }
    }

    await browser.close();
    return out;
  } finally {
    if (srv.exitCode === null) { srv.kill("SIGTERM"); await new Promise((r) => srv.once("exit", r)); }
    await wait(300);
  }
}

const results = {
  main: await runWebKit("main", MAIN_DIR),
  branch: await runWebKit("branch", BRANCH_DIR),
};
writeFileSync(`${OUT_DIR}/03-webkit.json`, JSON.stringify(results, null, 2));
console.log("Saved", `${OUT_DIR}/03-webkit.json`);
