/*
 * The project catalogue behind Work (docs/specs/STRETCH-REDESIGN-SPEC.md,
 * "Content model"; copy approved in docs/content/redesign-copy.md).
 *
 * To add a project, add one entry to `projects`; its slug becomes a
 * `ProjectSlug` by itself. To change what is featured, edit `featuredSlugs`: it
 * is the one ordered list, up to three slugs (a misspelling does not compile),
 * and the Project index is everything else. A featured project needs a case study, a
 * screenshot and its colours; `assertCatalogue` fails the build when it doesn't.
 *
 * Its one runtime import carries a .ts extension, so Node can load it directly (the
 * contract script) as well as Next.
 */
import { panelColourProblems, TEXT_LIMITS, type PanelColours } from "./stretch/story.ts";

/** What the /things-i-make filters group by: Products, Systems or Experiments. */
export const PROJECT_CATEGORIES = ["products", "systems", "experiments"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type ProjectImage = { src: string; alt: string; width: number; height: number };

/**
 * The one legible detail of a screenshot that is the project's object at 44 px: where it sits in the image
 * (`x` and `y`, as fractions of its width and height) and how far the image is zoomed beyond covering the
 * 44 px square (`zoom`, at least 1).
 */
export type ProjectCrop = { x: number; y: number; zoom: number };

export type Project = {
  slug: string;
  name: string;
  /** One line, the thing the project does for someone. */
  outcome: string;
  /** Shown beside the year: "Product · Data visualisation". */
  type: string;
  year: number;
  /** Which /things-i-make filter it falls under. */
  category: ProjectCategory;
  links: {
    /** Its case study's path, `/things-i-make/<slug>`. Only projects that have one. */
    caseStudy?: string;
    live?: string;
    code?: string;
  };
  /** Needed to be featured; index rows without one ship with no preview. */
  screenshot?: ProjectImage;
  /** Which detail of the screenshot is the project's object. Every project shown on the homepage has one. */
  crop?: ProjectCrop;
  /** The project's own colours, carried by its tile. Needed to be featured. */
  colours?: { field: string; ink: string; swatch: string };
  /** Its panel's field and ink, the same in both themes (DESIGN.md "Tokens"). Needed to be featured. */
  panel?: PanelColours;
};

/*
 * Ties in `year` keep this order, so list the newer of two same-year projects
 * first. The colours come from the chosen Stretch boards.
 */
const entries = [
  {
    slug: "threshold",
    name: "Threshold",
    outcome: "A clearer view of what moving could cost.",
    type: "Product · Data visualisation",
    year: 2026,
    category: "products",
    links: {
      caseStudy: "/things-i-make/threshold",
      live: "https://threshold-beta.vercel.app",
      code: "https://github.com/3ixas/threshold",
    },
    screenshot: {
      src: "/work/threshold/answer.webp",
      alt: "Threshold’s answer for a room in Hackney: on £2,400 a month with £2,500 saved, three months until you can move in, £2,992 still needed upfront and a £1,496 monthly surplus",
      width: 1472,
      height: 1056,
    },
    crop: { x: 0.088, y: 0.625, zoom: 3 },
    colours: { field: "#1a1714", ink: "#f2efe9", swatch: "#c08a5a" },
    panel: { field: "#c58f5e", ink: "#1a1714" },
  },
  {
    slug: "argus-risk",
    name: "Argus Risk",
    outcome: "Every number shows where it came from and how old it is.",
    type: "Event-driven systems",
    year: 2026,
    category: "systems",
    links: {
      caseStudy: "/things-i-make/argus-risk",
      code: "https://github.com/3ixas/argus-risk",
    },
    screenshot: {
      src: "/work/argus/dashboard.webp",
      alt: "Argus Risk dashboard: net, unrealised and realised profit and loss, open positions, and exposure by sector and currency",
      width: 1900,
      height: 1070,
    },
    crop: { x: 0.1, y: 0.2, zoom: 3 },
    colours: { field: "#0a0a0a", ink: "#f2f2f2", swatch: "#4f86f7" },
    panel: { field: "#4f86f7", ink: "#060a14" },
  },
  {
    slug: "flowtime",
    name: "Flowtime",
    outcome: "Breaks that match how long you actually focused.",
    type: "Offline-first interaction",
    year: 2026,
    category: "products",
    links: {
      caseStudy: "/things-i-make/flowtime",
      live: "https://flowtime-focus-timer.vercel.app",
      code: "https://github.com/3ixas/flowtime-focus-timer",
    },
    screenshot: {
      src: "/work/flowtime/break.webp",
      alt: "Flowtime after a 38-minute focus session, offering the 8-minute break it earned",
      width: 2080,
      height: 1400,
    },
    crop: { x: 0.5, y: 0.39, zoom: 2.5 },
    colours: { field: "#1e1915", ink: "#ece4d8", swatch: "#c0876a" },
    panel: { field: "#2a211b", ink: "#ece4d8" },
  },
  {
    slug: "home-secretary",
    name: "Home Secretary",
    outcome: "A household coordination prototype, built for my software engineering coursework.",
    type: "Prototype",
    year: 2026,
    category: "experiments",
    links: { code: "https://github.com/3ixas/home-secretary-prototype" },
    screenshot: {
      src: "/work/home-secretary/coming-up.webp",
      alt: "Home Secretary noticeboard for a household, with a form to add an event and one upcoming birthday dinner",
      width: 836,
      height: 604,
    },
    crop: { x: 0.35, y: 0.7, zoom: 3 },
  },
  {
    slug: "risk-event-tracker",
    name: "Risk Event Tracker",
    outcome: "A tested C# Web API for managing risk events.",
    type: "Systems · API",
    year: 2025,
    category: "systems",
    links: { code: "https://github.com/3ixas/risk-event-tracker" },
    screenshot: {
      src: "/work/risk-event-tracker/request.webp",
      alt: "A request to the Risk Event Tracker API logging a high-severity credit event, and its 201 response with the new event’s ID and the time it was logged",
      width: 1732,
      height: 1060,
    },
    crop: { x: 0.04, y: 0.69, zoom: 3 },
  },
  {
    // Version 1 has no live link: askprofessorpast.com no longer serves it, and
    // the approved copy sends visitors to the code.
    slug: "ask-professor-past",
    name: "Ask Professor Past",
    outcome: "History you can talk to. Version 1; I’m rebuilding it.",
    type: "AI product",
    year: 2025,
    category: "products",
    links: { code: "https://github.com/3ixas/ask-professor-past" },
    screenshot: {
      src: "/work/ask-professor-past/chat.webp",
      alt: "Ask Professor Past chat, with the professor answering a question about ancient Egypt",
      width: 1600,
      height: 1000,
    },
    crop: { x: 0.119, y: 0.71, zoom: 7 },
  },
] as const satisfies readonly Project[];

/** Every slug in the catalogue, read from the entries so adding one adds its slug. */
export type ProjectSlug = (typeof entries)[number]["slug"];

/** The projects that have a case study: the entries that link to one. */
export type CaseStudySlug = Extract<(typeof entries)[number], { links: { caseStudy: string } }>["slug"];

/** The catalogue as the general `Project` list that pages and checks read. */
export const projects: readonly Project[] = entries;

/** The same list, each project knowing its slug is one of the catalogue's: the archive picks each one's scene by it. */
export const catalogue: readonly (Project & { slug: ProjectSlug })[] = entries;

/** The featured projects, by slug, in the order they are shown. At most three. */
export const featuredSlugs: readonly ProjectSlug[] = ["threshold", "argus-risk", "flowtime"];

export const MAX_FEATURED = 3;

/** The homepage lists at most this many projects after the featured ones; the rest is on /things-i-make behind "Everything I’ve built". */
export const HOMEPAGE_INDEX_ROWS = 10;

/** A project opens at its case study, else its live site, else its code. */
export function projectHref({ slug, links }: Project): string {
  const href = links.caseStudy ?? links.live ?? links.code;
  if (!href) throw new Error(`Project "${slug}" has no link; catalogueProblems requires one.`);
  return href;
}

/** The featured projects, in the order of `featured`. Slugs not in the catalogue are skipped. */
export function featuredProjects(catalogue: readonly Project[], featured: readonly string[]): Project[] {
  return featured.flatMap((slug) => catalogue.filter((project) => project.slug === slug));
}

/** Everything that isn't featured, newest year first; ties keep the catalogue's order. */
export function projectIndex<P extends Project>(list: readonly P[], featured: readonly string[]): P[] {
  return list
    .filter((project) => !featured.includes(project.slug))
    .map((project, position) => ({ project, position }))
    .sort((a, b) => b.project.year - a.project.year || a.position - b.position)
    .map(({ project }) => project);
}

const hexColour = /^#[0-9a-f]{6}$/i;

/**
 * Everything wrong with the catalogue, one sentence each, or an empty list.
 * `caseStudySlugs` are the case studies that really exist.
 */
export function catalogueProblems(
  catalogue: readonly Project[],
  featured: readonly string[],
  caseStudySlugs: Iterable<string>,
): string[] {
  const problems: string[] = [];
  const caseStudies = new Set(caseStudySlugs);

  const seen = new Set<string>();
  for (const { slug } of catalogue) {
    if (seen.has(slug)) problems.push(`The catalogue lists "${slug}" more than once.`);
    seen.add(slug);
  }
  for (const project of catalogue) {
    const { crop } = project;
    if (!project.screenshot || !crop || crop.x < 0 || crop.x > 1 || crop.y < 0 || crop.y > 1 || !(crop.zoom >= 1)) {
      problems.push(`"${project.slug}" needs a screenshot and a crop of it (x and y between 0 and 1, zoom at least 1).`);
    }
    if (project.name.length > TEXT_LIMITS.name) problems.push(`"${project.slug}" has a name longer than ${TEXT_LIMITS.name} characters.`);
    const { caseStudy, live, code } = project.links;
    if (!caseStudy && !live && !code) problems.push(`"${project.slug}" needs a link: a case study, a live site or its code.`);
    if (!Number.isInteger(project.year)) problems.push(`"${project.slug}" needs a whole-number year.`);
    if (!PROJECT_CATEGORIES.includes(project.category)) {
      problems.push(`"${project.slug}" needs a category: ${PROJECT_CATEGORIES.join(", ")}.`);
    }
  }

  if (featured.length > MAX_FEATURED) {
    problems.push(`At most ${MAX_FEATURED} projects can be featured, but ${featured.length} are listed.`);
  }
  if (new Set(featured).size !== featured.length) problems.push("A project is featured more than once.");

  for (const slug of featured) {
    const project = catalogue.find((entry) => entry.slug === slug);
    if (!project) {
      problems.push(`Featured project "${slug}" is not in the catalogue.`);
      continue;
    }
    if (project.links.caseStudy !== `/things-i-make/${slug}` || !caseStudies.has(slug)) {
      problems.push(`Featured project "${slug}" needs a case study (a link to /things-i-make/${slug} and the case study itself).`);
    }
    if (!project.screenshot) problems.push(`Featured project "${slug}" needs a screenshot.`);
    const { colours } = project;
    if (!colours || !hexColour.test(colours.field) || !hexColour.test(colours.ink) || !hexColour.test(colours.swatch)) {
      problems.push(`Featured project "${slug}" needs its colours (field, ink and swatch, as #rrggbb).`);
    }
    problems.push(...panelColourProblems(`Featured project "${slug}"`, project.panel));
  }
  return problems;
}

/** Throws, naming every problem, when the catalogue breaks a rule; the build runs it. */
export function assertCatalogue(
  catalogue: readonly Project[],
  featured: readonly string[],
  caseStudySlugs: Iterable<string>,
): void {
  const problems = catalogueProblems(catalogue, featured, caseStudySlugs);
  if (problems.length) {
    throw new Error(`The project catalogue (src/content/projects.ts) is invalid:\n- ${problems.join("\n- ")}`);
  }
}
