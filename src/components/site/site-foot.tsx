import { EclipseToggle } from "@/components/site/eclipse-toggle";
import { London } from "@/components/site/london";
import { Skyline } from "@/components/site/skyline";

/**
 * The end of every page (docs/design/DESIGN.md "The end of the page"): London along the river, with its time, and over it
 * the sun or the moon, which is the light and dark. Pressed, night falls and the windows come on.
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
