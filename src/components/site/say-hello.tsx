import Link from "next/link";
import type { ReactNode } from "react";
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

/** A link's words, with its arrow hung beside them. */
function Thing({ id, label }: { id: LinkId; label: string }) {
  const away = id !== "resume";
  return (
    <>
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
 * Say hello, the end of every page (docs/design/DESIGN.md "Say hello"): the address, large, over one row of Copy, Résumé
 * (left out on `/resume`, where `includeResume={false}`), GitHub and LinkedIn; on the homepage the visitor's pass hangs
 * beside them, and the page's foot closes it (SiteFoot). It is still. The server renders all of it: without script the
 * address is a working link and Copy is not shown.
 */
export function SayHello({ includeResume = true, pass }: { includeResume?: boolean; /** The homepage's: the visitor's own pass. */ pass?: ReactNode } = {}) {
  const links = includeResume ? sayHello.links : sayHello.links.filter(({ id }) => id !== "resume");

  return (
    <section id="say-hello" className="say-hello" aria-labelledby={headingId} tabIndex={-1} data-pass={pass ? "" : undefined}>
      <div className="frame say-hello__inner">
        <SectionHeading id={headingId} mark={sectionMarks["say-hello"]} className="say-hello__title">
          {sectionLabel["say-hello"]}
        </SectionHeading>
        <div className="say-hello__scene">
          <div className="say-hello__mail">
            <a id={addressId} className="say-hello__address" href={profile.links.email}>
              {address}
            </a>
            <CopyButton text={address} textId={addressId} label={sayHello.copy} srSuffix={sayHello.copySrSuffix} done={sayHello.copied} />
          </div>
          <ul className="say-hello__things">
            {links.map(({ id, label }) => (
              <li key={id}>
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
