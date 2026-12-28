import { GuestPassSlot } from "@/components/site/guest-pass-slot";
import { OffTheClock, type Year } from "@/components/site/off-the-clock";
import { Opening } from "@/components/site/opening";
import { PathLine } from "@/components/site/path-line";
import { SayHello } from "@/components/site/say-hello";
import { SiteHeader } from "@/components/site/site-header";
import { ThingsIMake } from "@/components/site/things-i-make";
import { WhereImHeaded } from "@/components/site/where-im-headed";
import { Work } from "@/components/site/work";

/**
 * The homepage (DESIGN.md "The homepage, in order"): header, opening, the path as one line, Work, Things I make, Where I'm
 * headed, Off the clock, and Say hello with the visitor's pass. Every object is built as it is scrolled to (assembly-engine.ts). A fixture can
 * give it GitHub's year.
 */
export function Homepage({ year }: { year?: Year }) {
  return (
    <div data-site data-home="">
      <SiteHeader home />
      <main id="main-content" tabIndex={-1}>
        <Opening />
        <PathLine />
        <Work />
        <ThingsIMake />
        <WhereImHeaded />
        <OffTheClock year={year} />
        <SayHello pass={<GuestPassSlot />} />
      </main>
    </div>
  );
}
