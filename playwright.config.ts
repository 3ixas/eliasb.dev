import { defineConfig, devices } from "@playwright/test";

// Runs against a production build (`pnpm build` first), at the four widths the
// design is accepted at, in Chromium and WebKit, in both colour schemes. A
// `next dev` server already on the port is reused; see docs/runbooks/local-testing.md.
const port = Number(process.env.E2E_PORT ?? 3100);
const widths = [320, 390, 820, 1440] as const;
const browsers = [
  { name: "chromium", device: devices["Desktop Chrome"] },
  { name: "webkit", device: devices["Desktop Safari"] },
] as const;
const schemes = ["light", "dark"] as const;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // Locally, one browser at a time: parallel runs froze an 8 GB laptop. CI keeps
  // Playwright's default (half the CPU cores).
  workers: process.env.CI ? undefined : 1,
  forbidOnly: Boolean(process.env.CI),
  // A test that fails is run again, twice at most, in CI only: a rare renderer stall or a pointer event landing a frame late
  // (docs/runbooks/merging.md) should not fail a shard, but a test that fails three times in a row still does. The list
  // reporter marks a test that passed on a retry "flaky", so a flake is visible without blocking the merge.
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // Recorded when a failed test is run again, not on every test: a recording takes the whole page down at each step, which
    // in WebKit held the homepage up for seconds and timed the tests out. Locally there are no retries: add --trace on.
    trace: "on-first-retry",
    // Specs read the finished page with motion off; those that test motion turn
    // it back on with test.use.
    reducedMotion: "reduce",
  },
  projects: browsers.flatMap(({ name, device }) =>
    widths.flatMap((width) =>
      schemes.map((colorScheme) => ({
        name: `${name}-${width}-${colorScheme}`,
        // Playwright's WebKit paints on one processor thread: the homepage's first frames take a third of a second each there,
        // against a sixtieth in a browser that people use, and what waits for a frame waits longer. The checks are the same.
        ...(name === "webkit" && { timeout: 90_000, expect: { timeout: 20_000 } }),
        use: {
          ...device,
          viewport: { width, height: width < 820 ? 844 : 900 },
          colorScheme,
        },
      })),
    ),
  ),
  webServer: {
    command: `pnpm start --port ${port} --hostname 127.0.0.1`,
    // Turns on the /fixtures pages; production never sets this.
    env: { BOARD_FIXTURES: "1" },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
