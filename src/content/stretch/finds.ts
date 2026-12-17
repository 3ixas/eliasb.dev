/*
 * The visit's finds (DESIGN.md "Finds, objects and the receipt"): the seven objects that count, in the order their
 * sockets sit on the receipt and on a Staff pass's back, and the words that go with finding them and keeping count. Six
 * sit on the homepage's pictures and one, the data file, on the BNP Paribas Role story. The words are the Take D copy
 * deck's ("Site-wide" finds and "Receipt"), which verify:copy holds both ways.
 *
 * No runtime imports, so Node can load it directly as well as Next.
 */

/** Each object as the visit records it, with the name a screen reader is told when it is found. */
export const finds = [
  { key: "chip", name: "chip" },
  { key: "stopwatch", name: "stopwatch" },
  { key: "eye", name: "eye" },
  { key: "key", name: "key" },
  { key: "hourglass", name: "hourglass" },
  { key: "tomato", name: "tomato timer" },
  { key: "file", name: "data file" },
] as const;

export type FindKey = (typeof finds)[number]["key"];

export const findKeys: readonly FindKey[] = finds.map(({ key }) => key);

/** An object's name, as its picture's subject gives it: "Look behind the Joveen picture", and once turned, the way back. */
export const objectName = (subject: string, open: boolean) => (open ? `Turn back the ${subject} picture` : `Look behind the ${subject} picture`);

/** Both of an object's names, for the picture that holds it. */
export const objectNames = (subject: string) => ({ look: objectName(subject, false), back: objectName(subject, true) });

/** Read when an object is found for the first time this visit: "Found the chip. 1 of 7." or, the last, "All 7 found." */
export const foundLine = (name: string, count: number) => `Found the ${name}. ${count >= finds.length ? `All ${finds.length} found.` : `${count} of ${finds.length}.`}`;

const visit = "This visit:";
const priced = (count: string) => `${count} paths priced`;
/** The receipt (DESIGN.md "The homepage, in order" 7): one line above Say hello that keeps the visit's count. */
export const receiptCopy = {
  visit,
  priced,
  paths: (count: string) => `${visit} ${priced(count)}`,
  found: (count: number) => (count === 0 ? `${finds.length} to find` : count >= finds.length ? `All ${finds.length} found` : `${count} of ${finds.length} found`),
  flags: (count: string) => `${count} flags flipped`,
  seed: "New seed",
} as const;
