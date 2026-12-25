import type { Page } from "@playwright/test";

/** A touchscreen in Chromium, driven point by point (Playwright's own touchscreen only taps). */
export async function finger(page: Page) {
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) => client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  return {
    async down(at: { x: number; y: number }) {
      await touch("touchStart", at.x, at.y);
    },
    async move(from: { x: number; y: number }, dx: number, dy: number) {
      for (let step = 1; step <= 10; step += 1) await touch("touchMove", from.x + (dx * step) / 10, from.y + (dy * step) / 10);
    },
    async up() {
      await touch("touchEnd");
    },
  };
}

/**
 * Makes a touch read as Safari on iOS sends it: with no listener on its target that could cancel it, it cannot be
 * cancelled. Call it before the page loads.
 */
export const asOnAnIphone = (page: Page) =>
  page.addInitScript(() => {
    const add = EventTarget.prototype.addEventListener;
    const firm = new WeakSet<EventTarget>();
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (type === "touchstart" && typeof options === "object" && options.passive === false) firm.add(this);
      add.call(this, type, listener, options);
    };
    const cancelable = Object.getOwnPropertyDescriptor(Event.prototype, "cancelable")!.get!;
    Object.defineProperty(TouchEvent.prototype, "cancelable", {
      get(this: TouchEvent) {
        return cancelable.call(this) && (this.type !== "touchstart" || this.composedPath().some((target) => firm.has(target)));
      },
    });
  });
