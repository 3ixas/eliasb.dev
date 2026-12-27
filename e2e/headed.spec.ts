import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { work } from "../src/content/stretch/work";

/*
 * Where I'm headed (docs/design/DESIGN.md "The homepage, in order"): the section keeps the `#how-i-work` anchor, and is
 * its line and three points, plain words with or without script.
 */

const { headed } = work;
const section = (page: Page) => page.locator("section#how-i-work");
const points = (page: Page) => section(page).locator(".headed__parts > li");

for (const javaScriptEnabled of [true, false]) {
  test.describe(`Where I'm headed, ${javaScriptEnabled ? "with" : "without"} script`, () => {
    test.use({ javaScriptEnabled });
    test("its heading, its line, and the three things he is working towards", async ({ page }) => {
      await page.goto("/#how-i-work");
      await expect(section(page)).toBeInViewport();
      await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(headed.heading);
      await expect(section(page).locator(".headed__lead")).toHaveText(headed.line);
      await expect(section(page).getByRole("list", { name: headed.intro })).toBeVisible();
      await expect(points(page).locator("p")).toHaveText(headed.towards.map(({ aim, rest }) => aim + rest));
      await expect(section(page).getByRole("button")).toHaveCount(0);
    });
  });
}

test("nothing scrolls sideways, and axe finds no violations", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect((await new AxeBuilder({ page }).include("#how-i-work").analyze()).violations).toEqual([]);
});

test("the points stand side by side where there is room, and one under another on a phone", async ({ page }) => {
  await page.goto("/");
  const across = page.viewportSize()!.width > 720;
  await expect
    .poll(async () => {
      const [first, second, third] = await points(page).evaluateAll((all) => all.map((element) => Math.round(element.getBoundingClientRect().top)));
      return across ? first === second && second === third : first < second && second < third;
    })
    .toBe(true);
});
