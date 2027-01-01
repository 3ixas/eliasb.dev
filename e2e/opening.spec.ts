import { expect, test, type Page } from "@playwright/test";
import { roleStories } from "../src/content/stretch/role-stories";
import { homeGlance } from "../src/content/stretch/glance";
import { opening } from "../src/content/stretch/opening";
import { passName } from "../src/content/stretch/pass-name";
import { passHang, passRecords, passStatus } from "../src/content/stretch/staff-pass";
import { renderedContrast } from "./support/rendered-contrast";
import { expectEndState } from "./support/reduced-motion";
import { withoutScene } from "./support/scene";
import { isPhone } from "./support/phone";

/*
 * The homepage's opening (docs/design/DESIGN.md "The homepage, in order" and "The staff pass"): the opening line as the
 * page's one h1, with its two links; its supporting line; and one Staff pass, the current BNP Paribas one, hanging at
 * the right, or first and at the left on a phone, its strap running up between the name and Work.
 */

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const passes = (page: Page) => page.locator(".opening .pass");
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const supportLine = homeGlance.support.replaceAll("**", "");
const settled = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => true));

test.describe("The opening line", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the page has one h1, the approved line, whose two marked phrases lead to Work's BNP Paribas and to Things I make", async ({ page }) => {
    await expect(heading(page)).toHaveCount(1);
    // Read exactly, spaces included: a drawn stroke must not put a gap in what a screen reader says.
    await expect(heading(page)).toMatchAriaSnapshot(`- heading "${opening.headline}" [level=1]`);
    await expect(heading(page)).toHaveText(opening.headline);
    const links = heading(page).getByRole("link");
    await expect(links).toHaveText(["BNP Paribas", "products of my own."]);
    await expect(links.nth(0)).toHaveAttribute("href", "#bnp-paribas");
    await expect(links.nth(1)).toHaveAttribute("href", "#things-i-make");
    for (const link of await links.all()) {
      // One stroke of a pen, drawn by a mask, under the words.
      const pen = await link.evaluate((element) => {
        const style = getComputedStyle(element, "::before");
        return { drawn: /svg/.test(style.maskImage), inked: style.backgroundColor !== "rgba(0, 0, 0, 0)", wide: Number.parseFloat(style.width) > 40 };
      });
      expect(pen).toEqual({ drawn: true, inked: true, wide: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    }
    expect(await heading(page).evaluate((element) => getComputedStyle(element).fontFamily)).toMatch(/(^|, )newsreader,/i);
  });

  test("the supporting line follows under it, and nothing else does", async ({ page }) => {
    const support = page.locator(".opening__support");
    await expect(support).toHaveText(supportLine);
    expect(parseFloat(await support.evaluate((element) => getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(isPhone(page) ? 17 : 18);
    const [h1, line] = [(await heading(page).boundingBox())!, (await support.boundingBox())!];
    expect(line.y, "under the opening line").toBeGreaterThanOrEqual(h1.y + h1.height);
    await expect(page.locator(".opening__text > *")).toHaveCount(2);
  });

  test("the opening line, supporting line and the BNP Paribas pass are in the page with no script", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.reload();
    await expect(heading(page)).toHaveText(opening.headline);
    await expect(page.locator(".opening__support")).toHaveText(supportLine);
    await expect(passes(page)).toHaveCount(1);
    await expect(passes(page).first()).toBeVisible();
  });

  test("a visitor's wider letter spacing does not push the page sideways", async ({ page }) => {
    // WCAG 1.4.12: letter spacing 0.12em, word spacing 0.16em, line height 1.5, paragraph spacing 2em.
    await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe("The first screen", () => {
  for (const [w, h] of [[1440, 900], [1280, 720]] as const) {
    test(`at ${w} × ${h} nothing of Work shows before a scroll`, async ({ browser }, testInfo) => {
      test.skip(!/-1440-light$/.test(testInfo.project.name), "Sized here, once per engine");
      const context = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await context.newPage();
      await page.goto("/");
      await settled(page);
      await expect.poll(() => page.locator("#work").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(h);
      await context.close();
    });
  }

  test("the pass hangs from the top of the page, at the right, or first and at the left on a phone, clear of every word", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    const [header, text, card, strap, name] = [await box("[data-site-header]"), await box(".opening__text"), await box(".opening .pass__card"), await box(".opening .pass__lanyard"), await box(".site-header__name")];
    expect(card.y, "the card is under the header").toBeGreaterThan(header.y + header.height);
    if (width(page) > 720) {
      expect(card.x).toBeGreaterThanOrEqual(text.x + text.width);
    } else {
      // The card hangs a degree off true, so its outer box reaches a little lower than it does.
      expect(text.y, "the words read beneath the card").toBeGreaterThanOrEqual(card.y + card.height - 4);
      const work = await box('.site-nav a[href="#work"]');
      const middle = strap.x + strap.width / 2;
      expect(middle).toBeGreaterThan(name.x);
      expect(middle).toBeLessThan(work.x);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe("The staff pass", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("only the current BNP Paribas pass renders in the opening at every width, and no Work picture carries a pass", async ({ page }) => {
    await expect(passes(page)).toHaveCount(1);
    const bnp = passes(page).first();
    await expect(bnp).toBeVisible();
    await expect(bnp).toHaveRole("button");
    await expect(bnp).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#work .pass, .work__pass")).toHaveCount(0);
    const passWidth = await bnp.evaluate((element) => (element as HTMLElement).offsetWidth);
    expect(passWidth).toBeGreaterThanOrEqual(width(page) > 720 ? 248 : 180);
    expect(passWidth).toBeLessThanOrEqual(264);
    // Work's pictures keep their visible name at every width, including phones.
    for (const slug of ["bnp-paribas", "joveen", "optegra"] as const) {
      const head = await page.locator(`#${slug} .plate__name`).boundingBox();
      expect(head!.width, slug).toBeGreaterThan(40);
      expect(head!.height, slug).toBeGreaterThan(20);
    }
  });

  test("it prints the band, portrait, name, role, dates, status and barcode, with no results, and its name is its print", async ({ page }) => {
    const slug = "bnp-paribas";
    const pass = passes(page).first();
    const card = pass.locator(".pass__card");
    const { short } = passRecords[slug];
    const { role, dates } = roleStories[slug];
    await expect(card.locator(".pass__band")).toHaveText(short);
    await expect(card.locator(".pass__photo")).toHaveAttribute("src", /elias-evening-pass/);
    await expect(card.locator(".pass__who")).toHaveText(`Elias Bennett${role}${dates}`);
    await expect(card.locator(".pass__points")).toHaveCount(0);
    await expect(card.locator(".pass__status")).toHaveText(passStatus(passHang[slug].state).split(" · ").join(""));
    await expect(card.locator(".pass__holo")).toHaveCount(1);
    await expect(card.locator(".pass__photo")).toHaveCSS("filter", "none");
    await expect(card.locator(".pass__code")).toBeVisible();
    await expect(card).toHaveAttribute("aria-hidden", "true");
    await expect(pass).toHaveAccessibleName(passName(slug));
  });

  test("the clip's legs enter the slot and end at its lower edge, sitting cleanly below the top rail", async ({ page }) => {
    await settled(page);
    const pass = passes(page).first();
    const [rail, clip, slot] = await Promise.all([
      page.locator(".opening__rail").boundingBox(),
      pass.locator(".pass__clip").evaluate((element) => {
        const box = element.getBoundingClientRect();
        // The visible clip ends where its clip-path cuts the loop: 0.94em above the box's foot.
        return { top: box.top, bottom: box.bottom - 0.94 * parseFloat(getComputedStyle(element).fontSize), left: box.left, right: box.right };
      }),
      pass.locator(".pass__card .pass__slot").boundingBox(),
    ]);
    expect(clip.top, "the clip starts below the rail hairline").toBeGreaterThan(rail!.y + 12);
    expect(clip.bottom, "the loop goes into the slot").toBeGreaterThan(slot!.y);
    expect(Math.abs(clip.bottom - (slot!.y + slot!.height)), "and ends at its lower edge").toBeLessThanOrEqual(1.5);
  });

  test("every text on the pass is at least 13 px", async ({ page }) => {
    await settled(page);
    const sizes = await passes(page)
      .locator(".pass__card")
      .evaluateAll((cards) =>
        cards.flatMap((card) =>
          [...card.querySelectorAll<HTMLElement>("*")]
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
            .map((element) => [element.textContent!.trim(), parseFloat(getComputedStyle(element).fontSize)] as const),
        ),
      );
    expect(sizes.length).toBeGreaterThanOrEqual(5);
    for (const [text, size] of sizes) expect(size, text).toBeGreaterThanOrEqual(13);
  });

  test("the printed pass swings to rest once on arrival and rests at once with reduced motion", async ({ browser }) => {
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      const context = await browser.newContext({ reducedMotion });
      // Where the 3D scene can draw, it takes the printed pass's place and swings it itself (pass.spec).
      await withoutScene(context);
      const page = await context.newPage();
      await page.goto("/");
      // On a fresh arrival it drops from the rule first (the arrival, below); either way it swings once.
      const swings = () =>
        passes(page).evaluateAll((all) =>
          all.map((pass) => {
            const style = getComputedStyle(pass);
            return { swings: style.animationName.split(", ").filter((name) => name === "pass-swing").length, counts: [...new Set(style.animationIterationCount.split(", "))] };
          }),
        );
      await expect.poll(swings).toEqual([{ swings: reducedMotion === "reduce" ? 0 : 1, counts: ["1"] }]);
      await context.close();
    }
  });

  test("on hover the pass leans the other way and catches the light where the pointer is", async ({ page }) => {
    test.skip(!(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)), "Hover needs a fine pointer");
    // The suite runs with reduced motion; the hover's lean and light are motion, so the page is loaded again without it,
    // and without the 3D scene, which takes the printed pass's place wherever it can draw (pass.spec).
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await withoutScene(page);
    await page.reload();
    const pass = passes(page).first();
    await expect.poll(() => pass.evaluate((element) => element.getAnimations().length)).toBe(0);
    // It follows the pointer once the page's effects have run: useLanyard's gives the rail the spring just before.
    await expect.poll(() => page.locator(".opening__rail").evaluate((element) => element.style.getPropertyValue("--home-ease"))).toMatch(/^linear\(/);
    const rest = await pass.evaluate((element) => getComputedStyle(element).transform);
    const card = pass.locator(".pass__card");
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.3);
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.3);
    await expect.poll(() => card.evaluate((element) => element.style.getPropertyValue("--light-x"))).toMatch(/^7\d(\.\d+)?%$/);
    await expect.poll(() => pass.evaluate((element) => getComputedStyle(element).transform)).not.toBe(rest);
    await expect(pass.locator(".pass__sheen")).toHaveCSS("opacity", "1");
  });

  test("the pass is a keyboard stop with the one focus ring round its card, and Enter turns it over (pass.spec)", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not Tab to buttons by default");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const pass = passes(page).first();
    // Enter turns it once the page has hydrated: useLanyard gives the rail the spring the flat pass goes home on.
    await expect.poll(() => page.locator(".opening__rail").evaluate((element) => element.style.getPropertyValue("--home-ease"))).toMatch(/^linear\(/);
    await pass.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(pass).toBeFocused();
    await expect(pass).toHaveCSS("outline-style", "none");
    const card = pass.locator(".pass__card");
    await expect(card).toHaveCSS("outline-style", "solid");
    await expect(card).toHaveCSS("outline-width", "2px");
    await expect(card).toHaveCSS("outline-offset", "3px");
    await page.keyboard.press("Enter");
    await expect(pass).toHaveAttribute("aria-pressed", "true");
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text in the opening and on the pass passes AA (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.reload();
      await settled(page);
      // The pass's print is hidden from assistive technology, which the measure skips, so it is measured with it shown.
      await page.evaluate(() => document.querySelectorAll(".opening [aria-hidden='true']").forEach((element) => element.removeAttribute("aria-hidden")));
      const texts = (await page.locator(".opening").evaluateAll((elements) => elements.map((element) => (element as HTMLElement).innerText))).join("\n");
      const readings = (await renderedContrast(page)).filter((reading) => texts.includes(reading.text));
      for (const expected of [supportLine.slice(0, 20), "BNP Paribas", "Valid", roleStories["bnp-paribas"].role]) {
        expect(readings.some((reading) => reading.text.includes(expected)), expected).toBe(true);
      }
      expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
    });
  }
});

/*
 * The arrival (DESIGN.md "Motion"): on a fresh visit to the homepage with motion, the boot script sets `data-arrive`
 * before the first paint. The words paint whole and only the pass drops and swings. It lifts after 3 s or at the first
 * key press, and never plays on a return, a hash or with reduced motion.
 */
test.describe("The arrival", () => {
  const arriving = (page: Page) => page.evaluate(() => document.documentElement.hasAttribute("data-arrive"));

  test("on a fresh visit the pass drops and swings, the words paint whole, and it lifts within 3 s", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference" });
    await withoutScene(context);
    const page = await context.newPage();
    // Read as soon as the document is in: the arrival lifts 3 s after the boot script runs, whatever is still loading.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(passes(page).first()).toHaveCSS("animation-name", /arrive-drop/);
    for (const words of [heading(page), page.locator(".opening__support"), page.locator(".site-header__name")]) await expect(words).toHaveCSS("animation-name", "none");
    await expect.poll(() => arriving(page), { timeout: 5000 }).toBe(false);
    await context.close();
  });

  test("a key press lifts it at once", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference" });
    await withoutScene(context);
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect.poll(() => arriving(page), { message: "the arrival is playing" }).toBe(true);
    await page.keyboard.press("Tab");
    await expect.poll(() => arriving(page)).toBe(false);
    await context.close();
  });

  test("does not play with a hash, on another page, or with reduced motion, and the opening shows its end state", async ({ browser }) => {
    const moving = await browser.newContext({ reducedMotion: "no-preference" });
    await withoutScene(moving);
    const page = await moving.newPage();
    for (const path of ["/#work", "/things-i-make"]) {
      await page.goto(path);
      await expect.poll(() => arriving(page), { message: path }).toBe(false);
    }
    await moving.close();

    const still = await browser.newContext({ reducedMotion: "reduce" });
    await withoutScene(still);
    const reduced = await still.newPage();
    await reduced.goto("/");
    expect(await arriving(reduced)).toBe(false);
    const opening_ = reduced.locator(".opening");
    await expectEndState(
      opening_,
      () => opening_.locator(".opening__line, .opening__support").evaluateAll((all) => [...new Set(all.map((element) => getComputedStyle(element).opacity))]),
      ["1"],
    );
    await still.close();
  });
});
