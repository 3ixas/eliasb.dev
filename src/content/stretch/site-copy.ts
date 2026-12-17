/*
 * The Stretch redesign's site-wide copy: section headings, Say hello, the
 * Work archive and the 404. Every string is from docs/content/redesign-copy.md
 * (approved 8 October 2026); `scripts/verify-copy.mjs` checks that.
 *
 * No runtime imports (the type import is erased), so Node can load it directly
 * (the contract script) as well as Next.
 */

import type { ProjectCategory, ProjectSlug } from "../projects";

export const siteCopy = {
  titleHome: "Elias Bennett, Software Engineer at BNP Paribas",
  /** Other pages: "{Page} · Elias Bennett". */
  title: (page: string) => `${page} · Elias Bennett`,
  description:
    "I’m Elias, a software engineer in London. I build pricing and risk engines at BNP Paribas in C# and Java, and products of my own.",
  /** The share cards (src/app/share-card.tsx): their words, and their names for whoever cannot see them. */
  socialImage: {
    name: "ELIAS BENNETT",
    lead: "I build pricing and risk engines at BNP Paribas, and",
    emphasis: "products of my own.",
    roleStoryAlt: "Role story · Elias Bennett",
    caseStudyAlt: "Case study · Elias Bennett",
    archiveAlt: "Things I make · Elias Bennett",
  },
  /** The homepage's anchored sections after the hero, in order: each section's anchor with its label. */
  menu: [
    { id: "work", label: "Work" },
    { id: "things-i-make", label: "Things I make" },
    { id: "how-i-work", label: "Where I’m headed" },
    { id: "off-the-clock", label: "Off the clock" },
    { id: "say-hello", label: "Say hello" },
  ],
  header: {
    skip: "Skip to content",
    darkTheme: "Dark theme",
    backToWork: "← Work",
    /** Shown under the greeting on hover, and said when it is pressed: London's time, as {HH:MM}. */
    londonTime: (time: string) => `It’s ${time} here in London`,
    /** The header's links, named for the homepage when on it, and for the site on inner routes. */
    linksLabel: "On this page",
    siteLinksLabel: "Site",
    /** The name of the page's miniature, which opens the links under 900 px; no word on screen. */
    menuButton: "Menu",
  },
  /** Read after the name of a link that leaves the site, which opens in a new tab. */
  newTab: (host: string) => `opens ${host} in a new tab`,
  /** A photo or picture that opens large: the button's name, from the image's description; the open view's name and its button. */
  larger: { name: (description: string) => `${description} (view larger)`, dialog: "Larger view", close: "Close" },
  /** The header's greeting, by the visitor's own time of day. `hello` is the line before the browser has read it, and without script. The afternoon alone knows the day: Saturday and Sunday are the visitor's own. */
  greeting: {
    hello: "Hello",
    morning: "Kettle’s on.",
    afternoon: { weekday: "Nearly five?", weekend: "Nowhere to be?" },
    evening: "Home yet?",
    late: "Still up?",
  },
} as const;

export const notFound = {
  title: "Nothing here",
  heading: "This page doesn’t exist.",
  line: "It’s moved, or it never did. Everything else is where you left it.",
  /** The visitor pass (#470): its band, then the address asked for, struck through, and its status; "404" is printed beside it. */
  pass: { band: "Visitor" },
  missing: { line: "Not on file", meta: "404" },
  /** The pass's name, its print in full: with the whole address once the browser has read it, without it before (or without script). */
  passName: (address: string | null) => (address === null ? "Visitor. Not on file." : `Visitor. ${address}, struck through. Not on file.`),
  /** The section title and note above the five homepage sections, and each section's line, by its anchor. */
  tryTitle: "Try one of these",
  tryNote: "The homepage, a section at a time.",
  tryLines: {
    work: "BNP Paribas, Joveen and Optegra",
    "things-i-make": "Threshold, Argus Risk, Flowtime and more",
    "how-i-work": "Judgement, depth and range",
    "off-the-clock": "Training, a book, a film, this week in history",
    "say-hello": "The email, the résumé, GitHub and LinkedIn",
  },
} as const;

/** The homepage section for Elias's own projects, at #things-i-make. */
export const thingsIMake = {
  heading: "Things I make",
  /** Rows whose line is shorter than the project's own outcome, which the inner pages keep. */
  rowOutcomes: {
    "argus-risk": "A risk simulator where every number shows its source and age.",
    "home-secretary": "A household coordination prototype, built for coursework.",
  } satisfies Partial<Record<ProjectSlug, string>>,
  /** The link to the archive, with the true count; its arrow is drawn beside it. */
  allThings: (built: number) => `Everything I’ve built (${built})`,
} as const;

export const sayHello = {
  /** The email's button, and what it says for two seconds once the address is on the clipboard. */
  copy: "Copy",
  copySrSuffix: "email address",
  copied: "Copied",
  /** In the order shown. `id` names the profile link (src/content/site.ts) each one opens. */
  links: [
    { id: "resume", label: "Résumé" },
    { id: "github", label: "GitHub" },
    { id: "linkedin", label: "LinkedIn" },
  ],
} as const;

/** The visitor's own pass, at the end of the homepage (calm climb). Its counts and New seed are the receipt's words. */
export const visitorPass = {
  title: "Visitor",
  /** Which visitor this is, in the order it is set: the number on a line of its own. */
  nth: { before: "You were the", after: "visitor" },
  clear: "Clear",
} as const;

/** The archive at /things-i-make. */
export const workArchive = {
  heading: "Things I make",
  note: "Everything I’ve built that I’d happily talk through.",
  /** Filters appear only once the archive has more than this many projects. */
  filtersAfter: 10,
  /** The filters' group, named for assistive technology. */
  filtersLabel: "Filter projects",
  /** In the order shown; `category: null` is All. */
  filters: [
    { label: "All", category: null },
    { label: "Products", category: "products" },
    { label: "Systems", category: "systems" },
    { label: "Experiments", category: "experiments" },
  ] satisfies readonly { label: string; category: ProjectCategory | null }[],
  /** Read out to assistive technology when a filter changes the list; not shown. */
  count: (shown: number) => `Showing ${shown} ${shown === 1 ? "project" : "projects"}`,
  description: "Products of my own, from a rental calculator to a risk simulator, with the thinking behind the main ones.",
  /** The link under a picture whose project has no case study, to its code (its ↗ drawn, its new tab named). */
  codeLink: "View on GitHub",
  /** Each new scene's own object, which plays the scene again: its name (#589). */
  replay: {
    "home-secretary": "Add event",
    "risk-event-tracker": "Send the request again",
    "ask-professor-past": "Ask again",
  },
} as const;
