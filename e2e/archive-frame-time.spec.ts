import { expect, test } from "@playwright/test";

/*
 * The Work archive's frame time (Take D 9), measured as the prototype was (docs/review/2026-12-07-archive/final/
 * report.json): the 14-entry layout test in Chromium, the CPU slowed 4x, motion on, scrolled 24 px a frame from top to
 * foot, timing each frame. The prototype's 95th percentile was 33 ms at 1440 px. The figures are written to the run's
 * output and its annotations for the pull request; the test fails only on a frame time no reader could scroll through.
 */
test.describe("Work archive frame time", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the layout test scrolls top to foot under 4x CPU slowdown", async ({ page, browserName }, info) => {
    test.skip(browserName !== "chromium" || !/-(390|1440)-light$/.test(info.project.name), "Chromium at 390 and 1440 px");
    test.slow();
    await page.goto("/fixtures/work-archive");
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
      const figures = `${frames.length} frames, median ${at(0.5)} ms, 95th percentile ${at(0.95)} ms, worst ${at(1)} ms`;
      console.log(`Work archive frame time, ${info.project.name}, 4x CPU slowdown: ${figures}`);
      info.annotations.push({ type: "frame time", description: `${info.project.name}: ${figures}` });
      expect(frames.length).toBeGreaterThan(50);
      expect(at(0.95)).toBeLessThan(100);
    } finally {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    }
  });
});
