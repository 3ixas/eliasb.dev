import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { howIWork } from "../src/content/stretch/how-i-work";
import { offTheClock } from "../src/content/stretch/off-the-clock";
import { opening } from "../src/content/stretch/opening";
import { siteCopy, thingsIMake } from "../src/content/stretch/site-copy";
import { work } from "../src/content/stretch/work";
import { renderedContrast } from "./support/rendered-contrast";

const sections = [
  { id: "work", heading: work.heading, note: work.note },
  { id: "things-i-make", heading: thingsIMake.heading, note: thingsIMake.note },
  { id: "how-i-work", heading: howIWork.heading, note: howIWork.note },
  { id: "off-the-clock", heading: offTheClock.heading, note: offTheClock.note },
  { id: "say-hello", heading: "Say hello", note: null },
];

test.describe("Homepage shell", () => {
  test("six top-level sections in order: opening, Work, Things I make, the shared Where I'm headed and How I work band, Off the clock, Say hello", async ({ page }) => {
    await page.goto("/");
    const main = page.locator("#main-content");
    await expect(main.locator("> section")).toHaveCount(6);
    expect(await main.locator("> section").evaluateAll((all) => all.map((section) => section.id))).toEqual(["", "work", "things-i-make", "", "off-the-clock", "say-hello"]);
    await expect(main.locator("> section.headed-how-band section[aria-labelledby='headed-heading']")).toHaveCount(1);
    await expect(main.locator("> section.headed-how-band section#how-i-work")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(opening.headline);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      work.heading,
      thingsIMake.heading,
      work.headed.heading,
      howIWork.heading,
      offTheClock.heading,
      "Say hello",
    ]);
  });

  // Every section with a subheading (Work, Things I make, How I work, Off the clock) stacks it directly under its h2 (DESIGN.md "Layout", R-43).
  test("each section opens with its title and stacked subheading", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const size = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.fontSize = "var(--type-section)";
      document.body.append(probe);
      const value = getComputedStyle(probe).fontSize;
      probe.remove();
      return value;
    });
    for (const { id, heading, note } of sections) {
      if (!note) continue;
      const section = page.locator(`section#${id}`);
      const title = section.getByRole("heading", { level: 2, name: heading, exact: true });
      await expect(title).toHaveClass(/section__title/);
      await expect(title).toHaveCSS("font-size", size);
      await expect(title).toHaveCSS("font-family", /^Newsreader/);
      const subheading = section.locator(".section__note");
      await expect(subheading).toHaveText(note);
      await expect
        .poll(
          async () => {
            const [titleBox, noteBox] = await Promise.all([title.boundingBox(), subheading.boundingBox()]);
            if (!titleBox || !noteBox) return null;
            return {
              under: noteBox.y >= titleBox.y + titleBox.height - 0.5,
              aligned: Math.abs(noteBox.x - titleBox.x) <= 1,
              measure: noteBox.width <= 640.5,
            };
          },
          { message: `${id} subheading geometry` },
        )
        .toEqual({ under: true, aligned: true, measure: true });
    }
  });

  test("at 1440, 1024, 390 and 320 px, every section subheading stacks under its heading, left-aligned, within 640 px", async ({ browser }, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const checks = [
      { path: "/", pairs: sections.filter((s) => s.note).map(({ id }) => [`section#${id} h2.section__title`, `section#${id} .section__note`] as const) },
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
