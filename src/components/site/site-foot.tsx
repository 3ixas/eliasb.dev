import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { sectionLabel } from "@/components/site/sections";
import { atTheFoot } from "@/components/site/site-header";
import { SiteGreeting } from "@/components/site/site-greeting";

/**
 * The page's foot: what the header leaves out (docs/design/DESIGN.md "The header"), so
 * its links read at a glance: the greeting, the way to the two sections it leaves out, and the light and dark.
 */
export function SiteFoot({ home }: { home: boolean }) {
  return (
    <div className="frame site-foot">
      <SiteGreeting />
      <ul>
        {atTheFoot.map((id) => (
          <li key={id}>
            <a href={home ? `#${id}` : `/#${id}`}>{sectionLabel[id]}</a>
          </li>
        ))}
      </ul>
      <EclipseToggle />
    </div>
  );
}
