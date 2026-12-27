import { expect, test } from "@playwright/test";

// The page's length (DESIGN.md "Layout"): about 8.6 screens at 1440 × 900 and 10.8 at 390 × 844. The guard sits a little past that, so a section can't grow unnoticed, and each run reports the length.

const heightBudget = { 1440: 8.7 * 900, 390: 10.8 * 844 } as const;

test.describe("Homepage sign-off", () => {
  test("the page fits the length budget", async ({ page }) => {
    const width = page.viewportSize()!.width;
    test.skip(!(width in heightBudget), "The budget is set at 1440 × 900 and 390 × 844");
    // With every feed answering, as a visitor sees it: "/" is shorter wherever a feed can't be reached.
    await page.goto("/fixtures/home");
    await expect(page.locator("#main-content > section")).toHaveCount(6);
    const budget = heightBudget[width as keyof typeof heightBudget];
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(budget);
    const length = await page.evaluate(() => document.documentElement.scrollHeight);
    const screen = page.viewportSize()!.height;
    test.info().annotations.push({ type: "length", description: `${length} px, ${(length / screen).toFixed(2)} screens` });
    console.log(`Homepage length at ${width}: ${length} px, ${(length / screen).toFixed(2)} screens`);
  });
});
