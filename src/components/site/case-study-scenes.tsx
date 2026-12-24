import Image from "next/image";
import type { ReactNode } from "react";
import { ThresholdLink } from "@/components/site/case-study-finds";
import { thresholdLinkCopy } from "@/content/stretch/threshold-link";
import { projects } from "@/content/projects";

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

/**
 * The link is the save file: every choice rewrites it, and the city finds above set its city. the field is a manila folder, the choices and the link on its label, a print of
 * Threshold tucked inside (board 8, run 41).
 */
export function LinkScene() {
  const print = projects.find(({ slug }) => slug === "threshold")?.screenshot;
  return (
    <Scene place="full" kind="link" field="threshold" caption={thresholdLinkCopy.caption} id="threshold-link">
      {print && (
        <span className="tlink__print" aria-hidden="true">
          <Image src={print.src} alt="" width={print.width} height={print.height} sizes="(min-width: 1025px) 320px, 46vw" />
        </span>
      )}
      <ThresholdLink />
    </Scene>
  );
}
