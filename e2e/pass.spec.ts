import { expect, test, type Locator, type Page } from "@playwright/test";
import { passName } from "../src/content/stretch/pass-name";
import { roleStories } from "../src/content/stretch/role-stories";
import { dateEnds, passBackNote } from "../src/content/stretch/staff-pass";
import { asOnAnIphone, finger } from "./support/finger";
import { expectStableUnderResize } from "./support/resize";
import { canDrawScene, withoutScene, withScene } from "./support/scene";

/*
 * The Staff pass, handled (DESIGN.md "The staff pass"; parts/press.ts, parts/lanyard): a button that turns over to its
 * drawn back by tap, click, Enter or Space; held and dragged by touch or mouse, and never left held; pulled down past 0.3
 * of the card's width, it switches the theme once. Where the browser can draw it and motion is on, one 3D scene hangs it
 * in the homepage opening, over the flat pass, which stays in the page for its name and the keyboard.
 * Headless Chromium renders in software, where the scene keeps the flat pass, so the scene's tests report a GPU.
 */

const rail = (page: Page) => page.locator(".opening__rail");
const pass = (page: Page) => rail(page).locator(".pass");
const scene = (page: Page) => page.locator("canvas.lanyard__scene");
const cardHit = (page: Page) => rail(page).locator(".lanyard__hit[data-part='card']");
const lights = (page: Page) => page.evaluate(() => document.documentElement.dataset.lights);

/** Months from the first to the last, both counted ("Jul 2025" to this month). */
const months = (from: string, to: Date) => {
  const first = new Date(`1 ${from}`);
  return (to.getFullYear() - first.getFullYear()) * 12 + to.getMonth() - first.getMonth() + 1;
};

/** Records every `/lanyard/` texture request (and optionally only successful responses) made by `page`. */
function trackTextures(page: Page, kind: "request" | "response" = "request") {
  const paths: string[] = [];
  const record = (url: string) => {
    const path = new URL(url).pathname;
    if (path.startsWith("/lanyard/")) paths.push(path);
  };
  if (kind === "request") page.on("request", (request) => record(request.url()));
  else page.on("response", (response) => response.ok() && record(response.url()));
  return paths;
}

/** Waits until the pass is handled: useLanyard has run (it gives the stage the spring the flat pass goes home on). */
const handled = (stage: Locator) => expect.poll(() => stage.evaluate((element) => element.style.getPropertyValue("--home-ease"))).toMatch(/^linear\(/);

/** Waits for the 3D scene to mount after the first paint, without needing pointer or scroll input. */
const hung = async (page: Page, stage = rail(page)) => {
  test.skip(!(await canDrawScene(page)), "No WebGL 2 in this browser");
  await expect(stage).toHaveAttribute("data-lanyard", "3d", { timeout: 15_000 });
};

/** The middle of an element's box. */
const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** A mouse press on `target` dragged by (dx, dy) in steps, held, then let go. */
async function drag(page: Page, target: Locator, dx: number, dy: number, during?: () => Promise<void>) {
  const { x, y } = await middle(target);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 12 });
  await during?.();
  await page.mouse.up();
}

test.describe("The flat pass", () => {
  test.beforeEach(async ({ page }) => {
    await withoutScene(page);
    await page.goto("/");
    await handled(rail(page));
  });

  test("is a button named by its print and described by its back", async ({ page }) => {
    const [from, to] = dateEnds(roleStories["bnp-paribas"].dates);
    await expect(pass(page)).toHaveRole("button");
    await expect(pass(page)).toHaveAccessibleName(passName("bnp-paribas"));
    await expect(pass(page)).toHaveAccessibleDescription(passBackNote(from, to));
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("a click, Enter or Space turns it to its back and again turns it back", async ({ page }) => {
    const button = pass(page);
    const back = button.locator(".pass__back");
    const card = button.locator(".pass__card");
    await expect(back).toBeHidden();
    await card.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(back).toBeVisible();
    await expect(card).toHaveCSS("visibility", "hidden");
    await back.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(card).toBeVisible();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("its back prints a hole for each month, this month ringed and its dates under them", async ({ page }) => {
    const [from, to] = dateEnds(roleStories["bnp-paribas"].dates);
    await pass(page).locator(".pass__card").click();
    const back = pass(page).locator(".pass__back");
    await expect(back).toBeVisible();
    await expect(back.locator(".pass__hole")).toHaveCount(months(from, new Date()));
    await expect(back.locator(".pass__this-month")).toHaveCount(1);
    await expect(back.locator(".pass__span > span")).toHaveText([from, to]);
    for (const date of await back.locator(".pass__span > span").all()) {
      await expect(date).toBeVisible();
      expect(parseFloat(await date.evaluate((element) => getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(13);
    }
    await test.info().attach("the drawn back", { body: await back.screenshot(), contentType: "image/png" });
  });

  test("a press that moves is a hold, not a turn; pulled down past 0.3 of the card it switches the theme once and springs home", async ({ page }) => {
    const button = pass(page);
    const card = button.locator(".pass__card");
    const width = (await card.boundingBox())!.width;
    const before = await lights(page);
    await drag(page, card, 0, width * 0.5, async () => {
      await expect(rail(page)).toHaveAttribute("data-pulling", "");
      await expect.poll(() => button.evaluate((element) => parseFloat(element.style.getPropertyValue("--pull")))).toBeGreaterThan(0);
    });
    await expect.poll(() => lights(page)).not.toBe(before);
    await expect(rail(page)).not.toHaveAttribute("data-pulling");
    await expect.poll(() => button.evaluate((element) => element.style.getPropertyValue("--pull"))).toBe("0.0px");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("a hold let go on a slow page is still not a turn, though its click comes late", async ({ page }) => {
    // The page is busy from the moment the hand lets go, so the browser's click for the press arrives well after it.
    await page.evaluate(() =>
      window.addEventListener("pointerup", () => {
        for (const start = performance.now(); performance.now() - start < 600; );
      }),
    );
    const clicked = page.evaluate(() => new Promise<void>((done) => window.addEventListener("click", () => done(), { capture: true, once: true })));
    await drag(page, pass(page).locator(".pass__card"), 40, 0);
    await clicked;
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("a sideways drag or a short pull leaves the theme as it was", async ({ page }) => {
    const card = pass(page).locator(".pass__card");
    const width = (await card.boundingBox())!.width;
    const before = await lights(page);
    await drag(page, card, width * 0.6, width * 0.4);
    await drag(page, card, 0, width * 0.2);
    await page.waitForTimeout(200);
    expect(await lights(page)).toBe(before);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("only the card takes a press, and a swipe up or down it is the page's", async ({ page }) => {
    await expect(pass(page)).toHaveCSS("pointer-events", "none");
    await expect(pass(page).locator(".pass__card")).toHaveCSS("touch-action", "pan-y");
    await expect(pass(page).locator(".pass__lanyard")).toHaveCSS("pointer-events", "none");
  });
});

test.describe("The flat pass by touch", () => {
  test.use({ hasTouch: true });

  test.beforeEach(async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Touches are driven through Chromium's protocol");
    await withoutScene(page);
    await page.goto("/");
    await handled(rail(page));
  });

  test("a tap turns it, once", async ({ page }) => {
    const at = await middle(pass(page).locator(".pass__card"));
    await page.touchscreen.tap(at.x, at.y);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(900);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
  });

  // Safari on iOS sends a touch whose listeners are all passive as one that cannot be cancelled, just as it sends one it has
  // already taken for a scroll. Chromium does not, so its touches are made to read that way here.
  test("a finger can still hold it where a passive touch reads as the page's, as it does on an iPhone", async ({ page }) => {
    await asOnAnIphone(page);
    await page.reload();
    await handled(rail(page));
    const at = await middle(pass(page).locator(".pass__card"));
    const touch = await finger(page);
    await touch.down(at);
    await page.waitForTimeout(400);
    await touch.move(at, 20, 40);
    await expect(rail(page)).toHaveAttribute("data-pulling", "");
    await touch.up();
  });

  test("turned over, a tap turns it back, once", async ({ page }) => {
    const at = await middle(pass(page).locator(".pass__card"));
    for (const pressed of ["true", "false"]) {
      await page.touchscreen.tap(at.x, at.y);
      await expect(pass(page)).toHaveAttribute("aria-pressed", pressed);
      await page.waitForTimeout(900);
      await expect(pass(page)).toHaveAttribute("aria-pressed", pressed);
    }
  });

  test("a swipe up it is the page's; a finger that rests first takes hold, trembling or not, and a pull let go switches the theme", async ({ page }) => {
    const card = pass(page).locator(".pass__card");
    const width = (await card.boundingBox())!.width;
    const at = await middle(card);
    const before = await lights(page);
    const touch = await finger(page);
    await touch.down(at);
    await touch.move(at, 0, -width * 0.5);
    await expect(rail(page)).not.toHaveAttribute("data-pulling");
    await touch.up();
    expect(await lights(page)).toBe(before);
    // A touch that lands while the page still runs on is the scroll's, so it comes to rest first.
    await page.waitForTimeout(600);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(200);
    // Rested past press.ts's REST, the finger has the card.
    await touch.down(at);
    await touch.move(at, 0, 1);
    await page.waitForTimeout(400);
    await touch.move(at, 0, width * 0.5);
    await expect(rail(page)).toHaveAttribute("data-pulling", "");
    expect(await lights(page)).toBe(before);
    await touch.up();
    await expect.poll(() => lights(page)).not.toBe(before);
    await expect(rail(page)).not.toHaveAttribute("data-pulling");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("carried past its strap it comes free, and let go there it goes home with the theme as it was", async ({ page }) => {
    const card = pass(page).locator(".pass__card");
    const width = (await card.boundingBox())!.width;
    const at = await middle(card);
    const before = await lights(page);
    const touch = await finger(page);
    await touch.down(at);
    await page.waitForTimeout(400);
    await touch.move(at, -width * 0.3, width * 0.9);
    await expect(rail(page)).toHaveAttribute("data-free", "");
    await touch.up();
    await expect(rail(page)).not.toHaveAttribute("data-free");
    await expect.poll(async () => Math.hypot((await middle(card)).x - at.x, (await middle(card)).y - at.y)).toBeLessThan(2);
    expect(await lights(page)).toBe(before);
  });
});

test.describe("With reduced motion", () => {
  test("the flat pass stays, with no scene, and turns at once to a complete, still back", async ({ page }) => {
    const textures = trackTextures(page);
    await page.goto("/");
    await handled(rail(page));
    await expect(rail(page)).not.toHaveAttribute("data-lanyard", /./);
    await expect(scene(page)).toHaveCount(0);
    await expect(pass(page).locator(".pass__card")).toHaveCSS("opacity", "1");
    await pass(page).focus();
    await page.keyboard.press("Enter");
    const back = pass(page).locator(".pass__back");
    await expect(back).toBeVisible();
    await expect(back).toHaveCSS("opacity", "1");
    await expect.poll(() => pass(page).evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
    expect(textures).toEqual([]);
  });
});

test("a software renderer keeps the flat pass", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Headless Chromium renders in software");
  const textures = trackTextures(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await rail(page).scrollIntoViewIfNeeded();
  await expect(rail(page)).toHaveAttribute("data-lanyard", "failed");
  await expect(rail(page)).toHaveAttribute("data-lanyard-error", /^(Software renderer|No hardware WebGL 2)/);
  await expect(scene(page)).toHaveCount(0);
  expect(textures).toEqual([]);
});

test("headless WebKit, which draws in software in CI, keeps the flat pass", async ({ page, browserName }, info) => {
  test.skip(browserName !== "webkit" || !/-(390|1440)-light$/.test(info.project.name), "WebKit at phone and desktop widths");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await rail(page).scrollIntoViewIfNeeded();
  await expect(rail(page)).toHaveAttribute("data-lanyard", /^(failed|3d)$/);
  const state = await rail(page).evaluate((element) => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const named = info ? gl!.getParameter(info.UNMASKED_RENDERER_WEBGL) : "(no debug info)";
    return `${element.dataset.lanyard} ${element.dataset.lanyardError ?? ""} | frame ${element.dataset.lanyardFrame ?? "-"} | renderer ${named} | ${gl?.getParameter(gl.RENDERER)} | ${gl?.getParameter(gl.VENDOR)}`;
  });
  info.annotations.push({ type: "renderer", description: state });
  // In CI, where WebKit draws in software, the flat pass stays; on a Mac it has the GPU and may draw.
  if (process.env.CI) expect(state).toMatch(/^failed /);
});

test.describe("The 3D staff pass", () => {
  test.use({ reducedMotion: "no-preference" });

  test.beforeEach(async ({ page, browserName }, info) => {
    test.skip(browserName !== "chromium" || !/-(390|1440)-/.test(info.project.name), "Chromium at 390 and 1440 px");
    await withScene(page);
  });

  test("hangs the homepage's pass in one scene with real textures, its touch targets over the card and straps", async ({ page }) => {
    const loaded = trackTextures(page, "response");
    await page.goto("/");
    await hung(page);
    await expect(scene(page)).toHaveCount(1);
    await expect(scene(page)).toHaveAttribute("aria-hidden", "true");
    await expect(scene(page)).toHaveCSS("pointer-events", "none");
    expect([...new Set(loaded)].sort()).toEqual(["/lanyard/foil.webp", "/lanyard/webbing.webp"]);
    await expect(rail(page).locator(".lanyard__hit")).toHaveCount(3);
    await expect(rail(page).locator(".lanyard__hit[data-part='strap']")).toHaveCount(2);
    for (const hit of await rail(page).locator(".lanyard__hit").all()) await expect(hit).toHaveCSS("touch-action", "pan-y");
    // The card's target lies over the card as it hangs, where the flat card was.
    await expect
      .poll(async () => {
        const [target, card] = await Promise.all([middle(cardHit(page)), middle(pass(page).locator(".pass__card"))]);
        return Math.hypot(target.x - card.x, target.y - card.y) < 6;
      })
      .toBe(true);
    const geometry = await rail(page).evaluate((element) => {
      const canvas = element.querySelector<HTMLCanvasElement>("canvas.lanyard__scene")!.getBoundingClientRect();
      const card = element.querySelector<HTMLElement>(".pass__card")!.getBoundingClientRect();
      const clip = element.querySelector<HTMLElement>(".pass__clip")!.getBoundingClientRect();
      return {
        leftGap: Math.abs(canvas.left),
        rightGap: Math.abs(document.documentElement.clientWidth - canvas.right),
        // The canvas starts at the page's own top, so the strap is never seen to begin.
        rise: canvas.top + window.scrollY,
        clipBelowCanvasTop: clip.top - canvas.top,
        cardBelowCanvasTop: card.top - canvas.top,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(geometry.leftGap).toBeLessThanOrEqual(1);
    expect(geometry.rightGap).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry.rise)).toBeLessThanOrEqual(1);
    expect(geometry.clipBelowCanvasTop).toBeGreaterThan(12);
    expect(geometry.cardBelowCanvasTop).toBeGreaterThan(geometry.clipBelowCanvasTop);
    expect(geometry.overflow).toBeLessThanOrEqual(0);
    await expect(pass(page)).toHaveAccessibleName(passName("bnp-paribas"));
  });

  test("a click on the card turns it over and back; Enter and the arrow keys turn it too", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    const at = await middle(cardHit(page));
    await page.mouse.click(at.x, at.y);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    // A second click lands mid-turn: the target is as wide as the card however far it has turned.
    await page.mouse.click(at.x, at.y);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
    await pass(page).focus();
    await page.keyboard.press("Enter");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("from the keyboard the focus ring is drawn round the card as it hangs, and goes with the focus", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    const ring = rail(page).locator(".lanyard__ring");
    await expect(ring).not.toHaveAttribute("data-on");
    await pass(page).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(pass(page)).toBeFocused();
    await expect(ring).toHaveAttribute("data-on", "");
    await expect(ring).toBeVisible();
    // Traced round the card as drawn: the ring's box holds the card's target, a little outside it.
    await expect
      .poll(async () => {
        const [round, card] = await Promise.all([ring.locator("path").boundingBox(), cardHit(page).boundingBox()]);
        return !!round && !!card && round.x < card.x && round.y < card.y && round.x + round.width > card.x + card.width && round.y + round.height > card.y + card.height;
      })
      .toBe(true);
    await page.keyboard.press("Tab");
    await expect(ring).not.toHaveAttribute("data-on");
  });

  test("held and dragged, the card follows and lifts over the page; let go, it goes home", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    // Home is where the flat card lies, which the card hangs at (within the 6 px it may come to rest from it).
    const rest = await middle(pass(page).locator(".pass__card"));
    await drag(page, cardHit(page), 70, 30, async () => {
      await expect(rail(page)).toHaveAttribute("data-holding", "card");
      await expect(rail(page)).toHaveAttribute("data-held", "");
      await expect.poll(async () => (await middle(cardHit(page))).x - rest.x).toBeGreaterThan(20);
    });
    await expect(rail(page)).not.toHaveAttribute("data-holding");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
    await expect(rail(page)).not.toHaveAttribute("data-held", { timeout: 4000 });
    await expect.poll(async () => Math.abs((await middle(cardHit(page))).x - rest.x), { timeout: 8000 }).toBeLessThan(6);
  });

  test("pulled down by its strap past 0.3 of the card, the cord clicks once and switches the theme", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    const width = (await pass(page).locator(".pass__card").boundingBox())!.width;
    const before = await lights(page);
    await drag(page, rail(page).locator(".lanyard__hit[data-part='strap']").first(), 0, width * 0.42, async () => {
      await expect(rail(page)).toHaveAttribute("data-holding", "strap");
    });
    await expect.poll(() => lights(page)).not.toBe(before);
    const after = await lights(page);
    await page.waitForTimeout(300);
    expect(await lights(page)).toBe(after);
  });

  test("a press that the page scrolls under, or a window that loses focus, lets go", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    const at = await middle(cardHit(page));
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 40, at.y + 10, { steps: 5 });
    await expect(rail(page)).toHaveAttribute("data-holding", "card");
    await page.evaluate(() => window.scrollBy(0, 40));
    await expect(rail(page)).not.toHaveAttribute("data-holding");
    await page.mouse.up();
    // The page has scrolled, so the card is somewhere else now.
    const moved = await middle(cardHit(page));
    await page.mouse.move(moved.x, moved.y);
    await page.mouse.down();
    await page.mouse.move(moved.x + 40, moved.y + 10, { steps: 5 });
    await expect(rail(page)).toHaveAttribute("data-holding", "card");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(rail(page)).not.toHaveAttribute("data-holding");
    await page.mouse.up();
  });

  test("turned over while its scene is still getting ready, it hangs on that face", async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((_, watch) => {
        const pass = document.querySelector<HTMLElement>('.lanyard[data-lanyard="loading"]:has(.lanyard__scene) .pass');
        if (!pass) return;
        watch.disconnect();
        pass.click();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/");
    await hung(page);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    // The scene says which face it turned to, so the next press shows the front only if the card hung on its back.
    await pass(page).press("Enter");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
  });

  test("losing the WebGL context disposes the scene and restores the flat pass, on the face it showed", async ({ page }) => {
    await page.goto("/");
    await hung(page);
    const at = await middle(cardHit(page));
    await page.mouse.click(at.x, at.y);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    await scene(page).dispatchEvent("webglcontextlost");
    await expect(rail(page)).toHaveAttribute("data-lanyard", "failed");
    await expect(rail(page)).toHaveAttribute("data-lanyard-error", "WebGL context lost");
    await expect(scene(page)).toHaveCount(0);
    await expect(rail(page).locator(".lanyard__hit")).toHaveCount(0);
    await expect(pass(page).locator(".pass__back")).toBeVisible();
  });

  test("a failed texture load falls back to the flat pass without leaving a canvas", async ({ page }, info) => {
    test.skip(!info.project.name.includes("-1440-"), "Once, at the desktop width");
    for (const url of ["**/lanyard/webbing.webp", "**/lanyard/foil.webp"]) {
      await page.route(url, (route) => route.abort());
      await page.goto("/");
      await expect(rail(page)).toHaveAttribute("data-lanyard", "failed", { timeout: 15_000 });
      await expect(scene(page)).toHaveCount(0);
      await expect(pass(page).locator(".pass__card")).toHaveCSS("opacity", "1");
      await page.unroute(url);
    }
  });

  test("reduced motion turned on puts the flat pass back, and turned off hangs it again", async ({ page }, info) => {
    test.skip(!info.project.name.includes("-1440-"), "Once, at the desktop width");
    await page.goto("/");
    await hung(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(scene(page)).toHaveCount(0);
    await expect(rail(page)).not.toHaveAttribute("data-lanyard", /./);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(rail(page)).toHaveAttribute("data-lanyard", "3d", { timeout: 15_000 });
    await expect(scene(page)).toHaveCount(1);
  });

  test("the pass is seen in every frame as the scene takes over from the print, and nothing shifts", async ({ page }) => {
    // Every frame from the first paint to the scene's own: the print whole, or the scene whole over it; and layout shift throughout.
    await page.addInitScript(() => {
      const watch = window as unknown as { missing: string[]; frames: number; shift: number };
      Object.assign(watch, { missing: [], frames: 0, shift: 0 });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) watch.shift += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
      const sample = () => {
        const stage = document.querySelector<HTMLElement>(".opening__rail");
        const card = stage?.querySelector(".pass__card");
        if (card) {
          const print = getComputedStyle(card).opacity;
          const canvas = stage!.querySelector(".lanyard__scene");
          const scene = canvas ? getComputedStyle(canvas).opacity : "none";
          watch.frames++;
          if (print !== "1" && scene !== "1") watch.missing.push(`${stage!.dataset.lanyard}: print ${print}, scene ${scene}`);
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto("/");
    // No input at all (as on a phone): it leaves "waiting" right after the first paint.
    await expect(rail(page)).toHaveAttribute("data-lanyard", /^(loading|3d)$/, { timeout: 2_000 });
    await hung(page);
    await expect(pass(page).locator(".pass__card")).toHaveCSS("opacity", "0");
    const { missing, frames, shift } = await page.evaluate(() => {
      const watch = window as unknown as { missing: string[]; frames: number; shift: number };
      return { missing: watch.missing, frames: watch.frames, shift: watch.shift };
    });
    expect(frames).toBeGreaterThan(0);
    expect(missing).toEqual([]);
    expect(shift).toBeLessThanOrEqual(0.01);
  });
});

test.describe("The 3D staff pass by touch", () => {
  test.use({ reducedMotion: "no-preference", hasTouch: true });

  test.beforeEach(async ({ page, browserName }, info) => {
    test.skip(browserName !== "chromium" || !info.project.name.includes("-390-"), "Chromium at the phone width");
    await withScene(page);
    await page.goto("/");
    await hung(page);
  });

  test("a tap turns it; a finger that has rested pulls it down, and letting go switches the theme", async ({ page }) => {
    const at = await middle(cardHit(page));
    await page.touchscreen.tap(at.x, at.y);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(900);
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");

    const width = (await pass(page).locator(".pass__card").boundingBox())!.width;
    const before = await lights(page);
    const touch = await finger(page);
    const from = await middle(cardHit(page));
    await touch.down(from);
    await page.waitForTimeout(400);
    await touch.move(from, 0, width * 0.42);
    await expect(rail(page)).toHaveAttribute("data-holding", "card");
    expect(await lights(page)).toBe(before);
    await touch.up();
    await expect.poll(() => lights(page)).not.toBe(before);
    await expect(rail(page)).not.toHaveAttribute("data-holding");
    await expect(pass(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("a swipe that starts beside the pass scrolls the page", async ({ page }) => {
    const box = (await rail(page).boundingBox())!;
    const card = (await cardHit(page).boundingBox())!;
    // Beside the card, on the rail: the canvas takes no touch, so the page has it.
    const beside = { x: Math.max(box.x + 8, card.x - 40), y: card.y + card.height / 2 };
    test.skip(beside.x >= card.x, "No room beside the card at this width");
    const top = await page.evaluate(() => window.scrollY);
    const touch = await finger(page);
    await touch.down(beside);
    await touch.move(beside, 0, -200);
    await touch.up();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(top);
    await expect(rail(page)).not.toHaveAttribute("data-holding");
  });
});

test.describe("The resize check", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the scene's layout reads the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await withScene(page);
    await page.goto("/");
    const stage = page.locator(".lanyard");
    await hung(page, stage);
    const measure = () =>
      stage.evaluate((element) => {
        const canvas = element.querySelector<HTMLCanvasElement>("canvas.lanyard__scene");
        const card = element.querySelector<HTMLElement>(".lanyard__hit[data-part='card']");
        return { state: element.dataset.lanyard, canvas: canvas && [canvas.style.left, canvas.style.top, canvas.style.width, canvas.style.height], card: card?.style.width };
      });
    await expectStableUnderResize(page, measure, { at: 0 });
  });
});
