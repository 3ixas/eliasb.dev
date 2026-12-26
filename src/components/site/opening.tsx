import { Brief, noticed } from "@/components/parts/brief";
import { PassLight } from "@/components/parts/pass-light";
import { StaffPass } from "@/components/parts/staff-pass";
import { homeGlance } from "@/content/stretch/glance";
import { opening } from "@/content/stretch/opening";

/** The two marked phrases of the opening line lead to Work's BNP Paribas and to Things I make; the rest is plain. */
const leadsTo = {
  employer: { className: "opening__employer opening__to", href: "#bnp-paribas" },
  emphasis: { className: "opening__own opening__to", href: "#things-i-make" },
} as const;

/**
 * The homepage's opening (docs/design/DESIGN.md "The homepage, in order"): the opening line as the page's one `h1`, its
 * supporting line, and the current BNP Paribas pass, hanging at the right, or at the left on a phone. Server-rendered in
 * full; script only lets the pass hang in 3D or catch the light.
 */
export function Opening() {
  return (
    <section className="frame opening" aria-labelledby="opening-line">
      <div className="opening__text">
        <h1 id="opening-line" className="opening__line">
          {opening.headlineRuns.map(({ text, mark }) =>
            mark ? (
              <a key={text} {...leadsTo[mark]}>
                {text}
              </a>
            ) : (
              text
            ),
          )}
        </h1>
        <p className="opening__support">
          <Brief short={noticed(homeGlance.support)} />
        </p>
      </div>
      <PassLight className="opening__rail">
        {/* Omit priority so the homepage does not preload the portrait in <head> ahead of LCP; the pass is above the fold so the browser still loads it promptly where the printed pass shows (reduced motion, no WebGL, no script). */}
        <StaffPass slug="bnp-paribas" lead />
      </PassLight>
    </section>
  );
}
