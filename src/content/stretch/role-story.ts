/*
 * The Role story shape (see Role story in GLOSSARY.md): an employer's page at
 * /work/<employer>, the sibling of a Case study. It shares the story pieces
 * (the opening, sections, evidence figures) and differs in what it tells: an
 * employer, a role and the years there, in the employer's colour.
 */
import { measureProblems, type Amount, type Unit } from "./measure.ts";
import { siteCopy } from "./site-copy.ts";
import {
  evidenceFigureProblems,
  MAX_EVIDENCE,
  TEXT_LIMITS,
  panelColourProblems,
  storySectionHasContent,
  storyText,
  type EvidenceItem,
  type PanelColours,
  type StoryColours,
  type StorySectionBody,
} from "./story.ts";

/** Every employer that gets a Role story. */
export type RoleStorySlug = "bnp-paribas" | "joveen" | "optegra";

/** The six sections, in the order they are read. */
export const roleStorySectionKeys = [
  "summary",
  "the-role",
  "the-problems",
  "decisions",
  "what-changed",
  "what-i-took-with-me",
] as const;

export type RoleStorySectionKey = (typeof roleStorySectionKeys)[number];

/** A chapter: every section but the summary, which is the opening's lede. */
export type RoleStoryChapter = Exclude<RoleStorySectionKey, "summary">;

/** The chapters' headings. */
export const roleStorySectionLabels: Record<RoleStoryChapter, string> = {
  "the-role": "The role",
  "the-problems": "The problems",
  decisions: "Decisions",
  "what-changed": "What changed",
  "what-i-took-with-me": "What I took with me",
};

/** The words every Role story shares: the link to the next one, the last one's landmark, and a measure's two sides. */
export const roleStoryCopy = { nextRole: "Next role", backToWork: "Back to Work", before: "Before", after: "After" } as const;

/** The one back link every Role story shares: the homepage's Work section. */
export const roleStoryBack = { label: siteCopy.header.backToWork, href: "/#work" } as const;

/** One side of a before and after: the words say it, and its amount, in the row's unit, sets what is drawn. */
export type ScaleBar = Amount & { label: string };

/** One figure a Role story attaches to a section, drawn only from the story's own facts. */
export type RoleStoryFigure =
  | {
      kind: "flag";
      live: string;
      toggled: string;
      /** "off by default". */
      state: string;
      caption: string;
    }
  | {
      /** The pricing engines' simulation, which a visitor can run (#457); its words are `simulationCopy`. */
      kind: "simulation";
    }
  | {
      kind: "scale";
      /**
       * Each row is one measurement, drawn in its own unit (`content/stretch/measure.ts`), both sides to one scale. Its
       * description names the drawing for a screen reader; BNP Paribas's rows are drawn as Work's comparisons, which
       * carry their own (work-pictures.ts).
       */
      rows: readonly { what: string; unit: Unit; before: ScaleBar; after: ScaleBar; description?: string }[];
      caption: string;
    }
  | {
      kind: "certificate";
      /** The figure's id, so an address can name the certificate. */
      id: string;
      src: string;
      alt: string;
      width: number;
      height: number;
      caption: string;
    }
  | {
      kind: "screens";
      /** Side by side, in this order: a desktop shot is wide, a phone shot is narrow. */
      images: readonly { src: string; alt: string; width: number; height: number; device: "desktop" | "phone" }[];
      /** Where it came from, as a link in plain words that also say what it is and when it was captured. */
      source: { href: string; label: string };
    };

/** How many achievement lines a role gives the Résumé. */
export const RESUME_LINES = { min: 2, max: 4 } as const;

export type RoleStory = {
  slug: RoleStorySlug;
  /** "BNP Paribas": the band's name, the page title and the social card. */
  employer: string;
  /** "Software Engineer": the band's lead and the page title. */
  role: string;
  /** The number on the opening, "01". */
  number: string;
  /** The years there, "Aug 2024 – Jun 2025": the band, and the Work row that opens this story. */
  dates: string;
  /** Where, when it is worth saying: "Risk division · London". */
  setting?: string;
  /** The summary is also the page's description. */
  sections: Record<RoleStorySectionKey, StorySectionBody> & { summary: { paragraphs: readonly [string] } };
  /** A figure under a section, where the story has one. */
  figures?: Partial<Record<RoleStorySectionKey, RoleStoryFigure>>;
  /** The achievement lines the Résumé shows for this role (see Résumé in GLOSSARY.md): written to stand alone, not the evidence fragments. */
  resume: readonly string[];
  /**
   * At most four: the story's headline facts. The page no longer shows them as a strip (D3); each is drawn once in its
   * own unit under What changed, and the Staff pass and Work's picture check their figures against them.
   */
  evidence: readonly EvidenceItem[];
  /** The employer's colour in each theme. */
  colours: { light: StoryColours; dark: StoryColours };
  /** The employer's panel and pass band, the same in both themes (DESIGN.md "Tokens"). */
  panel: PanelColours;
  /** The Role story that follows this one (newest to oldest), or null on the last. */
  next: RoleStorySlug | null;
};


/** "Software Engineer at BNP Paribas": the page's name, which the title adds "· Elias Bennett" to. */
export const roleStoryName = ({ role, employer }: RoleStory) => `${role} at ${employer}`;

/** An employer name too long for the display size: the band and the card both set it smaller. */
export const hasLongEmployer = ({ employer }: RoleStory) => employer.length > 24;

export const roleStoryDescription = (story: RoleStory) => story.sections.summary.paragraphs[0];

/**
 * The colour pair for the theme in force, chosen by the browser: light-dark()
 * follows the page's colour-scheme, which every theme sets, so nothing here
 * depends on which theme block is active.
 */
export function roleStoryColours({ light, dark }: RoleStory["colours"]): StoryColours {
  const pick = (key: keyof StoryColours) => `light-dark(${light[key]}, ${dark[key]})`;
  return { field: pick("field"), ink: pick("ink"), swatch: pick("swatch") };
}

const SMALL_NUMBERS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
};
const DIGIT_TO_WORD = Object.fromEntries(Object.entries(SMALL_NUMBERS).map(([word, digit]) => [digit, word]));

/**
 * The figures a Résumé line claims (digits, and the number words a line uses), which its own Role story
 * must also state: the lines are written separately, so this is what stops one keeping a number the story
 * has since changed. Small number words ("six") and their digits ("6") match each other.
 */
const figures = (line: string) => line.toLowerCase().match(/\d+|\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b/g) ?? [];

/** Résumé lines whose figures their Role story does not state, as messages; empty when valid. */
export function resumeLineProblems(story: RoleStory): string[] {
  const said = new Set(storyText(story).toLowerCase().match(/\d+|[a-z]+/g));
  const stated = (figure: string) => said.has(figure) || Boolean(SMALL_NUMBERS[figure] && said.has(SMALL_NUMBERS[figure])) || Boolean(DIGIT_TO_WORD[figure] && said.has(DIGIT_TO_WORD[figure]));
  return story.resume.flatMap((line) =>
    figures(line)
      .filter((figure) => !stated(figure))
      .map((figure) => `Role story "${story.slug}" has a Résumé line with "${figure}", which its story does not say: "${line}"`),
  );
}

/** Problems with a set of Role stories, as messages; empty when valid. */
export function roleStoryProblems(stories: readonly RoleStory[]): string[] {
  const problems: string[] = [];
  const slugs = stories.map((story) => story.slug);
  for (const story of stories) {
    if (story.evidence.length > MAX_EVIDENCE) {
      problems.push(`Role story "${story.slug}" has more than ${MAX_EVIDENCE} evidence items.`);
    }
    problems.push(...evidenceFigureProblems(`Role story "${story.slug}"`, story.evidence));
    if (story.employer.length > TEXT_LIMITS.name) {
      problems.push(`Role story "${story.slug}" has an employer name longer than ${TEXT_LIMITS.name} characters.`);
    }
    if (story.next !== null && (!slugs.includes(story.next) || story.next === story.slug)) {
      problems.push(`Role story "${story.slug}" must end with a different Role story or none, not "${story.next}".`);
    }
    if (story.resume.length < RESUME_LINES.min || story.resume.length > RESUME_LINES.max) {
      problems.push(`Role story "${story.slug}" has ${story.resume.length} Résumé lines, not ${RESUME_LINES.min} to ${RESUME_LINES.max}.`);
    }
    problems.push(...resumeLineProblems(story));
    problems.push(...panelColourProblems(`Role story "${story.slug}"`, story.panel));
    for (const figure of Object.values(story.figures ?? {})) {
      if (figure.kind !== "scale") continue;
      for (const row of figure.rows) problems.push(...measureProblems(`Role story "${story.slug}", "${row.what}"`, row, [row.before.label, row.after.label]));
    }
    for (const key of roleStorySectionKeys) {
      if (!storySectionHasContent(story.sections[key])) {
        problems.push(`Role story "${story.slug}" has an empty "${key}" section.`);
      }
    }
  }
  return problems;
}
