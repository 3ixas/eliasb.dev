import Link from "next/link";
import { BaselineOnly } from "@/components/parts/baseline-only";
import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { HeaderBar } from "@/components/site/header-bar";
import { SectionLinks } from "@/components/site/section-links";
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
 * homepage the name does not prefetch the page it is already on (#612). Under the calm variant it is four links at the
 * left (calm-ground.css), and the rest of it is at the page's foot (SiteFoot).
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className="site-header" data-site-header="">
      <a className="skip-link" href="#main-content">
        {siteCopy.header.skip}
      </a>
      <HeaderBar>
        <Link className="site-header__name" href="/" prefetch={home ? false : undefined}>
          {profile.name}
        </Link>
        <BaselineOnly>
          <SiteGreeting />
        </BaselineOnly>
        <div className="site-header__tools">
          <SectionLinks
            home={home}
            label={home ? siteCopy.header.linksLabel : siteCopy.header.siteLinksLabel}
            menuLabel={siteCopy.header.menuButton}
            sections={sectionLinks}
          />
          <BaselineOnly>
            <EclipseToggle />
          </BaselineOnly>
        </div>
      </HeaderBar>
    </header>
  );
}
