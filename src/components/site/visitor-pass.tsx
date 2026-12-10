"use client";

import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { PassClip } from "@/components/parts/pass-clip";
import { sectionMarks } from "@/components/parts/section-marks";
import { useVisitorHang } from "@/components/parts/visitor-hang";
import { sectionLinks } from "@/components/site/sections";
import { TEXT_LIMITS } from "@/content/stretch/story";
import { notFound as copy } from "@/content/stretch/site-copy";

const noSubscription = () => () => {};
const requestPath = () => window.location.pathname;
/** The static 404 page is built once, so the server cannot know the address: it sends none rather than a wrong one. */
const unknownOnServer = () => null;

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
 * The 404's Visitor pass (DESIGN.md "The 404"; GLOSSARY.md "Visitor pass"): it hangs on a lanyard from a clip, and prints
 * "Visitor" on a band of ink, a silhouette where a portrait would be, the address asked for, struck through, and "Not on
 * file". It is a button that turns over to its drawn back, which lists the homepage's five sections as links with the
 * menu's drawings; useVisitorHang handles it (turn, hold, swing and tug). The 404 is prerendered, so the address is read
 * in the browser. Without script the button stays hidden and the print is a picture named "Visitor. Not on file.", with
 * no address; with script the button carries the name, with the whole address.
 */
export function VisitorPass() {
  const stage = useRef<HTMLDivElement>(null);
  useVisitorHang(stage);
  const path = useSyncExternalStore(noSubscription, requestPath, unknownOnServer);
  const address = path === null ? null : decoded(path);
  const scripted = path !== null;
  const name = copy.passName(address);
  return (
    <div ref={stage} className="visitor" data-missing="">
      <div className="visitor__hang">
        <span className="visitor__lanyard" aria-hidden="true">
          <i />
          <i />
        </span>
        <PassClip id="visitor" className="visitor__clip" />
        <button type="button" className="visitor__turn" aria-pressed="false" aria-label={name} hidden={!scripted} />
        <div className="visitor__flip">
          <div className="visitor__face">
            <div className="pass pass--visitor" role={scripted ? undefined : "img"} aria-label={scripted ? undefined : name}>
              <span className="pass__card" aria-hidden="true">
                <span className="pass__band">
                  <span>{copy.pass.band}</span>
                </span>
                <i className="pass__slot" />
                <svg className="pass__photo pass__silhouette" viewBox="0 0 40 48" focusable="false">
                  <circle cx="20" cy="17" r="8" />
                  <path d="M4 48c0-10 7-17 16-17s16 7 16 17z" />
                </svg>
                <span className="pass__who">
                  <s className="pass__address">{address && shortened(address)}</s>
                </span>
                <span className="pass__foot">
                  <span className="pass__status">{copy.missing.line}</span>
                </span>
              </span>
            </div>
          </div>
          <div className="visitor__face visitor__back" inert>
            <i className="pass__slot" aria-hidden="true" />
            <ul className="visitor__way">
              {sectionLinks.map(({ id, label }) => (
                <li key={id}>
                  <Link href={`/#${id}`}>
                    <span className="visitor__mark" aria-hidden="true">
                      {sectionMarks[id]}
                    </span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <b className="visitor__404">{copy.missing.meta}</b>
    </div>
  );
}
