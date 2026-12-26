import { expect, test, type Locator } from "@playwright/test";

// Feedback (docs/design/DESIGN.md, "Craft bar"): the Eclipse scales to .97 while pressed, its focus ring, and a screenshot
// fades in once decoded. The quiet index's rows retired with the 404's in #419; a row's fill, press and ring are
// parts.spec's now. Computed styles are read through web-first assertions, so nothing here waits out a transition's length.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440-light", "Styles read once, in Chromium");
});

const scaled = "matrix(0.97, 0, 0, 0.97, 0, 0)";

/** Holds the pointer down on a control and moves off it before releasing, so the press never becomes a click. */
async function hold(page: import("@playwright/test").Page, target: Locator) {
  await target.hover();
  await page.mouse.down();
}
async function letGo(page: import("@playwright/test").Page) {
  await page.mouse.move(2, 2);
  await page.mouse.up();
}

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("pressing the Eclipse scales it to .97", async ({ page }) => {
    await page.goto("/nothing-here");
    const eclipse = page.locator(".site-foot [data-eclipse]");
    // Its colour, its ground and its press.
    await expect(eclipse).toHaveCSS("transition-duration", "0.18s, 0.15s, 0.15s");
    await hold(page, eclipse);
    await expect(eclipse).toHaveCSS("transform", scaled);
    await letGo(page);
    await expect(eclipse).toHaveCSS("transform", "none");
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a press of the Eclipse drops the scale", async ({ page }) => {
    await page.goto("/nothing-here");
    const eclipse = page.locator(".site-foot [data-eclipse]");
    await hold(page, eclipse);
    await expect(eclipse).toHaveCSS("transform", "none");
    await letGo(page);
  });
});

test.describe("the focus ring", () => {
  test("is 2 px cobalt at 3 px offset on the foot's controls", async ({ page }) => {
    await page.goto("/nothing-here");
    await page.keyboard.press("Tab");
    const eclipse = page.locator(".site-foot [data-eclipse]");
    await eclipse.focus();
    await expect(eclipse).toBeFocused();
    const ring = await eclipse.evaluate((node) => {
      const style = getComputedStyle(node);
      return { width: style.outlineWidth, offset: style.outlineOffset, style: style.outlineStyle };
    });
    expect(ring).toEqual({ width: "2px", offset: "3px", style: "solid" });
  });
});

test.describe("a screenshot arriving", () => {
  const route = "/work/bnp-paribas";
  const shot = ".tp__paper .zoom img";
  // The suite runs with reduced motion, which takes the fade away; the fade is what is measured here.
  test.use({ reducedMotion: "no-preference" });

  test("waits clear until it has decoded, then fades in over 150 ms", async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/_next/image**", async (request) => {
      await held;
      await request.continue();
    });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const image = page.locator(shot).first();
    // Brought into view, the certificate asks for its image.
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute("data-arriving", "");
    await expect(image).toHaveCSS("opacity", "0");
    release();
    await expect(image).not.toHaveAttribute("data-arriving");
    await expect(image).toHaveCSS("opacity", "1");
    await expect(image).toHaveCSS("transition-duration", "0.15s");
  });

  test.describe("without script", () => {
    test.use({ javaScriptEnabled: false });

    test("shows as it loads, never held back", async ({ page }) => {
      await page.goto(route);
      const image = page.locator(shot).first();
      await expect(image).not.toHaveAttribute("data-arriving");
      await expect(image).toHaveCSS("opacity", "1");
    });
  });
});

/*
 * Every control answers a pointer (docs/design/DESIGN.md "Controls"). A hover colour written in an earlier cascade layer
 * than the resting one is silently dead, and nothing else notices. One of each kind on a page is pointed at: something it
 * draws, itself or a part or a pen stroke, must change.
 */
const CONTROLS = "main :is(a[href], button, [role='button']), .site-header a[href]";
/**
 * Not pointed at: the skip link, which shows on focus alone; a pass, a scene's object, a price tag, and the book and the
 * ticket, which answer by moving, and this run has motion off; the lens and its lever, which are held, and whose cursor says so; an object's own button, which is for the keyboard; and a choice already made.
 */
const ELSEWHERE =
  ".skip-link, .pass *, .guest *, .visitor__turn, .handle, .sc-obj, .sw__press, .still__press, .tl__grip, .tl__tab, [aria-current], [aria-pressed='true'], [aria-checked='true'], :disabled, [inert] *, .sr-only *";

/** In the page: each kind of control there is, or one of a kind, brought to the middle of the screen, and how it is drawn. */
function look({ controls, elsewhere, kind }: { controls: string; elsewhere: string; kind?: string }) {
  const kindOf = (control: Element) => control.classList[0] ?? `${control.parentElement?.closest("[class]")?.classList[0]} ${control.tagName}`;
  const all = [...document.querySelectorAll(controls)].filter((control) => !control.matches(elsewhere) && control.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
  if (kind === undefined) return { kinds: [...new Set(all.map(kindOf))] };
  for (const control of all.filter((one) => kindOf(one) === kind)) {
    if (!control.matches(":hover")) control.scrollIntoView({ block: "center", behavior: "instant" });
    const box = control.getClientRects()[0];
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    // One that something else lies over is for another state (the back of a turned page), so the next of its kind is tried.
    if (!control.contains(document.elementFromPoint(x, y))) continue;
    // Its own look, its parts', and what is drawn for it beside it (the flag's plate).
    const parts = [control, ...control.querySelectorAll("*"), ...(control.previousElementSibling ? [control.previousElementSibling] : [])];
    const drawn = parts.flatMap((part) =>
      [null, "::before", "::after"].map((pseudo) => {
        const s = getComputedStyle(part, pseudo);
        return [s.color, s.backgroundColor, s.backgroundSize, s.borderColor, s.boxShadow, s.opacity, s.transform, s.translate, s.scale, s.fill, s.stroke, s.filter, s.textDecoration, s.height].join();
      }),
    );
    return { x, y, drawn: drawn.join("|") };
  }
  return {};
}

test.describe("under a pointer", () => {
  for (const route of ["/", "/work/bnp-paribas", "/things-i-make", "/things-i-make/threshold", "/resume", "/nothing-here"]) {
    test(`every kind of control on ${route} changes`, async ({ page }) => {
      await page.goto(route);
      // Parts whose code comes as they approach replace their first drawing, so each control is found afresh.
      await expect(page.locator(":root[data-script]")).toHaveCount(1);
      const at = (kind?: string) => page.evaluate(look, { controls: CONTROLS, elsewhere: ELSEWHERE, kind });
      const { kinds = [] } = await at();
      expect(kinds.length).toBeGreaterThan(3);
      const dead: string[] = [];
      for (const kind of kinds) {
        await page.mouse.move(0, 0);
        await at(kind);
        const resting = await at(kind);
        if (resting.x === undefined) continue;
        await page.mouse.move(resting.x, resting.y);
        const answers = expect.poll(async () => (await at(kind)).drawn, { timeout: 1_500 }).not.toBe(resting.drawn);
        await answers.catch(() => dead.push(kind));
      }
      expect(dead).toEqual([]);
    });
  }
});
