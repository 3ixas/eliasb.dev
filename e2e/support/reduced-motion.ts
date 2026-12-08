import { expect, type Locator } from "@playwright/test";

/** Every animation and transition running on `scope` or inside it, by name. */
export const runningIn = (scope: Locator) =>
  scope.evaluate((root) =>
    root
      .getAnimations({ subtree: true })
      .filter((animation) => animation.playState === "running")
      .map((animation) => (animation as CSSAnimation).animationName ?? (animation as CSSTransition).transitionProperty ?? "script"),
  );

/**
 * The reduced-motion end-state check (docs/design/DESIGN.md "Craft bar"): with reduced motion, a scene, object or find
 * shows its end state from the first frame and keeps it. Call it on a page loaded with `reducedMotion: "reduce"`.
 * `read` reads what the end state is made of (opacity, transforms, what is drawn, what is said); it must equal `end`
 * where the page loaded, and again once `scope` is scrolled into view, with nothing running on `scope` either time.
 */
export async function expectEndState<T>(scope: Locator, read: () => Promise<T>, end: T) {
  const page = scope.page();
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), "the page is loaded with reduced motion").toBe(true);
  await expect.poll(read, { message: "the end state where the page loaded" }).toEqual(end);
  await expect.poll(() => runningIn(scope)).toEqual([]);
  await scope.scrollIntoViewIfNeeded();
  await expect.poll(read, { message: "the end state once in view" }).toEqual(end);
  await expect.poll(() => runningIn(scope)).toEqual([]);
}
