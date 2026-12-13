import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { notFound, siteCopy } from "../src/content/stretch/site-copy";
import { TEXT_LIMITS } from "../src/content/stretch/story";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * The 404 (DESIGN.md "The 404"; docs/review/2026-12-07-endings/final/404): the title and its line, the Visitor pass
 * hanging on its lanyard with "404" by its corner, then the homepage's five sections as a list with the menu's drawings.
 * The pass is a button that turns over to the same five as links, on the Staff pass's input module (parts/press.ts):
 * tap, click, Enter or Space turns it, Escape turns it back; held, it swings and tugs and springs home; a vertical swipe
 * on it scrolls. Without script it is a still picture with no address.
 */

const stage = (page: Page) => page.locator(".visitor");
const turn = (page: Page) => page.locator(".visitor__turn");
const back = (page: Page) => page.locator(".visitor__back");
const card = (page: Page) => page.locator(".visitor .pass__card");
const list = (page: Page) => page.locator(".not-found__list a");
const visitorName = (address: string) => notFound.passName(address);

/** Waits until the pass is handled: useVisitorHang has given the stage the springs it swings and turns on. */
const handled = (page: Page) => expect.poll(() => stage(page).evaluate((element) => element.style.getPropertyValue("--turn-ease"))).toMatch(/^linear\(/);

/** The middle of an element's box. */
const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** A custom property the hang writes, as a number. */
const hangValue = (page: Page, name: "--sw" | "--pl") => page.locator(".visitor__hang").evaluate((element, property) => parseFloat(element.style.getPropertyValue(property) || "0"), name);

/** A touchscreen in Chromium, driven point by point (Playwright's own touchscreen only taps). */
async function finger(page: Page) {
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) => client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  return {
    down: (at: { x: number; y: number }) => touch("touchStart", at.x, at.y),
    async move(from: { x: number; y: number }, dx: number, dy: number) {
      for (let step = 1; step <= 10; step += 1) await touch("touchMove", from.x + (dx * step) / 10, from.y + (dy * step) / 10);
    },
    up: () => touch("touchEnd"),
  };
}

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

  test("shows the shared header: the name leading home, the greeting, the links to the homepage's sections and the theme control", async ({ page }) => {
    await page.goto("/nothing-here");
    const header = page.locator("[data-site-header]");
    const home = header.getByRole("link", { name: "Elias Bennett", exact: true });
    await expect(home).toHaveAttribute("href", "/");
    expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(header.locator("img")).toHaveCount(0);
    await expect(header.locator("[data-eclipse]")).toBeVisible();
    expect(await header.getByRole("navigation", { includeHidden: true }).locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(
      siteCopy.menu.map(({ id }) => `/#${id}`),
    );
    await home.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("London's time hangs under the greeting, clear of the sections and the theme control", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 900, "Where the sections share the bar with it");
    await page.goto("/nothing-here");
    await expect(page.locator("[data-eclipse]")).toHaveAttribute("aria-pressed", /^(true|false)$/);
    const greeting = page.locator("[data-greeting]");
    await greeting.hover();
    const pill = page.locator(".greeting__time > span");
    await expect(page.locator(".greeting__time")).toHaveCSS("opacity", "1");
    const [time, said, nav, eclipse] = await Promise.all(
      [pill, greeting, page.locator(".site-nav"), page.locator("[data-eclipse]")].map(async (locator) => (await locator.boundingBox())!),
    );
    expect(time.y).toBeGreaterThanOrEqual(said.y + said.height);
    expect(time.x + time.width).toBeLessThanOrEqual(nav.x);
    expect(time.x + time.width).toBeLessThanOrEqual(eclipse.x);
  });

  test("the pass prints Visitor, the address asked for struck through and Not on file, and is a button named by its print", async ({ page }) => {
    await page.goto("/nothing-here/at-all");
    await expect(turn(page)).toBeVisible();
    await expect(turn(page)).toHaveAccessibleName(visitorName("/nothing-here/at-all"));
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    // With script the button carries the name: the print is not a second picture of the same words.
    await expect(page.getByRole("img", { name: /Visitor/ })).toHaveCount(0);
    await expect(card(page).locator(".pass__band")).toHaveText(notFound.pass.band);
    const address = card(page).locator(".pass__address");
    await expect(address).toHaveText("/nothing-here/at-all");
    await expect(address).toHaveCSS("text-decoration-line", "line-through");
    await expect(card(page).locator(".pass__status")).toHaveText(notFound.missing.line);
  });

  test("it hangs on a lanyard from a clip, at the prototype's size, with 404 in cobalt by its corner", async ({ page }) => {
    await page.goto("/nothing-here");
    const width = page.viewportSize()!.width;
    const box = (await card(page).boundingBox())!;
    expect(box.width).toBeCloseTo(width >= 900 ? 288 : Math.min(304, width - 56), 0);
    await expect(page.locator(".visitor__lanyard i")).toHaveCount(2);
    const clip = (await page.locator(".visitor__clip").boundingBox())!;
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
    if (width >= 900) {
      // Beside the card's lower right corner.
      expect(at.x).toBeGreaterThanOrEqual(box.x + box.width);
      expect(Math.abs(at.y + at.height - (box.y + box.height))).toBeLessThan(24);
    } else {
      // Under the card's right corner, inside the page.
      expect(at.y).toBeGreaterThanOrEqual(box.y + box.height);
      expect(Math.abs(at.x + at.width - (box.x + box.width))).toBeLessThan(2);
      expect(at.x + at.width).toBeLessThanOrEqual(width);
    }
  });

  test("the words, the pass and the list read in that order, at every width", async ({ page }) => {
    await page.goto("/nothing-here");
    const top = async (selector: string) => (await page.locator(selector).boundingBox())!;
    const [title, pass, tryTitle] = await Promise.all([".not-found__title", ".visitor .pass__card", ".not-found__try-title"].map(top));
    if (page.viewportSize()!.width >= 900) {
      expect(pass.x).toBeGreaterThan(title.x + title.width / 2);
      expect(tryTitle.y).toBeGreaterThan(title.y);
    } else {
      expect(pass.y).toBeGreaterThan(title.y + title.height);
      expect(tryTitle.y).toBeGreaterThan(pass.y + pass.height);
    }
    // The tab order follows: the pass before the list.
    const order = await page.locator(".not-found :is(button, a)").evaluateAll((elements) => elements.map((element) => element.className || element.getAttribute("href")));
    expect(order[0]).toBe("visitor__turn");
  });

  test("a click, Enter or Space turns it to its back of five links, and again turns it back", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    await expect(back(page)).toHaveAttribute("inert", "");
    await turn(page).click();
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    await expect(back(page)).not.toHaveAttribute("inert");
    const links = back(page).getByRole("link");
    await expect(links).toHaveText(siteCopy.menu.map(({ label }) => label));
    for (const [index, { id }] of siteCopy.menu.entries()) {
      await expect(links.nth(index)).toHaveAttribute("href", `/#${id}`);
      const box = (await links.nth(index).boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(links.locator(".visitor__mark svg")).toHaveCount(5);
    // Turned: the back is what shows, a half turn round.
    await expect.poll(() => page.locator(".visitor__flip").evaluate((element) => getComputedStyle(element).transform)).toMatch(/^matrix3d\(-1, /);
    await turn(page).focus();
    await page.keyboard.press("Enter");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await expect(back(page)).toHaveAttribute("inert", "");
    await page.keyboard.press("Space");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("turned, Tab reaches the back's links; Escape turns it back and keeps focus on the pass", async ({ page }, info) => {
    await page.goto("/nothing-here");
    await handled(page);
    await turn(page).focus();
    await page.keyboard.press("Enter");
    // Safari's Tab passes over links unless the visitor has turned that on.
    await page.keyboard.press(info.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab");
    await expect(back(page).getByRole("link").first()).toBeFocused();
    const ring = await back(page)
      .getByRole("link")
      .first()
      .evaluate((element) => getComputedStyle(element).outlineStyle);
    expect(ring).toBe("solid");
    await page.keyboard.press("Escape");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await expect(turn(page)).toBeFocused();
  });

  test("a link on its back is followed; a click on its back off a link turns it back", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    await turn(page).click();
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    // The slot, at the top of the back, is no link.
    const box = (await back(page).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 10);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
    await expect(turn(page)).toBeFocused();
    await turn(page).click();
    // A link keeps its own menu: the pass leaves its contextmenu to the browser.
    const menu = await back(page)
      .getByRole("link")
      .first()
      .evaluate((link) => !link.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })));
    expect(menu).toBe(false);
    await back(page).getByRole("link", { name: siteCopy.menu[1].label }).click();
    await expect(page).toHaveURL(/\/#things-i-make$/);
  });

  test("without script the pass is a picture named Visitor. Not on file., with no address and no button", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/nothing-here/at-all");
    const pass = page.getByRole("img", { name: notFound.passName(null) });
    await expect(pass).toBeVisible();
    await expect(pass.locator(".pass__address")).toHaveText("");
    await expect(turn(page)).toBeHidden();
    await expect(back(page)).toHaveAttribute("inert", "");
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
    await expect(list(page).nth(2)).toContainText("Judgement, depth and range");
    await expect.poll(() => list(page).evaluateAll((rows) => rows.filter((row) => row.scrollWidth > row.clientWidth).length)).toBe(0);
    await list(page).nth(2).click();
    await expect(page).toHaveURL(/\/#how-i-work$/);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text pair passes AA on the rendered page, front and back, and nothing is under 13 px (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/nothing-here/at-all");
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator(".pass__address")).toHaveText("/nothing-here/at-all");
      // The front: the back is turned away, so it is left out of the reading.
      await back(page).evaluate((element) => (element.style.display = "none"));
      const front = (await renderedContrast(page, { seen: true, within: ".not-found" })).filter((reading) => !reading.blended);
      for (const expected of [notFound.heading, notFound.pass.band, "/nothing-here/at-all", notFound.missing.line, notFound.missing.meta, notFound.tryLines.work, notFound.tryTitle]) {
        expect(
          front.some((reading) => reading.text.includes(expected)),
          expected,
        ).toBe(true);
      }
      expect(front.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
      await back(page).evaluate((element) => (element.style.display = ""));
      await turn(page).click();
      await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
      const turned = await renderedContrast(page, { within: ".visitor__back" });
      expect(turned.map(({ text }) => text)).toEqual(siteCopy.menu.map(({ label }) => label));
      expect(turned.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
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
    await turn(page).click();
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test("there is one h1, and the old rows and still pass are gone", async ({ page }) => {
    await page.goto("/nothing-here");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator(".not-found__pass, .not-found .rows, .page-head__title, [data-lost-property]")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
  });
});

test.describe("The Visitor pass, with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("it drops in, and once fully in view glances at its back and settles, unturned", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    await expect(page.locator(".visitor__hang")).toHaveCSS("animation-name", "visitor-drop");
    // A short viewport has the pass below the fold: it glances once scrolled fully into view.
    await turn(page).scrollIntoViewIfNeeded();
    await expect(stage(page)).toHaveAttribute("data-glance", "", { timeout: 6000 });
    await expect(stage(page)).not.toHaveAttribute("data-glance", { timeout: 3000 });
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("held and dragged sideways it swings, down it tugs; let go, it springs home and has not turned", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    const at = await middle(turn(page));
    const width = (await turn(page).boundingBox())!.width;
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + width * 0.4, at.y + width * 0.3, { steps: 12 });
    await expect(stage(page)).toHaveAttribute("data-held", "");
    await expect.poll(() => hangValue(page, "--sw")).toBeGreaterThan(5);
    await expect.poll(() => hangValue(page, "--pl")).toBeGreaterThan(10);
    await page.mouse.up();
    await expect(stage(page)).not.toHaveAttribute("data-held");
    await expect.poll(() => hangValue(page, "--sw")).toBe(0);
    await expect.poll(() => hangValue(page, "--pl")).toBe(0);
    // It springs home on the site's spring, not at once.
    await expect(page.locator(".visitor__hang")).toHaveCSS("transition-timing-function", /^linear\(/);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("a held mouse lets go when the window loses focus", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    const at = await middle(turn(page));
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 60, at.y, { steps: 8 });
    await expect(stage(page)).toHaveAttribute("data-held", "");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(stage(page)).not.toHaveAttribute("data-held");
    await page.mouse.up();
  });

  test("the resize check: the pass and the list sit the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/nothing-here");
    await handled(page);
    // Layout, not the sway: offsets are untouched by the pass's swing and turn.
    const measure = () =>
      page.evaluate(() =>
        [".visitor", ".visitor__hang", ".visitor__flip", ".visitor__404", ".not-found__list"].map((selector) => {
          const element = document.querySelector<HTMLElement>(selector)!;
          return [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight];
        }),
      );
    await expectStableUnderResize(page, measure, { at: 200 });
  });
});

test.describe("The Visitor pass by touch", () => {
  test.use({ hasTouch: true, reducedMotion: "no-preference" });

  test.beforeEach(async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Touches are driven through Chromium's protocol");
    await page.goto("/nothing-here");
    await handled(page);
  });

  test("a tap turns it, once, and a tap on its back off a link turns it back", async ({ page }) => {
    const at = await middle(turn(page));
    await page.touchscreen.tap(at.x, at.y);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(900);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    const box = (await back(page).boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + 10);
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("a vertical swipe on the pass scrolls the page and does not hold it", async ({ page }) => {
    const at = await middle(turn(page));
    const top = await page.evaluate(() => window.scrollY);
    const touch = await finger(page);
    await touch.down(at);
    await touch.move(at, 0, -200);
    await touch.up();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(top);
    await expect(stage(page)).not.toHaveAttribute("data-held");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("a sideways drag holds it; a finger left still lets go within a second or so", async ({ page }) => {
    const at = await middle(turn(page));
    const touch = await finger(page);
    await touch.down(at);
    await touch.move(at, 80, 10);
    await expect(stage(page)).toHaveAttribute("data-held", "");
    await expect(stage(page)).not.toHaveAttribute("data-held", { timeout: 2500 });
    await touch.up();
    await expect(turn(page)).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("The Visitor pass with reduced motion", () => {
  test("hangs still, and turns at once to a complete, still back", async ({ page }) => {
    await page.goto("/nothing-here");
    await handled(page);
    await expect(page.locator(".visitor__flip")).toHaveCSS("transition-duration", "0s");
    await expect(page.locator(".visitor__hang")).toHaveCSS("animation-name", "none");
    await turn(page).focus();
    await page.keyboard.press("Enter");
    await expect(turn(page)).toHaveAttribute("aria-pressed", "true");
    expect(await page.locator(".visitor__flip").evaluate((element) => getComputedStyle(element).transform)).toMatch(/^matrix3d\(-1, /);
    await expect(back(page).getByRole("link")).toHaveCount(5);
    await expect.poll(() => stage(page).evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
    await page.waitForTimeout(2500);
    await expect(stage(page)).not.toHaveAttribute("data-glance");
    // Held and dragged, it stays where it hangs.
    const at = await middle(turn(page));
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 80, at.y + 40, { steps: 8 });
    expect(await hangValue(page, "--sw")).toBe(0);
    await page.mouse.up();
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
