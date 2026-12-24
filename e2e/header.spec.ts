import { expect, test, type Locator, type Page } from "@playwright/test";
import { greetingLine } from "../src/content/stretch/greeting";
import { siteCopy } from "../src/content/stretch/site-copy";

/*
 * The header on every page (docs/design/DESIGN.md "The header (every page)"): the name and the way to Work, Things I make
 * and Say hello, at the top of the page and scrolling away with it. The greeting, the two other sections and the light and
 * dark are at the page's foot (site-foot.tsx).
 */

const foot = ["how-i-work", "off-the-clock"];
const inHeader = siteCopy.menu.filter(({ id }) => !foot.includes(id));
const atFoot = siteCopy.menu.filter(({ id }) => foot.includes(id));
const header = (page: Page) => page.locator("[data-site-header]");
const nav = (page: Page) => page.locator(".site-nav");
const foots = (page: Page) => page.locator(".site-foot");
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

  test("its links and the foot's are the five sections between them, and lead to the homepage from any other page", async ({ page }) => {
    await page.goto("/");
    await expect(nav(page)).toHaveAttribute("aria-label", siteCopy.header.linksLabel);
    await expect(nav(page).getByRole("link", { includeHidden: true })).toHaveText(inHeader.map(({ label }) => label));
    await expect(foots(page).getByRole("link")).toHaveText(atFoot.map(({ label }) => label));
    expect(await hrefs(nav(page).locator("a"))).toEqual(inHeader.map(({ id }) => `#${id}`));
    expect(await hrefs(foots(page).locator("a"))).toEqual(atFoot.map(({ id }) => `#${id}`));
    await page.goto("/resume");
    expect(await hrefs(nav(page).locator("a"))).toEqual(inHeader.map(({ id }) => `/#${id}`));
    expect(await hrefs(foots(page).locator("a"))).toEqual(atFoot.map(({ id }) => `/#${id}`));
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

test.describe("The greeting, at the foot", () => {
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

  test("is a button with a 44 px hit area", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await greeting(page).scrollIntoViewIfNeeded();
    await expect(greeting(page)).toHaveRole("button");
    await expect(greeting(page)).toHaveAttribute("aria-expanded", "false");
    expect(await reachOf(greeting(page))).toBeGreaterThanOrEqual(44);
  });

  test("pressed, it hangs London's time under it as a pill and says it in a status; pressed again, Escape or a press elsewhere puts it away", async ({ browser }, testInfo) => {
    const context = await browser.newContext({ timezoneId: "America/Los_Angeles", viewport: testInfo.project.use.viewport, reducedMotion: "reduce" });
    const page = await context.newPage();
    // 13:28 UTC is 14:28 in London in October, and 06:28 for this visitor.
    await page.clock.setFixedTime(new Date("2026-10-15T13:28:00Z"));
    await page.goto("/");
    await hydrated(page);
    const pill = page.locator(".greeting__time");
    const status = foots(page).getByRole("status");
    await greeting(page).scrollIntoViewIfNeeded();
    const top = () => page.locator("main").evaluate((element) => element.getBoundingClientRect().height);
    const before = await top();
    await expect(pill).toHaveCSS("opacity", "0");
    for (const close of ["press", "Escape", "elsewhere"] as const) {
      await greeting(page).click();
      await expect(greeting(page)).toHaveAttribute("aria-expanded", "true");
      await expect(pill).toHaveText(siteCopy.header.londonTime("14:28"));
      await expect(pill).toHaveCSS("opacity", "1");
      await expect(status).toHaveText(siteCopy.header.londonTime("14:28"));
      // It takes no room and reaches no further than the page.
      expect(await top()).toBe(before);
      expect(await sideways(page)).toBeLessThanOrEqual(0);
      if (close === "press") await greeting(page).click();
      else if (close === "Escape") await page.keyboard.press("Escape");
      else await page.mouse.click(10, 60);
      // Away from it, so the pill is not held by hover.
      await page.mouse.move(10, 60);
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
