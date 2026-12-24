import Link from "next/link";
import { sectionLinks, type SectionAnchor } from "@/components/site/sections";
import { profile } from "@/content/site";
import { siteCopy } from "@/content/stretch/site-copy";

/** The sections the header leaves to the page's foot (SiteFoot). */
export const atTheFoot: readonly SectionAnchor[] = ["how-i-work", "off-the-clock"];

/**
 * The header on every page (docs/design/DESIGN.md "The header (every page)"): the name, a link home, and the way to Work,
 * Things I make and Say hello; the greeting, the other two sections and the Eclipse are at the page's foot (SiteFoot). It
 * sits at the top of the page and scrolls away with it, so it needs no script. On the homepage its links are the page's
 * own anchors; on any other page they lead to the homepage's sections. On the homepage the name does not prefetch the
 * page it is already on (#612).
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className="site-header" data-site-header="">
      <a className="skip-link" href="#main-content">
        {siteCopy.header.skip}
      </a>
      <div className="frame site-header__inner">
        <Link className="site-header__name" href="/" prefetch={home ? false : undefined}>
          {profile.name}
        </Link>
        <nav aria-label={home ? siteCopy.header.linksLabel : siteCopy.header.siteLinksLabel} className="site-nav">
          <ul>
            {sectionLinks
              .filter(({ id }) => !atTheFoot.includes(id))
              .map(({ id, label }) => (
                <li key={id} data-to={id}>
                  <a href={home ? `#${id}` : `/#${id}`}>
                    <span>{label}</span>
                  </a>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
