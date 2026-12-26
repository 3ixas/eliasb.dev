import { expect, test } from "@playwright/test";

/*
 * The homepage's path (DESIGN.md "The path"): held on the screen while the scroll draws it, for a visitor who has chosen
 * no theme as well as one who has; laid out as an ordinary page with reduced motion or without script.
 */
const pin = ".path__pin";
const position = (element: Element) => getComputedStyle(element).position;

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });
  for (const theme of [null, "light", "dark"] as const) {
    test(`the scroll holds the path and draws it, theme ${theme ?? "never chosen"}`, async ({ page }) => {
      if (theme) await page.addInitScript((chosen) => localStorage.setItem("elias-theme", chosen), theme);
      await page.goto("/");
      // The path hydrates in a boundary, sent after the page: until the page's script has put it in place, both copies stand there.
      await expect(page.locator(pin)).toHaveCount(1);
      await expect.poll(() => page.locator(pin).evaluate(position)).toBe("sticky");
      const canvas = page.locator(".path__canvas");
      await expect(canvas).toBeVisible();
      const drawn = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL().length);
      const middle = await page.locator(".path").evaluate((element) => element.getBoundingClientRect().top + scrollY + element.getBoundingClientRect().height / 2);
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), middle);
      await expect.poll(() => page.locator(pin).evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBe(0);
      await expect.poll(drawn).toBeGreaterThan(5000);
    });
  }
});

test("with reduced motion the path is an ordinary stretch of the page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`${pin}[data-still]`)).toBeAttached();
  await expect.poll(() => page.locator(pin).evaluate(position)).not.toBe("sticky");
  await expect(page.locator(".path__now").first()).toBeVisible();
});

test("turned on while the page is open, reduced motion leaves every word of the path in its place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const words = page.locator(".path__captions li, .path__rows li, .path__now, .path__now section");
  // Drawn at its start, the later words are hidden.
  await expect(page.locator(".path__now")).toHaveCSS("opacity", "0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(`${pin}[data-still]`)).toBeAttached();
  await expect
    .poll(() => words.evaluateAll((all) => all.filter((word) => getComputedStyle(word).opacity !== "1" || getComputedStyle(word).transform !== "none").length))
    .toBe(0);
});

test("without script every line of the path is on the page", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".path__now").first()).toBeVisible();
  for (const line of await page.locator(".path__captions").first().locator("li").all()) await expect(line).toBeVisible();
  await context.close();
});
