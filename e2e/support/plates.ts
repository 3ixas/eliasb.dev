import { expect, type Locator } from "@playwright/test";

/** Brings a control into view and waits for React to have attached its handlers: an object's code comes as the page nears it. */
export async function hydrated(control: Locator) {
  await control.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => control.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
}

/** Turns a picture over from the keyboard and back with Escape: `look` names its handle closed, `back` open. The side that is not showing is inert. */
export async function turned(look: Locator, back: Locator) {
  const under = (handle: Locator) => handle.locator("xpath=following-sibling::*[contains(@class,'under')]");
  await look.press("Enter");
  await expect(back).toHaveAttribute("aria-expanded", "true");
  await expect(under(back)).not.toHaveAttribute("inert", /.*/);
  await back.press("Escape");
  await expect(look).toHaveAttribute("aria-expanded", "false");
  await expect(look).toBeFocused();
  await expect(under(look)).toHaveAttribute("inert", "");
}
