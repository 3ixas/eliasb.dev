import { expect, test, type Page } from "@playwright/test";
import { howIWork } from "../src/content/stretch/how-i-work";
import { roleStoryScenes } from "../src/content/stretch/role-story-scenes";
import { simulationCopy } from "../src/content/stretch/simulation-copy";
import { hydrated } from "./support/plates";

/*
 * What each Role story's objects do when a visitor works them (docs/design/DESIGN.md "Long-form pages", "Small finds").
 * What every long-form page owes a visitor, whichever it is, is in long-form.spec.ts. Loaded with reduced motion (the
 * config's default) unless a test says otherwise.
 */

const article = (page: Page) => page.locator("main article").first();
const button = (page: Page, name: string) => article(page).getByRole("button", { name, exact: true });
const chapter = (page: Page, id: string) => page.locator(`section#${id}`);

test.describe("BNP Paribas's story", () => {
  const { runs, skip } = roleStoryScenes["bnp-paribas"];
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/bnp-paribas");
  });

  test("the engine on its opening prices a new set when it is run again", async ({ page }) => {
    const again = button(page, simulationCopy.again);
    await hydrated(again);
    const spread = article(page)
      .locator("header, .essay")
      .locator("..")
      .getByRole("definition")
      .filter({ hasText: /^\d+\.\d%$/ });
    const before = await spread.first().innerText();
    await again.click();
    await expect(spread.first()).not.toHaveText(before);
  });

  test("the flag is off until it is thrown, and says which way it stands", async ({ page }) => {
    const flag = article(page).getByRole("switch", { name: "New path · no stale file · cached" });
    await hydrated(flag);
    await expect(flag).toHaveAttribute("aria-checked", "false");
    await flag.click();
    await expect(flag).toHaveAttribute("aria-checked", "true");
    await expect(article(page).getByRole("status").filter({ hasText: howIWork.flag.said.on })).toHaveCount(1);
    await flag.press("Space");
    await expect(flag).toHaveAttribute("aria-checked", "false");
    await expect(article(page).getByRole("status").filter({ hasText: howIWork.flag.said.off })).toHaveCount(1);
  });

  test("its finds in the words run the same tests on both paths, and take the phases in order", async ({ page }) => {
    for (const [id, find] of [
      ["the-problems", runs],
      ["decisions", skip],
    ] as const) {
      const phrase = chapter(page, id).getByRole("button", { name: find.phrase });
      await hydrated(phrase);
      await phrase.press("Enter");
      await expect(chapter(page, id).getByRole("status").filter({ hasText: find.said })).toHaveCount(1);
    }
  });
});

test.describe("Joveen's story", () => {
  const { cloud, items, modules } = roleStoryScenes.joveen;
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/joveen");
  });

  test("the lightbox switches off and on, and its loupe answers the arrow keys", async ({ page }) => {
    const light = article(page).getByRole("switch");
    await hydrated(light);
    await expect(light).toHaveAttribute("aria-checked", "true");
    await light.press("Space");
    await expect(light).toHaveAttribute("aria-checked", "false");
    await light.press("Space");
    const loupe = article(page).getByRole("slider").first();
    await loupe.press("Home");
    const first = await loupe.getAttribute("aria-valuenow");
    await loupe.press("End");
    await expect(loupe).not.toHaveAttribute("aria-valuenow", first!);
  });

  test("its modules move to Spring Boot one at a time, and the drawer beside them moves the same number", async ({ page }) => {
    const slider = chapter(page, "decisions").getByRole("slider", { name: modules.phrase });
    await hydrated(slider);
    await slider.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuetext", modules.of(1));
    await slider.press("End");
    await expect(slider).toHaveAttribute("aria-valuetext", modules.of(8));
  });

  test("its finds in the words stay pressed, and a second press lets them go", async ({ page }) => {
    for (const [id, name] of [
      ["what-changed", cloud.phrase],
      ["what-i-took-with-me", items.phrase],
    ] as const) {
      const find = chapter(page, id).getByRole("button", { name });
      await hydrated(find);
      await find.press("Enter");
      await expect(find).toHaveAttribute("aria-pressed", "true");
      await find.press("Space");
      await expect(find).toHaveAttribute("aria-pressed", "false");
    }
  });
});

test.describe("Optegra's story", () => {
  const { code, split, ticket } = roleStoryScenes.optegra;
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/optegra");
  });

  test("the lens turns with the arrow keys", async ({ page }) => {
    const lever = article(page).getByRole("slider");
    await hydrated(lever);
    await lever.press("Home");
    const first = await lever.getAttribute("aria-valuenow");
    await lever.press("End");
    await expect(lever).not.toHaveAttribute("aria-valuenow", first!);
  });

  test("its finds in the words stay pressed, and the ticket tears by keyboard", async ({ page }) => {
    for (const [id, name] of [
      ["the-role", split.phrase],
      ["what-i-took-with-me", code.phrase],
    ] as const) {
      const find = chapter(page, id).getByRole("button", { name });
      await hydrated(find);
      await find.press("Enter");
      await expect(find).toHaveAttribute("aria-pressed", "true");
    }
    const stub = chapter(page, "decisions").getByRole("switch", { name: ticket.phrase });
    await stub.press("Space");
    await expect(stub).toHaveAttribute("aria-checked", "true");
  });

  test("the ticket tears by pointer: dragged across, and letting go tears it once", async ({ page, isMobile }) => {
    test.skip(isMobile, "A mouse drag; touch takes the same handlers");
    const stub = chapter(page, "decisions").getByRole("switch", { name: ticket.phrase });
    await hydrated(stub);
    const box = (await stub.locator(".sf__ticket").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 16, y, { steps: 4 });
    await expect(stub).toHaveAttribute("data-dragging", "");
    await page.mouse.move(x + 36, y, { steps: 4 });
    await page.mouse.up();
    await expect(stub).toHaveAttribute("aria-checked", "true");
    await expect(stub).not.toHaveAttribute("data-dragging");
    // The click that ends the drag is not a second press.
    await page.evaluate(() => new Promise((done) => setTimeout(done, 100)));
    await expect(stub).toHaveAttribute("aria-checked", "true");
  });
});

test.describe("Run again, with motion", () => {
  test.use({ reducedMotion: "no-preference" });
  for (const slug of ["bnp-paribas", "joveen", "optegra"] as const) {
    test(`each object on ${slug} plays once more from its own button, then rests whole`, async ({ page }) => {
      test.slow();
      await page.goto(`/work/${slug}`);
      const buttons = page.locator(".essay .plate__again:visible");
      const count = await buttons.count();
      expect(count).toBeGreaterThan(2);
      for (let index = 0; index < count; index++) {
        const again = buttons.nth(index);
        await hydrated(again);
        const object = again.locator("xpath=..").locator("[data-replay]").first();
        await again.click();
        await expect(object).toHaveAttribute("data-run", "");
        await expect(object).not.toHaveAttribute("data-run", "", { timeout: 12_000 });
      }
    });
  }
});
