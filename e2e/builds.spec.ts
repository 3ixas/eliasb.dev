import { expect, test, type Page } from "@playwright/test";

// The drawings that are built from the table in object-builds.ts: each comes together once, from pieces that can be seen
// on their way, and is left as plain markup with nothing running. The crafted objects' own builds are work.spec.ts's.
test.use({ reducedMotion: "no-preference" });

const pages = {
  "/work/bnp-paribas": [".fs__obj", ".pt__obj", ".tp__obj"],
  "/work/joveen": [".st__obj", ".dw__obj", ".dv__obj"],
  "/work/optegra": [".ps__obj", ".rl__obj", ".sp__obj"],
  "/things-i-make": [".plate__pic--hs", ".plate__pic--ret", ".plate__pic--apl"],
  "/things-i-make/threshold": [".prd-sheet", ".case-obj--rc", ".tlink-folder"],
  "/things-i-make/argus-risk": [".case-obj--tp", ".case-obj--sr"],
  "/things-i-make/flowtime": [".case-obj--tc", ".case-obj--sx"],
};

/** Puts the object's top at a share of the window's height. */
const at = (page: Page, object: string, share: number) =>
  page.locator(object).evaluate((element, share) => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * share, behavior: "instant" }), share);
/** What of the object is still set and not home, and whether any of that can be seen. */
const building = (page: Page, object: string) =>
  page.locator(object).evaluate((element) => {
    const pieces = element.getAnimations({ subtree: true }).filter(({ playState }) => playState === "paused");
    return { left: pieces.length > 0, seen: pieces.some(({ effect }) => Number(getComputedStyle((effect as KeyframeEffect).target!).opacity) > 0.5) };
  });

for (const [path, objects] of Object.entries(pages)) {
  test(`${path} builds each object once, and leaves it whole`, async ({ page }) => {
    test.slow();
    const glide = { timeout: 30_000 };
    await page.goto(path);
    // The page is in one piece: streamed parts stand twice until they are put in place.
    for (const object of objects) await expect(page.locator(object)).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    for (const object of objects) {
      // From below the screen: an object that is jumped to stands whole.
      await at(page, object, 1.2);
      await expect.poll(() => building(page, object), { ...glide, message: `${object}, to come` }).toMatchObject({ left: true });
      await at(page, object, 0.72);
      await expect.poll(() => building(page, object), { ...glide, message: `${object}, on its way` }).toEqual({ left: true, seen: true });
    }
    for (const object of objects) {
      await at(page, object, -0.2);
      await expect(page.locator(object), `${object}, whole`).toHaveAttribute("data-built", "", glide);
      await at(page, object, 0.99);
      await page.waitForTimeout(300);
      expect(await building(page, object), `${object}, scrolled back`).toEqual({ left: false, seen: false });
    }
  });
}
