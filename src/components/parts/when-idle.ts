/** Runs `work` in the browser's next quiet moment, or within half a second if none comes (Safari has no idle callback). */
export function whenIdle(work: () => void) {
  if ("requestIdleCallback" in window) requestIdleCallback(work, { timeout: 500 });
  else setTimeout(work, 0);
}
