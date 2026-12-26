"use client";

import { useSyncExternalStore } from "react";
import { PassLight } from "@/components/parts/pass-light";
import { PassCard } from "@/components/parts/staff-pass";
import { visitorPrint } from "@/components/site/visitor-print";
import { TEXT_LIMITS } from "@/content/stretch/story";
import { notFound as copy, visitorPass } from "@/content/stretch/site-copy";

const HANG = { state: "current", tilt: 1.2 } as const;
const noSubscription = () => () => {};
const requestPath = () => window.location.pathname;
/** The static 404 page is built once, so the server cannot know the address: it sends none rather than a wrong one. */
const unknownOnServer = () => null;
/** Nor can it know the month, which is the one hole punched in the pass's back. */
const thisMonth = () => visitorPass.dates(new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }));
const noMonth = () => "";

/** The address as asked for. A malformed escape (a stray %) makes decodeURI throw; the address as sent is then the honest thing to show. */
function decoded(path: string) {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

/** East Asian wide and full-width characters and emoji take about an em: twice a Latin letter's width. */
const wide = /[\p{Extended_Pictographic}\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6\u{20000}-\u{3FFFD}]/u;
const units = (character: string) => (wide.test(character) ? 2 : 1);

/** The characters from one end of `characters` that fit in `budget` units, never splitting a code point. */
function fit(characters: string[], budget: number) {
  const kept: string[] = [];
  for (const character of characters) {
    budget -= units(character);
    if (budget < 0) break;
    kept.push(character);
  }
  return kept;
}

/**
 * The address shortened in the middle to the pass's text limit, counted in units of a Latin letter's width (a wide
 * character is two), so both its ends always fit the pass's three lines. Counting code points keeps an emoji whole.
 */
export function shortened(address: string) {
  const characters = Array.from(address);
  if (characters.reduce((total, character) => total + units(character), 0) <= TEXT_LIMITS.passName) return address;
  const half = Math.floor((TEXT_LIMITS.passName - 1) / 2);
  return `${fit(characters, half).join("")}…${fit([...characters].reverse(), half).reverse().join("")}`;
}

/**
 * The 404's Visitor pass (DESIGN.md "The 404"; GLOSSARY.md "Visitor pass"): the Staff pass itself, on the stock of the
 * visitor's own pass (visitor-print.ts), made out to nobody. The same card, strap, clip and hands (parts/staff-pass.tsx,
 * parts/lanyard). In place of a name it prints the address asked for, struck through, and its status is "Not on file".
 * The 404 is prerendered, so the address is read in the browser; without script it prints none.
 */
export function VisitorPass() {
  const path = useSyncExternalStore(noSubscription, requestPath, unknownOnServer);
  const dates = useSyncExternalStore(noSubscription, thisMonth, noMonth);
  const address = path === null ? null : decoded(path);
  return (
    <div className="visitor" data-missing="">
      <PassLight className="visitor__rail">
        <PassCard
          id="missing-pass"
          name={copy.passName(address)}
          record={visitorPrint.record}
          panel={visitorPrint.panel}
          bearer={{ name: copy.pass.band, photo: visitorPrint.photo }}
          blank={{ who: <s className="pass__address">{address && shortened(address)}</s>, status: copy.missing.line }}
          hang={HANG}
          role=""
          dates={dates}
        />
      </PassLight>
      <b className="visitor__404">{copy.missing.meta}</b>
    </div>
  );
}
