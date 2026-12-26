import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { PathStory } from "@/components/site/deferred-objects";
import { GuestPassSlot } from "@/components/site/guest-pass-slot";
import { SiteHeader } from "@/components/site/site-header";
import { OffTheClock, type Year } from "@/components/site/off-the-clock";
import { Opening } from "@/components/site/opening";
import { SayHello } from "@/components/site/say-hello";
import { WhereImHeaded } from "@/components/site/where-im-headed";
import { ThingsIMake } from "@/components/site/things-i-make";
import { Work } from "@/components/site/work";

/**
 * The homepage (DESIGN.md "The homepage, in order"): header, opening and path, Work, Things I make, Where I'm headed, Off
 * the clock, and Say hello with the visitor's pass. Complete from its first frame. The page's one ScrollAssembly brings
 * its objects in as they climb the screen. A fixture can give it GitHub's year.
 */
export function Homepage({ year }: { year?: Year }) {
  return (
    <div data-site data-home="">
      <SiteHeader home />
      <main id="main-content" tabIndex={-1}>
        {/* the opening scrolls off the path, which holds behind it (path.css). */}
        <div className="path">
          <Opening />
          <PathStory />
        </div>

        <Work />

        <ThingsIMake />

        <WhereImHeaded />

        <OffTheClock year={year} />

        <SayHello pass={<GuestPassSlot />} />
      </main>
      <ScrollAssembly />
    </div>
  );
}
