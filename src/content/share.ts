// Relative, with the extension, so Node can load this file directly (scripts/verify-share-assets.mjs) as well as Next.
import { siteName } from "./site.ts";
import { siteCopy } from "./stretch/site-copy.ts";

/**
 * The share cards' light page, ink and cobalt, from tokens.css as plain values (Satori can't read custom properties or
 * light-dark()), and `quiet`, the cards prototype's second-line ink, which is not a token. The homepage's and Things I
 * make's cards are drawn on it
 * (src/app/share-card.tsx), and verify:share-assets and the share-card spec hold these same values to 4.5:1.
 */
export const sharePage = { field: "#eeede9", ink: "#141416", cobalt: "#2443d6", quiet: "#504f4a" } as const;

const { lead, emphasis } = siteCopy.socialImage;

export const headlineCardAlt = `${siteName}: ${lead} ${emphasis}`;

/**
 * The homepage's share card named outright, for the 404: global-not-found.tsx is drawn outside the root layout, so it
 * does not inherit the card the app directory adds there (#572).
 */
export const headlineCard = { url: "/opengraph-image", width: 1200, height: 630, type: "image/png", alt: headlineCardAlt };
