import { expect, test, type Page } from "@playwright/test";

const eclipse = (page: Page) => page.locator("[data-eclipse]");
/** How far the page's own colours have gone from light (0) to dark (1). */
const dark = (page: Page) => page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--dark")));
const scheme = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
const stored = (page: Page) => page.evaluate(() => localStorage.getItem("elias-theme"));
const token = (page: Page, name: string) =>
  page.evaluate((property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim().toLowerCase()
    .replace(/^rgb\((\d+), (\d+), (\d+)\)$/, (_, r, g, b) => `#${[r, g, b].map((channel) => Number(channel).toString(16).padStart(2, "0")).join("")}`)
    .replace("rgba(0, 0, 0, 0)", "transparent"), name);
/** The colours of every theme-color meta, which must all be the page background. */
const toolbar = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((meta) => meta.content.toLowerCase()));

test.describe("Lights and theme", () => {
  test("starts in the device appearance and follows it live", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    expect(await scheme(page)).toBe("light");
    await expect(eclipse(page)).toHaveAccessibleName("Dark theme");
    await expect(eclipse(page)).toHaveAttribute("aria-pressed", "false");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => scheme(page)).toBe("dark");
    await expect(eclipse(page)).toHaveAccessibleName("Dark theme");
    await expect(eclipse(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("the Eclipse is a button: pressed means the dark theme is in force, and it flips the theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Dark theme", pressed: false })).toBeVisible();
    await eclipse(page).click();
    await expect.poll(() => scheme(page)).toBe("dark");
    await expect(page.getByRole("button", { name: "Dark theme", pressed: true })).toBeVisible();
    await eclipse(page).click();
    await expect.poll(() => scheme(page)).toBe("light");
    await expect(page.getByRole("button", { name: "Dark theme", pressed: false })).toBeVisible();
  });

  test("a choice persists until the visitor is back on their device setting", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await eclipse(page).click();
    expect(await stored(page)).toBe("dark");
    await page.reload();
    expect(await scheme(page)).toBe("dark");
    await expect(eclipse(page)).toHaveAttribute("aria-pressed", "true");

    // Choosing what the device already shows returns to following the device.
    await eclipse(page).click();
    await expect.poll(() => scheme(page)).toBe("light");
    expect(await stored(page)).toBeNull();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => scheme(page)).toBe("dark");
  });

  for (const [device, chosen] of [["light", "dark"], ["dark", "light"]] as const) {
    test(`the page never paints in the wrong theme (${chosen} chosen on a ${device} device)`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: device });
      await page.addInitScript((theme) => {
        localStorage.setItem("elias-theme", theme);
        requestAnimationFrame(() => {
          const root = document.documentElement;
          (window as unknown as { firstPaint: object }).firstPaint = {
            scheme: getComputedStyle(root).colorScheme,
            background: getComputedStyle(document.body).backgroundColor,
            toolbar: [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((meta) => meta.content.toLowerCase()),
          };
        });
      }, chosen);
      await page.goto("/");
      const paint = await page.evaluate(() => (window as unknown as { firstPaint: { scheme: string; background: string; toolbar: string[] } }).firstPaint);
      expect(paint.scheme).toBe(chosen);
      expect(paint.background).toBe(chosen === "dark" ? "rgb(12, 15, 23)" : "rgb(247, 247, 245)");
      // The toolbar colour is the page's, before the first paint.
      expect(paint.toolbar.length).toBeGreaterThan(0);
      for (const colour of paint.toolbar) expect(colour).toBe(chosen === "dark" ? "#0c0f17" : "#f7f7f5");
    });
  }

  for (const [device, expected, background] of [["dark", 1, "rgb(12, 15, 23)"], ["light", 0, "rgb(247, 247, 245)"]] as const) {
    test(`with script off, a ${device} device still gets the ${device} page`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: device });
      const page = await context.newPage();
      await page.goto("/");
      expect(await dark(page)).toBe(expected);
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(background);
      await context.close();
    });
  }

  // The theme is decided by CSS on the root, in the palette's order: a remembered choice, then the
  // applied theme, then the device setting alone. Each is read before script has set anything.
  for (const [name, device, root, expected] of [
    ["a remembered dark choice on a light device", "light", { "data-theme": "dark" }, 1],
    ["a remembered light choice on a dark device", "dark", { "data-theme": "light" }, 0],
    ["the applied dark theme on a light device", "light", { "data-lights": "on" }, 1],
    ["the device setting alone, dark", "dark", {}, 1],
    ["the device setting alone, light", "light", {}, 0],
  ] as const) {
    test(`the theme is right at first paint from ${name}`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: device });
      const page = await context.newPage();
      await page.route("**/", async (route) => {
        const response = await route.fetch();
        const attributes = Object.entries(root).map(([key, value]) => `${key}="${value}"`).join(" ");
        await route.fulfill({ response, body: (await response.text()).replace(/<html\b/, `<html ${attributes}`) });
      });
      await page.goto("/");
      expect(await dark(page)).toBe(expected);
      await context.close();
    });
  }

  test("the toolbar colour follows the page background through every change", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const follows = async (label: string, theme: "light" | "dark") => {
      await expect(page.locator("html")).not.toHaveAttribute("data-theme-changing", "");
      const background = theme === "dark" ? "#0c0f17" : "#f7f7f5";
      // WebKit may resolve a registered colour on the next rendering frame
      // after the timer clears. Wait for the palette's actual target as well.
      await expect.poll(() => token(page, "--page"), { message: label }).toBe(background);
      await expect(page.locator("body")).toHaveCSS("background-color", theme === "dark" ? "rgb(12, 15, 23)" : "rgb(247, 247, 245)");
      const colours = await toolbar(page);
      expect(colours.length, label).toBeGreaterThan(0);
      for (const colour of colours) expect(colour, label).toBe(background);
    };
    await follows("light device", "light");
    await eclipse(page).click();
    await expect.poll(() => scheme(page)).toBe("dark");
    await follows("chose dark on a light device", "dark");
    await eclipse(page).click();
    await expect.poll(() => scheme(page)).toBe("light");
    await follows("back on the device", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => scheme(page)).toBe("dark");
    await follows("the device went dark", "dark");
  });

  test("opening a page registers no palette property, which would restyle every element on it", async ({ page }) => {
    await page.addInitScript(() => {
      const register = CSS.registerProperty.bind(CSS);
      const names = ((window as unknown as { registered: string[] }).registered = [] as string[]);
      CSS.registerProperty = (definition) => {
        names.push(definition.name);
        register(definition);
      };
    });
    const registered = () => page.evaluate(() => (window as unknown as { registered: string[] }).registered);
    await page.goto("/");
    // Pressed appears once the Eclipse has hydrated and is watching the device's setting.
    await expect(eclipse(page)).toHaveAttribute("aria-pressed", /true|false/);
    expect(await registered()).toEqual([]);
    // Nor does a change with reduced motion, which has no crossfade to register it for.
    await eclipse(page).click();
    expect(await registered()).toEqual([]);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await eclipse(page).click();
    expect(await registered()).toContain("--page");
  });

  test("a change of device setting crossfades the page too", async ({ page }) => {
    // Motion goes on after the page has loaded.
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    // The crossfade lasts only 300 ms, so read animations in the task
    // that flips the theme rather than after a round trip under load.
    await page.evaluate(() => {
      const root = document.documentElement;
      (window as unknown as { fading: Promise<number> }).fading = new Promise((resolve) => {
        new MutationObserver((_, observer) => {
          if (root.dataset.lights !== "on") return;
          observer.disconnect();
          resolve(root.getAnimations().length);
        }).observe(root, { attributes: true, attributeFilter: ["data-lights"] });
      });
    });
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await page.evaluate(() => (window as unknown as { fading: Promise<number> }).fading)).toBeGreaterThan(0);
  });

  test("the Eclipse is a quiet 44 px round button: no ground or outline at rest, cobalt on hover, a two-band focus ring", async ({ page }) => {
    await page.goto("/");
    const box = (await eclipse(page).boundingBox())!;
    expect([Math.round(box.width), Math.round(box.height)]).toEqual([44, 44]);
    await expect(eclipse(page)).toHaveCSS("border-top-left-radius", /^(50%|999px)$/);
    await expect(eclipse(page)).toHaveCSS("border-top-width", "0px");
    await expect(eclipse(page)).toHaveCSS("box-shadow", "none");
    await expect(eclipse(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const ink = await eclipse(page).evaluate((element) => getComputedStyle(element).color);
    await eclipse(page).hover();
    await expect.poll(() => eclipse(page).evaluate((element) => getComputedStyle(element).color)).not.toBe(ink);
    await expect(eclipse(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.keyboard.press("Tab");
    await eclipse(page).focus();
    await expect(eclipse(page)).toHaveCSS("outline-style", "solid");
    await expect(eclipse(page)).toHaveCSS("outline-width", "2px");
    await expect(eclipse(page)).toHaveCSS("outline-offset", "3px");
    // The sky behind it goes by London's hour, so a pale band and a dark one stand together and one always shows.
    await expect(eclipse(page)).toHaveCSS("outline-color", "rgb(255, 255, 255)");
    await expect(eclipse(page)).toHaveCSS("box-shadow", "rgb(20, 20, 22) 0px 0px 0px 3px");
  });

  test("pressing it again part-way carries the turn on from where the icon has reached, not from its start", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
    await page.goto("/");
    await expect.poll(() => page.evaluate(() => Object.keys(document.querySelector("[data-eclipse]")!).some((key) => key.startsWith("__reactProps$")))).toBe(true);
    const path = await page.evaluate(() => {
      const button = document.querySelector<HTMLButtonElement>("[data-eclipse]")!;
      const icon = button.querySelector("svg")!;
      const pose = () => {
        const matrix = new DOMMatrix(getComputedStyle(icon).transform);
        return { angle: (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI, scale: Math.hypot(matrix.a, matrix.b) };
      };
      const hold = (time: number) => {
        for (const animation of icon.getAnimations()) {
          animation.pause();
          animation.currentTime = time;
        }
      };
      button.click();
      // Fixed animation time, so a busy runner cannot miss the 300 ms.
      hold(300);
      const before = pose();
      button.click();
      hold(0);
      return { before, after: pose() };
    });
    // The first press is part-way, not at rest, and the second starts where it was.
    expect(Math.abs(path.before.angle) + Math.abs(1 - path.before.scale)).toBeGreaterThan(0.5);
    expect(Math.abs(path.after.angle - path.before.angle)).toBeLessThan(5);
    expect(Math.abs(path.after.scale - path.before.scale)).toBeLessThan(0.05);
  });

  test("the page fades over 300 ms with a prompt start, and settles afterwards", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const palette = page.locator("html");
    await expect(palette).toHaveCSS("transition-duration", "0s");
    const during = await page.evaluate(() => {
      document.querySelector<HTMLButtonElement>("[data-eclipse]")!.click();
      const read = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      return {
        palette: read("html").transitionDuration,
        heading: read("#things-i-make h2").transitionDuration,
        timing: read("html").transitionTimingFunction,
      };
    });
    expect(during.palette).toBe("0.3s");
    expect(during.heading).toBe("0s");
    expect(during.timing).toBe("cubic-bezier(0, 0, 0.38, 0.9)");
    await expect(palette).toHaveCSS("transition-duration", "0s", { timeout: 3000 });
  });

  test("with reduced motion both theme changes are instant", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    for (const target of ["rgb(12, 15, 23)", "rgb(247, 247, 245)"]) {
      const during = await page.evaluate(() => {
        document.querySelector<HTMLButtonElement>("[data-eclipse]")!.click();
        return {
          duration: getComputedStyle(document.documentElement).transitionDuration,
          background: getComputedStyle(document.body).backgroundColor,
          animations: document.documentElement.getAnimations().length,
        };
      });
      expect(during.duration).toBe("0s");
      expect(during.background).toBe(target);
      expect(during.animations).toBe(0);
      await expect(page.locator("html")).not.toHaveAttribute("data-theme-changing", "");
    }
  });

  test("inherited text follows the palette on every frame in both directions", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    // The page's text is the shell's ink (tokens.css), which everything that does not set its own colour inherits.
    for (const target of ["rgb(232, 231, 227)", "rgb(20, 20, 22)"]) {
      const samples = await page.evaluate(async () => {
        document.querySelector<HTMLButtonElement>("[data-eclipse]")!.click();
        // Sample fixed animation times so a busy runner cannot miss the
        // entire 300 ms fade between timer callbacks.
        const animations = document.documentElement.getAnimations();
        for (const animation of animations) animation.pause();
        const frames = [];
        for (const time of [0, 75, 150, 225, 300]) {
          for (const animation of animations) animation.currentTime = time;
          frames.push({
            ink: getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(),
            colours: ["#work h2", "#things-i-make h2", "#off-the-clock h2"].map(
              (selector) => getComputedStyle(document.querySelector(selector)!).color,
            ),
          });
        }
        for (const animation of animations) animation.play();
        return frames;
      });
      expect(new Set(samples.map((sample) => sample.ink)).size).toBeGreaterThan(1);
      for (const sample of samples) for (const colour of sample.colours) expect(colour).toBe(sample.ink);
      await expect(page.locator("#off-the-clock h2").first()).toHaveCSS("color", target);
      await expect(page.locator("html")).not.toHaveAttribute("data-theme-changing", "");
    }
  });

  // tokens.css: the passes and panels palette fades with the room, through the same controller.
  test("the passes and panels palette crossfades with the rest, in both directions", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const [pressed, target] of [
      ["false", { page: "rgb(12, 15, 23)", band: "rgb(19, 24, 36)", ink: "rgb(232, 231, 227)" }],
      ["true", { page: "rgb(247, 247, 245)", band: "rgb(228, 225, 218)", ink: "rgb(20, 20, 22)" }],
    ] as const) {
      // aria-pressed appears only once the Eclipse has hydrated, so the click below reaches its handler.
      await expect(eclipse(page)).toHaveAttribute("aria-pressed", pressed);
      const frames = await page.evaluate(async () => {
        document.querySelector<HTMLButtonElement>("[data-eclipse]")!.click();
        const animations = document.documentElement.getAnimations();
        for (const animation of animations) animation.pause();
        const frames = [];
        for (const time of [0, 150, 300]) {
          for (const animation of animations) animation.currentTime = time;
          const style = getComputedStyle(document.documentElement);
          frames.push({
            page: style.getPropertyValue("--page").trim(),
            band: style.getPropertyValue("--band").trim(),
            ink: style.getPropertyValue("--ink").trim(),
          });
        }
        for (const animation of animations) animation.play();
        return frames;
      });
      expect(new Set(frames.map((frame) => frame.page)).size, "--page passes through a middle value").toBe(3);
      expect(new Set(frames.map((frame) => frame.band)).size, "--band passes through a middle value").toBe(3);
      expect(new Set(frames.map((frame) => frame.ink)).size, "--ink passes through a middle value").toBe(3);
      await expect(page.locator("html")).not.toHaveAttribute("data-theme-changing", "");
      // The fade can still be finishing its last frames, so wait for it to land.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const style = getComputedStyle(document.documentElement);
            return {
              page: style.getPropertyValue("--page").trim(),
              band: style.getPropertyValue("--band").trim(),
              ink: style.getPropertyValue("--ink").trim(),
            };
          }),
        )
        .toEqual(target);
    }
  });
});

// White paper and white-ground screenshots are printed on the pass's stock in the dark, a little under white; the Résumé
// still prints on the printer's own white, and a screenshot's larger view keeps its own light (DESIGN.md "The dark page").
test.describe("White paper in the dark", () => {
  test.use({ colorScheme: "dark" });

  test("the Résumé's sheet is the stock on screen and white in print", async ({ page }) => {
    await page.goto("/resume");
    const sheet = page.locator(".resume__sheet");
    await expect(sheet).toHaveCSS("background-color", "rgb(238, 237, 232)");
    await page.emulateMedia({ media: "print" });
    await expect(sheet).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });

  test("a screenshot is dimmed in the page and not in its larger view", async ({ page }) => {
    await page.goto("/fixtures/home");
    const thumbnail = page.locator(".pictured .zoom").first();
    await expect(thumbnail.locator("> img")).toHaveCSS("filter", "brightness(0.93)");
    await expect(async () => {
      await thumbnail.click();
      await expect(page.locator(".zoom__dialog[open] .zoom__img")).toHaveCSS("filter", "none", { timeout: 2000 });
    }).toPass();
  });
});

test("the next page's charcoal panel never passes through the light paper as the theme changes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/things-i-make/threshold");
  const next = page.locator(".next-panel");
  await expect(next).toHaveCSS("background-color", "rgb(26, 26, 31)");
  await expect(page.locator(".theme-control")).toHaveAttribute("aria-pressed", "false");
  // Pressed and read on every frame of the crossfade: the brightest channel stays near the two dark fields.
  const brightest = await page.evaluate(async () => {
    const panel = document.querySelector(".next-panel")!;
    document.querySelector<HTMLButtonElement>(".theme-control")!.click();
    let most = 0;
    for (const end = performance.now() + 600; performance.now() < end; ) {
      await new Promise(requestAnimationFrame);
      most = Math.max(most, ...getComputedStyle(panel).backgroundColor.match(/[\d.]+/g)!.slice(0, 3).map(Number));
    }
    return most;
  });
  expect(brightest).toBeLessThanOrEqual(45);
  await expect(next).toHaveCSS("background-color", "rgb(26, 32, 45)");
});
