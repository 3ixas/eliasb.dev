import { expect, test } from "@playwright/test";

/*
 * Forced colours (docs/design/DESIGN.md, "Accessibility", R-29). The browser drops authored backgrounds and shadows, so
 * what is drawn with them needs its own rules: a crafted object keeps its drawing whole, and a control or a mark on the
 * page keeps an edge in the system's colours. Other surfaces hold their own marks in their specs (habits, off-the-clock,
 * things-i-make, say-hello).
 */
test.describe("Forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  // A crafted object is a picture of a thing: its steel, paper and glass are drawn with gradients the browser would drop.
  for (const [route, objects] of [
    ["/", [".sheet", ".lb", ".tl", ".gj__art", ".sw__rail", ".wt", ".guest .pass__card"]],
    ["/work/bnp-paribas", [".sheet"]],
    ["/work/joveen", [".lb"]],
    ["/work/optegra", [".tl"]],
    ["/things-i-make/threshold", [".gj__art"]],
    ["/things-i-make/argus-risk", [".sw__rail"]],
    ["/things-i-make/flowtime", [".wt"]],
  ] as const) {
    test(`the objects on ${route} keep their drawing`, async ({ page }) => {
      await page.goto(route);
      // The visitor's pass is only there once the page's end is near.
      await page.locator("#say-hello").scrollIntoViewIfNeeded();
      for (const selector of objects) {
        const object = page.locator(selector).first();
        await expect(object, selector).toBeAttached();
        await expect(object, selector).toHaveCSS("forced-color-adjust", "none");
      }
    });
  }

  test("the GitHub year's levels are not all one colour", async ({ page }) => {
    await page.goto("/");
    const byLevel = await page.locator(".gh-year__day[data-level]").evaluateAll((elements) => {
      const colours: Record<string, string> = {};
      for (const element of elements) colours[(element as HTMLElement).dataset.level!] = getComputedStyle(element).backgroundColor;
      return colours;
    });
    test.skip(Object.keys(byLevel).length < 2, "The year shows fewer than two levels today");
    expect(new Set(Object.values(byLevel)).size).toBe(Object.keys(byLevel).length);
  });

  // Authored box-shadow outlines are dropped in forced colours, so a pill or button would render as bare words without a real border.
  test("buttons keep a 1 px edge: Copy, Live site and Run again", async ({ page }) => {
    const edges = (selector: string) =>
      page.locator(selector).first().evaluate((el) => {
        const style = getComputedStyle(el);
        return { width: style.borderTopWidth, style: style.borderTopStyle, color: style.borderTopColor };
      });
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const expectEdge = async (selector: string) => {
      const edge = await edges(selector);
      expect(edge.width, selector).toBe("1px");
      expect(edge.style, selector).toBe("solid");
      expect(edge.color, selector).not.toBe(canvas);
    };

    await page.goto("/");
    await expectEdge("#say-hello .copy-button");

    await expectEdge(".sheet__again .plate__again");

    await page.goto("/things-i-make/threshold");
    await expectEdge(".case-open__act");
  });

  test("a staff pass keeps its printed colours: it is a picture of a printed card", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".opening .pass__card").first();
    await expect(card).toHaveCSS("forced-color-adjust", "none");
    const band = await page.locator(".opening .pass__band").first().evaluate((element) => getComputedStyle(element).backgroundColor);
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(band).not.toBe(canvas);
  });

  test("a staff pass's drawn back keeps its print too, with its focus ring round it in the system's highlight", async ({ page }) => {
    await page.goto("/");
    const pass = page.locator(".opening .pass");
    await expect.poll(() => page.locator(".opening__rail").evaluate((element) => element.style.getPropertyValue("--home-ease"))).not.toBe("");
    await pass.focus();
    await page.keyboard.press("Enter");
    const back = pass.locator(".pass__back");
    await expect(back).toBeVisible();
    await expect(back).toHaveCSS("forced-color-adjust", "none");
    expect(await back.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain("gradient");
    await expect(back.locator(".pass__span")).toHaveCSS("color", "rgb(75, 74, 70)");
    await expect(back).toHaveCSS("outline-style", "solid");
    await expect(back).toHaveCSS("outline-width", "2px");
    const highlight = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.cssText = "forced-color-adjust: none; color: Highlight";
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    await expect(back).toHaveCSS("outline-color", highlight);
  });

  test("the 404's Visitor pass keeps its card stock and print, front and back; its rings are the system's", async ({ page }) => {
    await page.goto("/nothing-here");
    const card = page.locator(".pass--visitor .pass__card");
    await expect(card).toHaveCSS("forced-color-adjust", "none");
    // The stock stays a drawn gradient, and the print keeps its own inks rather than the system's.
    expect(await card.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain("gradient");
    await expect(card.locator(".pass__address")).toHaveCSS("color", "rgb(75, 74, 70)");
    await expect(card.locator(".pass__silhouette")).toHaveCSS("fill", "rgb(185, 184, 177)");
    const back = page.locator(".visitor__back");
    await expect(back).toHaveCSS("forced-color-adjust", "none");
    expect(await back.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain("gradient");
    await expect(back.getByRole("link").first()).toHaveCSS("color", "rgb(20, 20, 22)");
    await expect(page.locator(".not-found__mark").first()).toHaveCSS("forced-color-adjust", "none");
    const highlight = await page.evaluate(() => {
      const probe = document.createElement("i");
      probe.style.color = "Highlight";
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    const turn = page.locator(".visitor__turn");
    await expect(turn).toBeVisible();
    await page.keyboard.press("Tab");
    await turn.focus();
    await expect(turn).toHaveCSS("outline-color", highlight);
  });

  // Things I make's pictures on the homepage are things-i-make.spec.ts's. The archive's strand, knots, tags and tiles,
  // and its scenes' crops and wires, are drawn in the system's text colour.
  test("the archive's timeline and scenes keep their lines in the system's text colour", async ({ page }) => {
    await page.goto("/things-i-make");
    const text = await page.evaluate(() => getComputedStyle(document.body).color);
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await expect(page.locator(".tl__ink")).toHaveCSS("stroke", text);
    await expect(page.locator(".tl__bed")).toHaveCSS("stroke", text);
    await expect(page.locator(".tl__ties circle").first()).toHaveCSS("fill", text);
    await expect(page.locator(".yr__card").first()).toHaveCSS("border-top-color", text);
    await expect(page.locator(".hs-board")).toHaveCSS("outline-color", text);
    await expect(page.locator("#risk-event-tracker .crop").first()).toHaveCSS("outline-color", text);
    await expect(page.locator(".ret-w1")).toHaveCSS("background-color", text);
    expect(text).not.toBe(canvas);
  });

  test("the Résumé keeps its sheet's edge, its name in the system's text, the strand, the cords and the date tags' edges, and its objects as drawn", async ({ page }) => {
    await page.goto("/resume");
    const text = await page.evaluate(() => getComputedStyle(document.body).color);
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(text).not.toBe(canvas);
    await expect(page.locator(".resume__sheet")).toHaveCSS("outline-color", text);
    await expect(page.locator(".resume__dates").first()).toHaveCSS("border-top-color", text);
    // The strand is a background, which forced colours would drop: it is kept, and the words on it are the system's.
    await expect(page.locator(".resume__strand")).not.toHaveCSS("background-image", "none");
    await expect(page.locator(".resume__who").first()).toHaveCSS("color", text);
    // The name sits in its pen line, which keeps its drawn blue: the name itself is the system's text.
    await expect(page.locator(".resume__pen")).toHaveCSS("color", text);
    await expect(page.locator(".resume__pen")).not.toHaveCSS("background-image", "none");
    await expect(page.locator(".resume__results li").first()).toHaveCSS("color", text);
    expect(await page.locator(".resume__rail--pass").first().evaluate((element) => getComputedStyle(element, "::before").backgroundColor)).toBe(text);
    // The objects are pictures of things: the passes keep their printed bands.
    await expect(page.locator(".resume__rail--pass .pass__band").first()).not.toHaveCSS("background-image", "none");
  });

  test("Say hello's copied state stays distinct", async ({ page }) => {
    await page.goto("/");
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const copy = page.locator("#say-hello .copy-button");
    await expect(copy).toBeVisible();
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } });
    });
    await copy.click();
    await expect(copy).toHaveAttribute("data-copied", "");
    await expect(copy).toHaveCSS("forced-color-adjust", "none");
    await expect(copy).not.toHaveCSS("background-color", canvas);
  });

  // The small drawings beside a phrase, and the link's map, are drawn with backgrounds: they keep marks that stand off the page.
  for (const [route, marks] of [
    ["/work/joveen", [[".essay .mods i", "outline-color"]]],
    ["/work/bnp-paribas", [[".essay .runs, .essay .skip", "text-decoration-color"]]],
    [
      "/things-i-make/threshold",
      [
        [".essay .tlink__cells i[data-on]", "background-color"],
        [".essay .tlink__cells i:not([data-on])", "outline-color"],
        [".essay .tlink__open", "border-top-color"],
      ],
    ],
  ] as const) {
    test(`the small drawings on ${route} stand off the page`, async ({ page }) => {
      await page.goto(route);
      const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      for (const [selector, property] of marks) await expect(page.locator(selector).first(), selector).not.toHaveCSS(property, canvas);
    });
  }
});
