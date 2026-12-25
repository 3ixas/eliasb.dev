/** The spine's largest lettering, and its smallest before it is left off, in the scene's units. */
const LARGEST = 24;
const SMALLEST = 13;
/** The room along the spine, and a letter's width as a share of its size in Newsreader at this weight. */
const ROOM = 238;
const LETTER = 0.53;

/** How large a title is lettered on the book's spine so that it fits, or null when it would be too small to read on a book this much of the full height. */
export function spineSize(title: string, height = 1) {
  const size = Math.min(LARGEST, ROOM / (title.length * LETTER));
  return size * height < SMALLEST ? null : Math.floor(size * 10) / 10;
}

/** How large a title or a name is printed where there is no cover or poster, so its longest word keeps to one line this wide. */
export function printSize(text: string, room: number, largest: number) {
  const longest = Math.max(1, ...text.split(/[\s-]+/).map((word) => word.length));
  return Math.floor(Math.min(largest, room / (longest * LETTER)) * 10) / 10;
}
