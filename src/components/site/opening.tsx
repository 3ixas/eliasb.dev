import { Fragment, type CSSProperties } from "react";
import { CalmLink } from "@/components/parts/calm-link";
import { PassLight } from "@/components/parts/pass-light";
import { StaffPass } from "@/components/parts/staff-pass";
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
      const inner = (
        <>
          <ThingsMark />
          {words(run.text)}
        </>
      );
      return (
        <CalmLink key={index} className="opening__own opening__to" href="#things-i-make">
          {inner}
        </CalmLink>
      );
    }
    return <Fragment key={index}>{words(run.text)}</Fragment>;
  });
}

/**
 * Calm climb prototype, `?link=c`: the mark that carries "products of my own.", as the green pass carries BNP Paribas: the
 * three products as three app tiles, fanned like a hand of cards, in their own colours. Drawn only there (calm-ground.css).
 */
const ThingsMark = () => (
  <svg className="opening__things" viewBox="0 0 30 22" aria-hidden="true" focusable="false">
    <rect className="mark--flowtime" x="15.5" y="3.5" width="13" height="13" rx="3.6" transform="rotate(14 22 10)" />
    <rect className="mark--argus" x="8.5" y="3.2" width="13.6" height="13.6" rx="3.7" transform="rotate(3 15.3 10)" />
    <rect className="mark--threshold" x="1.2" y="3.8" width="14.6" height="14.6" rx="4" transform="rotate(-9 8.5 11)" />
  </svg>
);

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
        <p className="opening__support">{opening.support}</p>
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
