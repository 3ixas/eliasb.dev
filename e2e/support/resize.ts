import { expect, type Page } from "@playwright/test";

/**
 * The resize check (docs/design/DESIGN.md "Craft bar"): any layout measured in script gives the same answer on a second
 * call. From `at`, it changes the viewport's height 25 times while scrolling, as a phone's toolbar does, and settles at a
 * height it did not start at. What `measure` reads there must be what a fresh load at that height and scroll reads, so
 * a value measured once, or at a height the page has left, is caught. `measure` reads layout that script measured and
 * wrote (positions, sizes, custom properties, what is marked), not history such as what has already assembled. Every
 * page with script-measured layout runs it, in Chromium and WebKit. `afterChanges` runs on the same page once the
 * changes are done, for what cannot be compared with a fresh load. The viewport is restored afterwards.
 */
export async function expectStableUnderResize<T>(
  page: Page,
  measure: () => Promise<T>,
  { at = 0, changes = 25, afterChanges }: { at?: number; changes?: number; afterChanges?: () => Promise<void> } = {},
) {
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("The resize check needs a fixed viewport");
  const settle = () => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const scrollTo = async (y: number) => {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
    await settle();
  };
  /** `measure`, once two readings in a row agree. */
  const settled = async () => {
    let last: string | undefined;
    await expect
      .poll(async () => {
        const reading = JSON.stringify(await measure());
        const same = reading === last;
        last = reading;
        return same;
      })
      .toBe(true);
    return JSON.parse(last!) as T;
  };

  try {
    await scrollTo(at);
    // A phone's toolbar: the height swings by up to 120 px while the page moves up and down by up to 300 px.
    for (let change = 1; change <= changes; change += 1) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height - ((change * 37) % 121) });
      await scrollTo(Math.max(0, at + (((change * 113) % 601) - 300)));
    }
    const final = { width: viewport.width, height: viewport.height - 80 };
    await page.setViewportSize(final);
    await scrollTo(at);
    const live = await settled();
    // A check of its own on the page that went through the changes, before the fresh load; it leaves the page as it was.
    if (afterChanges) {
      await afterChanges();
      await page.setViewportSize(final);
      await scrollTo(at);
    }

    await page.reload();
    await scrollTo(at);
    await expect.poll(measure, { message: `after ${changes} height changes, what script measured at ${final.height} px tall, against a fresh load` }).toEqual(live);
  } finally {
    await page.setViewportSize(viewport);
  }
}
