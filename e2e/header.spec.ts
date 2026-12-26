import { expect, test, type Locator, type Page } from "@playwright/test";
import { siteCopy } from "../src/content/stretch/site-copy";

/*
 * The header on every page (docs/design/DESIGN.md "The header (every page)"): the name and the way to Work, Things I make
 * and Say hello, at the top of the page and scrolling away with it. London, its time and the light and
 * dark are at the end of the page (site-foot.tsx).
 */

const leftOut = ["how-i-work", "off-the-clock"];
const inHeader = siteCopy.menu.filter(({ id }) => !leftOut.includes(id));
const header = (page: Page) => page.locator("[data-site-header]");
const nav = (page: Page) => page.locator(".site-nav");
const hrefs = (links: Locator) => links.evaluateAll((all) => all.map((link) => link.getAttribute("href")));
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hydrated = (page: Page) => expect(page.locator("[data-eclipse]")).toHaveAttribute("aria-pressed", /^(true|false)$/);
/** Every element in the header a finger can press reaches 44 px: its own box, or the area it answers from. */
const reachOf = (control: ReturnType<Page["locator"]>) =>
  control.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    let rows = 0;
    for (let y = box.top - 10; y <= box.bottom + 10; y++) if (element.contains(document.elementFromPoint(x, y))) rows++;
    return rows;
  });
const scrollTo = (page: Page, y: number) =>
  page.evaluate((to) => new Promise<void>((done) => {
    window.scrollTo({ top: to, behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => done()));
  }), y);

test.describe("The header", () => {
  test("is the name and its links, 69 px of the page's flow, scrolls away with it and leaves nothing sideways", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await expect(header(page).locator("img")).toHaveCount(0);
    const name = header(page).getByRole("link", { name: "Elias Bennett", exact: true });
    await expect(name).toHaveAttribute("href", "/");
    await expect(name).toHaveCSS("font-weight", "500");
    await expect(header(page).getByRole("button")).toHaveCount(0);
    expect((await header(page).boundingBox())!.height).toBeCloseTo(69, 0);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    for (const control of await header(page).locator("a[href]:visible").all()) {
      if ((await control.getAttribute("class"))?.includes("skip-link")) continue;
      expect(await reachOf(control), (await control.textContent()) ?? "control").toBeGreaterThanOrEqual(44);
    }
    await scrollTo(page, 1600);
    await page.mouse.wheel(0, -60);
    await expect(header(page)).not.toBeInViewport();
  });

  test("its links are three of the five sections, and lead to the homepage from any other page", async ({ page }) => {
    await page.goto("/");
    await expect(nav(page)).toHaveAttribute("aria-label", siteCopy.header.linksLabel);
    await expect(nav(page).getByRole("link", { includeHidden: true })).toHaveText(inHeader.map(({ label }) => label));
    expect(await hrefs(nav(page).locator("a"))).toEqual(inHeader.map(({ id }) => `#${id}`));
    await page.goto("/resume");
    expect(await hrefs(nav(page).locator("a"))).toEqual(inHeader.map(({ id }) => `/#${id}`));
  });

  test("each link opens its section", async ({ page }) => {
    for (const { id, label } of inHeader) {
      await page.goto("/");
      const link = nav(page).getByRole("link", { name: label, exact: true });
      if (!(await link.count())) continue; // A phone's bar leaves out Things I make.
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
    }
  });

  test("Tab walks it in reading order: the skip link, the name, then its links", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not Tab to links by default");
    await page.goto("/");
    await hydrated(page);
    const order = [page.locator(".skip-link"), page.locator(".site-header__name"), ...(await nav(page).getByRole("link").all())];
    for (const control of order) {
      await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
    }
  });

  test("fits one row at every width from 320 to 1100 px, with its links inside the gutter", async ({ browser }, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await hydrated(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 359, 360, 390, 420, 720, 820, 899, 900, 960, 1024, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => nav(page).evaluate((element) => element.getBoundingClientRect().right), String(width)).toBeLessThanOrEqual(width);
      await expect.poll(() => page.locator(".site-header__name").evaluate((element) => element.getBoundingClientRect().top), String(width)).toBeLessThan(20);
      expect((await header(page).boundingBox())!.height, String(width)).toBeCloseTo(69, 0);
      expect(await sideways(page), String(width)).toBeLessThanOrEqual(0);
      // The name and the links never touch.
      const gap = await page.evaluate(() => {
        const words = document.createRange();
        words.selectNodeContents(document.querySelector(".site-header__name")!);
        return document.querySelector(".site-nav")!.getBoundingClientRect().left - words.getBoundingClientRect().right;
      });
      expect(gap, String(width)).toBeGreaterThanOrEqual(24);
    }
    await context.close();
  });

  test("without script its links show", async ({ browser }, testInfo) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
    const page = await context.newPage();
    await page.goto("/");
    await expect(nav(page)).toBeVisible();
    for (const link of await nav(page).getByRole("link").all()) await expect(link).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await context.close();
  });
});

test.describe("London, at the end of the page", () => {
  const time = (page: Page) => page.locator(".site-foot__time");
  const sun = (page: Page) => page.locator(".site-foot [data-eclipse]");

  test("it says London's time wherever the visitor is, and follows the minute", async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: "America/Los_Angeles" });
    const page = await context.newPage();
    // 13:28 UTC is 14:28 in London in October, and 06:28 for this visitor.
    await page.clock.install({ time: new Date("2026-10-15T13:28:00Z") });
    await page.goto("/");
    await expect(time(page)).toHaveText(siteCopy.londonTime("14:28"));
    await page.clock.fastForward("01:00");
    await expect(time(page)).toHaveText(siteCopy.londonTime("14:29"));
    expect(await time(page).evaluate((element) => element.closest("[aria-live], [role=status]") === null)).toBe(true);
    await context.close();
  });

  test("the sun crosses the sky with London's hour, clear of the roofs, and its room never changes", async ({ browser }, testInfo) => {
    const context = await browser.newContext({ viewport: testInfo.project.use.viewport });
    const page = await context.newPage();
    let [last, room] = [-Infinity, 0];
    for (const hour of ["08:10", "10:00", "12:00", "14:00", "15:45"]) {
      await page.clock.setFixedTime(new Date(`2026-12-15T${hour}:00Z`));
      await page.goto("/");
      await expect(time(page)).toHaveText(siteCopy.londonTime(hour));
      const at = await page.evaluate(() => {
        const [disc, sky, city] = ["[data-eclipse] svg", ".site-foot__sky", ".skyline"].map((part) => document.querySelector(part)!.getBoundingClientRect());
        return { x: disc.left, under: city.top + city.height * 0.22 - disc.bottom, over: disc.top - sky.top, inside: disc.left >= 0 && disc.right <= innerWidth, room: sky.height };
      });
      expect(at.x, hour).toBeGreaterThan(last);
      expect(at.over, hour).toBeGreaterThanOrEqual(0);
      expect(at.under, hour).toBeGreaterThanOrEqual(0);
      expect(at.inside, hour).toBe(true);
      expect(at.room).toBe((room ||= at.room));
      last = at.x;
    }
    await context.close();
  });

  test("the sky, the windows and the sun or the moon go by London's hour, and the theme changes none of them", async ({ page }) => {
    const sky = () =>
      page.evaluate(() => {
        const style = (part: string) => getComputedStyle(document.querySelector(part)!);
        return { lit: Number(style(".skyline__lit").opacity) > 0, moon: Number(style(".eclipse__rays").opacity) === 0, high: style(".site-foot").getPropertyValue("--sky-high") };
      });
    for (const [hour, night] of [["12:00", false], ["22:00", true]] as const) {
      await page.clock.setFixedTime(new Date(`2026-12-15T${hour}:00Z`));
      await page.goto("/");
      await hydrated(page);
      await expect(time(page)).toHaveText(siteCopy.londonTime(hour));
      const was = await sky();
      expect(was).toMatchObject({ lit: night, moon: night });
      const pressed = await sun(page).getAttribute("aria-pressed");
      await sun(page).click();
      await expect(sun(page)).not.toHaveAttribute("aria-pressed", pressed!);
      expect(await sky()).toEqual(was);
    }
    expect(await reachOf(sun(page))).toBeGreaterThanOrEqual(44);
  });

  test("without script there is no time to be wrong, and nothing pushes the page sideways", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(time(page)).toHaveText("");
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await context.close();
  });
});

test.describe("The Eclipse", () => {
  test("turns the icon over when pressed, and not with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    // The button's handler exists once it has hydrated, and aria-pressed appears with it.
    await expect(page.locator("[data-eclipse]")).toHaveAttribute("aria-pressed", /^(true|false)$/);
    const turning = () =>
      page.evaluate(() => {
        const icon = document.querySelector("[data-eclipse] svg")!;
        icon.getAnimations().forEach((animation) => animation.cancel());
        document.querySelector<HTMLButtonElement>("[data-eclipse]")!.click();
        return icon.getAnimations().length;
      });
    expect(await turning()).toBe(1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await turning()).toBe(0);
  });
});
