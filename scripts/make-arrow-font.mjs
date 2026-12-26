// Draws the site's one arrow as a font of three letters, → ← ↗, and prints it as the data URL calm-ground.css holds
// ("One arrow"). Neither typeface has an arrow, so each browser took its own from another font, at another size.
// Run it again only to change the drawing: node scripts/make-arrow-font.mjs

/** Outlines in thousandths of the words' size, clockwise, from the line the words stand on. */
const right = [[50, 362], [689, 362], [531, 521], [590, 580], [850, 320], [590, 60], [531, 119], [689, 278], [50, 278]];
const out = [[200, 580], [600, 580], [600, 180], [516, 180], [516, 437], [139, 60], [80, 119], [457, 496], [200, 496]];
const left = right.map(([x, y]) => [900 - x, y]).reverse();
/** In the order of the letters they are: nothing, ←, →, ↗, and the mark that asks for text and not a picture. */
const glyphs = [
  { code: null, wide: 500, points: [] },
  { code: 0x2190, wide: 900, points: left },
  { code: 0x2192, wide: 900, points: right },
  { code: 0x2197, wide: 630, points: out },
  { code: 0xfe0e, wide: 0, points: [] },
];

const u16 = (...values) => Buffer.concat(values.map((value) => Buffer.from([(value >> 8) & 255, value & 255])));
const u32 = (...values) => Buffer.concat(values.map((value) => u16((value >>> 16) & 0xffff, value & 0xffff)));
const padded = (buffer) => Buffer.concat([buffer, Buffer.alloc((4 - (buffer.length % 4)) % 4)]);
const bounds = (points) => [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y)), Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, y]) => y))];

const outlines = glyphs.map(({ points }) => {
  if (!points.length) return Buffer.alloc(0);
  const steps = (axis) => points.map((point, index) => point[axis] - (index ? points[index - 1][axis] : 0));
  return padded(Buffer.concat([u16(1, ...bounds(points)), u16(points.length - 1, 0), Buffer.alloc(points.length, 1), u16(...steps(0)), u16(...steps(1))]));
});
let end = 0;
const places = [0, ...outlines.map((outline) => (end += outline.length))];

const coded = glyphs.map(({ code }, index) => ({ code, index })).filter(({ code }) => code !== null);
const segments = [...coded.map(({ code, index }) => ({ code, delta: (index - code) & 0xffff })), { code: 0xffff, delta: 1 }];
const size = 2 ** Math.floor(Math.log2(segments.length));
const map = Buffer.concat([
  u16(segments.length * 2, size * 2, Math.log2(size), (segments.length - size) * 2),
  u16(...segments.map(({ code }) => code), 0),
  u16(...segments.map(({ code }) => code)),
  u16(...segments.map(({ delta }) => delta)),
  u16(...segments.map(() => 0)),
]);
const [up, down] = [800, -200];
const name = Buffer.from("Arrows", "utf16le").swap16();
const names = [1, 2, 4, 6];
const tables = {
  "OS/2": Buffer.concat([u16(4, 720, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0), Buffer.alloc(10), u32(0, 0, 0, 0), Buffer.from("    "), u16(0x40, 0x2190, 0xfe0e, up, down, 0, up, -down), u32(1, 0), u16(500, 700, 0, 32, 1)]),
  cmap: Buffer.concat([u16(0, 1, 3, 1), u32(12), u16(4, map.length + 6, 0), map]),
  glyf: Buffer.concat(outlines),
  head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, 1000), Buffer.alloc(16), u16(40, 0, 860, 580, 0, 8, 2, 1, 0)]),
  hhea: Buffer.concat([u32(0x10000), u16(up, down, 0, 900, 0, 0, 860, 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)]),
  hmtx: Buffer.concat(glyphs.map(({ wide, points }) => u16(wide, points.length ? bounds(points)[0] : 0))),
  loca: u32(...places),
  maxp: Buffer.concat([u32(0x10000), u16(glyphs.length, 9, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)]),
  name: Buffer.concat([u16(0, names.length, 6 + names.length * 12), ...names.map((id) => u16(3, 1, 0x409, id, name.length, 0)), name]),
  post: u32(0x30000, 0, 0, 0, 0, 0, 0, 0),
};

const sum = (buffer) => {
  let total = 0;
  for (let at = 0; at < buffer.length; at += 4) total = (total + buffer.readUInt32BE(at)) >>> 0;
  return total;
};
const entries = Object.entries(tables);
const log = Math.floor(Math.log2(entries.length));
let offset = 12 + entries.length * 16;
const directory = [u32(0x10000), u16(entries.length, 2 ** log * 16, log, (entries.length - 2 ** log) * 16)];
for (const [tag, table] of entries) {
  directory.push(Buffer.from(tag), u32(sum(padded(table)), offset, table.length));
  offset += padded(table).length;
}
const font = Buffer.concat([...directory, ...entries.map(([, table]) => padded(table))]);
const head = 12 + entries.length * 16 + entries.slice(0, entries.findIndex(([tag]) => tag === "head")).reduce((total, [, table]) => total + padded(table).length, 0);
font.writeUInt32BE((0xb1b0afba - sum(font)) >>> 0, head + 8);
console.log(`data:font/ttf;base64,${font.toString("base64")}`);
