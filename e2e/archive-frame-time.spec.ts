import { expect, test, type Page } from "@playwright/test";

/*
 * The Work archive's frame time (Take D 9), measured as the prototype was (docs/review/2026-12-07-archive/final/
 * report.json): Chromium, the CPU slowed 4x, motion on, scrolled 24 px a frame from top to foot, timing each frame. The
 * prototype's 14-entry layout test ran at a 95th percentile of 33 ms on a laptop, against 16.8 ms for its final page.
 * A runner's speed moves every figure, so the layout test is held against the homepage measured on the same runner in
 * the same test: no more than twice its 95th percentile, the prototype's own ratio, and the real archive likewise. The figures go to the run's output
 * and its annotations for the pull request.
 */
const RATIO = 2;

async function frameTimes(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  try {
    const frames = await page.evaluate(
      () =>
        new Promise<number[]>((done) => {
          const deltas: number[] = [];
          let last = -1;
          const step = (now: number) => {
            if (last >= 0) deltas.push(now - last);
            last = now;
            const foot = document.documentElement.scrollHeight - innerHeight;
            if (scrollY >= foot) return done(deltas);
            scrollTo({ top: Math.min(foot, scrollY + 24), behavior: "instant" });
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
    );
    const sorted = [...frames].sort((a, b) => a - b);
    const at = (share: number) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] * 10) / 10;
    return { frames: frames.length, median: at(0.5), p95: at(0.95), worst: at(1) };
  } finally {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await cdp.detach();
  }
}

test.describe("Work archive frame time", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the layout test scrolls within twice the homepage's frame time, under 4x CPU slowdown", async ({ page, browserName }, info) => {
    test.skip(browserName !== "chromium" || !/-(390|1440)-light$/.test(info.project.name), "Chromium at 390 and 1440 px");
    // Three pages at 24 px a frame, four times slower than they run: the homepage alone is some 500 frames.
    test.setTimeout(180_000);
    const figures = {
      "layout test": await frameTimes(page, "/fixtures/work-archive"),
      archive: await frameTimes(page, "/things-i-make"),
      homepage: await frameTimes(page, "/"),
    };
    for (const [name, { frames, median, p95, worst }] of Object.entries(figures)) {
      const line = `${info.project.name}, ${name}: ${frames} frames, median ${median} ms, 95th percentile ${p95} ms, worst ${worst} ms`;
      console.log(`Frame time under 4x CPU slowdown: ${line}`);
      info.annotations.push({ type: "frame time", description: line });
    }
    expect(figures["layout test"].frames).toBeGreaterThan(50);
    expect(figures["layout test"].p95).toBeLessThanOrEqual(figures.homepage.p95 * RATIO);
    expect(figures.archive.p95).toBeLessThanOrEqual(figures.homepage.p95 * RATIO);
  });
});
