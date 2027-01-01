import { expect, test, type Page } from "@playwright/test";
import { homeGlance } from "../src/content/stretch/glance";
import { opening } from "../src/content/stretch/opening";

const headline = opening.headline;

type Sample = { held: string[]; marked: string[] };

declare global {
  interface Window {
    firstFrame?: Sample[];
  }
}

/**
 * Lists every element a visitor would see that is faded or hidden, and every
 * hold mark left on the document. It skips what is meant to be out of sight
 * until asked for: aria-hidden decoration (the mini marks, a row's arrow, London and its windows), hidden,
 * template or closed-dialog content, the pieces of an object below the fold, which is built when it is scrolled to, and a picture's back while it is turned away. A switch, a slider or a radio button is unseen where a drawing of it stands in its place, so it
 * is skipped, and so is what is drawn in a thin ink: a stamp's face, a tag's light and shade. A copy button holds both of
 * its words in one place and shows one.
 * It runs in the page, so it is self-contained.
 */
const findHeld = (): Sample => {
  const describe = (element: Element) => element.tagName.toLowerCase() + (element.className ? `.${String(element.className).split(" ")[0]}` : "");
  const held: string[] = [];
  for (const element of document.querySelectorAll("body *")) {
    if (element.closest("[hidden], dialog, noscript, template, [aria-hidden='true'], [data-under]:not([data-open]) > .under, .lb__ends, .sw__stamps, .sw__own, .sw__face, .copy-button__word, input, [inert]")) continue;
    const style = getComputedStyle(element);
    if (style.display === "none") continue;
    if (element.getAnimations().some(({ playState }) => playState === "paused") && element.getBoundingClientRect().top >= innerHeight) continue;
    if (Number(style.opacity) < 1 || style.visibility === "hidden") held.push(describe(element));
  }
  const marked = [...document.querySelectorAll("[data-entrance], [data-entrance-layer]")].map(describe);
  if (document.documentElement.hasAttribute("data-entering")) marked.push("html[data-entering]");
  return { held, marked };
};

/**
 * Before any page script runs, samples the homepage at DOMContentLoaded and on
 * the next two animation frames. Reading once after load would miss a hold that
 * had already released.
 */
const sampleFirstFrames = (page: Page) =>
  page.addInitScript({
    content: `(() => {
      const find = ${findHeld.toString()};
      const sample = () => (window.firstFrame = window.firstFrame || []).push(find());
      document.addEventListener("DOMContentLoaded", () => {
        sample();
        requestAnimationFrame(() => {
          sample();
          requestAnimationFrame(sample);
        });
      });
    })();`,
  });

const sampled = (page: Page) => expect.poll(() => page.evaluate(() => window.firstFrame?.length ?? 0)).toBe(3);
const flatten = (frames: Sample[]) => frames.flatMap(({ held, marked }) => [...held, ...marked]);

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`The homepage's first frame (motion ${reducedMotion})`, () => {
    test.use({ reducedMotion });

    test("nothing is hidden, faded or held in the first frames of a fresh load", async ({ page }) => {
      await sampleFirstFrames(page);
      await page.goto("/");
      await sampled(page);
      expect(flatten(await page.evaluate(() => window.firstFrame!))).toEqual([]);
    });

    test("nothing is held once the page has hydrated either", async ({ page }) => {
      await page.goto("/");
      // London's time is said only once the browser's own clock has been read, which is when the page has hydrated.
      await expect(page.locator(".site-foot__time")).toHaveText(/^It’s \d\d:\d\d here in London$/);
      expect(flatten([await page.evaluate(findHeld)])).toEqual([]);
    });

    test("the real h1 is complete and visible as soon as the document commits", async ({ page }) => {
      await page.goto("/", { waitUntil: "commit" });
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toBeVisible();
      await expect(heading).toHaveAccessibleName(headline);
    });

    test("a reload is as complete as the first load", async ({ page }) => {
      await page.goto("/");
      await sampleFirstFrames(page);
      await page.reload();
      await sampled(page);
      expect(flatten(await page.evaluate(() => window.firstFrame!))).toEqual([]);
    });
  });
}

test("the content is in the server HTML, and the document starts unheld", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const text = html.replace(/<[^>]+>/g, "");
  expect(text).toContain(opening.headline);
  expect(text).toContain(homeGlance.support.replaceAll("**", ""));
  expect(html).toContain("Say hello</span></a>");
  expect(html).not.toMatch(/data-entering|data-entrance/);
});

// Without script nothing can hold or release the page, so each poll reads the document as it is; a CSS-only hold would show here.
for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`with JavaScript blocked (motion ${reducedMotion})`, () => {
    test.use({ javaScriptEnabled: false, reducedMotion });

    test("the page is complete and nothing is faded", async ({ page }) => {
      await page.goto("/", { waitUntil: "commit" });
      await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(headline);
      await expect.poll(async () => flatten([await page.evaluate(findHeld)])).toEqual([]);
    });
  });
}

// React sends a large Suspense boundary at the foot of the page for its script to move into place, and its fallback where it
// stands. The objects' boundaries must not be of that kind (parts/deferred.tsx), or every object is sent twice.
for (const path of ["/", "/things-i-make", "/things-i-make/threshold", "/work/bnp-paribas"]) {
  test(`${path} sends each object once, where it stands`, async ({ request }) => {
    expect(await (await request.get(path)).text()).not.toMatch(/<div hidden="" id="S:|<div hidden id="S:/);
  });
}
