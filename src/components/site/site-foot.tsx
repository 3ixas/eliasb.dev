import { CalmOnly } from "@/components/parts/calm-only";
import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { sectionLabel, type SectionAnchor } from "@/components/site/sections";
import { SiteGreeting } from "@/components/site/site-greeting";

/** The two sections the header leaves out under the calm variant. */
const rest: readonly SectionAnchor[] = ["how-i-work", "off-the-clock"];

/**
 * The page's foot, under the calm variant: what the header no longer carries (docs/design/DESIGN.md "The header"), so
 * its four links read at a glance: the greeting, the way to the two sections it leaves out, and the light and dark.
 */
export function SiteFoot({ home }: { home: boolean }) {
  return (
    <CalmOnly>
      <div className="frame site-foot">
        <SiteGreeting />
        <ul>
          {rest.map((id) => (
            <li key={id}>
              <a href={home ? `#${id}` : `/#${id}`}>{sectionLabel[id]}</a>
            </li>
          ))}
        </ul>
        <EclipseToggle />
      </div>
    </CalmOnly>
  );
}
