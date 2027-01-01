import type { Page } from "@playwright/test";

/** Whether this page is at the site's phone width, which has its own sizes (DESIGN.md "The phone"). */
export const isPhone = (page: Page) => page.viewportSize()!.width <= 720;
