/*
 * The names of the pictures' objects, each of which turns its picture over, and what the visitor's pass counts. verify:copy
 * holds the words against docs/content/redesign-copy.md.
 *
 * No runtime imports, so Node can load it directly as well as Next.
 */

/** An object's name, as its picture's subject gives it: "Look behind the Joveen picture", and once turned, the way back. */
export const objectName = (subject: string, open: boolean) => (open ? `Turn back the ${subject} picture` : `Look behind the ${subject} picture`);

/** Both of an object's names, for the picture that holds it. */
export const objectNames = (subject: string) => ({ look: objectName(subject, false), back: objectName(subject, true) });

const visit = "This visit:";
const priced = (count: string) => `${count} paths priced`;
/** The visit's count, on the visitor's pass. */
export const receiptCopy = {
  visit,
  priced,
  flags: (count: string) => `${count} flags flipped`,
  seed: "New seed",
} as const;
