import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { OUT } from "@/components/parts/panel";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { CopyButton } from "@/components/site/copy-button";
import { hostLabel } from "@/components/site/host-label";
import { SiteFoot } from "@/components/site/site-foot";
import { sectionLabel } from "@/components/site/sections";
import { profile } from "@/content/site";
import { sayHello, siteCopy } from "@/content/stretch/site-copy";

const address = profile.links.email.replace(/^mailto:/, "");
const addressId = "say-hello-email";
const headingId = "say-hello-heading";

type LinkId = (typeof sayHello.links)[number]["id"];

/** Each link's object, in paper and brass, never a logo (shell.css draws and sets each down its own way). */
const objects: Record<LinkId, ReactNode> = {
  // Résumé: a sheet with its clip.
  resume: (
    <>
      <path className="say-hello__paper" d="M25 7h26l12 12v48H25z" />
      <path className="say-hello__fold" d="M51 7v12h12" />
      <path className="say-hello__ink" d="M31 27h14M31 34h26M31 40h24M31 46h26M31 52h18M31 58h22" />
      <path className="say-hello__brass" d="M29 3v15a3.5 3.5 0 0 0 7 0V7a2.5 2.5 0 0 0-5 0v10" />
    </>
  ),
  // GitHub: a tag on a string, with a branching strand.
  github: (
    <>
      <path className="say-hello__string" d="M44 0v10" />
      <rect className="say-hello__paper" x="24" y="8" width="40" height="60" rx="6" />
      <circle className="say-hello__eyelet" cx="44" cy="15" r="3" />
      <path className="say-hello__strand" pathLength={1} d="M36 27v32" />
      <path className="say-hello__strand" pathLength={1} d="M36 32c0 6 16 4 16 12v3c0 6-16 4-16 10" />
      <circle className="say-hello__node" cx="36" cy="27" r="3.4" />
      <circle className="say-hello__node" cx="52" cy="45" r="3.4" />
      <circle className="say-hello__node" cx="36" cy="59" r="3.4" />
    </>
  ),
  // LinkedIn: a calling card in brass corners.
  linkedin: (
    <>
      <rect className="say-hello__paper" x="10" y="25" width="68" height="42" rx="4" />
      <circle className="say-hello__face" cx="26" cy="42" r="7" />
      <path className="say-hello__ink" d="M39 38h29M39 45h20M18 57h50" />
      <path className="say-hello__brass" d="M10 34v-9h9M78 58v9h-9" />
    </>
  ),
};

/** A link's words, with its arrow hung beside them so the object and the words share one centre line. */
function Thing({ id, label }: { id: LinkId; label: string }) {
  const away = id !== "resume";
  return (
    <>
      <svg className={`say-hello__object say-hello__object--${id}`} viewBox="0 0 88 72" aria-hidden="true" focusable="false">
        <g className="say-hello__drawing">{objects[id]}</g>
      </svg>
      <span className="say-hello__word">
        {label}
        <span className="say-hello__arrow" aria-hidden="true">
          {away ? OUT : "→"}
        </span>
      </span>
      {away && <span className="sr-only"> {siteCopy.newTab(hostLabel(profile.links[id]))}</span>}
    </>
  );
}

/**
 * Say hello, the closing scene of every page (docs/design/DESIGN.md "Say hello"): on a ground of soft glows in cobalt,
 * brass and pale light, the heading, the email at display size with its cobalt underline, and Copy; then Résumé
 * (left out on `/resume`, where `includeResume={false}`), GitHub and LinkedIn, each under a small drawn object. From
 * 1280 px it is two columns. As it comes in (ScrollAssembly's --a) the light rises, the underline draws and the
 * objects are set down one by one; then the glows drift, the only motion that runs on its own, and hold still with
 * reduced motion. The server renders all of it: without script the email is a working link, Copy is not shown, and
 * everything is whole. No page has any other footer. Under the calm variant it is the address, large, over one row of
 * Copy and the links (ending.css), and on the homepage the visitor's pass hangs beside them.
 */
export function SayHello({ includeResume = true, pass }: { includeResume?: boolean; /** The homepage's, under the calm variant: the visitor's own pass. */ pass?: ReactNode } = {}) {
  const links = includeResume ? sayHello.links : sayHello.links.filter(({ id }) => id !== "resume");

  return (
    <section id="say-hello" className="say-hello" aria-labelledby={headingId} tabIndex={-1} data-pass={pass ? "" : undefined}>
      <div className="say-hello__air" aria-hidden="true" data-glow="" data-asm="0.75">
        <i />
        <i />
        <i />
      </div>
      <div className="frame say-hello__inner">
        <SectionHeading id={headingId} mark={sectionMarks["say-hello"]} className="say-hello__title">
          {sectionLabel["say-hello"]}
        </SectionHeading>
        <div className="say-hello__scene">
          <div className="say-hello__mail" data-asm="0.5">
            <a id={addressId} className="say-hello__address" href={profile.links.email}>
              {address}
            </a>
            <CopyButton text={address} textId={addressId} label={sayHello.copy} srSuffix={sayHello.copySrSuffix} done={sayHello.copied} />
          </div>
          <ul className="say-hello__things" data-asm="0.42">
            {links.map(({ id, label }, index) => (
              <li key={id} style={{ "--k": index } as CSSProperties}>
                {id === "resume" ? (
                  <Link className="say-hello__thing" href={profile.links[id]}>
                    <Thing id={id} label={label} />
                  </Link>
                ) : (
                  <a className="say-hello__thing" href={profile.links[id]} target="_blank" rel="noreferrer">
                    <Thing id={id} label={label} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
        {pass}
      </div>
      <SiteFoot home={Boolean(pass)} />
    </section>
  );
}
