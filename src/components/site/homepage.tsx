import { ObjectDefs } from "@/components/parts/object-art";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { SheetRuler } from "@/components/site/sheet-parts";
import { CalmAnchors } from "@/components/parts/calm-anchors";
import { SiteHeader } from "@/components/site/site-header";
import { OffTheClock } from "@/components/site/off-the-clock";
import { Opening } from "@/components/site/opening";
import { Receipt } from "@/components/site/receipt";
import { SayHello } from "@/components/site/say-hello";
import { WhereImHeaded } from "@/components/site/where-im-headed";
import { ThingsIMake } from "@/components/site/things-i-make";
import { Work } from "@/components/site/work";

/**
 * The homepage shell (DESIGN.md "The homepage, in order"): header, opening, Work, Things I make, Where I'm headed, Off
 * the clock, the visit's receipt, and Say hello. The four habits sit as notes on the pictures that prove them. No footer; complete from its
 * first frame. The page's one ScrollAssembly brings its scenes in as they climb the screen.
 */
export function Homepage() {
  return (
    <div data-site>
      <ObjectDefs />
      <SiteHeader home />
      <main id="main-content" tabIndex={-1}>
        <Opening />

        <WhereImHeaded calm="up" />

        <Work />

        <ThingsIMake />

        <WhereImHeaded calm="down" />

        <OffTheClock />

        <Receipt calm="out" />

        <SayHello closing={<Receipt calm="in" />} />
      </main>
      <ScrollAssembly />
      <SheetRuler />
      <CalmAnchors />
    </div>
  );
}
