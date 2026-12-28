import { expect, test, type Page } from "@playwright/test";
import { profile } from "../src/content/site";
import { sayHello } from "../src/content/stretch/site-copy";
import { expectMarksShow } from "./support/forced-colors";
import { runningIn } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";

/*
 * Say hello, the end of every page (docs/design/DESIGN.md "Say hello"): the title; the address, large, in Newsreader;
 * then Copy, Résumé, GitHub and LinkedIn in one row, two on a phone. On the homepage the visitor's pass hangs beside
 * them from 900 px and under them on a phone. London and the Eclipse close the page (site-foot.tsx). If the browser refuses the clipboard, Copy selects the address.
 */

const section = (page: Page) => page.locator("section#say-hello");
const address = profile.links.email.replace(/^mailto:/, "");
/** Found by class, not name: its name changes to "Copied". */
const copyButton = (page: Page) => section(page).locator(".copy-button");
const links = (page: Page) => section(page).locator(".say-hello__things a");
const hydrated = (page: Page) => expect(copyButton(page)).toBeVisible();

test.describe("Say hello", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("spans the page with no line above it: the title, the address, Copy, then Résumé, GitHub and LinkedIn", async ({ page }) => {
    const heading = section(page).getByRole("heading", { level: 2, name: "Say hello", exact: true });
    await expect(heading).toHaveCount(1);
    await expect(section(page)).toHaveAttribute("aria-labelledby", (await heading.getAttribute("id"))!);
    await expect
      .poll(async () => {
        const box = await section(page).boundingBox();
        if (!box) return null;
        const { pageWidth, overflow } = await page.evaluate(() => ({
          pageWidth: document.body.getBoundingClientRect().width,
          overflow: document.documentElement.scrollWidth > innerWidth,
        }));
        return { flushLeft: Math.abs(box.x) <= 0.5, matchesBody: Math.abs(box.width - pageWidth) <= 0.5, overflow };
      })
      .toEqual({ flushLeft: true, matchesBody: true, overflow: false });
    await expect(section(page)).toHaveCSS("border-top-width", "0px");
    expect(await section(page).locator(".say-hello__scene a[href]").evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
      profile.links.email,
      profile.links.resume,
      profile.links.github,
      profile.links.linkedin,
    ]);
    const email = section(page).getByRole("link", { name: address, exact: true });
    await expect(email).toHaveCSS("font-weight", "400");
    for (const [index, { label }] of sayHello.links.entries()) await expect(links(page).nth(index)).toContainText(label);
    expect(await email.evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(/(^|, )newsreader,/i);
  });

  // Under 900 px the visitor's pass or the screen leaves the links no room beside Copy (ending.css).
  test("the address stands on the title's edge, over one row of Copy and the links, two where they are narrow", async ({ page }) => {
    const width = page.viewportSize()!.width;
    await hydrated(page);
    await expect
      .poll(async () => {
        const [title, email, copy, ...things] = await Promise.all(
          [section(page).locator(".say-hello__title"), section(page).locator(".say-hello__address"), copyButton(page), ...(await links(page).all())].map(async (part) => (await part.boundingBox())!),
        );
        return {
          // A large letter's own margin is taken off, so its box starts a pixel or two before the edge.
          oneEdge: Math.abs(copy.x - title.x) <= 1 && Math.abs(copy.x - email.x) <= 3,
          inOrder: email.y >= title.y + title.height - 1 && copy.y >= email.y + email.height,
          linksInOneRow: new Set(things.map((thing) => Math.round(thing.y))).size,
          besideCopy: Math.round(things[0].y) === Math.round(copy.y),
        };
      })
      .toEqual({ oneEdge: true, inOrder: true, linksInOneRow: 1, besideCopy: width >= 900 });
  });

  const copyIdleName = `${sayHello.copy} ${sayHello.copySrSuffix}`;

  test("Copy morphs synchronously to ✓ Copied at the same width before the clipboard resolves, then goes back", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium can grant clipboard reads");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const copy = copyButton(page);
    await hydrated(page);
    await expect(copy).toHaveAccessibleName(copyIdleName);
    const quietWidth = (await copy.boundingBox())!.width;
    await copy.click();
    // The name stays put while it morphs; the status node alone says "Copied".
    await expect(copy).toHaveAccessibleName(copyIdleName);
    await expect(copy.locator(".copy-button__word")).toContainText("✓");
    await expect(copy.locator(".copy-button__word")).toContainText(sayHello.copied);
    expect((await copy.boundingBox())!.width).toBe(quietWidth);
    await expect(section(page).locator(".say-hello__scene").getByRole("status")).toHaveText(sayHello.copied);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    await expect(copy).not.toHaveAttribute("data-copied", "", { timeout: 5000 });
    await expect(copy).toHaveAccessibleName(copyIdleName);
  });

  test("Copy morphs to ✓ Copied with zero width shift before a pending clipboard promise resolves", async ({ page }) => {
    await hydrated(page);
    const copy = copyButton(page);
    const quietWidth = (await copy.boundingBox())!.width;
    await page.evaluate(() => {
      let resolveWrite!: () => void;
      (window as unknown as { finishWrite: () => void }).finishWrite = () => resolveWrite();
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: () =>
            new Promise<void>((resolve) => {
              resolveWrite = resolve;
            }),
        },
      });
    });
    await copy.click();
    await expect(copy).toHaveAttribute("data-copied", "");
    await expect(copy.locator(".copy-button__word")).toContainText("✓");
    await expect(copy.locator(".copy-button__word")).toContainText(sayHello.copied);
    expect((await copy.boundingBox())!.width).toBe(quietWidth);
    await page.evaluate(() => (window as unknown as { finishWrite: () => void }).finishWrite());
    await expect(section(page).locator(".say-hello__scene").getByRole("status")).toHaveText(sayHello.copied);
  });

  test("when the browser refuses the clipboard, Copy selects the address instead", async ({ page }) => {
    await hydrated(page);
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) } });
    });
    await copyButton(page).click();
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe(address);
    await expect(copyButton(page)).toHaveAccessibleName(copyIdleName);
  });

  test("without script the email is still a working link and there is no dead button", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.reload();
    await expect(section(page).getByRole("link", { name: address, exact: true })).toHaveAttribute("href", profile.links.email);
    await expect(copyButton(page)).toBeHidden();
    await expect(links(page)).toHaveCount(3);
  });

  test("Résumé opens /resume on this site, with the internal arrow", async ({ page }) => {
    const link = links(page).filter({ hasText: "Résumé" });
    await expect(link).toHaveAttribute("href", "/resume");
    await expect(link).not.toHaveAttribute("target", /.*/);
    await expect(link.locator(".say-hello__arrow")).toHaveText("→");
    await expect(link).toHaveAccessibleName("Résumé");
    await link.click();
    await expect(page).toHaveURL(/\/resume$/);
  });

  test("GitHub and LinkedIn go where the profile says, in a new tab, marked ↗", async ({ page }) => {
    for (const { id, label } of sayHello.links.filter(({ id }) => id !== "resume")) {
      const link = links(page).filter({ hasText: label });
      await expect(link).toHaveAttribute("href", profile.links[id]);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noreferrer/);
      await expect(link.locator(".say-hello__arrow")).toHaveText("\u2197\uFE0E");
      await expect(link).toHaveAccessibleName(new RegExp(`^${label} opens .+ in a new tab$`));
    }
  });

  test("the header's Say hello link lands on this section", async ({ page }) => {
    await page.locator("[data-site-header]").getByRole("link", { name: "Say hello", exact: true }).click();
    await expect(page).toHaveURL(/#say-hello$/);
    await expect(section(page)).toBeInViewport();
  });

  test("every target is at least 44 px and nothing overflows", async ({ page }) => {
    await hydrated(page);
    const width = page.viewportSize()?.width ?? 0;
    for (const target of await section(page).locator(":is(.say-hello__scene, .site-foot) :is(a, button:visible)").all()) {
      const box = (await target.boundingBox())!;
      // The address is lower than a finger on a phone; an unseen box over it takes the touch.
      const reach = await target.evaluate((element) => Math.max(element.getBoundingClientRect().height, Number.parseFloat(getComputedStyle(element, "::before").height) || 0));
      expect(reach).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("the sun is on the screen as it rises and as it sets", async ({ page }) => {
    for (const time of ["2026-12-27T08:08:00Z", "2026-12-27T15:56:00Z"]) {
      await page.clock.setFixedTime(new Date(time));
      await page.reload();
      await hydrated(page);
      await expect
        .poll(() =>
          page.locator(".site-foot .theme-control").evaluate((control) => {
            const { left, right } = control.getBoundingClientRect();
            return left >= 0 && right <= document.documentElement.clientWidth;
          }),
        )
        .toBe(true);
    }
  });

  test("focus is the one ring, 2 px cobalt at 3 px offset, on the email, Copy and each link", async ({ page, browserName }) => {
    await hydrated(page);
    // Safari does not Tab to links by default, so there only Copy is reached from the keyboard.
    for (const target of await section(page).locator(browserName === "webkit" ? ".copy-button" : ".say-hello__scene :is(a, button:visible)").all()) {
      await target.focus();
      // Focus from script is not keyboard focus in Chromium; Tab back and forth makes it so. WebKit has no tab stop on the
      // email before Copy, and shows the ring on focus from script after no pointer use.
      if (browserName !== "webkit") {
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
      }
      await expect(target).toBeFocused();
      const ring = await target.evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.outlineStyle, style.outlineWidth, style.outlineOffset];
      });
      expect(ring).toEqual(["solid", "2px", "3px"]);
    }
  });
});

test.describe("Say hello at rest", () => {
  test("with motion nothing in it moves by itself", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/resume");
    await section(page).scrollIntoViewIfNeeded();
    await hydrated(page);
    await expect.poll(() => runningIn(section(page))).toEqual([]);
  });

  test("in forced colours the address keeps an underline", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium emulates forced colours");
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    await hydrated(page);
    await expectMarksShow(page, { underline: { selector: ".say-hello__address", property: "color" } });
    await expect(section(page).locator(".say-hello__address")).toHaveCSS("text-decoration-line", "underline");
  });
});

test.describe("The shell's text", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text in the header and Say hello passes AA and is at least 13 px (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/resume");
      await hydrated(page);
      const sizes = await page.locator("[data-site-header], .say-hello").evaluateAll((parts) =>
        parts.flatMap((part) =>
          [...part.querySelectorAll<HTMLElement>("*")]
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) && element.getClientRects().length > 0)
            .map((element) => [element.textContent!.trim(), parseFloat(getComputedStyle(element).fontSize)] as const),
        ),
      );
      expect(sizes.length).toBeGreaterThan(5);
      for (const [text, size] of sizes) expect(size, text).toBeGreaterThanOrEqual(13);
      const shellTexts = new Set(sizes.map(([text]) => text));
      const readings = (await renderedContrast(page)).filter((reading) => [...shellTexts].some((text) => reading.text.includes(text) || text.includes(reading.text)));
      expect(readings.some((reading) => reading.text.includes(address))).toBe(true);
      expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
    });
  }
});

// Say hello is the last thing on every page, and no page has any other footer.
test.describe("No footer", () => {
  for (const path of ["/", "/things-i-make", "/things-i-make/threshold", "/work/joveen", "/resume", "/this-page-does-not-exist"]) {
    test(`${path} ends on Say hello`, async ({ page }, testInfo) => {
      test.skip(!/-(390|1440)-light$/.test(testInfo.project.name), "Sweeps its own pages: once per engine and width");
      await page.goto(path);
      await expect(page.getByRole("contentinfo")).toHaveCount(0);
      await expect(page.locator(".stretch-footer")).toHaveCount(0);
      await expect(section(page)).toHaveCount(1);
      const last = await page.evaluate(() => {
        const content = [...document.querySelectorAll("[data-site] *")].filter((element) => element.getClientRects().length > 0 && !element.closest("section#say-hello"));
        const bottom = Math.max(...content.map((element) => element.getBoundingClientRect().bottom));
        return document.querySelector("section#say-hello")!.getBoundingClientRect().bottom >= bottom - 0.5;
      });
      expect(last).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }

  test("on /resume, Say hello leaves out the link to /resume while every other page keeps it", async ({ page }, testInfo) => {
    test.skip(!/-(390|1440)-light$/.test(testInfo.project.name), "Sweeps its own pages: once per engine and width");
    await page.goto("/resume");
    await expect(section(page).locator('a[href="/resume"]')).toHaveCount(0);
    await expect
      .poll(() => section(page).locator(".say-hello__scene a[href]").evaluateAll((all) => all.map((link) => link.getAttribute("href"))))
      .toEqual([profile.links.email, profile.links.github, profile.links.linkedin]);

    for (const path of ["/", "/things-i-make", "/things-i-make/threshold", "/work/joveen", "/this-page-does-not-exist"]) {
      await page.goto(path);
      await expect(section(page).locator('a[href="/resume"]'), path).toHaveCount(1);
    }
  });
});

// iOS draws a bare ↗ as a colour emoji when the page's font lacks it, so every one carries the text-presentation selector.
test("every ↗ on the page is the text form", async ({ page }) => {
  for (const route of ["/", "/things-i-make/threshold", "/work/bnp-paribas"]) {
    await page.goto(route);
    const bare = await page.evaluate(() => [...document.querySelectorAll("body *:not(script):not(style)")].filter((el) => el.children.length === 0 && /↗(?!︎)/.test(el.textContent ?? "")).map((el) => el.className || el.tagName));
    expect(bare, route).toEqual([]);
  }
});
