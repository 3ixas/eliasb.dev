import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { ThresholdLink } from "@/components/site/case-study-finds";
import { ZoomableImage } from "@/components/site/zoomable-image";
import { caseStudyPictures } from "@/content/stretch/case-study-pictures";
import { pounds } from "@/content/stretch/threshold-calculator";
import { thresholdLinkCopy } from "@/content/stretch/threshold-link";
import { projects, type ProjectImage } from "@/content/projects";

/*
 * The case studies' drawn scenes (DESIGN.md "Long-form pages"; Take D 8), from the prototypes
 * (stories/final/threshold.html, argus-risk.html and flowtime.html): offset or full-width fields between the prose,
 * each assembling as it arrives (ScrollAssembly: --a on the field), its caption beneath. Styles are in case-study.css.
 */

type Placement = "full" | "right";

/** A scene: its field, in the project's colours, and its caption. */
function Scene({ place, kind, field, caption, id, children }: { place: Placement; kind: string; field: string; caption?: string; id?: string; children: ReactNode }) {
  return (
    <figure className={`essay__scene essay__scene--${place} scene--${kind}`} id={id}>
      <div className={`field field--${field}`} data-asm="picture" data-drift="">
        {children}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ---- Threshold ---- */

/** The 20 px a label keeps from the one below it, and the 9 px the top label keeps from the top. */
const GAP = 20;
const TOP = 9;

/**
 * The two totals, kept apart and piled to one scale, a cost a block, each label beside its block and pushed clear of
 * its neighbours with a lead to it: a 1-bed in the City of London, just you, as the site's costs screenshot shows it.
 * The labels are laid out by the stylesheet alone: each block's middle is a fraction of the pile's height --H, and
 * each label sits at its block's middle or 20 px above the label below it, whichever is higher (`--u0`, `--u1`…); the
 * whole set moves down by `--shift` if the top one would be closer than 9 px to the top.
 */
export function TotalsScene() {
  const { caption, piles, description } = caseStudyPictures.threshold.totals;
  const scale = Math.max(...piles.map(({ total }) => total));
  return (
    <Scene place="right" kind="totals" field="threshold" caption={caption}>
      <div className="piles" role="img" aria-label={description}>
        {piles.map(({ label, total, rows }, pile) => {
          const share = (amount: number) => (amount / scale).toFixed(5);
          // Each block's middle, down from the top of the pile, as a share of --H.
          let below = 0;
          const middles = rows.map(({ amount }) => {
            const middle = (total - below - amount / 2) / scale;
            below += amount;
            return middle.toFixed(5);
          });
          const place: Record<string, string> = { "--top": share(total) };
          middles.forEach((middle, index) => {
            place[`--u${index}`] = index ? `min(${middle} * var(--H), var(--u${index - 1}) - ${GAP}px)` : `calc(${middle} * var(--H))`;
          });
          place["--shift"] = `max(0px, ${TOP}px - var(--u${rows.length - 1}))`;
          return (
            <div key={label} className="pile" data-pile={pile ? "monthly" : "upfront"} style={place as CSSProperties} aria-hidden="true">
              <p className="pile__h">
                {label} <b>{pounds(total)}</b>
              </p>
              <div className="pile__body">
                <div className="pile__stack">
                  {rows.map(({ label: row, amount }, index) => (
                    <i key={row} style={{ "--v": share(amount), "--i": index, "--n": rows.length } as CSSProperties} />
                  ))}
                </div>
                <ol className="pile__keys">
                  {rows.map(({ label: row, amount }, index) => (
                    <li key={row} style={{ "--y": `calc(var(--u${index}) + var(--shift))`, "--i": index, "--n": rows.length } as CSSProperties}>
                      {row} <b>{pounds(amount)}</b>
                    </li>
                  ))}
                  {rows.map(({ label: row }, index) => (
                    <svg
                      key={row}
                      className="pile__lead"
                      viewBox="0 0 24 1"
                      preserveAspectRatio="none"
                      focusable="false"
                      style={{ "--y": `calc(var(--u${index}) + var(--shift))`, "--to": `calc(${middles[index]} * var(--H) - var(--u${index}))` } as CSSProperties}
                    >
                      <path d="M-1 1C10 1 12 0 24 0" vectorEffect="non-scaling-stroke" />
                    </svg>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>
    </Scene>
  );
}

/**
 * The link is the save file: every choice rewrites it, and the city finds above set its city. Under the calm variant the field is a manila folder, the choices and the link on its label, a print of
 * Threshold tucked inside (board 8, run 41).
 */
export function LinkScene() {
  const print = projects.find(({ slug }) => slug === "threshold")?.screenshot;
  return (
    <Scene place="full" kind="link" field="threshold" caption={thresholdLinkCopy.caption} id="threshold-link">
      {print && (
        <CalmOnly>
          <span className="tlink__print" aria-hidden="true">
            <Image src={print.src} alt="" width={print.width} height={print.height} sizes="(min-width: 1025px) 320px, 46vw" />
          </span>
        </CalmOnly>
      )}
      <ThresholdLink />
    </Scene>
  );
}

/* ---- Argus Risk and Flowtime: the product's own screens ---- */

/** A screenshot of the product in its field: Argus's positions beside Decisions, Flowtime's break after Where it stands. */
export function ShotScene({ field, image, caption }: { field: "argus" | "flowtime"; image: ProjectImage; caption?: string }) {
  return (
    <Scene place="right" kind="shot" field={field} caption={caption}>
      <ZoomableImage src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 1260px) 760px, (min-width: 1025px) 62vw, 94vw" />
    </Scene>
  );
}
