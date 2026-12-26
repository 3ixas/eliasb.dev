import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { work } from "../src/content/stretch/work";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Where I'm headed (docs/design/DESIGN.md "The homepage, in order"):
 * the section keeps the `#how-i-work` anchor; each of its three points has a phrase that draws its cord
 * out of the rope. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const { headed } = work;
const section = (page: Page) => page.locator("section#how-i-work");
const lead = (page: Page) => section(page).locator(".headed__lead");
const end = (page: Page, index: number) => section(page).getByRole("button", { name: headed.towards[index].aim, exact: true });
const strands = (page: Page) => section(page).locator(".headed__parts > li");
const width = (page: Page) => page.viewportSize()?.width ?? 0;

/** A phrase answers only once React has attached its handler. */
const hydrated = async (page: Page) => {
  await expect.poll(() => end(page, 0).evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
};

test.describe("Where I'm headed", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("its heading, its line, and the three things he is working towards", async ({ page }) => {
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(headed.heading);
    await expect(lead(page)).toHaveText(headed.line);
    await expect(section(page).getByRole("list", { name: headed.intro })).toBeVisible();
    await expect(strands(page).locator("p")).toHaveText(headed.towards.map(({ aim, rest }) => aim + rest));
  });

  test("a point's phrase draws its cord out: underlined while it is, one at a time, by the pointer and the keyboard", async ({ page }) => {
    await hydrated(page);
    const stage = section(page).locator(".headed__stage");
    for (const index of [0, 1, 2]) {
      await end(page, index).click();
      await expect(end(page, index)).toHaveAttribute("aria-pressed", "true");
      await expect(stage).toHaveAttribute("data-out", String(index));
      await expect(end(page, index)).toHaveCSS("background-size", "100% 2px");
      for (const other of [0, 1, 2].filter((n) => n !== index)) {
        await expect(end(page, other)).toHaveAttribute("aria-pressed", "false");
        await expect(end(page, other)).toHaveCSS("background-size", "0px 2px");
      }
    }
    // Pressed again, it is laid back in; Escape does the same, and Enter draws it.
    await end(page, 2).click();
    await expect(stage).not.toHaveAttribute("data-out", /./);
    await end(page, 0).focus();
    await page.keyboard.press("Enter");
    await expect(end(page, 0)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(end(page, 0)).toHaveAttribute("aria-pressed", "false");
    await expect(stage).not.toHaveAttribute("data-out", /./);
  });

  test("#how-i-work lands on the section", async ({ page }) => {
    await page.goto("/#how-i-work");
    await expect(section(page)).toBeInViewport();
  });
});

test.describe("Where I'm headed without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the line and the points read whole, as plain words", async ({ page }) => {
    await page.goto("/");
    await expect(lead(page)).toHaveText(headed.line);
    await expect(section(page).locator("[role='button']")).toHaveCount(0);
    await expect(strands(page)).toHaveCount(3);
  });
});

test.describe("Where I'm headed: contrast, sizes and layout", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, measured on the rendered page, with each strand lit in turn (${scheme})`, async ({ page, browserName }, info) => {
      test.skip(!info.project.name.endsWith(`-${scheme}`) || browserName !== "chromium", `Measured in Chromium, in the ${scheme} projects`);
      test.slow(); // Four pictures of the whole homepage, which is some twenty screens long.
      await page.goto("/");
      await hydrated(page);
      const failing = async () => (await renderedContrast(page, { within: "#how-i-work" })).filter((reading) => reading.median < reading.needs || reading.worst < reading.needs);
      expect(await failing()).toEqual([]);
      for (const index of [0, 1, 2]) {
        await end(page, index).click();
        expect(await failing(), `strand ${index} lit`).toEqual([]);
      }
    });
  }

  test("nothing is under 13 px, nothing scrolls sideways, and axe finds no violations with a strand lit", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await end(page, 1).click();
    const smallest = await page.evaluate(() =>
      Math.min(
        ...[...document.querySelectorAll("#how-i-work *")]
          .filter((element) => element.childNodes.length && [...element.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim()))
          .map((element) => parseFloat(getComputedStyle(element).fontSize)),
      ),
    );
    expect(smallest).toBeGreaterThanOrEqual(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width(page));
    const results = await new AxeBuilder({ page }).include("#how-i-work").analyze();
    expect(results.violations).toEqual([]);
  });

  test("the strands stand one under another", async ({ page }) => {
    await page.goto("/");
    await expect(strands(page)).toHaveCount(3);
    await expect
      .poll(async () => {
        const [first, second, third] = await strands(page).evaluateAll((all) => all.map((element) => Math.round(element.getBoundingClientRect().top)));
        return first < second && second < third;
      })
      .toBe(true);
  });
});

test.describe("Where I'm headed in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("each point's phrase keeps an underline", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await end(page, 0).click();
    for (const index of [0, 1, 2]) await expect(end(page, index)).toHaveCSS("text-decoration-line", "underline");
  });
});

test.describe("Where I'm headed under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the strands read the same after 25 height changes as on a fresh load", async ({ page, browserName }) => {
    // The page settles twice for each of its heights: over a minute on a runner in Chromium, and longer in WebKit.
    test.setTimeout(browserName === "webkit" ? 270_000 : 180_000);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const at = await section(page).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("#how-i-work :is(.headed__lead, .headed__parts > li)")].map((element) => {
          const rect = element.getBoundingClientRect();
          return [Math.round(rect.width), Math.round(rect.height)];
        }),
      );
    await expectStableUnderResize(page, measure, { at });
  });
});
