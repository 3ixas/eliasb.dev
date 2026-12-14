import Link from "next/link";
import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { HeaderBar } from "@/components/site/header-bar";
import { SectionLinks } from "@/components/site/section-links";
import { SectionReadout } from "@/components/site/sheet-parts";
import { sectionLinks } from "@/components/site/sections";
import { SiteGreeting } from "@/components/site/site-greeting";
import { profile } from "@/content/site";
import { siteCopy } from "@/content/stretch/site-copy";

/**
 * The header on every page (docs/design/DESIGN.md "The header (every page)"): the name, a link home; the greeting, a
 * button that says London's time; the homepage's five sections; and the Eclipse. It keeps its 68 px and hairline in the
 * page, and once script runs its bar is fixed over them (HeaderBar), so fixing it moves nothing. On the homepage the
 * links are the page's own anchors and mark the section in view; on any other page they lead to the homepage's
 * sections. Under 900 px they sit behind the page's miniature (section-links.tsx); without script they show. On the
 * homepage the name does not prefetch the page it is already on (#612).
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className="site-header" data-site-header="">
      <a className="skip-link" href="#main-content">
        {siteCopy.header.skip}
      </a>
      <HeaderBar>
        <Link className="site-header__name" href="/" prefetch={home ? false : undefined}>
          {/* Calm climb prototype, variant 3: the pass docked as the strip's mark, a still drawing (calm.css shows it). */}
          <svg className="pass-mark" data-picture="" viewBox="0 0 20 30" width="20" height="30" aria-hidden="true" focusable="false">
            <path d="M7 0 10 9 13 0" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <rect x="2.5" y="9" width="15" height="20" rx="2.5" fill="var(--paper)" stroke="currentColor" strokeWidth="1.4" />
            <rect x="2.5" y="9" width="15" height="5" rx="2.5" fill="var(--cobalt)" />
            <path d="M6 19.5h8M6 23h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          {profile.name}
        </Link>
        {/* Calm climb prototype, variant 2: the title block's role and, on the homepage, its readout (calm.css shows them). */}
        <span className="sheet-role">{profile.role}</span>
        <SiteGreeting />
        {home && <SectionReadout />}
        <div className="site-header__tools">
          <SectionLinks
            home={home}
            label={home ? siteCopy.header.linksLabel : siteCopy.header.siteLinksLabel}
            menuLabel={siteCopy.header.menuButton}
            sections={sectionLinks}
          />
          <EclipseToggle />
        </div>
      </HeaderBar>
    </header>
  );
}
