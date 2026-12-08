import { expect, type Page } from "@playwright/test";

/** A mark a surface draws, and the property that draws it. */
export type Mark = {
  selector: string;
  property: "fill" | "stroke" | "background-color" | "color" | "border-top-color" | "outline-color";
  /** When the mark is drawn by a pseudo-element. */
  pseudo?: "::before" | "::after";
};

/** The colours each mark computes to, every match of its selector, on the page as it is now. */
export const markColours = <Name extends string>(page: Page, marks: Record<Name, Mark>) =>
  page.evaluate(
    (marks) =>
      Object.fromEntries(
        Object.entries(marks).map(([name, { selector, property, pseudo }]) => [
          name,
          [...document.querySelectorAll(selector)].map((element) => getComputedStyle(element, pseudo).getPropertyValue(property)),
        ]),
      ) as Record<string, string[]>,
    marks as Record<string, Mark>,
  ) as Promise<Record<Name, string[]>>;

/**
 * The forced-colours harness for one surface (docs/design/DESIGN.md "Craft bar"): with forced colours on, each mark the
 * surface lists is drawn, every match of it, in a colour that shows: not transparent, not `none`, and not the page's own
 * colour, which is what an authored background or fill the system took away comes out as. Each surface slice calls it
 * with its own marks on a page loaded with `forcedColors: "active"` (held on Chromium, which emulates it), and asserts
 * which marks must stay apart from each other with the colours it returns.
 */
export async function expectMarksShow<Name extends string>(page: Page, marks: Record<Name, Mark>) {
  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches), "the page is loaded with forced colours").toBe(true);
  const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const hidden = [canvas, "none", "transparent", "rgba(0, 0, 0, 0)", ""];
  // Marks can arrive after hydration or a transition, so the check waits for every one to show before reading them.
  await expect
    .poll(async () => {
      const colours = await markColours(page, marks);
      return (Object.keys(marks) as Name[]).flatMap((name) =>
        colours[name].length === 0 ? [`${name} is missing`] : colours[name].filter((colour) => hidden.includes(colour)).map((colour) => `${name} is hidden: ${colour || "empty"}`),
      );
    }, { message: "every mark shows in forced colours" })
    .toEqual([]);
  return markColours(page, marks);
}
