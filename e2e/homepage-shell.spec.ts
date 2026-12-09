import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { offTheClock } from "../src/content/stretch/off-the-clock";
import { opening } from "../src/content/stretch/opening";
import { siteCopy, thingsIMake } from "../src/content/stretch/site-copy";
import { work } from "../src/content/stretch/work";
import { renderedContrast } from "./support/rendered-contrast";

const sections = [
  { id: "work", heading: work.heading },
  { id: "things-i-make", heading: thingsIMake.heading },
  { id: "how-i-work", heading: work.headed.heading },
  { id: "off-the-clock", heading: offTheClock.heading },
  { id: "say-hello", heading: "Say hello" },
];

test.describe("Homepage shell", () => {
  test("six top-level sections in order: opening, Work, Things I make, Where I'm headed, Off the clock, Say hello", async ({ page }) => {
    await page.goto("/");
    const main = page.locator("#main-content");
    await expect(main.locator("> section")).toHaveCount(6);
    expect(await main.locator("> section").evaluateAll((all) => all.map((section) => section.id))).toEqual(["", ...sections.map(({ id }) => id)]);
    await expect(main.locator("> section#how-i-work")).toHaveAttribute("aria-labelledby", "headed-heading");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(opening.headline);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(sections.map(({ heading }) => heading));
  });

  // No homepage section has a subheading (the Take D deck): each opens with its title alone.
  test("each section opens with its title, and none has a subheading", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const { id, heading } of sections) {
      const title = page.locator(`section#${id}`).getByRole("heading", { level: 2, name: heading, exact: true });
      await expect(title).toHaveClass(/section-heading/);
      await expect(title).toHaveCSS("font-family", /^Newsreader/);
    }
    // Every section title is the same size.
    expect(new Set(await page.locator(sections.map(({ id }) => `section#${id} h2.section-heading`).join(", ")).evaluateAll((all) => all.map((element) => getComputedStyle(element).fontSize))).size).toBe(1);
    await expect(page.locator("#main-content .section__note")).toHaveCount(0);
  });

  test("at 1440, 1024, 390 and 320 px, the archive's subheading stacks under its heading, left-aligned, within 640 px", async ({ browser }, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const checks = [
      { path: "/things-i-make", pairs: [["h1.archive__title", ".archive__note"] as const] },
    ];
    for (const { path, pairs } of checks) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [1440, 1024, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        for (const [headingSel, noteSel] of pairs) {
          await expect
            .poll(
              async () => {
                const [h, n] = await Promise.all([page.locator(headingSel).boundingBox(), page.locator(noteSel).boundingBox()]);
                if (!h || !n) return null;
                return { under: n.y >= h.y + h.height - 0.5, aligned: Math.abs(n.x - h.x) <= 1, measure: n.width <= 640.5 };
              },
              { message: `${path} ${noteSel} at ${width}px` },
            )
            .toEqual({ under: true, aligned: true, measure: true });
        }
      }
    }
    await context.close();
  });

  test("the Board is no longer served at /", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-board-header], [data-board-surface], [data-pin]")).toHaveCount(0);
  });

  test("the title and description are the approved copy", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(siteCopy.titleHome);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", siteCopy.description);
  });
});

test.describe("Accessibility and contrast", () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Measured in Chromium");
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`axe reports no violations on the shell (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(results.violations).toEqual([]);
    });

    test(`the header, headings and notes meet WCAG 2.2 AA (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/");
      const readings = await renderedContrast(page);
      const texts = readings.map((reading) => reading.text);
      // The greeting is hydrated by now, and the pill, nav, headings and notes were measured.
      for (const expected of [siteCopy.menu[0].label, siteCopy.menu[4].label, thingsIMake.heading, offTheClock.heading]) {
        expect(texts.some((text) => text.includes(expected)), expected).toBe(true);
      }
      expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
    });
  }
});
