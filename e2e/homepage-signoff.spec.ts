import { expect, test } from "@playwright/test";

// The page's length (DESIGN.md "Layout": no fixed limit; a screen past 9 at 1440 × 900 or 12 at 390 × 844 is spent on a
// held scene). With Where I'm headed alone and the habits on the pictures (Take D 6), the homepage measures 9.0 to 9.21
// screens at 1440 and 10.95 to 11.01 at 390. The guard sits a little past that, and each run reports the length.

const heightBudget = { 1440: 9.5 * 900, 390: 11.5 * 844 } as const;

test.describe("Homepage sign-off", () => {
  test("the page fits the length budget", async ({ page }) => {
    const width = page.viewportSize()!.width;
    test.skip(!(width in heightBudget), "The budget is set at 1440 × 900 and 390 × 844");
    await page.goto("/");
    await expect(page.locator("#main-content > section")).toHaveCount(6);
    const budget = heightBudget[width as keyof typeof heightBudget];
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(budget);
    const length = await page.evaluate(() => document.documentElement.scrollHeight);
    const screen = page.viewportSize()!.height;
    test.info().annotations.push({ type: "length", description: `${length} px, ${(length / screen).toFixed(2)} screens` });
    console.log(`Homepage length at ${width}: ${length} px, ${(length / screen).toFixed(2)} screens`);
  });
});
