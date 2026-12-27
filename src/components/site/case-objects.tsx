import Image from "next/image";
import type { ReactNode } from "react";
import { EventTape, ServicePlates } from "@/components/site/argus-deferred";
import { ThresholdLink } from "@/components/site/case-study-finds";
import { CardIndex, TimeCard } from "@/components/site/flowtime-deferred";
import { Receipts } from "@/components/site/threshold-deferred";
import { projects } from "@/content/projects";
import { caseStudies } from "@/content/stretch/case-studies";
import { thresholdLinkCopy } from "@/content/stretch/threshold-link";

/*
 * What stands beside the case studies' words, after the object each opens on: one decision's, and how it's built. Every
 * word on them is the study's own or its project's; a word they need must be in the prose, or this fails to build.
 */

const beside = (kind: string, object: ReactNode) => (
  <figure className={`case-obj case-obj--${kind}`} data-picture="">
    {object}
  </figure>
);

const { decisions, "how-its-built": built } = caseStudies["argus-risk"].sections;
const paragraph = built.paragraphs?.[0] ?? "";

/** A word or phrase from Argus Risk's own prose, found by `pattern`'s first group. */
function own(text: string | undefined, pattern: RegExp) {
  const word = text && pattern.exec(text)?.[1];
  if (!word) throw new Error(`Argus Risk's case study no longer says ${pattern}.`);
  return word;
}

const event = own(decisions.points?.[0]?.lead, /^(.*)$/);
const simulator = own(paragraph, /Two (simulator)s/);
const services = [simulator, simulator, own(paragraph, /(risk engine)/), own(paragraph, /(dashboard)/)];

export const ThresholdReceipts = () => beside("rc", <Receipts />);
/** The link is the save file: a manila folder with a print of Threshold tucked in it, the choices and the link on its label. */
export function LinkFolder({ children = <ThresholdLink /> }: { children?: ReactNode }) {
  const print = projects.find(({ slug }) => slug === "threshold")?.screenshot;
  return (
    <figure className="tlink-folder" id="threshold-link">
      <div className="tlink-folder__leaf">
        {print && (
          <span className="tlink__print" aria-hidden="true">
            <Image src={print.src} alt="" width={print.width} height={print.height} sizes="(min-width: 1025px) 320px, 46vw" />
          </span>
        )}
        {children}
      </div>
      <figcaption>{thresholdLinkCopy.caption}</figcaption>
    </figure>
  );
}
export const ArgusTape = () => beside("tp", <EventTape name={event} />);
export const ArgusBuilt = () => beside("sr", <ServicePlates label={`${built.heading} ${paragraph}`} names={services} stream={own(paragraph, /to (Kafka)/)} />);
export const FlowtimeCard = () => beside("tc", <TimeCard />);
export const FlowtimeStore = () => beside("sx", <CardIndex />);
