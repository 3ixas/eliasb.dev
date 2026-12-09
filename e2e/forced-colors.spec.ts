import { expect, type Locator, type Page, test } from "@playwright/test";

/*
 * Forced colours (docs/design/DESIGN.md, "Accessibility", R-29): the bars, the GitHub year and the passes keep their data;
 * each Take D surface holds its own marks in its spec (habits, off-the-clock, things-i-make). The browser drops authored backgrounds, and the bars and the
 * GitHub year are drawn with backgrounds, so without their forced-colours rules (parts.css, off-the-clock.css) the bars and the year's levels all come out
 * as the same colour. This holds that the marks that carry data stay apart.
 */
test.describe("Forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("a comparison's before and after sides are different colours, and neither is the page's", async ({ page }) => {
    await page.goto("/work/bnp-paribas");
    const fills = await page
      .locator('.scene--six :is(.measure--days i, .measure--minutes i[data-at="on"], .measure--minutes i[data-at="range"])')
      .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).backgroundColor));
    const page_ = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(fills.length).toBeGreaterThanOrEqual(2);
    expect(new Set(fills).size).toBeGreaterThan(1);
    for (const fill of fills) expect(fill).not.toBe(page_);
  });

  test("Flowtime's break keeps its minutes apart from a Pomodoro's, and its slider keeps its track and thumb", async ({ page }) => {
    await page.goto("/things-i-make/flowtime");
    const figure = page.locator("section#decisions .ftbreak");
    const fill = (side: string) =>
      figure.locator(`.measure--minutes[data-side="${side}"] i[data-at="on"]`).evaluateAll((elements) => [...new Set(elements.map((element) => getComputedStyle(element).backgroundColor))]);
    const page_ = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [flowtime, pomodoro] = [await fill("after"), await fill("before")];
    expect(flowtime).toHaveLength(1);
    expect(pomodoro).toHaveLength(1);
    expect(flowtime[0]).not.toBe(pomodoro[0]);
    for (const colour of [...flowtime, ...pomodoro]) expect(colour).not.toBe(page_);
    await expect(figure.locator(".ftbreak__range")).toHaveCSS("forced-color-adjust", "none");
  });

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
  test("pills and buttons keep a 1 px edge: the hero CTA, Copy and the simulation controls", async ({ page }) => {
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
    await expectEdge(".opening a.pill");
    await expectEdge("#say-hello .copy-button");

    await page.goto("/work/bnp-paribas");
    await expectEdge(".sim__step");
    await expectEdge(".sim button.pill");
    await expectEdge(".lane__flip");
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

  test("the 404's visitor pass keeps its card stock and print", async ({ page }) => {
    await page.goto("/nothing-here");
    const card = page.locator(".pass--visitor .pass__card");
    await expect(card).toHaveCSS("forced-color-adjust", "none");
    // The stock stays a drawn gradient, and the print keeps its own inks rather than the system's.
    expect(await card.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain("gradient");
    await expect(card.locator(".pass__address")).toHaveCSS("color", "rgb(75, 74, 70)");
    await expect(card.locator(".pass__silhouette")).toHaveCSS("fill", "rgb(185, 184, 177)");
  });

  // Things I make's pictures on the homepage are things-i-make.spec.ts's; the archive keeps its panels.
  test("the archive's project bezels keep their borders and image outlines", async ({ page }) => {
    await page.goto("/things-i-make");
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [archiveBezel, archiveImg] = await Promise.all([
      page.locator(".archive__grid .project__shot").first().evaluate((el) => getComputedStyle(el).borderTopColor),
      page.locator(".archive__grid .project__shot > img").first().evaluate((el) => getComputedStyle(el).outlineColor),
    ]);
    expect(archiveBezel).not.toBe(canvas);
    expect(archiveImg).not.toBe(canvas);
  });

  test("the header and Say hello keep visible rules, and Say hello's copied state stays distinct", async ({ page }) => {
    await page.goto("/");
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const rules = await page.evaluate(() => {
      // The header's rule is its ::after, a 1 px hairline drawn in CanvasText.
      const header = getComputedStyle(document.querySelector("[data-site-header]")!, "::after");
      const hello = getComputedStyle(document.querySelector("#say-hello")!);
      return {
        headerBottom: [header.height, header.backgroundColor],
        helloTop: [hello.borderTopWidth, hello.borderTopColor],
      };
    });
    for (const [edgeWidth, edgeColor] of Object.values(rules)) {
      expect(edgeWidth).toBe("1px");
      expect(edgeColor).not.toBe(canvas);
    }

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

  // A role story's scenes are edged and their drawings take the system's colours: what lies behind grey, what changed the highlight.
  const canvasOf = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const style = (locator: Locator, property: string) => locator.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property);

  test("BNP Paribas keeps the hanging pass, its scenes edged, the loader's files, the six months, the archival mat, the simulation's spread and the finds' marks", async ({ page }) => {
    await page.goto("/work/bnp-paribas");
    const canvas = await canvasOf(page);
    await expect(page.locator(".story-open__rail .pass__card")).toHaveCSS("forced-color-adjust", "none");
    const field = page.locator(".essay .field").first();
    await expect(field).toHaveCSS("border-top-width", "1px");
    await expect(page.locator(".essay .ud-load__files i").first()).toHaveCSS("forced-color-adjust", "none");
    const marks = await Promise.all([
      style(field, "border-top-color"),
      style(page.locator(".essay .ud-load__files i").first(), "background-color"),
      style(page.locator(".essay .months i").first(), "outline-color"),
      style(page.locator(".story-fig__mat"), "outline-color"),
      style(page.locator(".sim__spread").first(), "border-top-color"),
      style(page.locator(".essay .runs"), "text-decoration-color"),
    ]);
    for (const mark of marks) expect(mark).not.toBe(canvas);
  });

  test("Joveen keeps its frames, the three more phones apart from the rest, the shop's back and the modules' marks", async ({ page }) => {
    await page.goto("/work/joveen");
    const canvas = await canvasOf(page);
    await expect(page.locator(".essay .field").first()).toHaveCSS("border-top-width", "1px");
    const [frame, phone, newPhone, card, module] = await Promise.all([
      style(page.locator(".essay .film__frames i").first(), "outline-color"),
      style(page.locator(".essay .keep__phones i:not(.is-new)").first(), "border-top-color"),
      style(page.locator(".essay .keep__phones i.is-new").first(), "border-top-color"),
      style(page.locator(".essay .ud-shop__cards i").first(), "background-color"),
      style(page.locator(".essay .mods i").first(), "outline-color"),
    ]);
    for (const mark of [frame, phone, newPhone, card, module]) expect(mark).not.toBe(canvas);
    expect(newPhone).not.toBe(phone);
  });

  test("Optegra drops the homepage's fog for its words, and keeps the lens, the eye chart's months and the iris's gain apart", async ({ page }) => {
    await page.goto("/work/optegra");
    const canvas = await canvasOf(page);
    await expect(page.locator(".essay .field").first()).toHaveCSS("border-top-width", "1px");
    await expect(page.locator(".essay .homepage__fog")).toBeHidden();
    // Nor while the field assembles: reduced motion writes nothing, so the state set here holds.
    await page.locator(".essay .scene--homepage .field").evaluate((field) => field.setAttribute("data-asm-state", "assembling"));
    await expect(page.locator(".essay .homepage__fog")).toBeHidden();
    const [ring, month, was, gain] = await Promise.all([
      style(page.locator(".essay .opt-lens__ring"), "stroke"),
      style(page.locator(".essay .ud-months__strip i").first(), "background-color"),
      style(page.locator(".essay .rate .iris line.is-was").first(), "stroke"),
      style(page.locator(".essay .rate .iris line.is-gain").first(), "stroke"),
    ]);
    for (const mark of [ring, month, was, gain]) expect(mark).not.toBe(canvas);
    expect(gain).not.toBe(was);
  });

  test("Case studies keep the evidence cards, exhibition bezel, active chapter pill, Decision cards and Open this scenario distinct", async ({ page }) => {
    await page.goto("/things-i-make/threshold");
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const activePill = page.locator('.chapter-rail a[aria-current="location"]');
    await expect(activePill).toHaveCount(1);
    await expect(activePill).toHaveCSS("forced-color-adjust", "none");
    const inactivePill = page.locator('.chapter-rail a:not([aria-current])').first();
    const [activeBg, inactiveBg, evidenceBorder, bezelBorder, cardOutline, openBorder] = await Promise.all([
      activePill.evaluate((el) => getComputedStyle(el).backgroundColor),
      inactivePill.evaluate((el) => getComputedStyle(el).backgroundColor),
      page.locator(".case-header .story-figures li").first().evaluate((el) => getComputedStyle(el).borderTopColor),
      page.locator(".case-stage__bezel").evaluate((el) => getComputedStyle(el).borderTopColor),
      page.locator(".story-card").first().evaluate((el) => getComputedStyle(el).outlineColor),
      page.locator(".tlink__open").evaluate((el) => getComputedStyle(el).borderTopColor),
    ]);
    expect(activeBg).not.toBe(inactiveBg);
    expect(activeBg).not.toBe(canvas);
    for (const edge of [evidenceBorder, bezelBorder, cardOutline, openBorder]) expect(edge).not.toBe(canvas);
  });
});
