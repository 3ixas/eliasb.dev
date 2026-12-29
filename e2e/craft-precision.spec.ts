import { expect, test, type Page } from "@playwright/test";

/*
 * What a design engineer does first: interrupt things, look for anything blank, and read a phone's line breaks.
 * Each test holds one finding of the craft review to the real page, so it stays fixed.
 */

const width = (page: Page) => page.viewportSize()?.width ?? 0;

// Interrupting a closer look retired with the closer looks in #420; a panel's interrupted arrival is parts.spec's.

test.describe("Nothing is blank", () => {
  test("the certificate has started loading before it opens, and opens on the picture", async ({ page }) => {
    await page.goto("/work/bnp-paribas");
    const button = page.locator(".tp__paper .zoom").first();
    await expect.poll(() => button.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
    const dialog = page.locator(".zoom__dialog").first();
    await expect(dialog.locator("img")).toHaveCount(0);
    await button.focus();
    await expect(dialog.locator("img")).toHaveCount(1);
    await expect(dialog.locator("img")).not.toHaveAttribute("loading", "lazy");
    await expect.poll(() => dialog.locator("img").evaluate((image) => (image as HTMLImageElement).complete)).toBe(true);
    // Recorded as the dialog opens, so an empty card cannot pass by filling in afterwards.
    const atOpen = dialog.evaluate((element) => new Promise((resolve) => element.addEventListener("toggle", () => resolve(element.querySelector("img")!.naturalWidth), { once: true })));
    await button.click();
    await expect(dialog).toBeVisible();
    expect(await atOpen).toBeGreaterThan(0);
  });

  test("opening waits for the image to decode, even for a click with nothing before it", async ({ page }) => {
    await page.goto("/work/bnp-paribas");
    const button = page.locator(".tp__paper .zoom").first();
    await expect.poll(() => button.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
    // A click from assistive technology: no pointer or focus first, so nothing has asked for the large image yet.
    await button.evaluate((element) => {
      const calls: string[] = [];
      (window as unknown as { calls: string[] }).calls = calls;
      const { decode } = HTMLImageElement.prototype;
      HTMLImageElement.prototype.decode = function () {
        calls.push("decode");
        return decode.call(this);
      };
      const { showModal } = HTMLDialogElement.prototype;
      HTMLDialogElement.prototype.showModal = function () {
        calls.push("showModal");
        return showModal.call(this);
      };
      (element as HTMLElement).click();
    });
    await expect.poll(() => page.evaluate(() => (window as unknown as { calls: string[] }).calls)).toContain("showModal");
    const calls = await page.evaluate(() => (window as unknown as { calls: string[] }).calls);
    expect(calls.indexOf("decode")).toBeGreaterThanOrEqual(0);
    expect(calls.indexOf("decode")).toBeLessThan(calls.indexOf("showModal"));
  });

  test("the site declares a touch icon", async ({ page }) => {
    await page.goto("/");
    const href = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
    const response = await page.request.get(href!);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("Reading on a phone", () => {
  /** Every visible dot, with whether anything is printed after it, and before it, on its own line. */
  const strandedDots = (page: Page) =>
    page.locator(".dot-line").evaluateAll((lines) =>
      lines.flatMap((line) => {
        const clipLeft = line.getBoundingClientRect().left;
        const parts = [...line.querySelectorAll<HTMLElement>(".dot-line__part")].filter((part) => part.getClientRects().length);
        return parts.flatMap((part, index) => {
          const dot = part.querySelector(".dot-line__dot");
          if (!dot) return [];
          const { left, top } = dot.getBoundingClientRect();
          const before = parts[index - 1]?.getBoundingClientRect();
          const visible = left + 1 >= clipLeft;
          // A dot that shows has its neighbour on the same line; one that starts a line sits in the clipped gutter.
          return visible && before && Math.abs(before.top - top) > 8 ? [line.textContent] : [];
        });
      }),
    );

  for (const route of ["/", "/work/bnp-paribas", "/work/joveen"]) {
    test(`no dot is left alone at either end of a line on ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => strandedDots(page)).toEqual([]);
    });
  }

  test("a role and its dates on a Work picture each stay whole", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const parts = page.locator("#work .plate__meta .dot-line__part");
    await expect(parts).toHaveCount(6);
    for (const part of await parts.all()) {
      const lines = await part.evaluate((element) => new Set([...element.getClientRects()].map((rect) => Math.round(rect.top))).size);
      expect(lines).toBe(1);
    }
  });

  test("prose and row lines avoid a lone last word", async ({ page }) => {
    await page.goto("/work/bnp-paribas");
    await expect(page.locator(".essay__prose p").first()).toHaveCSS("text-wrap-style", "pretty");
    // The 404's list gives each section a line.
    await page.goto("/nothing-here");
    await expect(page.locator(".not-found__row-line").first()).toHaveCSS("text-wrap-style", "pretty");
  });
});

test.describe("Alignment and consistency", () => {
  for (const route of ["/work/joveen", "/work/optegra"]) {
    test(`every link leaving the site from ${route} opens in a new tab`, async ({ page }) => {
      await page.goto(route);
      const stay = await page.locator('main a[href^="http"]').evaluateAll((links) => links.filter((link) => (link as HTMLAnchorElement).target !== "_blank").map((link) => (link as HTMLAnchorElement).href));
      expect(stay).toEqual([]);
    });
  }

  test("the page keeps a scrollbar's room, so a dialog or a short page cannot move the column", async ({ page }) => {
    test.skip(width(page) < 761, "Phones' scrollbars take no room");
    await page.goto("/things-i-make");
    await expect(page.locator("html")).toHaveCSS("scrollbar-gutter", "stable");
  });

  test("the projects' pictures are one size, whatever shape each screenshot is, and open whole", async ({ page }) => {
    await page.goto("/");
    const pictures = page.locator(".pictured .zoom");
    await expect(pictures).toHaveCount(3);
    const shapes = () => pictures.evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ width, height }) => Math.round((width / height) * 10) / 10));
    await expect.poll(shapes).toEqual([1.6, 1.6, 1.6]);

    await pictures.first().click();
    const large = page.locator(".pictured .zoom__dialog[open] .zoom__img");
    await expect(large).toBeVisible();
    await expect(large).toHaveCSS("object-fit", "fill");
  });

  test("Joveen's phones keep an even rim round the screen, and the page clear of the camera", async ({ page }) => {
    await page.goto("/work/joveen");
    const devices = page.locator(".dv__dev");
    await expect(devices).toHaveCount(5);
    const faults = () =>
      devices.evaluateAll((all) =>
        all.flatMap((device) => {
          const name = device.className;
          const px = (value: string) => parseFloat(value);
          const [outer, inner, camera] = [getComputedStyle(device), getComputedStyle(device.querySelector(".dv__screen")!), getComputedStyle(device, "::after")];
          // A phone with a chin has a screen with corners of its own.
          const even = device.matches(".dv__dev--small") || Math.abs(px(outer.borderTopLeftRadius) - px(outer.paddingTop) - px(inner.borderTopLeftRadius)) < 0.5;
          const shopTop = px(outer.paddingTop) + px(getComputedStyle(device.querySelector(".dv__page")!).top);
          const clear = !device.matches(".dv__dev--tall, .dv__dev--round") || px(camera.top) + px(camera.height) <= shopTop;
          return [...(even ? [] : [`${name}: uneven rim`]), ...(clear ? [] : [`${name}: camera over the page`])];
        }),
      );
    await expect.poll(faults).toEqual([]);
  });
});

test.describe("Colour", () => {
  test("a theme change crossfades the palette, the GitHub year and the sun with the page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    // The homepage has no quiet column to wait on since #416: wait for the theme control itself to hydrate.
    await page.waitForFunction(() => Object.keys(document.querySelector("[data-eclipse]")!).some((key) => key.startsWith("__reactProps$")));
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--year-1").trim().startsWith("rgb"))).toBe(true);
    // The press and the read share a task, so a slow runner cannot miss the 300 ms crossfade.
    const animated = await page.locator("[data-eclipse]").evaluate(async (button) => {
      (button as HTMLElement).click();
      // WebKit can start the crossfade a frame or two after the press: read as soon as it has, well inside its 300 ms.
      for (let frame = 0; frame < 10 && document.documentElement.getAnimations().length === 0; frame++) await new Promise(requestAnimationFrame);
      return document.documentElement.getAnimations().map((animation) => (animation as CSSTransition).transitionProperty);
    });
    for (const property of ["--page", "--paper", "--ink", "--year-1", "--sun"]) expect(animated).toContain(property);
  });
});
