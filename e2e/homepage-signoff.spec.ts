import { expect, test } from "@playwright/test";

// The page's length (DESIGN.md "Layout": no fixed limit; a screen past 9 at 1440 × 900 or 12 at 390 × 844 is spent on a
// held scene, and the approved homepage measures 9.78 and 11.39). The guard sits a little past the approved homepage, and
// each run reports the length for the pull request.

const heightBudget = { 1440: 10 * 900, 390: 13 * 844 } as const;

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
