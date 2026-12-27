import { expect, test } from "@playwright/test";
import { homeGlance } from "../src/content/stretch/glance";
import { pathCopy } from "../src/content/stretch/path-copy";

/*
 * The homepage's path (DESIGN.md "The path"): his working life as one line on one screen, with the names of its turns over
 * it and three steps under it. It is an ordinary stretch of the page; without script the steps say it.
 */
const drawing = ".line__drawing";

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`the path is drawn on one screen, its names over it and its steps under it (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    await page.locator(drawing).scrollIntoViewIfNeeded();
    const canvas = page.locator(`${drawing} canvas`);
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL().length)).toBeGreaterThan(5000);
    expect((await page.locator(drawing).boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height / 2);
    await expect(page.locator(".line__mark")).toHaveText(pathCopy.marks.map(({ name }) => name));
    for (const mark of await page.locator(".line__mark").all()) await expect(mark).toHaveCSS("opacity", "1");
    for (const { lead } of homeGlance.path) await expect(page.locator(".line__steps").getByText(lead)).toBeVisible();
  });
}

test("without script the three steps say it, and nothing is held open for the drawing", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".line__steps li")).toHaveCount(homeGlance.path.length);
  await expect(page.locator(drawing)).toBeHidden();
  await context.close();
});
