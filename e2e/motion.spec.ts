import { expect, test, type Locator, type Page } from "@playwright/test";
import { withoutScene } from "./support/scene";

// Motion on the finished page: hover that only moves things where there is a hover. (How I work's pen, which drew with the scroll, retired in #414.)
test.describe("Hover that needs a hover", () => {
  test.use({ reducedMotion: "no-preference", hasTouch: true, isMobile: true, viewport: { width: 1200, height: 900 } });

  test("a project's screenshot does not lift on a device with no hover", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Touch emulation, Chromium");
    await page.goto("/things-i-make");
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);
    const row = page.locator(".archive__grid .project").nth(1);
    const shot = row.locator(".project__shot");
    await row.scrollIntoViewIfNeeded();
    const resting = await shot.evaluate((element) => getComputedStyle(element).transform);
    await row.hover();
    await page.waitForTimeout(700);
    expect(await shot.evaluate((element) => getComputedStyle(element).transform)).toBe(resting);
  });
});

// A Role story's pass is the shared staff pass since #417: its hover lean is opening.spec's, on the same part.

/*
 * What runs on its own (DESIGN.md "Motion"): after the arrival, the only motion that runs by itself is a drifting glow,
 * light behind content (Say hello's ground, the Résumé's desk), each pass taking 19 to 29 s, and it holds still with
 * reduced motion. A glow is marked `data-glow`. Glows are not counted against "one at a time", since they are light
 * behind the page rather than something moving on it.
 */
type SelfRunning = { name: string; glow: boolean; stir: string | null; duration: number };
const GLOW_PASS_MS = [19_000, 29_000] as const;

/** Every animation playing on its own: on screen right now, or anywhere with `everywhere`. */
const selfRunning = (page: Page, everywhere = false) =>
  page.evaluate((everywhere): SelfRunning[] => {
    const onScreen = (target: Element) => {
      const { top, bottom } = target.getBoundingClientRect();
      return bottom > 0 && top < innerHeight;
    };
    return document
      .getAnimations()
      .filter((animation) => !(animation instanceof CSSTransition) && animation.timeline instanceof DocumentTimeline && animation.playState === "running")
      .flatMap((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        if (!target || (!everywhere && !onScreen(target))) return [];
        const duration = Number(animation.effect?.getComputedTiming().duration ?? 0);
        // A glow is light behind content, never on it (DESIGN.md "Motion"): hidden from assistive technology, out of the
        // pointer's way and holding no words. Anything else marked data-glow counts as content.
        const glow = target.closest("[data-glow]");
        const behind = glow !== null && glow.getAttribute("aria-hidden") === "true" && getComputedStyle(glow).pointerEvents === "none" && !glow.textContent?.trim();
        // An object catches the light once and stirs as its picture comes whole (DESIGN.md "Motion"): one motion, by object.
        const object = target.closest(".handle");
        const stir = object ? (object.closest("[id]")?.id ?? "object") : null;
        return [{ name: (animation as CSSAnimation).animationName ?? "script", glow: behind, stir, duration }];
      });
  }, everywhere);

test.describe("One self-running motion on screen at a time", () => {
  test.use({ reducedMotion: "no-preference" });
  // The 3D passes are not a self-running motion (they swing once and sleep), and where the browser draws in software, as
  // CI's does, the scene times one frame and keeps the printed passes, a pause that would shift the others' timing.
  test.beforeEach(({ page }) => withoutScene(page));

  test("a scroll pass down the homepage never has two on screen together", async ({ page }) => {
    // The pass samples every 240 px, so it takes as long as the homepage is tall: 23 to 28 s on WebKit since Take D 6.
    test.setTimeout(60_000);
    await page.goto("/");
    // The arrival reactions (the underline drawing, the greeting's scene) play once on every load and finish by themselves; what the pass looks for is what keeps running.
    await expect.poll(async () => (await selfRunning(page)).filter(({ glow }) => !glow)).toEqual([]);
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const seen: SelfRunning[] = [];
    for (let y = 0; ; y += 240) {
      await page.evaluate((to) => scrollTo(0, to), y);
      for (let sample = 0; sample < 4; sample++) {
        await page.waitForTimeout(60);
        const running = await selfRunning(page);
        seen.push(...running);
        const moving = running.filter(({ glow }) => !glow).map(({ name, stir }) => stir ?? name);
        expect(new Set(moving).size, `at scroll ${y}px: ${moving.join(", ")}`).toBeLessThanOrEqual(1);
      }
      if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) break;
    }
    // Once arrived, nothing but a glow runs on its own, and a glow drifts slowly: 19 to 29 s a pass. An object's stir plays
    // once as its picture comes whole, and is quick.
    expect(seen.filter(({ glow, stir }) => !glow && !stir).map(({ name }) => name)).toEqual([]);
    for (const { name, duration } of seen.filter(({ stir }) => stir)) expect(duration, name).toBeLessThanOrEqual(1200);
    for (const { name, duration } of seen.filter(({ glow }) => glow)) {
      expect(duration, `the glow ${name}`).toBeGreaterThanOrEqual(GLOW_PASS_MS[0]);
      expect(duration, `the glow ${name}`).toBeLessThanOrEqual(GLOW_PASS_MS[1]);
    }
  });

  test("with reduced motion, nothing runs on its own, the glows included", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => selfRunning(page, true)).toEqual([]);
  });
});

// Threshold's working link (#462): a choice rewrites the link at once, the changed part arriving in 200 ms on a wash of
// Threshold's colour; with reduced motion it simply changes.
test.describe("Threshold's link rewrites itself", () => {
  const changedPart = (page: Page) => page.locator("section#how-its-built .tlink__part[data-new]");
  const animations = (page: Page) =>
    changedPart(page).evaluate((part) =>
      part
        .getAnimations()
        .map((animation) => `${(animation as CSSAnimation).animationName} ${animation.effect?.getComputedTiming().duration}`)
        .sort(),
    );
  const choosePlace = async (page: Page) => {
    await page.goto("/things-i-make/threshold");
    const figure = page.locator("section#how-its-built .working-fig");
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator(".tlink[data-live]")).toHaveCount(1);
    await figure.getByLabel("Place", { exact: true }).selectOption("studio");
    await expect(changedPart(page)).toHaveText("studio");
  };

  test("with motion, the changed part arrives in 200 ms and its wash fades over 1.2 s", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await choosePlace(page);
    await expect.poll(() => animations(page)).toEqual(["working-arrive 200", "working-wash 1200"]);
  });

  test("with reduced motion, the link changes and nothing moves", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await choosePlace(page);
    expect(await animations(page)).toEqual([]);
  });
});

// Flowtime's slider (#542): the one continuous control in a working figure, so its numbers hold still through a run of
// steps and only their wash replays behind them.
test.describe("Flowtime's numbers under a moving slider", () => {
  test.use({ reducedMotion: "no-preference" });

  test("12 steps at 50 ms never fade a number, and each change replays its wash", async ({ page }) => {
    await page.goto("/things-i-make/flowtime");
    const figure = page.locator("section#decisions .working-fig");
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator(".ftbreak[data-live]")).toHaveCount(1);
    const slider = figure.getByRole("slider");
    const start = Number(await slider.inputValue());
    await slider.focus();
    // Every frame: the faintest either of Flowtime's numbers is drawn, and whether either node has been swapped out.
    const record = await figure.locator(".ftbreak").evaluateHandle((box) => {
      const numbers = () => [...box.querySelectorAll(".ftbreak__round:first-child .cmp b")];
      const first = numbers();
      const seen = { frames: 0, lowest: 1, swapped: false };
      const sample = () => {
        numbers().forEach((number, index) => {
          let opacity = 1;
          for (let element: Element | null = number; element && element !== box.parentElement; element = element.parentElement) {
            opacity *= Number(getComputedStyle(element).opacity);
          }
          seen.lowest = Math.min(seen.lowest, opacity);
          seen.swapped ||= number !== first[index];
        });
        seen.frames += 1;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      return seen;
    });
    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(50);
    }
    await expect(slider).toHaveValue(String(start + 12));
    // Keep sampling past the 200 ms an arrival would take after the last step.
    const atLastStep = await record.evaluate(({ frames }) => frames);
    await expect.poll(() => record.evaluate(({ frames }) => frames)).toBeGreaterThan(atLastStep + 15);
    const { lowest, swapped } = await record.jsonValue();
    expect(swapped).toBe(false);
    expect(lowest).toBeGreaterThanOrEqual(0.9);

    const wash = figure.locator(".ftbreak__round").first().locator("[data-wash]").first();
    await expect(wash).toHaveCSS("animation-name", "working-wash");
    await expect(wash).toHaveCSS("animation-duration", "1.2s");
    const last = await wash.elementHandle();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => last!.evaluate((element) => element.isConnected)).toBe(false);
    await expect(wash).toHaveCSS("animation-name", "working-wash");
  });
});

// Panel to page (#472, quietened in #493): only the clicked employer or project title carries across,
// in 240 ms (< 300 ms) on --out; the root never fades, screenshots do not travel, and reduced motion
// or browsers without View Transitions change at once.
test.describe("Panel to page title transitions", () => {
  type GroupFrame = { x: number; y: number; w: number; h: number };
  type RouteTransitionSample = {
    groups: { pseudo: string; duration: number; easing: string; newObjectFit: string }[];
    animatedPseudos: string[];
    rootAnimated: boolean;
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
   * Waits until the panel holding `link` has finished its 900 ms rise (`[data-rise]`, parts.css), or the Work picture
   * holding it has come whole (`data-asm-state`, ScrollAssembly), with its title and the link on screen. A click on a
   * moving link is retried at other scroll positions, one of which puts the title off screen, where it takes no part in
   * the transition (#553).
   */
  async function waitForArrival(link: Locator) {
    await expect
      .poll(() =>
        link.evaluate((element) => {
          const title = element.closest(".panel, .plate")?.querySelector(".panel__name, .project__name, .plate__name");
          const inView = ({ top, bottom }: DOMRect) => bottom > 0 && top < innerHeight;
          if (!title || !inView(title.getBoundingClientRect()) || !inView(element.getBoundingClientRect())) return false;
          const assembly = element.closest("[data-asm]");
          if (assembly) return assembly.getAttribute("data-asm-state") === "whole";
          const rise = element.closest("[data-rise]");
          if (!rise) return false;
          const { opacity, transform } = getComputedStyle(rise);
          return parseFloat(opacity) > 0.99 && transform === "none";
        }),
      )
      .toBe(true);
  }

  /**
   * Intercepts the next `document.startViewTransition` call, pauses the shared title group once ready,
   * seeks to 0%, 25% and 100%, and skips the transition so the spec proves the morph without waiting it out.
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
                const rootAnimated = animatedPseudos.some((pe) => pe.includes("(root)"));
                const groupAnims = vtAnims.filter((animation) => {
                  const pe = (animation.effect as KeyframeEffect).pseudoElement!;
                  return pe.startsWith("::view-transition-group(") && pe !== "::view-transition-group(root)";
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
                resolve({ groups, animatedPseudos, rootAnimated, start, mid, end });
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
    expect(sample.rootAnimated).toBe(false);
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
    // The words, not the whole picture: on a phone the plate is taller than the screen, and its words assemble as they climb.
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

  test("archive project panel to case study and back link carry only the project title with no next-panel ghost", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/things-i-make");
    const flowtimePanel = page.locator('a.project[href="/things-i-make/flowtime"]');
    await flowtimePanel.scrollIntoViewIfNeeded();
    await waitForHydration(page, 'a.project[href="/things-i-make/flowtime"]');
    await waitForArrival(flowtimePanel);

    const forward = await sampleRouteTransition(page, () => flowtimePanel.click(), /\/things-i-make\/flowtime$/);
    expectSingleTitleMorph(forward, "route-title-project-flowtime");

    // Threshold sits first on /things-i-make, so its title is in view at every width on the back link.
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
    // The words, not the whole picture: on a phone the plate is taller than the screen, and its words assemble as they climb.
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
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => page.evaluate((before) => Math.abs(window.scrollY - before), scrollBefore)).toBeLessThan(120);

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
    const flowtimePanel = page.locator('a.project[href="/things-i-make/flowtime"]');
    await flowtimePanel.scrollIntoViewIfNeeded();
    await waitForHydration(page, 'a.project[href="/things-i-make/flowtime"]');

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
    await page.locator('a.project[href="/things-i-make/threshold"]').click();
    await expect(page).toHaveURL(/\/things-i-make\/threshold$/);
    await expect(page.getByRole("heading", { level: 1, name: "Threshold" })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/things-i-make$/);
    await expect(page.getByRole("heading", { level: 1, name: "Things I make" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
