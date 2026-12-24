import { BaselineOnly } from "@/components/parts/baseline-only";
import { ObjectDefs } from "@/components/parts/object-art";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { PathStory } from "@/components/site/deferred-objects";
import { GuestPassSlot } from "@/components/site/guest-pass-slot";
import { SiteHeader } from "@/components/site/site-header";
import { OffTheClock, type Year } from "@/components/site/off-the-clock";
import { Opening } from "@/components/site/opening";
import { Receipt } from "@/components/site/receipt";
import { SayHello } from "@/components/site/say-hello";
import { WhereImHeaded } from "@/components/site/where-im-headed";
import { ThingsIMake } from "@/components/site/things-i-make";
import { Work } from "@/components/site/work";

/**
 * The homepage shell (DESIGN.md "The homepage, in order"): header, opening, Work, Things I make, Where I'm headed, Off
 * the clock, the visit's receipt (under the calm variant, the visitor's pass in Say hello), and Say hello. The four habits sit as notes on the pictures that prove them. No footer; complete from its
 * first frame. The page's one ScrollAssembly brings its scenes in as they climb the screen. A fixture can give it GitHub's year.
 */
export function Homepage({ year }: { year?: Year }) {
  return (
    <div data-site data-home="">
      <ObjectDefs />
      <SiteHeader home />
      <main id="main-content" tabIndex={-1}>
        {/* Under the calm variant the opening scrolls off the path, which holds behind it (path.css). */}
        <div className="path">
          <Opening />
          <PathStory />
        </div>

        <Work />

        <ThingsIMake />

        <WhereImHeaded />

        <OffTheClock year={year} />

        <BaselineOnly>
          <Receipt />
        </BaselineOnly>

        <SayHello pass={<GuestPassSlot />} />
      </main>
      <ScrollAssembly />
    </div>
  );
}
