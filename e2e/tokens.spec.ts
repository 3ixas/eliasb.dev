import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { renderedContrast } from "./support/rendered-contrast";

// The site's tokens (src/app/tokens.css; docs/design/DESIGN.md "Tokens" and "Type"), on
// /fixtures/tokens. The quiet index's own token spec retired with its tokens in #420.

type Scheme = "light" | "dark";

/** An object's brass (DESIGN.md "Tokens"): a printed colour, the same in both themes. */
const objectColours = { brass: "rgb(209, 165, 70)" };

/** DESIGN.md's table, as the browser computes each colour. */
const colours: Record<Scheme, Record<string, string>> = {
  light: {
    page: "rgb(247, 247, 245)",
    band: "rgb(228, 225, 218)",
    paper: "rgb(251, 251, 249)",
    ink: "rgb(20, 20, 22)",
    muted: "rgb(95, 94, 90)",
    hair: "rgba(20, 20, 22, 0.14)",
    tint: "rgba(20, 20, 22, 0.05)",
    cobalt: "rgb(36, 67, 214)",
    green: "rgb(0, 150, 94)",
    "year-0": "rgba(20, 20, 22, 0.05)",
    "year-1": "rgb(168, 230, 196)",
    "year-2": "rgb(95, 207, 152)",
    "year-3": "rgb(31, 174, 112)",
    "year-4": "rgb(0, 128, 79)",
    ...objectColours,
  },
  dark: {
    page: "rgb(12, 15, 23)",
    band: "rgb(19, 24, 36)",
    paper: "rgb(26, 32, 45)",
    ink: "rgb(232, 231, 227)",
    muted: "rgb(162, 164, 168)",
    hair: "rgba(222, 230, 245, 0.16)",
    tint: "rgba(222, 230, 245, 0.07)",
    cobalt: "rgb(140, 158, 255)",
    green: "rgb(86, 197, 150)",
    "year-0": "rgba(222, 230, 245, 0.07)",
    "year-1": "rgb(30, 92, 66)",
    "year-2": "rgb(35, 132, 90)",
    "year-3": "rgb(47, 176, 120)",
    "year-4": "rgb(70, 217, 150)",
    ...objectColours,
  },
};

/** Each colour token as the browser resolves it, read through a probe so that registered and unregistered values compare alike. */
const readColours = (page: Page) =>
  page.evaluate((names) => {
    const probe = document.body.appendChild(document.createElement("i"));
    const read = Object.fromEntries(
      names.map((name) => {
        probe.style.color = `var(--${name})`;
        return [name, getComputedStyle(probe).color];
      }),
    );
    probe.remove();
    return read;
  }, Object.keys(colours.light));

/** DESIGN.md "Type": the scale's sizes at a given viewport width. */
const clamp = (least: number, fluid: number, most: number) => Math.min(most, Math.max(least, fluid));
const phoneScale = { heading: 27, section: 23, takeaway: 19, aside: 17, name: 18, prose: 17, ui: 15, note: 14, label: 13 };
const scale = (width: number): Record<string, number> => (width <= 720 ? phoneScale : {
  heading: clamp(30, 0.0076 * width + 27, 38),
  section: clamp(26, 0.0038 * width + 24.5, 30),
  takeaway: clamp(22, 0.019 * width, 27),
  aside: clamp(18, 0.016 * width, 23),
  name: 20,
  prose: 19,
  ui: 16,
  note: 15,
  label: 13,
});

test.describe("Colours", () => {
  // The colours are the same in every engine and at every width, so this runs once and drives both schemes itself.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-1440-light", "Measured once, in Chromium");
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`the ${scheme} tokens match DESIGN.md`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/fixtures/tokens");
      expect(await readColours(page)).toEqual(colours[scheme]);
    });
  }

  test("a remembered choice beats the device setting, in both directions", async ({ page }) => {
    for (const [device, chosen] of [["light", "dark"], ["dark", "light"]] as const) {
      await page.emulateMedia({ colorScheme: device });
      await page.goto("/fixtures/tokens");
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), chosen);
      expect(await readColours(page), `${chosen} chosen on a ${device} device`).toEqual(colours[chosen]);
    }
  });

  test("the lights the controller sets choose the palette when nothing is remembered", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/fixtures/tokens");
    await page.evaluate(() => (document.documentElement.dataset.lights = "on"));
    expect(await readColours(page)).toEqual(colours.dark);
  });
});

test.describe("Text", () => {
  test.use({ reducedMotion: "reduce" });

  test("every text run on the fixture meets WCAG 2.2 AA, measured on the rendered page", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Measured in Chromium");
    await page.goto("/fixtures/tokens");
    const readings = await renderedContrast(page);
    // Nine pairs, nine type samples and their labels, and the swatches' names.
    expect(readings.length).toBeGreaterThanOrEqual(30);
    expect(readings.filter((reading) => reading.blended)).toEqual([]);
    expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
  });

  test("each step of the type scale is its DESIGN.md size at this width, and nothing is under 13 px", async ({ page }) => {
    await page.goto("/fixtures/tokens");
    const width = page.viewportSize()!.width;
    const sizes = await page.evaluate(() =>
      Object.fromEntries([...document.querySelectorAll<HTMLElement>("[data-type]")].map((element) => [element.dataset.type, Number.parseFloat(getComputedStyle(element).fontSize)])),
    );
    const expected = scale(width);
    expect(Object.keys(sizes)).toEqual(Object.keys(expected));
    for (const [step, size] of Object.entries(expected)) expect(sizes[step], step).toBeCloseTo(size, 1);

    const smallest = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      let least = Infinity;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.textContent?.trim()) least = Math.min(least, Number.parseFloat(getComputedStyle(node.parentElement!).fontSize));
      }
      return least;
    });
    expect(smallest).toBeGreaterThanOrEqual(13);
  });

  test("the fixture does not scroll sideways", async ({ page }) => {
    await page.goto("/fixtures/tokens");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

// DESIGN.md: --sun is the lit windows' amber at the end of the page and nothing else, an illustration colour and never an interface colour.
test("--sun is read only by the lit windows", () => {
  const readers: string[] = [];
  for (const file of readdirSync("src/app").filter((name) => name.endsWith(".css"))) {
    let selector = "";
    for (const line of readFileSync(`src/app/${file}`, "utf8").split("\n")) {
      if (line.endsWith("{") && !line.trimStart().startsWith("@")) selector = line.slice(0, -1).trim();
      if (line.includes("var(--sun)")) readers.push(`${file} ${selector}`);
    }
  }
  expect(readers.sort()).toEqual(["calm-ground.css .skyline__lit"]);
});
