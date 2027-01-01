import { expect, test, type Locator, type Page } from "@playwright/test";
import { withoutScene } from "./support/scene";

// Motion on the finished page: hover that only moves things where there is a hover. (How I work's pen, which drew with the scroll, retired in #414.)
test.describe("Hover that needs a hover", () => {
  test.use({ reducedMotion: "no-preference", hasTouch: true, isMobile: true, viewport: { width: 1200, height: 900 } });

  test("an archive scene's object does not lift on a device with no hover", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Touch emulation, Chromium");
    await page.goto("/things-i-make");
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    const object = page.locator("#risk-event-tracker .sc-obj");
    const drawing = object.locator("svg");
    await object.scrollIntoViewIfNeeded();
    const resting = await drawing.evaluate((element) => getComputedStyle(element).transform);
    await object.hover();
    await page.waitForTimeout(700);
    expect(await drawing.evaluate((element) => getComputedStyle(element).transform)).toBe(resting);
  });
});

// A Role story's pass is the shared staff pass since #417: its hover lean is opening.spec's, on the same part.

/** Every animation playing on its own: on screen right now, or anywhere with `everywhere`. */
const selfRunning = (page: Page, everywhere = false) =>
  page.evaluate((everywhere) => {
    const onScreen = (target: Element) => {
      const { top, bottom } = target.getBoundingClientRect();
      return bottom > 0 && top < innerHeight;
    };
    return document
      .getAnimations()
      .filter((animation) => !(animation instanceof CSSTransition) && animation.timeline instanceof DocumentTimeline && animation.playState === "running")
      .flatMap((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return target && (everywhere || onScreen(target)) ? [(animation as CSSAnimation).animationName ?? "script"] : [];
      });
  }, everywhere);

test.describe("Nothing runs on its own", () => {
  test.use({ reducedMotion: "no-preference" });
  // The 3D passes are not a self-running motion (they swing once and sleep), and where the browser draws in software, as
  // CI's does, the scene times one frame and keeps the printed passes, a pause that would shift the others' timing.
  test.beforeEach(({ page }) => withoutScene(page));

  test("once the pass has settled, a scroll down the homepage finds nothing moving by itself", async ({ page }) => {
    // The pass samples every 240 px, so it takes as long as the homepage is tall.
    test.setTimeout(90_000);
    await page.goto("/");
    // The arrival (the pass swings) plays once on every load, from when the page knows it will hang the printed
    // pass; what the scroll looks for is what keeps running after it.
    await expect(page.locator(".opening__rail")).toHaveAttribute("data-lanyard", "failed");
    await expect.poll(() => page.locator(".opening .pass").evaluate((pass) => pass.getAnimations().length)).toBe(0);
    await expect.poll(() => selfRunning(page)).toEqual([]);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    for (let y = 0; ; y += 240) {
      await page.evaluate((to) => scrollTo(0, to), y);
      for (let sample = 0; sample < 4; sample++) {
        await page.waitForTimeout(60);
        expect(await selfRunning(page), `at scroll ${y}px`).toEqual([]);
      }
      if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) break;
    }
  });

  test("with reduced motion, nothing moves at all", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => selfRunning(page, true)).toEqual([]);
  });
});

// Threshold's working link (Take D 8): a choice rewrites the link at once, the changed part on a wash of Threshold's
// colour; with reduced motion it simply changes.
test.describe("Threshold's link rewrites itself", () => {
  const changedPart = (page: Page) => page.locator("#threshold-link .tlink__part[data-new]");
  const animations = (page: Page) =>
    changedPart(page).evaluate((part) =>
      part
        .getAnimations()
        .map((animation) => `${(animation as CSSAnimation).animationName} ${animation.effect?.getComputedTiming().duration}`)
        .sort(),
    );
  const choosePlace = async (page: Page) => {
    await page.goto("/things-i-make/threshold");
    const link = page.locator("#threshold-link");
    await link.scrollIntoViewIfNeeded();
    await expect(link.locator(".tlink[data-live]")).toHaveCount(1);
    await link.getByLabel("Place", { exact: true }).selectOption("studio");
    await expect(changedPart(page)).toHaveText("studio");
  };

  test("with motion, the changed part arrives on a wash that fades over 1.2 s", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await choosePlace(page);
    await expect.poll(() => animations(page)).toEqual(["case-wash 1200"]);
  });

  test("with reduced motion, the link changes and nothing moves", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await choosePlace(page);
    expect(await animations(page)).toEqual([]);
  });
});

// Panel to page (#472, #493, smooth climb): the old page yields gently while the new page settles in over 280 ms
// total (< 300 ms) on --out, the header stays anchored without doubling, the clicked employer or project title
// carries across in 240 ms, input passes through, and reduced motion or browsers without View Transitions change at once.
test.describe("Panel to page title transitions", () => {
  type GroupFrame = { x: number; y: number; w: number; h: number };
  type RootAnim = { pseudo: string; duration: number; delay: number; easing: string; name: string };
  type RouteTransitionSample = {
    groups: { pseudo: string; duration: number; easing: string; newObjectFit: string }[];
    animatedPseudos: string[];
    rootAnims: RootAnim[];
    pageGroupOpacity: string;
    headerAnimated: boolean;
    overlayPointerEvents: string;
    start: GroupFrame | null;
    mid: GroupFrame | null;
    end: GroupFrame | null;
  };

  /** Waits until React has attached its event handlers to an interactive element before triggering a transition. */
  async function waitForHydration(page: Page, selector: string) {
    await expect
      .poll(() =>
        page.locator(selector).first().evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$"))),
      )
      .toBe(true);
  }

  /**
   * Waits until `link` holds still, with its title and itself on screen. A click on a moving link is retried at other scroll positions, one of which puts the title off
   * screen, where it takes no part in the transition (#553).
   */
  async function waitForArrival(link: Locator) {
    await expect
      .poll(() =>
        link.evaluate(async (element) => {
          const title = element.closest(".plate")?.querySelector(".plate__name");
          const inView = ({ top, bottom }: DOMRect) => bottom > 0 && top < innerHeight;
          if (!title || !inView(title.getBoundingClientRect()) || !inView(element.getBoundingClientRect())) return false;
          const { top } = element.getBoundingClientRect();
          await new Promise((done) => setTimeout(done, 200));
          return Math.abs(element.getBoundingClientRect().top - top) < 0.5;
        }),
      )
      .toBe(true);
  }

  /**
   * Intercepts the next `document.startViewTransition` call, pauses the shared title group once ready,
   * seeks to 0%, 25% and 100%, and skips the transition so the spec proves the morph and calm root handoff without waiting it out.
   */
  async function sampleRouteTransition(page: Page, action: () => Promise<unknown>, expectedUrl: RegExp): Promise<RouteTransitionSample> {
    const sample = page.evaluate(
      () =>
        new Promise<RouteTransitionSample>((resolve, reject) => {
          const original = document.startViewTransition.bind(document);
          const timer = window.setTimeout(() => {
            document.startViewTransition = original;
            reject(new Error("document.startViewTransition was not called within 15000ms"));
          }, 15000);
          document.startViewTransition = function (arg: Parameters<Document["startViewTransition"]>[0]) {
            window.clearTimeout(timer);
            document.startViewTransition = original;
            const vt = original(arg);
            vt.ready
              .then(() => {
                const vtAnims = document.getAnimations().filter((animation) => {
                  const pe = (animation.effect as KeyframeEffect | null)?.pseudoElement;
                  return Boolean(pe && pe.startsWith("::view-transition"));
                });
                const animatedPseudos = vtAnims
                  .filter((animation) => (Number(animation.effect!.getComputedTiming().duration) || 0) > 0)
                  .map((animation) => (animation.effect as KeyframeEffect).pseudoElement!);
                const rootAnims: RootAnim[] = vtAnims
                  .filter((animation) => {
                    const pe = (animation.effect as KeyframeEffect).pseudoElement!;
                    return (pe === "::view-transition-old(route-page)" || pe === "::view-transition-new(route-page)") && (Number(animation.effect!.getComputedTiming().duration) || 0) > 0;
                  })
                  .map((animation) => {
                    const pseudo = (animation.effect as KeyframeEffect).pseudoElement!;
                    const timing = animation.effect!.getComputedTiming();
                    const style = getComputedStyle(document.documentElement, pseudo);
                    return {
                      pseudo,
                      duration: Number(timing.duration) || 0,
                      delay: Number(timing.delay) || 0,
                      easing: style.animationTimingFunction,
                      name: (animation as CSSAnimation).animationName ?? "",
                    };
                  });
                const pageGroupOpacity = getComputedStyle(document.documentElement, "::view-transition-group(route-page)").opacity;
                const headerAnimated = animatedPseudos.some((pe) => pe.includes("(site-header)"));
                const overlayPointerEvents = getComputedStyle(document.documentElement, "::view-transition").pointerEvents;
                const groupAnims = vtAnims.filter((animation) => {
                  const pe = (animation.effect as KeyframeEffect).pseudoElement!;
                  return pe.startsWith("::view-transition-group(") && pe !== "::view-transition-group(root)" && pe !== "::view-transition-group(route-page)" && pe !== "::view-transition-group(site-header)";
                });
                const groups = groupAnims.map((animation) => {
                  const pseudo = (animation.effect as KeyframeEffect).pseudoElement!;
                  const newPseudo = pseudo.replace("::view-transition-group(", "::view-transition-new(");
                  const duration = Number(animation.effect!.getComputedTiming().duration) || 0;
                  const easing = getComputedStyle(document.documentElement, pseudo).animationTimingFunction;
                  const newObjectFit = getComputedStyle(document.documentElement, newPseudo).objectFit;
                  return { pseudo, duration, easing, newObjectFit };
                });

                let start: GroupFrame | null = null;
                let mid: GroupFrame | null = null;
                let end: GroupFrame | null = null;
                if (groupAnims.length === 1 && groups[0].duration > 0) {
                  const group = groupAnims[0];
                  const { pseudo, duration } = groups[0];
                  const readAt = (time: number): GroupFrame => {
                    group.pause();
                    group.currentTime = time;
                    const style = getComputedStyle(document.documentElement, pseudo);
                    const matrix = new DOMMatrix(style.transform);
                    return { x: matrix.m41, y: matrix.m42, w: parseFloat(style.width), h: parseFloat(style.height) };
                  };
                  start = readAt(0);
                  mid = readAt(duration * 0.25);
                  end = readAt(duration);
                  group.finish();
                }

                vt.skipTransition();
                resolve({ groups, animatedPseudos, rootAnims, pageGroupOpacity, headerAnimated, overlayPointerEvents, start, mid, end });
              })
              .catch((error) => {
                vt.skipTransition();
                reject(error);
              });
            return vt;
          };
        }),
    );

    // Prevent an unhandled rejection if the timeout fires while `action()` is still running.
    sample.catch(() => {});
    await action();
    await expect(page).toHaveURL(expectedUrl, { timeout: 15000 });
    return sample;
  }

  function expectSingleTitleMorph(sample: RouteTransitionSample, expectedName: string, expectedObjectFit: "fill" | "none" = "fill") {
    // Calm page handoff: old page yields (140 ms), new page arrives (240 ms after 40 ms = 280 ms total) on --out.
    expect(sample.overlayPointerEvents).toBe("none");
    expect(sample.pageGroupOpacity).toBe("1");
    expect(sample.headerAnimated).toBe(false);
    const oldRoot = sample.rootAnims.find((a) => a.pseudo === "::view-transition-old(route-page)");
    const newRoot = sample.rootAnims.find((a) => a.pseudo === "::view-transition-new(route-page)");
    expect(oldRoot).toMatchObject({ name: "route-leave", duration: 140, delay: 0, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    expect(newRoot).toMatchObject({ name: "route-arrive", duration: 240, delay: 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    expect(newRoot!.duration + newRoot!.delay).toBeLessThanOrEqual(300);

    expect(sample.groups).toHaveLength(1);
    expect(sample.groups[0].pseudo).toBe(`::view-transition-group(${expectedName})`);
    expect(sample.groups[0].duration).toBe(240);
    expect(sample.groups[0].easing).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
    expect(sample.groups[0].newObjectFit).toBe(expectedObjectFit);
    expect(sample.start).not.toBeNull();
    expect(sample.mid).not.toBeNull();
    expect(sample.end).not.toBeNull();
    const distStartEnd = Math.hypot(
      sample.end!.x - sample.start!.x,
      sample.end!.y - sample.start!.y,
      sample.end!.w - sample.start!.w,
    );
    const distStartMid = Math.hypot(
      sample.mid!.x - sample.start!.x,
      sample.mid!.y - sample.start!.y,
      sample.mid!.w - sample.start!.w,
    );
    expect(distStartEnd).toBeGreaterThan(4);
    expect(distStartMid).toBeGreaterThan(0);
    expect(distStartMid).toBeLessThan(distStartEnd);
  }

  test("a Things I make picture and next-project panel morph only the clicked title", async ({ page }) => {
    await withoutScene(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    await page.evaluate(() => document.fonts.ready);
    // The words, not the whole picture: on a phone the plate is taller than the screen.
    await page.locator("#threshold .plate__text").evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    const thresholdLink = page.locator("#threshold .plate__link");
    await waitForHydration(page, "#threshold .plate__link");
    await waitForArrival(thresholdLink);

    const forward = await sampleRouteTransition(page, () => thresholdLink.click(), /\/things-i-make\/threshold$/);
    expectSingleTitleMorph(forward, "route-title-project-threshold");

    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const nextPanel = page.locator(".next-panel");
    await nextPanel.scrollIntoViewIfNeeded();
    await waitForHydration(page, ".next-panel");
    const toNext = await sampleRouteTransition(page, () => nextPanel.click(), /\/things-i-make\/argus-risk$/);
    expectSingleTitleMorph(toNext, "route-title-project-argus-risk");
  });

  test("archive picture to case study and back link carry only the project title with no next-panel ghost", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/things-i-make");
    const flowtimePanel = page.locator("#flowtime .plate__link");
    await flowtimePanel.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await waitForHydration(page, "#flowtime .plate__link");
    await waitForArrival(flowtimePanel);

    const forward = await sampleRouteTransition(page, () => flowtimePanel.click(), /\/things-i-make\/flowtime$/);
    expectSingleTitleMorph(forward, "route-title-project-flowtime");

    // Threshold sits first on /things-i-make, so its title lands in view and morphs home, with no ghost.
    await page.goto("/things-i-make/threshold");
    const backLink = page.locator(".story-back").first();
    await expect(backLink).toBeVisible();
    await waitForHydration(page, ".story-back");
    const back = await sampleRouteTransition(page, () => backLink.click(), /\/things-i-make$/);
    expectSingleTitleMorph(back, "route-title-project-threshold");
  });

  test("Work picture, next-role panel (including Optegra) and back link carry only the employer title", async ({ page }) => {
    await withoutScene(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    await page.evaluate(() => document.fonts.ready);

    // Center Joveen so both its visible title (.plate__name) and story link stay on-screen.
    // The words, not the whole picture: on a phone the plate is taller than the screen.
    await page.locator("#joveen .plate__text").evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await waitForHydration(page, "#joveen .plate__link");
    await waitForArrival(page.locator("#joveen .plate__link"));

    const toJoveen = await sampleRouteTransition(page, () => page.locator("#joveen .plate__link").click(), /\/work\/joveen$/);
    expectSingleTitleMorph(toJoveen, "route-title-employer-joveen");

    const nextOptegra = page.locator(".next-panel");
    await nextOptegra.scrollIntoViewIfNeeded();
    await waitForHydration(page, ".next-panel");
    const toOptegra = await sampleRouteTransition(page, () => nextOptegra.click(), /\/work\/optegra$/);
    expectSingleTitleMorph(toOptegra, "route-title-employer-optegra", "none");

    // Navigate from BNP Paribas back to /#work: BNP is the first Work picture, so its title is in view at every width.
    await page.goto("/work/bnp-paribas");
    await waitForHydration(page, ".story-back");
    const backToWork = await sampleRouteTransition(page, () => page.locator(".story-back").first().click(), /\/#work$/);
    expectSingleTitleMorph(backToWork, "route-title-employer-bnp-paribas");
  });

  test("browser Back preserves scroll restoration and keyboard navigation with transitions active", async ({ page }, testInfo) => {
    await withoutScene(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");

    const thresholdPanel = page.locator("#threshold .plate__link");
    await thresholdPanel.scrollIntoViewIfNeeded();
    await waitForHydration(page, "#threshold .plate__link");
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(200);

    // Navigate from the keyboard with real transitions playing and verify focus stays usable on the destination.
    await thresholdPanel.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
    await expect(page.getByRole("heading", { level: 1, name: "Threshold" })).toBeVisible();
    await page.keyboard.press(testInfo.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab");
    const focusedOnDestination = await page.evaluate(() => {
      const el = document.activeElement;
      return Boolean(el && el !== document.body && el !== document.documentElement);
    });
    expect(focusedOnDestination).toBe(true);

    // React 19.3 intentionally flushes synchronous popstate restorations without startViewTransition
    // (avoiding double-animation with native swipe-back gestures); verify browser Back still returns cleanly
    // and restores the homepage's scroll position.
    await page.evaluate(() => {
      const seen = new Set<number>();
      Object.assign(window, { seen, drawn: -1 });
      document.addEventListener("scroll", () => {
        seen.add(Math.round(scrollY));
        requestAnimationFrame(() => {
          const back = window as unknown as { drawn: number };
          if (back.drawn < 0) back.drawn = document.querySelector("#threshold .gj--front")?.childElementCount ?? 0;
        });
      });
    });
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => page.evaluate((before) => Math.abs(window.scrollY - before), scrollBefore)).toBeLessThan(120);
    // It is there at once: gliding down from the top would pass, and build, every object on the way.
    expect(await page.evaluate(() => (window as unknown as { seen: Set<number> }).seen.size)).toBeLessThan(4);
    // So is the object standing there: drawn in the frame that puts the page back, not seen arriving after it.
    expect(await page.evaluate(() => (window as unknown as { drawn: number }).drawn)).toBeGreaterThan(0);

    // Also verify browser Back after a NextPanel hop (Joveen -> Optegra -> Back to Joveen).
    await page.goto("/work/joveen");
    const nextOptegra = page.locator(".next-panel");
    await nextOptegra.scrollIntoViewIfNeeded();
    await waitForHydration(page, ".next-panel");
    await nextOptegra.click();
    await expect(page).toHaveURL(/\/work\/optegra$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/work\/joveen$/);
    await expect(page.getByRole("heading", { level: 1, name: "Joveen" })).toBeVisible();
  });

  test("with reduced motion, no view-transition animation plays", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/things-i-make");
    const flowtimePanel = page.locator("#flowtime .plate__link");
    await flowtimePanel.scrollIntoViewIfNeeded();
    await waitForHydration(page, "#flowtime .plate__link");

    const sample = await sampleRouteTransition(page, () => flowtimePanel.click(), /\/things-i-make\/flowtime$/);
    expect(sample.animatedPseudos).toEqual([]);
    await expect(page.getByRole("heading", { level: 1, name: "Flowtime" })).toBeVisible();
  });

  test("without startViewTransition support, forward, back link and browser Back still navigate cleanly", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(Document.prototype, "startViewTransition", { value: undefined, configurable: true, writable: true });
    });

    await page.goto("/things-i-make");
    await page.locator("#threshold .plate__link").click();
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
    await expect(page.getByRole("heading", { level: 1, name: "Threshold" })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/things-i-make$/);
    await expect(page.getByRole("heading", { level: 1, name: "Things I make" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  /** From Things I make to Threshold, with the page's transition held open part way until something skips it. */
  async function heldOnTheWay(page: Page) {
    await page.goto("/things-i-make");
    await waitForHydration(page, "#threshold .plate__link");
    await page.evaluate(() => {
      const start = document.startViewTransition.bind(document);
      const held = Object.assign(window, { held: false });
      document.startViewTransition = (arg: Parameters<Document["startViewTransition"]>[0]) => {
        const transition = start(arg);
        void transition.ready.then(() => {
          for (const animation of document.getAnimations())
            if ((animation.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition")) animation.pause();
          held.held = true;
        });
        void transition.finished.then(() => (held.held = false));
        return transition;
      };
    });
    await page.locator("#threshold .plate__link").click();
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
    await expect.poll(() => isHeld(page)).toBe(true);
  }
  const isHeld = (page: Page) => page.evaluate(() => (window as unknown as { held: boolean }).held);

  test("scrolling and clicking another link both work while a route transition is playing", async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await heldOnTheWay(page);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect(await isHeld(page)).toBe(true);

    await heldOnTheWay(page);
    const back = (await page.locator(".story-back").first().boundingBox())!;
    const middle = [back.x + back.width / 2, back.y + back.height / 2] as const;
    await page.mouse.click(...middle);
    await expect(page).toHaveURL(/\/things-i-make$/, { timeout: 10000 });

    // With its key held, it opens a tab and this page stays.
    await heldOnTheWay(page);
    const opened = context.waitForEvent("page");
    await page.keyboard.down("ControlOrMeta");
    await page.mouse.click(...middle);
    await page.keyboard.up("ControlOrMeta");
    await expect(await opened).toHaveURL(/\/things-i-make$/);
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
  });

  test("a back whose code is still coming is turned to once it is drawn, never shown empty", async ({ page }) => {
    await page.goto("/work/joveen");
    await waitForHydration(page, "header a[href='/']");
    // The script that draws the notebook's back waits.
    let letGo = () => {};
    const gate = new Promise<void>((open) => (letGo = open));
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      const response = await route.fetch();
      if (/"tj tj--back"/.test(await response.text())) await gate;
      await route.fulfill({ response });
    });
    await page.locator("header a[href='/']").first().click();
    await expect(page).toHaveURL(/\/$/);
    const handle = page.locator("#threshold .handle").first();
    await handle.press("Enter");
    await expect(page.locator("#threshold .tj--back")).toHaveCount(0);
    await expect(handle).toHaveAttribute("aria-expanded", "false");
    letGo();
    await expect(page.locator("#threshold .tj--back")).toHaveCount(1);
    await expect(handle).toHaveAttribute("aria-expanded", "true");
    // Other scripts may still be on their way: a fetch cut off by the test's end fails the whole run.
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });

  test("an object still to be drawn after a click through is there for print, and its back for a turn", async ({ page }) => {
    await page.goto("/things-i-make/threshold");
    await waitForHydration(page, ".story-back");
    // Nothing gets a quiet moment or a turn of its own, so whatever appears was asked for.
    await page.evaluate(() => {
      window.requestIdleCallback = () => 0;
      window.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    });
    await page.locator(".story-back").first().click();
    await expect(page).toHaveURL(/\/things-i-make$/);
    const back = page.locator("#threshold .tj--back");
    const handle = page.locator("#threshold .handle").first();
    await expect(handle).toBeVisible();
    await expect(back).toHaveCount(0);
    await handle.focus();
    await expect(back).toHaveCount(1);

    await page.goBack();
    await page.locator("header a[href='/']").first().click();
    await expect(page).toHaveURL(/\/$/);
    const jar = page.locator("#threshold .gj--front");
    await expect(jar).toBeAttached();
    expect(await jar.evaluate((front) => front.childElementCount)).toBe(0);
    expect(await page.evaluate(() => (window.dispatchEvent(new Event("beforeprint")), document.querySelector("#threshold .gj--front")!.childElementCount))).toBeGreaterThan(0);
  });
});
