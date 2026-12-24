/*
 * The homepage's path (docs/design/DESIGN.md "The path"): Elias's working life as one line, drawn to scale, that branches
 * with each new thing he took on. Its words and its dates, in their own module so its client code carries nothing else.
 * Copy is from docs/content/redesign-copy.md ("The path"); verify:copy checks it, and verify:path checks the dates
 * against the Role stories.
 */

/** Whose colour a line takes: the job before engineering, the first engineering job, the bank, or his own work. */
export type PathKind = "before" | "joveen" | "bank" | "own";

export type PathLine = {
  /** At the line's tip while it is drawn. */
  name: string;
  kind: PathKind;
  /** When it began, in months from September 2021; the first line began before the drawing does, and is seen from 0. */
  from: number;
  /** The line it left, by its place in this list. */
  left?: number;
  /** When the job ended, if it has. */
  until?: number;
  /** Its row, once the story is told: what it is, what came of it, and where that is told in full. */
  row: { title: string; text: string; href: string };
  /** What the row shows: a screenshot, or a figure where there is nothing to photograph. */
  show: { src: string } | { figure: string };
};

/** Top to bottom, as they are drawn. */
export const pathLines: readonly PathLine[] = [
  { name: "Marketing", kind: "before", from: 0, until: 35, row: { title: "Optegra", text: "Google speed checks: 62% to 88%", href: "/work/optegra" }, show: { src: "/work/optegra/home.webp" } },
  { name: "Coding", kind: "joveen", from: 29, until: 46, left: 0, row: { title: "Joveen", text: "We cut page load by 40%", href: "/work/joveen" }, show: { src: "/work/joveen/home-desktop.webp" } },
  { name: "Pricing engines", kind: "bank", from: 46, left: 1, row: { title: "BNP Paribas", text: "Production C# within six months", href: "/work/bnp-paribas" }, show: { figure: "6 mo" } },
  { name: "AI workflow", kind: "bank", from: 52.5, left: 2, row: { title: "My AI workflow", text: "A two-week job in a couple of days", href: "/work/bnp-paribas#what-changed" }, show: { figure: "Days" } },
  { name: "Digitisation competition", kind: "bank", from: 49.5, left: 2, row: { title: "The bank’s competition", text: "I led a team of four and we won", href: "/work/bnp-paribas#what-changed" }, show: { figure: "1st" } },
  { name: "Risk Event Tracker", kind: "own", from: 43, left: 1, row: { title: "Risk Event Tracker", text: "My C# practice before the bank", href: "/things-i-make#risk-event-tracker" }, show: { src: "/work/risk-event-tracker/request.webp" } },
  { name: "Threshold", kind: "own", from: 55.5, left: 5, row: { title: "Threshold", text: "A clearer view of what moving could cost", href: "/things-i-make/threshold" }, show: { src: "/work/threshold/answer.webp" } },
  { name: "Argus Risk", kind: "own", from: 52.9, left: 5, row: { title: "Argus Risk", text: "Shows where its numbers come from", href: "/things-i-make/argus-risk" }, show: { src: "/work/argus/dashboard.webp" } },
  { name: "Flowtime", kind: "own", from: 52, left: 5, row: { title: "Flowtime", text: "Breaks that match how long you focused", href: "/things-i-make/flowtime" }, show: { src: "/work/flowtime/break.webp" } },
  { name: "Ask Professor Past", kind: "own", from: 44, left: 5, row: { title: "Ask Professor Past", text: "History you can talk to", href: "/things-i-make#ask-professor-past" }, show: { src: "/work/ask-professor-past/chat.webp" } },
];

export const pathCopy = {
  /** One caption a beat. */
  beats: [
    { lead: "I started out in marketing.", text: "The best part was working with the engineers who built our website." },
    { lead: "In early 2024 I started coding in my spare time.", text: "A friend loved his work so much that even a hectic week sounded exciting, and I wanted that from mine." },
    { lead: "That August I got my first job as a software engineer.", text: "It was at Joveen, an online shop, and I did a coding bootcamp alongside it." },
    { lead: "In July 2025 I joined BNP Paribas.", text: "I’d never written production C#, only a practice API to get ready. Now I’m the team’s only C# engineer." },
    { lead: "I built an AI workflow that makes the work quicker.", text: "Several teams across the department use it now." },
    { lead: "I also build products of my own.", text: "I started Threshold because my friends had no clear idea what renting would cost." },
    { lead: "What I’ve worked on so far" },
  ] as readonly { lead: string; text?: string }[],
  months: { figure: "6 months", text: "from never writing production C# to shipping it." },
  /** The figure counts down from two weeks to two days. */
  pricer: { from: "2 weeks", days: (count: number) => `${count} days`, text: "or so to add a new pricing model to the bank’s engine. It usually takes about two weeks." },
  /** Names on the whole line, where the page does not hold. */
  marks: [
    { name: "Marketing", at: 0 },
    { name: "Coding", at: 29 },
    { name: "Joveen", at: 35 },
    { name: "BNP Paribas", at: 46 },
  ],
  /** The end: what the bank's lines and his own come to today. */
  now: {
    heading: "What I do now",
    bank: { where: "At BNP Paribas", text: "I look after the C# side of the pricing and risk engines, and I take each change from planning it through to reviewing it." },
    own: { where: "In my own time", text: "I build projects to solve a problem I’ve run into, or to understand how something works. Flowtime started because Pomodoro kept cutting me off, and I built Argus Risk to understand a risk system end to end. I’m also completing a computing degree in my own time, to build stronger foundations and formalise my move into software engineering." },
  },
  description: "A line drawn to scale from September 2021 to now. It is a single line until early 2024, then it branches with each new thing I took on: ten lines by the end.",
} as const;
