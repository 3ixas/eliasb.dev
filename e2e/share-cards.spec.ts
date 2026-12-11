import { expect, test, type Page } from "@playwright/test";
import { sharePage } from "../src/content/share";
import { projects } from "../src/content/projects";
import { caseStudySlugs } from "../src/content/stretch/case-studies";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories";
import { sayHello } from "../src/content/stretch/site-copy";
import { contrastRatio } from "../src/content/stretch/story";

/*
 * Share cards and favicon (docs/design/DESIGN.md "Share cards and favicon"; Take D 12, from
 * docs/review/2026-12-07-endings/final/cards/): eight 1200 × 630 PNGs. The homepage's headline sits at the left with the
 * BNP Paribas pass hanging at the right; the seven inner cards carry one large object at the left and their words in a
 * column from x 600. Every card keeps its ink at 4.5:1 on the ground it is drawn on. Then the Newsreader "E" favicon and
 * the Copy button's fallback.
 */

const pngSize = (bytes: Buffer) => ({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });
const panelOf = (slug: string) => projects.find((project) => project.slug === slug)!.panel!;

type Card = { path: string; field: string; ink: string; quiet?: string };
const home: Card = { path: "/opengraph-image", field: sharePage.field, ink: sharePage.ink };
const inner: Card[] = [
  ...roleStorySlugs.map((slug) => ({ path: `/work/${slug}/opengraph-image`, ...roleStories[slug].panel })),
  ...caseStudySlugs.map((slug) => ({ path: `/things-i-make/${slug}/opengraph-image`, ...panelOf(slug) })),
  { path: "/things-i-make/opengraph-image", field: sharePage.field, ink: sharePage.ink, quiet: sharePage.quiet },
];

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const hex = (colour: number[]) => `#${colour.map((value) => value.toString(16).padStart(2, "0")).join("")}`;

/** A box of the card, read on a grid: [x0, y0, x1, y1, step]. */
type Box = [number, number, number, number, number];
type Reading = { count: number; differing: number; inkiest: number[]; grounds: number[][] };

/**
 * Opens a card and reads boxes of it: how many grid points differ from the field (by more than `tolerance` in any
 * channel), the point most unlike the field (a glyph's core), and every point's colour, for the ground beside the words.
 */
async function read(page: Page, path: string, field: string, boxes: Box[], tolerance = 14): Promise<Reading[]> {
  await page.goto(path);
  return page.locator("img").evaluate(
    async (image: HTMLImageElement, { boxes, field, tolerance }) => {
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const at = (x: number, y: number) => [...data.slice((y * canvas.width + x) * 4, (y * canvas.width + x) * 4 + 3)];
      const distance = (colour: number[]) => Math.max(...colour.map((value, index) => Math.abs(value - field[index])));
      return boxes.map(([x0, y0, x1, y1, step]) => {
        const reading = { count: 0, differing: 0, inkiest: field, grounds: [] as number[][] };
        for (let x = x0; x <= x1; x += step) {
          for (let y = y0; y <= y1; y += step) {
            const colour = at(x, y);
            reading.count += 1;
            if (distance(colour) > tolerance) reading.differing += 1;
            if (distance(colour) > distance(reading.inkiest)) reading.inkiest = colour;
            reading.grounds.push(colour);
          }
        }
        return reading;
      });
    },
    { boxes, field: rgb(field), tolerance },
  );
}

/** The ink as drawn is the declared ink, and it holds 4.5:1 on every point of ground read beside the words. */
function expectInk(drawn: number[], ink: string, grounds: number[][]) {
  drawn.forEach((value, index) => expect(Math.abs(value - rgb(ink)[index])).toBeLessThanOrEqual(10));
  const worst = Math.min(...grounds.map((ground) => contrastRatio(hex(drawn), hex(ground))));
  expect(worst).toBeGreaterThanOrEqual(4.5);
}

test.describe("Share cards", () => {
  for (const { path } of [home, ...inner]) {
    test(`${path} is one 1200 × 630 PNG`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      expect(pngSize(await response.body())).toEqual({ width: 1200, height: 630 });
    });
  }

  test("/opengraph-image sets the headline at the left and hangs the one BNP Paribas pass at the right", async ({ page }) => {
    const [headline, ground, pass, lanyard, band] = await read(page, home.path, home.field, [
      [80, 70, 620, 220, 2],
      // Under the headline, above "ELIAS BENNETT", and the left margin beside it.
      [80, 250, 560, 500, 10],
      [680, 120, 1120, 520, 16],
      [0, 8, 1199, 8, 2],
      [840, 240, 1120, 360, 8],
    ]);
    expectInk(headline.inkiest, home.ink, ground.grounds);
    expect(ground.differing).toBe(0);
    expect(pass.differing).toBeGreaterThan(80);
    // One lanyard at the top edge, right of the headline: a single pass, not the retired cluster.
    expect(lanyard.differing).toBeGreaterThan(0);
    expect(lanyard.differing).toBeLessThanOrEqual(40);
    // The pass's band is BNP Paribas's emerald.
    expect(band.grounds.filter(([r, g, b]) => g > 110 && g > r + 60 && g > b + 20).length).toBeGreaterThan(40);
  });

  for (const { path, field, ink, quiet } of inner) {
    test(`${path} is drawn on ${field} with its object at the left and its words at 4.5:1 in the column`, async ({ page }) => {
      const [corner, object, gap, words, beside, margin, foot, line] = await read(page, path, field, [
        [1190, 10, 1190, 10, 1],
        [40, 120, 560, 520, 16],
        // Between "ELIAS BENNETT" and the name: nothing of the object reaches the words' column.
        [620, 100, 1150, 230, 10],
        [600, 300, 1150, 570, 2],
        // The ground beside the words: the gutter left of the column and the right margin, at the words' height.
        [586, 300, 596, 570, 5],
        [1160, 300, 1190, 570, 5],
        // The foot and right margins stay clear: nothing reaches within 40 px of either edge on the words' side.
        [760, 595, 1190, 625, 5],
        [600, 500, 1000, 560, 2],
      ]);
      expect(corner.grounds[0]).toEqual(rgb(field));
      expect(object.differing).toBeGreaterThan(80);
      expect(gap.differing).toBe(0);
      expect(margin.differing).toBe(0);
      expect(foot.differing).toBe(0);
      const grounds = [...beside.grounds, ...margin.grounds, ...gap.grounds];
      expectInk(words.inkiest, ink, grounds);
      // Things I make's second line is a quieter ink, and holds 4.5:1 too.
      if (quiet) expectInk(line.inkiest, quiet, grounds);
    });
  }

  // Each page names its card: the homepage's (the Résumé takes it too), or its own.
  const shares = [
    ["/", "/opengraph-image"],
    ["/resume", "/opengraph-image"],
    ["/things-i-make", "/things-i-make/opengraph-image"],
    ...roleStorySlugs.map((slug) => [`/work/${slug}`, `/work/${slug}/opengraph-image`]),
    ...caseStudySlugs.map((slug) => [`/things-i-make/${slug}`, `/things-i-make/${slug}/opengraph-image`]),
  ];
  for (const [path, card] of shares) {
    // The query is Next's cache hash, so a changed card is fetched again.
    const hashed = new RegExp(`^https?://[^/]+${card}\\?.`);
    test(`${path} shares with ${card}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", hashed);
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", hashed);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    });
  }

  test("/things-i-make names its card Things I make · Elias Bennett", async ({ page }) => {
    await page.goto("/things-i-make");
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", "Things I make · Elias Bennett");
  });
});

test.describe("Favicon", () => {
  test("serves the Newsreader E SVG (with dark variant), 32 px PNG fallback and 180 px Apple touch icon", async ({ page, request }) => {
    await page.goto("/");

    const svgHref = await page.locator('link[rel="icon"][type="image/svg+xml"]').first().getAttribute("href");
    expect(svgHref).toMatch(/^\/icon\.svg/);
    const svgResponse = await request.get(svgHref!);
    expect(svgResponse.status()).toBe(200);
    const svg = await svgResponse.text();
    expect(svg).toContain("prefers-color-scheme: dark");
    expect(svg).toContain("#2443d6");
    expect(svg).toContain("#8c9eff");

    const pngHref = await page.locator('link[rel="icon"][type="image/png"]').first().getAttribute("href");
    expect(pngHref).toBeTruthy();
    const pngResponse = await request.get(pngHref!);
    expect(pngResponse.status()).toBe(200);
    expect(pngResponse.headers()["content-type"]).toBe("image/png");
    expect(pngSize(await pngResponse.body())).toEqual({ width: 32, height: 32 });

    const appleHref = await page.locator('link[rel="apple-touch-icon"]').first().getAttribute("href");
    expect(appleHref).toBeTruthy();
    const appleResponse = await request.get(appleHref!);
    expect(appleResponse.status()).toBe(200);
    expect(appleResponse.headers()["content-type"]).toBe("image/png");
    expect(pngSize(await appleResponse.body())).toEqual({ width: 180, height: 180 });
  });
});

test.describe("Copy, when the clipboard refuses", () => {
  test("selects the address and says nothing new", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("refused")) }, configurable: true });
    });
    await page.goto("/");
    // The Copy button answers once it has hydrated (the homepage has no quiet column to wait on since #416).
    await page.waitForFunction(() => {
      const button = document.querySelector(".copy-button");
      return !!button && Object.keys(button).some((key) => key.startsWith("__reactProps$"));
    });
    const copy = page.locator(".copy-button");
    const label = `${sayHello.copy} ${sayHello.copySrSuffix}`;
    const address = (await page.locator("#say-hello-email").textContent())!.trim();
    await copy.click();
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString().trim())).toBe(address);
    await expect(copy).toHaveAccessibleName(label);
    await expect(copy).not.toHaveAttribute("data-copied", "");
  });
});
