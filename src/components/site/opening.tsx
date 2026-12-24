import { Fragment, type CSSProperties } from "react";
import { Brief, noticed } from "@/components/parts/brief";
import { CalmLink } from "@/components/parts/calm-link";
import { PassLight } from "@/components/parts/pass-light";
import { StaffPass } from "@/components/parts/staff-pass";
import { homeGlance } from "@/content/stretch/glance";
import { opening, type Run } from "@/content/stretch/opening";
import { siteCopy } from "@/content/stretch/site-copy";

/**
 * The opening line's runs, each word in its own span with its place in the line as --w, so that on a fresh arrival the
 * line reads in a word at a time (opening.css). BNP Paribas takes its green pen line (an empty mark, hidden from
 * assistive technology, so the line's name reads as the sentence) and "products of my own." its
 * cobalt; the rest is plain. The spaces stay text between the words, so the line reads and wraps as one sentence.
 */
function Line({ runs }: { runs: readonly Run[] }) {
  let word = 0;
  const words = (text: string) =>
    text.split(/(\s+)/).map((part, index) =>
      /^\s*$/.test(part) ? (
        part
      ) : (
        <span key={index} className="opening__word" style={{ "--w": word++ } as CSSProperties}>
          {part}
        </span>
      ),
    );
  // Calm climb prototype: under a variant (`data-v`) the two marked phrases are links, to Work's BNP Paribas and to
  // Things I make; the baseline keeps them plain. Each is drawn once (CalmLink), so the heading's text is the sentence.
  return runs.map((run, index) => {
    if (run.mark === "employer") {
      const inner = (
        <>
          {/* The pen leads the run: an out-of-flow box adds a space to the heading's name where it sits, and before the
              name that space joins the one already there. */}
          <span className="opening__pen" aria-hidden="true" />
          {words(run.text)}
        </>
      );
      return (
        <CalmLink key={index} className="opening__employer opening__to" href="#bnp-paribas">
          {inner}
        </CalmLink>
      );
    }
    if (run.mark === "emphasis") {
      return (
        <CalmLink key={index} className="opening__own opening__to" href="#things-i-make">
          {words(run.text)}
        </CalmLink>
      );
    }
    return <Fragment key={index}>{words(run.text)}</Fragment>;
  });
}

type MenuItem = (typeof siteCopy.menu)[number];
const menuById = Object.fromEntries(siteCopy.menu.map((item) => [item.id, item])) as Record<MenuItem["id"], MenuItem>;
const workAction = menuById.work;
const sayHelloAction = menuById["say-hello"];

/**
 * The homepage's opening (docs/design/DESIGN.md "The homepage, in order" 2, R-11 and R-44): the opening line as the
 * page's one `h1`, its supporting line, primary actions (`Work` and `Say hello`), and one Staff pass — the current
 * BNP Paribas pass — hanging from the header's hairline at the right from 1025 px (and from a quiet rail hairline
 * beneath the actions narrower). Say hello is a cobalt link beside the Work pill. Server-rendered in full; script only
 * lets the pass hang in 3D or catch the light.
 */
export function Opening() {
  return (
    <section className="frame opening" aria-labelledby="opening-line">
      <div className="opening__text">
        <h1 id="opening-line" className="opening__line">
          <Line runs={opening.headlineRuns} />
        </h1>
        <p className="opening__support">
          <Brief full={opening.support} short={noticed(homeGlance.support)} />
        </p>
        <div className="opening__actions">
          <a className="pill" href={`#${workAction.id}`}>
            {workAction.label}
          </a>
          <a className="opening__hello" href={`#${sayHelloAction.id}`}>
            {sayHelloAction.label}
          </a>
        </div>
      </div>
      <PassLight className="opening__rail">
        {/* Omit priority so the homepage does not preload the portrait in <head> ahead of LCP; the pass is above the fold so the browser still loads it promptly where the printed pass shows (reduced motion, no WebGL, no script). */}
        <StaffPass slug="bnp-paribas" lead />
      </PassLight>
    </section>
  );
}
