import { expect, test, type Locator, type Page } from "@playwright/test";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories";
import { featuredSlugs, projects } from "../src/content/projects";
import { CHARCOAL } from "../src/components/parts/panel";
import { renderedContrast } from "./support/rendered-contrast";

// The shared parts (src/app/parts.css and shared.css; docs/design/DESIGN.md "Controls" and "One of each"), on
// /fixtures/parts: the controls, the rows and the next page's panel in every field and on paper. Computed styles are read
// through web-first assertions, and motion is sought, never waited out.

const fixture = "/fixtures/parts";
const scaled = "matrix(0.97, 0, 0, 0.97, 0, 0)";

/** Opens the fixture and waits for both faces, so a layout read measures the real fonts, not their fallbacks. */
async function openWithFonts(page: Page) {
  await page.goto(fixture);
  for (const family of ["Newsreader", "Instrument Sans"]) {
    await expect
      .poll(() => page.evaluate((name) => [...document.fonts].some((face) => face.family.replaceAll('"', "") === name && face.status === "loaded"), family), { message: `${family} loaded` })
      .toBe(true);
  }
}

/** Every next-page panel's field on the fixture, keyed by its slug. */
const fields = [...roleStorySlugs.map((slug) => [slug, roleStories[slug].panel] as const), ...featuredSlugs.map((slug) => [slug, projects.find((project) => project.slug === slug)!.panel!] as const)];
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ")})`;

const panel = (page: Page, slug: string) => page.locator(`[data-panel="${slug}"] .panel`);
const dark = (name: string) => name.endsWith("-dark");

const style = (target: Locator, ...properties: string[]) =>
  target.evaluate((element, names) => {
    const computed = getComputedStyle(element);
    return Object.fromEntries(names.map((name) => [name, computed.getPropertyValue(name)]));
  }, properties);

test.describe("The next page's panel", () => {
  test("is its page's field and ink in both themes, with the site's one corner, a lit top edge in the dark and the charcoal as raised paper there", async ({ page }, testInfo) => {
    await page.goto(fixture);
    for (const [slug, { field, ink }] of fields) {
      expect(await style(panel(page, slug), "border-top-left-radius", "background-color", "color", "border-top-width", "box-shadow"), slug).toEqual({
        "border-top-left-radius": "12px",
        "background-color": field === CHARCOAL && dark(testInfo.project.name) ? "rgb(26, 32, 45)" : rgb(field),
        color: rgb(ink),
        "border-top-width": "0px",
        "box-shadow": dark(testInfo.project.name) ? "rgba(222, 230, 245, 0.12) 0px 1px 0px 0px inset" : "rgba(0, 0, 0, 0) 0px 0px 0px 0px",
      });
    }
  });

  test("its label and line come first, then the next page's name in Newsreader", async ({ page }) => {
    await page.goto(fixture);
    const story = roleStories["bnp-paribas"];
    const next = panel(page, "bnp-paribas");
    await expect(next.locator(".next-panel__line > span").first()).toHaveText("Next role");
    expect((await next.locator(".next-panel__line").innerText()).replace(/\s*·\s*|\s+/g, " ")).toContain(`${story.role} ${story.dates}`);
    expect((await style(next.locator(".next-panel__name"), "font-family"))["font-family"]).toMatch(/(^|, )Newsreader/i);
  });

  test("a paper panel follows the theme", async ({ page }, testInfo) => {
    await page.goto(fixture);
    await expect(panel(page, "paper")).toHaveCSS("background-color", dark(testInfo.project.name) ? "rgb(26, 32, 45)" : "rgb(251, 251, 249)");
  });
});

test.describe("Controls", () => {
  test("every button is one height, one corner, one hairline and Instrument Sans 500, with the page showing through", async ({ page }) => {
    await openWithFonts(page);
    const controls = page.locator(".button");
    expect(await controls.count()).toBe(2);
    for (const control of await controls.all()) {
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(control).toHaveCSS("border-top-left-radius", "12px");
      await expect(control).toHaveCSS("border-top-width", "1px");
      await expect(control).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(control).toHaveCSS("font-family", /(^|, )"?Instrument Sans/);
      await expect(control).toHaveCSS("font-weight", "500");
    }
  });

  test("the text link is Newsreader, a 44 px target", async ({ page }) => {
    await openWithFonts(page);
    const link = page.locator(".text-link").first();
    await expect(link).toHaveCSS("font-family", /(^|, )Newsreader/i);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test("a row is a 44 px target", async ({ page }) => {
    await openWithFonts(page);
    for (const box of await page.locator(".row").evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
  });
});

test.describe("Feedback", () => {
  // Styles and timings are the same at every width, so they are read once per engine.
  test.beforeEach(({}, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Read once per engine");
  });

  test.describe("with motion", () => {
    test.use({ reducedMotion: "no-preference" });

    test("hovering moves the arrow 4 px and tints a button or a row", async ({ page }) => {
      await page.goto(fixture);
      const link = page.locator(".text-link").first();
      await link.hover();
      await expect(link.locator(".arrow")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 4, 0)");
      const button = page.locator(".button", { hasText: "Copy" });
      await button.hover();
      // color-mix() computes to color(srgb …), to six or seven places by engine: the ink (20, 20, 22) at 6%.
      await expect(button).toHaveCSS("background-color", /^color\(srgb 0\.07843\d* 0\.07843\d* 0\.08627\d* \/ 0\.06\)$/);
      const row = page.locator(".row").first();
      await row.hover();
      await expect(row).toHaveCSS("background-color", "rgba(20, 20, 22, 0.05)");
    });

    test("pressing a button scales it to .97, and letting go returns it", async ({ page }) => {
      await page.goto(fixture);
      const button = page.locator(".button", { hasText: "Copy" });
      await button.hover();
      await page.mouse.down();
      await expect(button).toHaveCSS("transform", scaled);
      await page.mouse.move(2, 2);
      await page.mouse.up();
      await expect(button).toHaveCSS("transform", "none");
    });

    test("every control answers within 100 to 250 ms on the settling curve", async ({ page }) => {
      await page.goto(fixture);
      for (const selector of [".button", ".row", ".text-link", ".arrow"]) {
        const { durations, curve } = await page
          .locator(selector)
          .first()
          .evaluate((element) => {
            const style = getComputedStyle(element);
            return { durations: style.transitionDuration.split(", ").map((value) => Number.parseFloat(value) * 1000), curve: style.transitionTimingFunction.split(/(?<=\)),\s*/)[0] };
          });
        for (const ms of durations) {
          expect(ms, selector).toBeGreaterThanOrEqual(100);
          expect(ms, selector).toBeLessThanOrEqual(250);
        }
        expect(curve, selector).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
      }
    });
  });

  test("with reduced motion a press keeps its place", async ({ page }) => {
    await page.goto(fixture);
    const button = page.locator(".button", { hasText: "Copy" });
    await button.hover();
    await page.mouse.down();
    await expect(button).toHaveCSS("transform", "none");
    await page.mouse.up();
  });

  test("hover never sticks on a touch screen", async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(fixture);
    expect(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(false);
    const button = page.locator(".button", { hasText: "Copy" });
    await button.tap();
    await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await context.close();
  });
});

test.describe("Focus", () => {
  test("one ring: 2 px cobalt at 3 px offset", async ({ page }, testInfo) => {
    test.skip(!/^chromium-1440-/.test(testInfo.project.name), "Read once per scheme");
    await page.goto(fixture);
    const cobalt = testInfo.project.name.endsWith("-dark") ? "rgb(140, 158, 255)" : "rgb(36, 67, 214)";
    await page.keyboard.press("Tab");
    const button = page.locator(".button", { hasText: "Copy" });
    await expect(button).toBeFocused();
    // Read part by part: browsers differ in the order they write the shorthand.
    const ring = async (control: Locator) => {
      await expect(control).toHaveCSS("outline-width", "2px");
      await expect(control).toHaveCSS("outline-style", "solid");
      await expect(control).toHaveCSS("outline-color", cobalt);
    };
    await ring(button);
    await expect(button).toHaveCSS("outline-offset", "3px");
    const link = page.locator(".text-link").first();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await ring(link);
  });

  test("the keyboard reaches every control in reading order", async ({ page }, testInfo) => {
    test.skip(!/-1440-light$/.test(testInfo.project.name), "Once per engine");
    await page.goto(fixture);
    const expected = await page
      .locator("main")
      .locator("a, button")
      .evaluateAll((elements) => elements.map((element) => element.textContent?.trim()));
    const reached: (string | undefined)[] = [];
    for (let step = 0; step < expected.length; step++) {
      await page.keyboard.press(testInfo.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab");
      reached.push(await page.evaluate(() => document.activeElement?.textContent?.trim()));
    }
    expect(reached).toEqual(expected);
  });
});

test.describe("Text", () => {
  test("every text run meets WCAG 2.2 AA on the rendered page, and nothing is under 13 px", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Measured in Chromium");
    await page.goto(fixture);
    const readings = await renderedContrast(page);
    expect(readings.length).toBeGreaterThanOrEqual(30);
    expect(readings.filter((reading) => reading.blended)).toEqual([]);
    expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
    const smallest = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      let least = Infinity;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.textContent?.trim()) least = Math.min(least, Number.parseFloat(getComputedStyle(node.parentElement!).fontSize));
      return least;
    });
    expect(smallest).toBeGreaterThanOrEqual(13);
  });

  test("the fixture does not scroll sideways", async ({ page }) => {
    await openWithFonts(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});
