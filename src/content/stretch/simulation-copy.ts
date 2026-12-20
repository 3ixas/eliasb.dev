/*
 * The BNP Paribas simulation's words (DESIGN.md "Figures", #457), on their own so the plot's client code can carry them
 * without the Role stories. They are approved copy: docs/content/redesign-copy.md ("Work" and "Role stories") lists
 * them and verify:copy checks them; the homepage's BNP Paribas picture reads its labels, readout and settled line here.
 */
const formatSpread = (spread: number) => `${(spread * 100).toFixed(1)}%`;

/** One price against today's level: "1.2% above today", or level with it when it rounds to nothing. */
const formatPrice = (change: number) => {
  const size = Math.abs(change * 100).toFixed(1);
  return size === "0.0" ? "level with today" : `${size}% ${change > 0 ? "above" : "below"} today`;
};

export const simulationCopy = {
  title: "How the pricing engines work",
  start: "Today",
  end: "Horizon",
  price: "One price",
  // The Role story's caption is the live sentence marked "Illustrative." (S3).
  caption: "Illustrative. Thousands of possible market paths go in; a price and its risk come out.",
  description:
    "Illustrative simulated paths from today to the horizon. Each endpoint is a dot stacked at the right edge, and a dashed line at their average is labelled one price.",
  again: "Run again",
  paths: "Paths",
  spread: "10th–90th spread",
  formatSpread,
  formatPrice,
  settled: (paths, change, spread) => `${paths} paths: one price, ${formatPrice(change)}; 10th–90th spread ${formatSpread(spread)}.`,
  // The homepage's stage (`?stage=a|b`): one line a beat. Draft, awaiting Elias.
  stage: {
    a: ["Simulated paths, from today to the horizon.", "Ten, then a hundred, then a thousand paths.", "Their average is one price.", "A pricer, a phase at a time, into the engine."],
    b: ["Ten, then a hundred, then a thousand paths, from today to the horizon.", "Their average is one price.", "A pricer, a phase at a time, into the engine."],
  },
} as const satisfies {
  title: string;
  start: string;
  end: string;
  price: string;
  caption: string;
  description: string;
  again: string;
  paths: string;
  spread: string;
  formatSpread: (spread: number) => string;
  formatPrice: (change: number) => string;
  settled: (paths: string, change: number, spread: number) => string;
  stage: { a: readonly string[]; b: readonly string[] };
};
