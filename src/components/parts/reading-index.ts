/** How far down the window a section's top may be and still count as the one in view: a third of the way. */
const READING_LINE = 1 / 3;

/**
 * Which of several sections, given their tops on the screen in page order, is the one being read: the last whose top has
 * passed the reading line, or -1 above the first. At the foot of the page the last counts, since a short one never
 * reaches the line. It reads nothing itself: the caller passes
 * what it measured, so a frame that reads first and writes after stays that way.
 */
export function readingIndex(tops: readonly (number | undefined)[], screen: { height: number; rest: number }): number {
  // At the foot: no more than 2 px left to scroll.
  if (screen.rest <= 2) return tops.length - 1;
  const line = screen.height * READING_LINE;
  return tops.findLastIndex((top) => top !== undefined && top <= line);
}
