import { expect, test } from "@playwright/test";
import { sectionLinks } from "../src/components/site/sections";
import { expectMarksShow } from "./support/forced-colors";
import { isPhone } from "./support/phone";

/*
 * The ground (docs/design/DESIGN.md "Section headings"): the section heading, on /fixtures/parts and the homepage.
 * Measured at 390 and 1440, either side of the wide breakpoint.
 */
const fixture = "/fixtures/parts";

test.beforeEach(({}, info) => {
  test.skip(!/-(390|1440)-/.test(info.project.name), "Measured at 390 and 1440");
});

test.describe("The section heading", () => {
  test("is an h2 named by its words alone, its drawing hidden, in Newsreader", async ({ page }) => {
    await page.goto(fixture);
    for (const { id, label } of sectionLinks) {
      const heading = page.getByRole("heading", { level: 2, name: label, exact: true });
      await expect(heading).toHaveAttribute("id", `heading-${id}`);
      await expect(heading.locator(".section-heading__mark")).toHaveAttribute("aria-hidden", "true");
    }
    const width = page.viewportSize()!.width;
    await page.goto("/");
    const type = await page.locator("#work h2").evaluate((element) => ({ size: Number.parseFloat(getComputedStyle(element).fontSize), weight: getComputedStyle(element).fontWeight }));
    expect(type.size).toBeCloseTo(isPhone(page) ? 23 : Math.min(34, Math.max(24, 0.024 * width)), 0);
    expect(type.weight).toBe("400");
  });
});

test.describe("Forced colours", () => {
  test.use({ forcedColors: "active" });
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("a heading's drawing keeps its pieces", async ({ page }) => {
    await page.goto(fixture);
    await expectMarksShow(page, {
      tiles: { selector: ".section-heading .mark--tile", property: "fill" },
      strands: { selector: ".section-heading [class*='mark--strand'] rect", property: "fill" },
      days: { selector: ".section-heading .mark--day", property: "fill" },
      envelope: { selector: ".section-heading .mark--envelope rect", property: "stroke" },
    });
  });
});
