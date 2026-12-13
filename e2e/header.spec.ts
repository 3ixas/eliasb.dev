import { expect, test, type Page } from "@playwright/test";
import { greetingLine } from "../src/content/stretch/greeting";
import { siteCopy } from "../src/content/stretch/site-copy";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState, runningIn } from "./support/reduced-motion";
import { expectStableUnderResize } from "./support/resize";

/*
 * The header on every page (docs/design/DESIGN.md "The header (every page)", the Take D prototype): the name, the
 * greeting, the sections and the Eclipse over a hairline. With script the bar is fixed: once the page moves under it
 * its parts sit on paper pills, it goes away on the way down and comes back on the way up. Under 900 px the sections
 * are behind the page's miniature, which opens a drawn menu that holds focus until it closes.
 */

const menuLabels = siteCopy.menu.map(({ label }) => label);
const sectionIds = siteCopy.menu.map(({ id }) => id);
const header = (page: Page) => page.locator("[data-site-header]");
const bar = (page: Page) => page.locator(".site-header__bar");
const nav = (page: Page) => page.locator(".site-nav");
const menuButton = (page: Page) => page.getByRole("button", { name: siteCopy.header.menuButton, exact: true });
/** Under 900 px: the sections are behind the menu. */
const narrow = (page: Page) => (page.viewportSize()?.width ?? 0) < 900;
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
  test("is the name, the greeting, the sections and the Eclipse over a hairline, 69 px of the page's flow, with nothing sideways", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await expect(header(page).locator("img")).toHaveCount(0);
    const name = header(page).getByRole("link", { name: "Elias Bennett", exact: true });
    await expect(name).toHaveAttribute("href", "/");
    await expect(name).toHaveCSS("font-weight", "500");
    await expect(header(page).locator("[data-greeting]")).toBeVisible();
    await expect(header(page).locator("[data-eclipse]")).toBeVisible();
    // The bar is fixed, and the header keeps its height in the flow so nothing under it moves when it goes.
    await expect(bar(page)).toHaveCSS("position", "fixed");
    expect((await header(page).boundingBox())!.height).toBeCloseTo(69, 0);
    await expect(header(page)).toHaveCSS("position", "relative");
    const hair = await header(page).evaluate((element) => getComputedStyle(element, "::after").height);
    expect(hair).toBe("1px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    // The Eclipse and the miniature are 44 px across with no ground of their own.
    for (const control of [page.locator("[data-eclipse]"), ...(narrow(page) ? [menuButton(page)] : [])]) {
      await expect(control).toHaveCSS("width", "44px");
      await expect(control).toHaveCSS("height", "44px");
      await expect(control).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    }
    for (const control of await header(page).locator("a[href]:visible, button:visible").all()) {
      if ((await control.getAttribute("class"))?.includes("skip-link")) continue;
      expect(await reachOf(control), (await control.textContent()) ?? "control").toBeGreaterThanOrEqual(44);
    }
  });

  test("the sections are the five, in order, and Where I’m headed keeps the #how-i-work anchor", async ({ page }) => {
    await page.goto("/");
    await expect(nav(page)).toHaveAttribute("aria-label", siteCopy.header.linksLabel);
    await expect(nav(page).getByRole("link", { includeHidden: true })).toHaveText(menuLabels);
    expect(await nav(page).locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(sectionIds.map((id) => `#${id}`));
    const headed = siteCopy.menu.find(({ id }) => id === "how-i-work")!;
    expect(headed.label).toBe("Where I’m headed");
    // Away from the homepage, every section is on the homepage.
    await page.goto("/resume");
    expect(await nav(page).locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(sectionIds.map((id) => `/#${id}`));
  });

  test("on a wide screen the sections are in the bar, and the one in view is marked", async ({ page }) => {
    test.skip(narrow(page), "Under 900 px the sections are behind the menu (below)");
    await page.goto("/");
    await expect(menuButton(page)).toBeHidden();
    await expect(nav(page).locator("[aria-current]")).toHaveCount(0);
    for (const [index, id] of sectionIds.entries()) {
      const link = nav(page).getByRole("link", { name: menuLabels[index], exact: true });
      // A jump down sends the bar away; a little way back up brings it back.
      if (index > 0) {
        await page.mouse.wheel(0, -60);
        await expect(bar(page)).toBeInViewport();
      }
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
      await expect(nav(page).locator("[aria-current]")).toHaveCount(1);
      await expect(link).toHaveAttribute("aria-current", "location");
    }
  });

  test("goes away on the way down, comes back on the way up, and sits on paper pills once the page has moved", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await expect(header(page)).not.toHaveAttribute("data-scrolled", /.*/);
    await scrollTo(page, 1600);
    await page.mouse.wheel(0, 200);
    await expect(header(page)).toHaveAttribute("data-away", "");
    await expect(bar(page)).not.toBeInViewport();
    await expect(header(page)).toHaveAttribute("data-scrolled", "");
    await page.mouse.wheel(0, -200);
    await expect(header(page)).not.toHaveAttribute("data-away", /.*/);
    await expect(bar(page)).toBeInViewport();
    // On the way back the parts sit on pills, and the greeting has stepped away.
    await expect(page.locator(".site-header__name")).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator(".site-header__tools")).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator("[data-greeting]")).toBeHidden();
    // Back at the top, the pills go.
    await scrollTo(page, 0);
    await expect(header(page)).not.toHaveAttribute("data-scrolled", /.*/);
    await expect(page.locator(".site-header__name")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("a slow scroll, a pixel a frame, still brings it back and sends it away", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await scrollTo(page, 1600);
    await expect(header(page)).toHaveAttribute("data-away", "");
    // One pixel, then two frames, so the bar reads each step on its own: no single frame passes the 3 px turn.
    const creep = (by: number) =>
      page.evaluate(async (step) => {
        for (let frame = 0; frame < 12; frame++) {
          window.scrollBy({ top: step, behavior: "instant" });
          await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
        }
      }, by);
    await creep(-1);
    await expect(header(page)).not.toHaveAttribute("data-away", /.*/);
    await expect(bar(page)).toBeInViewport();
    await creep(1);
    await expect(header(page)).toHaveAttribute("data-away", "");
    await expect(bar(page)).not.toBeInViewport();
  });

  test("never goes away while something in it has focus", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await scrollTo(page, 1600);
    await page.locator("[data-eclipse]").focus();
    await page.mouse.wheel(0, 300);
    await expect(header(page)).toHaveAttribute("data-away", "");
    await expect(bar(page)).toBeInViewport();
    await expect(page.locator("[data-eclipse]")).toBeInViewport();
  });

  test("Tab walks it in reading order: the skip link, the name, the greeting, the sections or the menu, then the Eclipse", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not Tab to links by default");
    await page.goto("/");
    await hydrated(page);
    const order = [page.locator(".skip-link"), page.locator(".site-header__name"), page.locator("[data-greeting]")];
    if (narrow(page)) order.push(menuButton(page));
    else order.push(...(await nav(page).getByRole("link").all()));
    order.push(page.locator("[data-eclipse]"));
    for (const control of order) {
      await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
    }
  });

  test("fits one row at every width from 320 to 1100 px, with the Eclipse inside the gutter", async ({ browser }, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await hydrated(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 359, 360, 390, 420, 720, 820, 899, 900, 960, 1024, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.locator("[data-eclipse]").evaluate((element) => element.getBoundingClientRect().right), String(width)).toBeLessThanOrEqual(width);
      await expect.poll(() => page.locator(".site-header__name").evaluate((element) => element.getBoundingClientRect().top), String(width)).toBeLessThan(20);
      expect((await header(page).boundingBox())!.height, String(width)).toBeCloseTo(69, 0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), String(width)).toBeLessThanOrEqual(0);
      if (width < 900) await expect(menuButton(page), String(width)).toBeVisible();
      else await expect(menuButton(page), String(width)).toBeHidden();
    }
    await context.close();
  });

  test("without script the bar stays in the page, the sections show and there is no menu", async ({ browser }, testInfo) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
    const page = await context.newPage();
    await page.goto("/");
    await expect(bar(page)).toHaveCSS("position", "static");
    await expect(nav(page)).toBeVisible();
    for (const link of await nav(page).getByRole("link").all()) await expect(link).toBeVisible();
    await expect(menuButton(page)).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await context.close();
  });

  for (const route of ["/", "/work/bnp-paribas", "/resume", "/this-page-does-not-exist"]) {
    test(`what the bar measures on ${route} holds under resize`, async ({ page, browserName }) => {
      test.slow(browserName === "webkit", "CI's WebKit takes about a second to settle each scroll and resize on a long page, and the check settles 28 times");
      await page.goto(route);
      await hydrated(page);
      const at = await page.evaluate(() => Math.round((document.documentElement.scrollHeight - innerHeight) / 2));
      await expectStableUnderResize(
        page,
        () =>
          page.evaluate(() => ({
            scrolled: document.querySelector("[data-site-header]")!.hasAttribute("data-scrolled"),
            progress: Number((document.querySelector<HTMLElement>(".site-header__bar")!.style.getPropertyValue("--sp") || "0")).toFixed(2),
            here: [...document.querySelectorAll("[data-here]")].map((element) => element.id || element.className),
          })),
        { at },
      );
    });
  }
});

test.describe("The menu", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!narrow(page), "Under 900 px");
    await page.goto("/");
    await expect.poll(() => menuButton(page).evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  });

  test("is the page's miniature, and opens the sections each with its drawing, over the page and under the bar", async ({ page }) => {
    await expect(menuButton(page).locator("svg rect.miniature__page")).toHaveCount(1);
    await expect(nav(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton(page)).toHaveAttribute("aria-controls", (await nav(page).getAttribute("id"))!);
    const before = (await page.locator("main").boundingBox())!;
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect(nav(page).getByRole("link")).toHaveText(menuLabels);
    await expect(nav(page).locator(".site-nav__mark svg")).toHaveCount(menuLabels.length);
    const box = (await nav(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(56);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    // It moves nothing under it.
    expect((await page.locator("main").boundingBox())!.y).toBe(before.y);
    for (const link of await nav(page).getByRole("link").all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test("on a short screen the rows scroll within the menu, so the keyboard reaches the last", async ({ page }) => {
    const height = 280;
    await page.setViewportSize({ width: page.viewportSize()!.width, height });
    await menuButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(async () => {
        const box = (await nav(page).boundingBox())!;
        return box.y + box.height;
      })
      .toBeLessThanOrEqual(height);
    await page.keyboard.press("Shift+Tab");
    const last = nav(page).getByRole("link").last();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
  });

  test("holds focus while open, closes on Escape and gives focus back", async ({ page }) => {
    await menuButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    const links = nav(page).getByRole("link");
    // Tab goes round the menu and its sections, never out of it; Shift+Tab goes round the other way.
    await page.keyboard.press("Tab");
    await expect(links.first()).toBeFocused();
    for (let index = 1; index < menuLabels.length; index++) await page.keyboard.press("Tab");
    await expect(links.last()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(menuButton(page)).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(links.last()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(nav(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  });

  test("closes on a press outside it, and on a section, which it opens", async ({ page }) => {
    await menuButton(page).click();
    await expect(nav(page)).toBeVisible();
    await page.mouse.click(10, page.viewportSize()!.height - 10);
    await expect(nav(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await menuButton(page).click();
    await nav(page).getByRole("link", { name: "Where I’m headed", exact: true }).click();
    await expect(page).toHaveURL(/#how-i-work$/);
    await expect(nav(page)).toBeHidden();
  });

  test("stays with the page when it scrolls away under it", async ({ page }) => {
    await scrollTo(page, 1600);
    await page.mouse.wheel(0, -200);
    await expect(bar(page)).toBeInViewport();
    await menuButton(page).click();
    await page.mouse.wheel(0, 300);
    await expect(header(page)).toHaveAttribute("data-away", "");
    await expect(nav(page)).toBeInViewport();
  });

  test("with reduced motion it opens whole, with nothing running", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await hydrated(page);
    await menuButton(page).click();
    await expectEndState(
      nav(page),
      () => nav(page).evaluate((element) => [getComputedStyle(element).opacity, getComputedStyle(element).transform, [...element.querySelectorAll(".mark")].every((mark) => getComputedStyle(mark).opacity === "1")]),
      ["1", "none", true],
    );
  });

  test("with motion it unfolds and its drawings come together, then rests", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.reload();
    await hydrated(page);
    await menuButton(page).click();
    await expect.poll(() => runningIn(nav(page))).toContain("menu-unfold");
    await expect.poll(() => runningIn(nav(page))).toEqual([]);
  });

  test("in forced colours the miniature and every section's drawing show", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium emulates forced colours");
    await page.emulateMedia({ forcedColors: "active" });
    await page.reload();
    await hydrated(page);
    await menuButton(page).click();
    await expectMarksShow(page, {
      miniature: { selector: ".menu-button .miniature__page", property: "stroke" },
      marks: { selector: ".site-nav__mark .mark", property: "fill" },
      hairline: { selector: ".site-header", property: "background-color", pseudo: "::after" },
    });
  });
});

test.describe("The header greeting", () => {
  const greeting = (page: Page) => page.locator("[data-greeting]");
  const shownText = (page: Page) => greeting(page).locator(".greeting__words > span");
  /** The animation a part of the scene is running now ("none" when it rests). */
  const playing = (page: Page, part: string) => page.locator(`.scene__${part}`).evaluate((element) => getComputedStyle(element).animationName);

  // Whole hours in a zone with no daylight saving, so the visitor's hour is exactly the hour asked for. 15 October 2026 is a Thursday.
  for (const [hour, key] of [
    [4, "late"], [5, "morning"], [11, "morning"], [12, "afternoon"], [16, "afternoon"], [17, "evening"], [21, "evening"], [22, "late"],
  ] as const) {
    test(`${String(hour).padStart(2, "0")}:30 on the visitor's clock says "${greetingLine(key, false)}"`, async ({ browser }) => {
      const context = await browser.newContext({ timezoneId: "Etc/GMT" });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date(Date.UTC(2026, 9, 15, hour, 30)));
      await page.goto("/");
      await expect(greeting(page)).toHaveAttribute("data-greeting", key);
      await expect(shownText(page)).toHaveText(greetingLine(key, false));
      await context.close();
    });
  }

  // Only the afternoon knows the day, and it is the visitor's own: 16 October 2026 is a Friday, 17 a Saturday, 18 a Sunday.
  for (const [at, key, line] of [
    ["2026-10-16T16:59:00Z", "afternoon", "Nearly five?"],
    ["2026-10-16T17:00:00Z", "evening", "Home yet?"],
    ["2026-10-17T11:59:00Z", "morning", "Kettle’s on."],
    ["2026-10-17T12:00:00Z", "afternoon", "Nowhere to be?"],
    ["2026-10-17T14:00:00Z", "afternoon", "Nowhere to be?"],
    ["2026-10-18T16:59:00Z", "afternoon", "Nowhere to be?"],
    ["2026-10-18T17:00:00Z", "evening", "Home yet?"],
    ["2026-10-17T23:00:00Z", "late", "Still up?"],
  ] as const) {
    test(`${at} on the visitor's clock says "${line}"`, async ({ browser }) => {
      const context = await browser.newContext({ timezoneId: "Etc/GMT" });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date(at));
      await page.goto("/");
      await expect(greeting(page)).toHaveAttribute("data-greeting", key);
      await expect(shownText(page)).toHaveText(line);
      await context.close();
    });
  }

  test("the day is the visitor's own, not London's", async ({ browser }) => {
    // 12:00 on Saturday in Auckland is 16:00 on Friday in Los Angeles, and midnight in London.
    const at = new Date("2026-10-16T23:00:00Z");
    for (const [timezoneId, line] of [["Pacific/Auckland", "Nowhere to be?"], ["America/Los_Angeles", "Nearly five?"]] as const) {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      await page.clock.setFixedTime(at);
      await page.goto("/");
      await expect(shownText(page), timezoneId).toHaveText(line);
      await context.close();
    }
  });

  test("follows the visitor's time zone, not London's", async ({ browser }) => {
    const at = new Date("2026-10-15T20:00:00Z");
    // 09:00 in Auckland, 13:00 in Los Angeles, 21:00 in London.
    for (const [timezoneId, key] of [["Pacific/Auckland", "morning"], ["America/Los_Angeles", "afternoon"], ["Europe/London", "evening"]] as const) {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      await page.clock.setFixedTime(at);
      await page.goto("/");
      await expect(greeting(page), timezoneId).toHaveAttribute("data-greeting", key);
      await context.close();
    }
  });

  test("the server-rendered page says Hello, so hydration matches", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto("/");
    await expect(greeting(page)).toHaveAttribute("data-greeting", "hello");
    await expect(shownText(page)).toHaveText(siteCopy.greeting.hello);
    // Hello has a terminal prompt with a cursor, and nothing of the day.
    await expect(page.locator(".scene")).toBeVisible();
    await expect(page.locator(".scene > *")).toHaveCount(2);
    await expect(page.locator(".scene__cursor")).toHaveCount(1);
  });

  test("the words are the same width before and after the greeting appears", async ({ browser }, testInfo) => {
    test.skip((testInfo.project.use.viewport?.width ?? 0) < 360, "Under 360 px the words are not shown");
    const context = await browser.newContext({ timezoneId: "Etc/GMT", viewport: testInfo.project.use.viewport });
    const without = await context.newPage();
    await without.route("**/*.js", (route) => route.abort());
    await without.goto("/");
    const before = await greeting(without).boundingBox();
    // The longest line is the weekend afternoon's, so every line, on every day, takes the same room.
    for (const [at, key] of [["2026-10-15T14:00:00Z", "afternoon"], ["2026-10-17T14:00:00Z", "afternoon"], ["2026-10-15T08:00:00Z", "morning"], ["2026-10-15T23:00:00Z", "late"]] as const) {
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date(at));
      await page.goto("/");
      await expect(greeting(page)).toHaveAttribute("data-greeting", key);
      const after = await greeting(page).boundingBox();
      expect(after!.width, at).toBeCloseTo(before!.width, 1);
      expect(after!.height, at).toBeCloseTo(before!.height, 1);
      // The shown text shares the reservation's cell, so it sits in the middle, not a row below.
      const text = (await shownText(page).boundingBox())!;
      expect(text.y + text.height / 2, at).toBeCloseTo(after!.y + after!.height / 2, 0);
    }
    await context.close();
  });

  test("is not a live region", async ({ page }) => {
    await page.goto("/");
    expect(await greeting(page).evaluate((element) => element.closest("[aria-live], [role=status], [role=alert], [role=log]") === null)).toBe(true);
    // The text the page holds is the one greeting; the width reservation is not in the document.
    await expect(greeting(page)).toHaveText(/^(Hello|Kettle’s on\.|Nearly five\?|Nowhere to be\?|Home yet\?|Still up\?)$/);
  });

  // The scene for each line: its own object, and none of another's.
  const parts = ["ink", "cursor", "steam", "minute", "pool", "lit", "moon", "star"] as const;
  for (const [at, key, drawn] of [
    ["2026-10-15T08:00:00Z", "morning", { ink: 3, steam: 1 }],
    ["2026-10-15T14:00:00Z", "afternoon", { ink: 3, minute: 1, lit: 1 }],
    ["2026-10-17T14:00:00Z", "afternoon", { ink: 3, minute: 1, lit: 1 }],
    ["2026-10-15T19:00:00Z", "evening", { ink: 2, pool: 1, lit: 1 }],
    ["2026-10-15T23:00:00Z", "late", { ink: 1, moon: 1, star: 2 }],
  ] as const) {
    test(`the ${key} scene is drawn for ${at}`, async ({ browser }) => {
      const context = await browser.newContext({ timezoneId: "Etc/GMT" });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date(at));
      await page.goto("/");
      await expect(greeting(page)).toHaveAttribute("data-greeting", key);
      for (const part of parts) await expect(page.locator(`.scene__${part}`), part).toHaveCount((drawn as Record<string, number>)[part] ?? 0);
      await context.close();
    });
  }

  test("the amber is the lamp's bulb and pool and the clock's pivot, and the cursor is cobalt", async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: "Etc/GMT" });
    const fillOf = (page: Page, part: string) => page.locator(`.scene__${part}`).evaluate((element) => getComputedStyle(element).fill);
    const sun = (page: Page) => page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue("--sun");
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    const evening = await context.newPage();
    await evening.clock.setFixedTime(new Date("2026-10-15T19:00:00Z"));
    await evening.goto("/");
    await expect(greeting(evening)).toHaveAttribute("data-greeting", "evening");
    expect(await fillOf(evening, "lit")).toBe(await sun(evening));
    expect(await fillOf(evening, "pool")).toBe(await sun(evening));
    const afternoon = await context.newPage();
    await afternoon.clock.setFixedTime(new Date("2026-10-15T14:00:00Z"));
    await afternoon.goto("/");
    await expect(greeting(afternoon)).toHaveAttribute("data-greeting", "afternoon");
    expect(await fillOf(afternoon, "lit")).toBe(await sun(afternoon));
    const hello = await context.newPage();
    await hello.route("**/*.js", (route) => route.abort());
    await hello.goto("/");
    const cursor = await hello.locator(".scene__cursor").evaluate((element) => getComputedStyle(element).stroke);
    const cobalt = await hello.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue("--cobalt");
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    expect(cursor).toBe(cobalt);
    await context.close();
  });

  test("the morning scene plays on load: the steam curls, and rests again with reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: "Etc/GMT", reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2026-10-15T08:00:00Z"));
    await page.goto("/");
    await expect(greeting(page)).toHaveAttribute("data-greeting", "morning");
    await expect(greeting(page)).toHaveAttribute("data-playing", "true");
    await expect.poll(() => playing(page, "steam")).toBe("scene-steam");
    // When the play is over the kettle is just drawn, and nothing is left running.
    await expect(greeting(page)).not.toHaveAttribute("data-playing", /.*/, { timeout: 8000 });
    await expect.poll(() => playing(page, "steam")).toBe("none");
    await context.close();

    const calm = await browser.newContext({ timezoneId: "Etc/GMT", reducedMotion: "reduce" });
    const resting = await calm.newPage();
    await resting.clock.setFixedTime(new Date("2026-10-15T08:00:00Z"));
    await resting.goto("/");
    await expect(resting.locator("[data-greeting]")).toHaveAttribute("data-playing", "true");
    // It was told to play, and it stayed where it was.
    await expect.poll(() => playing(resting, "steam")).toBe("none");
    await resting.locator("[data-greeting]").hover();
    await expect.poll(() => playing(resting, "steam")).toBe("none");
    await calm.close();
  });

  test("the clock's minute hand ticks up on load, and the lamp's pool fades in again on hover", async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: "Etc/GMT", reducedMotion: "no-preference" });
    const clock = await context.newPage();
    await clock.clock.setFixedTime(new Date("2026-10-15T14:00:00Z"));
    await clock.goto("/");
    await expect(greeting(clock)).toHaveAttribute("data-playing", "true");
    await expect.poll(() => playing(clock, "minute")).toBe("scene-minute");

    const lamp = await context.newPage();
    await lamp.clock.setFixedTime(new Date("2026-10-15T19:00:00Z"));
    await lamp.goto("/");
    await expect(greeting(lamp)).toHaveAttribute("data-greeting", "evening");
    // The arrival play starts after a moment and ends by itself; hover is tested once it is over.
    await expect(greeting(lamp)).toHaveAttribute("data-playing", "true");
    await expect(greeting(lamp)).not.toHaveAttribute("data-playing", /.*/, { timeout: 8000 });
    await expect.poll(() => playing(lamp, "pool")).toBe("none");
    await greeting(lamp).hover();
    await expect.poll(() => playing(lamp, "pool")).toBe("scene-pool");
    await context.close();
  });

  test("Hello's cursor blinks three times on hover, never on its own, and holds still with reduced motion", async ({ browser }) => {
    for (const [reducedMotion, name] of [["no-preference", "scene-cursor"], ["reduce", "none"]] as const) {
      const context = await browser.newContext({ reducedMotion });
      const page = await context.newPage();
      await page.route("**/*.js", (route) => route.abort());
      await page.goto("/");
      await expect.poll(() => playing(page, "cursor"), { message: reducedMotion }).toBe("none");
      await greeting(page).hover();
      await expect.poll(() => playing(page, "cursor"), { message: reducedMotion }).toBe(name);
      if (name !== "none") await expect(page.locator(".scene__cursor")).toHaveCSS("animation-iteration-count", "3");
      await context.close();
    }
  });

  test("is a button with a 44 px hit area, after the name in the Tab order", async ({ page, browserName }) => {
    await page.goto("/");
    await hydrated(page);
    await expect(greeting(page)).toHaveRole("button");
    await expect(greeting(page)).toHaveAttribute("aria-expanded", "false");
    expect(await reachOf(greeting(page))).toBeGreaterThanOrEqual(44);
    // Safari's Tab passes over links unless the visitor has turned that on.
    if (browserName === "webkit") return;
    for (const stop of ["skip-link", "site-header__name", "greeting"]) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement?.className)).toBe(stop);
    }
  });

  test("pressed, it hangs London's time under it as a pill and says it in a status; pressed again, Escape or a press elsewhere puts it away", async ({ browser }, testInfo) => {
    const context = await browser.newContext({ timezoneId: "America/Los_Angeles", viewport: testInfo.project.use.viewport, reducedMotion: "reduce" });
    const page = await context.newPage();
    // 13:28 UTC is 14:28 in London in October, and 06:28 for this visitor.
    await page.clock.setFixedTime(new Date("2026-10-15T13:28:00Z"));
    await page.goto("/");
    await hydrated(page);
    const pill = page.locator(".greeting__time");
    const status = header(page).getByRole("status");
    const before = (await page.locator("main").boundingBox())!.y;
    await expect(pill).toHaveCSS("opacity", "0");
    for (const close of ["press", "Escape", "elsewhere"] as const) {
      await greeting(page).click();
      await expect(greeting(page)).toHaveAttribute("aria-expanded", "true");
      await expect(pill).toHaveText(siteCopy.header.londonTime("14:28"));
      await expect(pill).toHaveCSS("opacity", "1");
      await expect(status).toHaveText(siteCopy.header.londonTime("14:28"));
      // It takes no room and reaches no further than the page.
      expect((await page.locator("main").boundingBox())!.y).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      if (close === "press") await greeting(page).click();
      else if (close === "Escape") await page.keyboard.press("Escape");
      else await page.mouse.click(10, page.viewportSize()!.height - 10);
      // Away from it, so the pill is not held by hover.
      await page.mouse.move(10, page.viewportSize()!.height - 10);
      await expect(greeting(page), close).toHaveAttribute("aria-expanded", "false");
      await expect(pill).toHaveCSS("opacity", "0");
      await expect(status).toHaveText("");
    }
    await context.close();
  });

  test("on a screen that hovers, a hover shows London's time too", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await hydrated(page);
    await greeting(page).hover();
    await expect(page.locator(".greeting__time")).toHaveText(/^It’s \d\d:\d\d here in London$/);
    await expect(page.locator(".greeting__time")).toHaveCSS("opacity", "1");
    await context.close();
  });

  test("under 360 px it is its scene, and its words stay its name", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 700 } });
    const page = await context.newPage();
    await page.goto("/");
    await hydrated(page);
    await expect(page.locator(".scene")).toBeVisible();
    expect((await page.locator(".greeting__words").boundingBox())!.width).toBeLessThanOrEqual(1);
    await expect(greeting(page)).toHaveAccessibleName(/^(Hello|Kettle’s on\.|Nearly five\?|Nowhere to be\?|Home yet\?|Still up\?)/);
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
