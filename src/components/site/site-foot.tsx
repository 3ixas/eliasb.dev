import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { London } from "@/components/site/london";
import { Skyline } from "@/components/site/skyline";

/**
 * The end of every page (docs/design/DESIGN.md "The end of the page"): London along the river, with its time, under the
 * sky it has at that hour. The sun or the moon up there is the switch between light and dark, which changes the page and
 * leaves the sky to the clock.
 */
export function SiteFoot() {
  return (
    <London>
      <div className="site-foot__sky">
        <Skyline />
        <div className="frame">
          <EclipseToggle />
        </div>
      </div>
    </London>
  );
}
