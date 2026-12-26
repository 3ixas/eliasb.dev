import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { notFound, siteCopy } from "../src/content/stretch/site-copy";
import { TEXT_LIMITS } from "../src/content/stretch/story";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * The 404 (DESIGN.md "The 404"): the title and its line, the Visitor pass hanging on its lanyard with "404" by its corner,
 * then the homepage's five sections as a list with the menu's drawings. The pass is the Staff pass itself
 * (parts/staff-pass.tsx, parts/lanyard), whose handling pass.spec.ts holds; here is what this one prints, where it
 * hangs, and that it turns.
 */

const pass = (page: Page) => page.locator(".visitor .pass");
const back = (page: Page) => page.locator(".visitor .pass__back");
const card = (page: Page) => page.locator(".visitor .pass__card");
const list = (page: Page) => page.locator(".not-found__list a");
const visitorName = (address: string) => notFound.passName(address);

/** Waits until the pass is handled: its lanyard has given the rail the spring it goes home on. */
const handled = (page: Page) => expect.poll(() => page.locator(".visitor__rail").evaluate((element) => element.style.getPropertyValue("--home-ease"))).not.toBe("");

test.describe("The 404", () => {
  test("shows the approved copy with a 404 status and no indexing", async ({ page }) => {
    const response = await page.goto("/nothing-here");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(`${notFound.title} · Elias Bennett`);
    await expect(page.getByRole("heading", { level: 1, name: notFound.heading })).toBeVisible();
    await expect(page.getByText(notFound.line)).toBeVisible();
    const robots = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
    expect(robots.length).toBeGreaterThan(0);
    for (const content of robots) expect(content).toMatch(/noindex/);
  });

  test("the pass is the Staff pass's own card, printed Visitor, the address asked for struck through and Not on file, and named by its print", async ({ page }) => {
    await page.goto("/nothing-here/at-all");
    await expect(pass(page)).toHaveAccessibleName(visitorName("/nothing-here/at-all"));
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
    await expect(card(page).locator(".pass__band")).toHaveText(notFound.pass.band);
    const address = card(page).locator(".pass__address");
    await expect(address).toHaveText("/nothing-here/at-all");
    await expect(address).toHaveCSS("text-decoration-line", "line-through");
    await expect(card(page).locator(".pass__status")).toHaveText(notFound.missing.line);
    // Nobody's pass is valid: the hologram is the current Staff pass's alone.
    await expect(card(page).locator(".pass__holo")).toHaveCount(0);
  });

  test("it hangs as the homepage's pass does, at the same size, with 404 in cobalt by its corner", async ({ page }) => {
    await page.goto("/nothing-here");
    const width = page.viewportSize()!.width;
    expect(await card(page).evaluate((element: HTMLElement) => element.offsetWidth)).toBe(width > 720 ? 264 : 190);
    const box = (await card(page).boundingBox())!;
    await expect(page.locator(".visitor .pass__lanyard > i")).toHaveCount(2);
    const clip = (await page.locator(".visitor .pass__clip").boundingBox())!;
    expect(clip.y).toBeLessThan(box.y);
    expect(clip.y + clip.height).toBeGreaterThan(box.y);
    const status = page.locator(".visitor__404");
    await expect(status).toHaveText(notFound.missing.meta);
    const cobalt = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.color = "var(--cobalt)";
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    await expect(status).toHaveCSS("color", cobalt);
    const at = (await status.boundingBox())!;
    // Beside the card's lower corner, inside the page: on its right on a phone, else on its left, where the page has room.
    if (width > 720) expect(at.x + at.width).toBeLessThanOrEqual(box.x);
    else expect(at.x).toBeGreaterThanOrEqual(box.x + box.width);
    expect(at.x + at.width).toBeLessThanOrEqual(width);
    expect(Math.abs(at.y + at.height - (box.y + box.height))).toBeLessThan(24);
  });

  test("its lanyard runs up through the top bar without crossing a word", async ({ page }) => {
    await page.goto("/nothing-here");
    const width = page.viewportSize()!.width;
    const clip = (await page.locator(".visitor .pass__clip").boundingBox())!;
    const middle = clip.x + clip.width / 2;
    // At the bar the two plies stand under 20 px each side of the clip's middle.
    const words = await page.locator(".site-header :is(.site-header__name, .site-nav a):visible").evaluateAll((all) =>
      all.map((element) => {
        const text = document.createRange();
        text.selectNodeContents(element);
        const { left, right } = text.getBoundingClientRect();
        return [left, right];
      }),
    );
    expect(words.length).toBeGreaterThan(width > 720 ? 3 : 2);
    for (const [left, right] of words) expect(middle + 20 < left || middle - 20 > right, `${left} to ${right}, the lanyard at ${middle}`).toBe(true);
  });

  test("the words and the list, with the pass beside them, or first on a phone", async ({ page }) => {
    await page.goto("/nothing-here");
    const top = async (selector: string) => (await page.locator(selector).boundingBox())!;
    const [title, pass, tryTitle] = await Promise.all([".not-found__title", ".visitor .pass__card", ".not-found__try-title"].map(top));
    if (page.viewportSize()!.width > 720) expect(pass.x).toBeGreaterThan(title.x + title.width / 2);
    else expect(title.y).toBeGreaterThan(pass.y + pass.height);
    expect(tryTitle.y).toBeGreaterThan(title.y + title.height);
    // The tab order follows: the pass before the list.
    const order = await page.locator(".not-found :is(button, a)").evaluateAll((elements) => elements.map((element) => element.className || element.getAttribute("href")));
    expect(order[0]).toBe("pass");
  });

  test("Enter or Space turns it to its back, punched for this month, and again turns it back", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    await pass(page).focus();
    await page.keyboard.press("Enter");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    await expect(back(page)).toBeVisible();
    await expect(back(page).locator(".pass__hole")).toHaveCount(1);
    await page.keyboard.press("Space");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
    await expect(card(page)).toBeVisible();
  });

  test("without script the pass prints no address and is named Visitor. Not on file.", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/nothing-here/at-all");
    await expect(pass(page)).toHaveAccessibleName(notFound.passName(null));
    await expect(card(page)).toBeVisible();
    await expect(page.locator(".pass__address")).toHaveText("");
    await expect(list(page)).toHaveCount(5);
    await context.close();
  });

  test("the address fills in without moving anything: the pass and the list sit where they did without it", async ({ page, browser }) => {
    const where = async (target: Page) => {
      await target.evaluate(() => document.fonts.ready);
      // Measured from the title: without script a phone's header is taller (its links are not behind Menu).
      return target.evaluate(() => {
        const title = document.querySelector("#not-found-title")!.getBoundingClientRect().top;
        return [".visitor", ".not-found__try"].map((selector) => document.querySelector(selector)!.getBoundingClientRect()).map(({ top, height }) => ({ top: top - title, height }));
      });
    };
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: page.viewportSize() });
    const still = await context.newPage();
    await still.goto("/nothing-here/at-all");
    const before = await where(still);
    await context.close();
    await page.goto("/nothing-here/at-all");
    await expect(page.locator(".pass__address")).toHaveText("/nothing-here/at-all");
    await expect.poll(() => where(page)).toEqual(before);
  });

  test("the prerendered HTML never names a wrong address", async ({ request }) => {
    const html = await (await request.get("/nothing-here/at-all")).text();
    // The page is built once for every missing address, so the pass fills its address in the browser.
    expect(html).not.toContain("_not-found</s>");
    expect(html).toContain("pass__address");
  });

  test("shortening never splits an emoji at the cut, and counts it as two letters' width", async ({ page }) => {
    const half = Math.floor((TEXT_LIMITS.passName - 1) / 2);
    // Twelve letters and the slash, then an emoji at the cut: two UTF-16 units that must stay together.
    const address = `/${"a".repeat(half - 3)}😀${"b".repeat(60)}`;
    await page.goto(encodeURI(address));
    await expect(page.locator(".pass__address")).toHaveText(`/${"a".repeat(half - 3)}😀…${"b".repeat(half)}`);
  });

  test("a wide-character address keeps both its ends within three lines", async ({ page }) => {
    const address = `/${"東京の地図".repeat(7)}末`;
    await page.goto(encodeURI(address));
    const shown = page.locator(".pass__address");
    await expect(shown).toHaveText(/^\/東京の地図東京…図東京の地図末$/);
    await expect
      .poll(() =>
        shown.evaluate((element) => ({
          lines: Math.round(element.scrollHeight / Number.parseFloat(getComputedStyle(element).lineHeight)) <= 3,
          cut: element.scrollHeight > element.clientHeight + 1,
        })),
      )
      .toEqual({ lines: true, cut: false });
  });

  test("says what to try: the five sections as a list, in the page's order, each with its drawing and the copy deck's line", async ({ page }) => {
    await page.goto("/nothing-here");
    await expect(page.getByRole("heading", { level: 2, name: notFound.tryTitle })).toBeVisible();
    await expect(page.getByText(notFound.tryNote)).toBeVisible();
    await expect(list(page)).toHaveCount(5);
    await expect(list(page).locator(".not-found__name")).toHaveText(siteCopy.menu.map(({ label }) => label));
    await expect(list(page).locator(".not-found__row-line")).toHaveText(siteCopy.menu.map(({ id }) => notFound.tryLines[id]));
    await expect(list(page).locator(".not-found__mark svg")).toHaveCount(5);
    for (const [index, { id }] of siteCopy.menu.entries()) {
      await expect(list(page).nth(index)).toHaveAttribute("href", `/#${id}`);
      expect((await list(page).nth(index).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    // The renamed section's row (S1).
    await expect(list(page).nth(2)).toContainText("Where I’m headed");
    await expect(list(page).nth(2)).toContainText("What I’m working towards");
    await expect.poll(() => list(page).evaluateAll((rows) => rows.filter((row) => row.scrollWidth > row.clientWidth).length)).toBe(0);
    await list(page).nth(2).click();
    await expect(page).toHaveURL(/\/#how-i-work$/);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text pair passes AA on the rendered page, and nothing is under 13 px (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/nothing-here/at-all");
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator(".pass__address")).toHaveText("/nothing-here/at-all");
      const front = (await renderedContrast(page, { seen: true, within: ".not-found" })).filter((reading) => !reading.blended);
      for (const expected of [notFound.heading, notFound.pass.band, "/nothing-here/at-all", notFound.missing.line, notFound.missing.meta, notFound.tryLines.work, notFound.tryTitle]) {
        expect(
          front.some((reading) => reading.text.includes(expected)),
          expected,
        ).toBe(true);
      }
      expect(front.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll(".not-found *")]
          .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
          .filter((element) => !element.closest(".sr-only") && parseFloat(getComputedStyle(element).fontSize) < 13)
          .map((element) => element.textContent),
      );
      expect(small).toEqual([]);
    });
  }

  test("has no sideways scroll and no axe violations, front or back", async ({ page }) => {
    await page.goto("/nothing-here");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await handled(page);
    await pass(page).focus();
    await page.keyboard.press("Enter");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test("there is one h1", async ({ page }) => {
    await page.goto("/nothing-here");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("the resize check: the pass and the list sit the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/nothing-here");
    await handled(page);
    // Layout, not the sway: offsets are untouched by the pass's tilt.
    const measure = () =>
      page.evaluate(() =>
        [".visitor", ".visitor .pass", ".visitor .pass__card", ".visitor__404", ".not-found__list"].map((selector) => {
          const element = document.querySelector<HTMLElement>(selector)!;
          return [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight];
        }),
      );
    await expectStableUnderResize(page, measure, { at: 200 });
  });
});

test.describe("Redirects from the old routes", () => {
  for (const [from, anchor] of [
    ["/about", "#work"],
    ["/lab", "#off-the-clock"],
    ["/library", "#off-the-clock"],
  ] as const) {
    test(`${from} redirects permanently to /${anchor}`, async ({ request, page }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()["location"]).toBe(`/${anchor}`);
      await page.goto(from);
      await expect(page).toHaveURL(new RegExp(`/${anchor}$`));
      await expect(page.locator(anchor)).toHaveCount(1);
    });
  }
});
