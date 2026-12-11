import { expect, test, type Page } from "@playwright/test";
import { profile } from "../src/content/site";
import { sayHello } from "../src/content/stretch/site-copy";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState, runningIn } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Say hello, the closing scene of every page (docs/design/DESIGN.md "Say hello", the endings prototype's final hello):
 * on soft glows under a hairline, the title; the email at display size in Newsreader 300 with a cobalt underline, and
 * Copy; then Résumé, GitHub and LinkedIn, each under a small drawn object. From 1280 px it is two columns; on a phone
 * the three take equal thirds. If the browser refuses the clipboard, Copy selects the address. No page has any other
 * footer.
 */

const section = (page: Page) => page.locator("section#say-hello");
const address = profile.links.email.replace(/^mailto:/, "");
/** Found by class, not name: its name changes to "Copied". */
const copyButton = (page: Page) => section(page).locator(".copy-button");
const links = (page: Page) => section(page).locator(".say-hello__things a");
const hydrated = (page: Page) => expect(copyButton(page)).toBeVisible();

/** What the scene's end state is made of: the light, the email, its underline and each object, set down. */
const sceneState = (page: Page) =>
  section(page).evaluate((root) => {
    const style = (selector: string) => getComputedStyle(root.querySelector(selector)!);
    return {
      air: style(".say-hello__air").opacity,
      mail: [style(".say-hello__mail").opacity, new DOMMatrix(style(".say-hello__mail").transform).isIdentity],
      underline: style(".say-hello__address").backgroundSize.split(" ")[0],
      objects: [...root.querySelectorAll(".say-hello__drawing")].map((drawing) => getComputedStyle(drawing).opacity),
      words: [...root.querySelectorAll(".say-hello__word")].map((word) => getComputedStyle(word).opacity),
      strands: [...root.querySelectorAll(".say-hello__strand")].map((strand) => parseFloat(getComputedStyle(strand).strokeDashoffset)),
    };
  });

test.describe("Say hello", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("is a full-bleed scene under a hairline, with the title, email and Copy, then Résumé, GitHub and LinkedIn under their objects", async ({ page }) => {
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
    await expect(section(page)).toHaveCSS("border-top-width", "1px");
    await expect(section(page).locator(".say-hello__air i")).toHaveCount(3);
    // Nothing is written under the heading: the email and its button are the line.
    await expect(section(page).locator("p:visible")).toHaveCount(0);
    expect(await section(page).locator("a[href]").evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
      profile.links.email,
      profile.links.resume,
      profile.links.github,
      profile.links.linkedin,
    ]);
    const email = section(page).getByRole("link", { name: address, exact: true });
    await expect(email).toHaveCSS("font-weight", "300");
    // The underline is cobalt, drawn whole once the scene is in.
    const cobalt = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue("--cobalt");
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    await section(page).scrollIntoViewIfNeeded();
    await expect.poll(() => email.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain(cobalt);
    await expect.poll(() => email.evaluate((element) => getComputedStyle(element).backgroundSize.split(" ")[0])).toBe("100%");
    for (const [index, { id, label }] of sayHello.links.entries()) {
      await expect(links(page).nth(index)).toContainText(label);
      await expect(links(page).nth(index).locator(`svg.say-hello__object--${id}`)).toHaveAttribute("aria-hidden", "true");
    }
    expect(await email.evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(/^Newsreader/);
  });

  test("lays out as the prototype does: two columns from 1280 px, equal thirds on a phone", async ({ page }) => {
    const width = page.viewportSize()!.width;
    await section(page).scrollIntoViewIfNeeded();
    const boxes = async () => ({
      title: (await section(page).locator(".say-hello__title").boundingBox())!,
      email: (await section(page).locator(".say-hello__address").boundingBox())!,
      things: await Promise.all((await links(page).all()).map(async (link) => (await link.boundingBox())!)),
    });
    if (width >= 1280) {
      // The heading and the email at the left, the three at the right, side by side.
      await expect
        .poll(async () => {
          const { title, email, things } = await boxes();
          return { rightOfEmail: things.every((thing) => thing.x >= email.x + email.width), oneRow: new Set(things.map((thing) => Math.round(thing.y))).size, emailUnderTitle: email.y > title.y };
        })
        .toEqual({ rightOfEmail: true, oneRow: 1, emailUnderTitle: true });
    } else if (width <= 720) {
      // Each of the three is a third of the row, its object and word on the middle of it.
      await expect
        .poll(async () => {
          const { email, things } = await boxes();
          const widths = things.map((thing) => Math.round(thing.width));
          return { underEmail: things.every((thing) => thing.y > email.y + email.height), equal: Math.max(...widths) - Math.min(...widths) <= 1 };
        })
        .toEqual({ underEmail: true, equal: true });
      await expect(links(page).first().locator(".say-hello__word")).toHaveCSS("font-size", "18px");
    }
  });

  const copyIdleName = `${sayHello.copy} ${sayHello.copySrSuffix}`;

  test("Copy morphs synchronously to ✓ Copied at the same width before the clipboard resolves, then goes back", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium can grant clipboard reads");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const copy = copyButton(page);
    await hydrated(page);
    await expect(copy).toHaveAccessibleName(copyIdleName);
    const quiet = await copy.evaluate((element) => getComputedStyle(element).backgroundColor);
    const quietWidth = (await copy.boundingBox())!.width;
    await copy.click();
    // Away from the button, so the fill is Copied's own and not hover's.
    await page.mouse.move(0, 0);
    // The name stays put while it morphs; the status node alone says "Copied".
    await expect(copy).toHaveAccessibleName(copyIdleName);
    await expect(copy.locator(".copy-button__word")).toContainText("✓");
    await expect(copy.locator(".copy-button__word")).toContainText(sayHello.copied);
    expect((await copy.boundingBox())!.width).toBe(quietWidth);
    await expect(section(page).getByRole("status")).toHaveText(sayHello.copied);
    // It fills with ink while it says so.
    const ink = await page.evaluate(() => getComputedStyle(document.body).color);
    await expect.poll(() => copy.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(ink);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    await expect(copy).not.toHaveAttribute("data-copied", "", { timeout: 5000 });
    await expect(copy).toHaveAccessibleName(copyIdleName);
    await expect.poll(() => copy.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(quiet);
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
    await expect(section(page).getByRole("status")).toHaveText(sayHello.copied);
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
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    if (await menu.isVisible()) {
      await expect.poll(() => menu.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
      await menu.click();
    }
    await page.locator("[data-site-header]").getByRole("link", { name: "Say hello", exact: true }).click();
    await expect(page).toHaveURL(/#say-hello$/);
    await expect(section(page)).toBeInViewport();
  });

  test("every target is at least 44 px and nothing overflows", async ({ page }) => {
    await hydrated(page);
    const width = page.viewportSize()?.width ?? 0;
    for (const target of await section(page).locator("a, button:visible").all()) {
      const box = (await target.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("focus is the one ring, 2 px cobalt at 3 px offset, on the email, Copy and each link", async ({ page, browserName }) => {
    await hydrated(page);
    // Safari does not Tab to links by default, so there only Copy is reached from the keyboard.
    for (const target of await section(page).locator(browserName === "webkit" ? "button:visible" : "a, button:visible").all()) {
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

test.describe("Say hello's scene", () => {
  test("with reduced motion it is whole from the first frame and its glows hold still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const objects = sayHello.links.length;
    await expectEndState(section(page), () => sceneState(page), {
      air: "1",
      mail: ["1", true],
      underline: "100%",
      objects: Array(objects).fill("1"),
      words: Array(objects).fill("1"),
      strands: [0, 0],
    });
  });

  test("with motion the glows drift and nothing else runs once it is in", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await section(page).scrollIntoViewIfNeeded();
    await expect.poll(() => runningIn(section(page))).toEqual(["hello-drift", "hello-drift", "hello-drift"]);
  });

  test("in forced colours every object, the hairline and the underline show", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium emulates forced colours");
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    await hydrated(page);
    await expectMarksShow(page, {
      hairline: { selector: ".say-hello", property: "border-top-color" },
      edges: { selector: ".say-hello__paper", property: "stroke" },
      brass: { selector: ".say-hello__brass, .say-hello__strand", property: "stroke" },
      underline: { selector: ".say-hello__address", property: "color" },
    });
    await expect(section(page).locator(".say-hello__address")).toHaveCSS("text-decoration-line", "underline");
    await expect(section(page).locator(".say-hello__air")).toBeHidden();
  });

  test("what ScrollAssembly measures holds under resize", async ({ page, browserName }) => {
    test.slow(browserName === "webkit", "CI's WebKit takes about a second to settle each scroll and resize on a long page, and the check settles 28 times");
    await page.goto("/");
    await hydrated(page);
    await page.evaluate(() => document.fonts.ready);
    // Where Say hello is half way up the screen, once the page above it has laid out.
    let at = 0;
    await expect
      .poll(async () => {
        const next = Math.round(await section(page).evaluate((element) => element.getBoundingClientRect().top + scrollY - innerHeight / 2));
        const same = next === at;
        at = next;
        return same;
      })
      .toBe(true);
    await expectStableUnderResize(page, () => sceneState(page), { at });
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
        // Say hello's glows reach past its edge, clipped; nothing outside it may sit lower.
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
      .poll(() => section(page).locator("a[href]").evaluateAll((all) => all.map((link) => link.getAttribute("href"))))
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
