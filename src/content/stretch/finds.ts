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

/**
 * The finds there are under the calm variant: BNP Paribas's sheet, Joveen's lightbox, Optegra's lens, Threshold's jar,
 * Argus Risk's tags and Flowtime's timer are worked by hand and turn over by a press on themselves, so their chip,
 * stopwatch, eye, key, hourglass and tomato are not there to find, and nothing counts them.
 */
const worked: readonly FindKey[] = ["chip", "stopwatch", "eye", "key", "hourglass", "tomato"];
export const calmFindKeys: readonly FindKey[] = findKeys.filter((key) => !worked.includes(key));

/** An object's name, as its picture's subject gives it: "Look behind the Joveen picture", and once turned, the way back. */
export const objectName = (subject: string, open: boolean) => (open ? `Turn back the ${subject} picture` : `Look behind the ${subject} picture`);

/** Both of an object's names, for the picture that holds it. */
export const objectNames = (subject: string) => ({ look: objectName(subject, false), back: objectName(subject, true) });

/** Read when an object is found for the first time this visit: "Found the chip. 1 of 7." or, the last, "All 7 found." */
export const foundLine = (name: string, count: number, all: number = finds.length) => `Found the ${name}. ${count >= all && all > 1 ? `All ${all} found.` : `${count} of ${all}.`}`;

/** The receipt (DESIGN.md "The homepage, in order" 7): one line above Say hello that keeps the visit's count. */
export const receiptCopy = {
  paths: (count: string) => `This visit: ${count} paths priced`,
  found: (count: number, all: number = finds.length) => (count === 0 ? `${all} to find` : count >= all && all > 1 ? `All ${all} found` : `${count} of ${all} found`),
  flags: (count: string) => `${count} flags flipped`,
  seed: "New seed",
} as const;
