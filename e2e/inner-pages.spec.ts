import { expect, test } from "@playwright/test";
import { caseStudies } from "../src/content/stretch/case-studies";
import { roleStorySlugs } from "../src/content/stretch/role-stories";
import { siteCopy } from "../src/content/stretch/site-copy";

// Every inner page has one `h1`, the shared header whose links lead to the homepage's sections (DESIGN.md "The header"),
// and nothing wider than the frame (the Résumé's sheet aside).
/** The passes and panels frame (DESIGN.md "Layout"). */
const FRAME = 1216;

const routes = ["/things-i-make", "/resume", "/nothing-here", ...roleStorySlugs.map((slug) => `/work/${slug}`), ...Object.keys(caseStudies).map((slug) => `/things-i-make/${slug}`)];

for (const route of routes) {
  test.describe(route, () => {
    test("has exactly one h1", async ({ page }) => {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    });

    test("has nothing wider than the frame, and no sideways scroll", async ({ page }) => {
      await page.goto(route);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      // What holds words or a picture is measured; a light, a cord or a band behind them may run to the screen's edges.
      const widest = await page.locator("main :not(.say-hello, .say-hello *, [aria-hidden=true], [aria-hidden=true] *)").evaluateAll((elements) =>
        Math.max(
          ...elements
            .filter((element) => element instanceof HTMLImageElement || [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
            .map((element) => element.getBoundingClientRect().width),
        ),
      );
      expect(widest).toBeLessThanOrEqual(FRAME);
      if (route === "/resume") expect((await page.locator(".resume__sheet").boundingBox())!.width).toBeLessThanOrEqual(900);
    });
  });
}

test("an inner page's header links lead to the homepage's sections", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const nav = page.locator("[data-site-header]").getByRole("navigation", { name: siteCopy.header.siteLinksLabel, includeHidden: true });
    expect(await nav.locator("a").evaluateAll((anchors) => anchors.map((anchor) => [anchor.textContent, anchor.getAttribute("href")])), route).toEqual(
      siteCopy.menu.filter(({ id }) => id !== "how-i-work" && id !== "off-the-clock").map(({ id, label }) => [label, `/#${id}`]),
    );
    await expect(nav.locator("[aria-current]"), route).toHaveCount(0);
  }
});

test.describe("route stylesheet loading and client navigation (#572)", () => {
  test("every route loads its own stylesheets on direct navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".path > .opening")).toHaveCSS("display", /^(grid|flex)$/);
    await expect(page.locator(".plate").first()).toHaveCSS("display", "grid");
    await expect(page.locator(".things__rows").first()).toHaveCSS("display", "grid");
    await expect(page.locator(".headed__parts").first()).toHaveCSS("list-style-type", "none");
    await expect(page.locator(".still__scene").first()).toHaveCSS("position", /^(absolute|relative)$/);

    await page.goto("/things-i-make");
    await expect(page.locator(".yr__card").first()).toHaveCSS("text-decoration-line", "none");
    await expect(page.locator(".hs-board")).toHaveCSS("position", "absolute");

    await page.goto("/things-i-make/threshold");
    await expect(page.locator(".story-back")).toHaveCSS("min-height", "44px");
    await expect(page.locator(".case-open")).toHaveCSS("display", "grid");

    await page.goto("/work/bnp-paribas");
    await expect(page.locator(".story-back")).toHaveCSS("display", "inline-flex");
    await expect(page.locator(".price-line__cut").first()).toHaveCSS("fill", "none");

    await page.goto("/resume");
    await expect(page.locator(".resume__sheet")).toHaveCSS("background-color", "rgb(255, 255, 255)");

    await page.goto("/nothing-here");
    await expect(page.locator(".not-found")).toHaveCSS("display", "grid");
    await expect(page.locator(".visitor")).toHaveCSS("position", "relative");
  });

  test("client navigation loads target route styles and keeps cascade intact", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Start on the archive, then traverse into story, home, story and résumé.
    await page.goto("/things-i-make");
    await expect(page.locator(".yr__card").first()).toHaveCSS("text-decoration-line", "none");

    await page.locator('#threshold a[href="/things-i-make/threshold"]').click();
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
    await expect(page.locator(".story-back")).toHaveCSS("min-height", "44px");
    await expect(page.locator(".case-open")).toHaveCSS("display", "grid");

    await page.locator(".site-header__name").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator(".path > .opening")).toHaveCSS("display", /^(grid|flex)$/);
    await expect(page.locator(".plate").first()).toHaveCSS("display", "grid");
    await expect(page.locator(".headed__parts").first()).toHaveCSS("list-style-type", "none");
    await expect(page.locator(".still__scene").first()).toHaveCSS("position", /^(absolute|relative)$/);

    // The homepage's styles are already loaded here: the story's essay, its scenes and its object still take role-story.css.
    await page.locator('a[href="/work/bnp-paribas"]').first().click();
    await expect(page).toHaveURL(/\/work\/bnp-paribas$/);
    await expect(page.locator(".price-line__cut").first()).toHaveCSS("fill", "none");
    await expect(page.locator(".essay")).toHaveCSS("display", "grid");

    await page.locator('a[href="/resume"]').first().click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.locator(".resume__sheet")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });
});
