import { AddingTape, EventTape, FreshTag, ReconSheet, ServicePlates } from "@/components/site/argus-deferred";
import { caseObject, type CaseRowObject } from "@/components/site/case-rows";
import { caseStudies } from "@/content/stretch/case-studies";

/*
 * Argus Risk's decisions under the calm variant (calm climb, board 8, run 42), each beside its object in its own row:
 * the event tape with its replay head, TTE.PA's tag ageing next to its value, the adding-machine tape and the
 * reconciliation sheet. How it's built has the four services and the stream. Every word they show is the case study's
 * own or the site's Argus figure's (argus-provenance.ts); a word they need must be in the prose, or this fails to build.
 */
const { decisions, "how-its-built": built } = caseStudies["argus-risk"].sections;
const paragraph = built.paragraphs?.[0] ?? "";

/** A word or phrase from the study's own prose, found by `pattern`'s first group. */
function own(text: string | undefined, pattern: RegExp) {
  const word = text && pattern.exec(text)?.[1];
  if (!word) throw new Error(`Argus Risk's case study no longer says ${pattern}.`);
  return word;
}

const event = own(decisions.points?.[0]?.lead, /^(.*)$/);
const history = own(decisions.points?.[3]?.text, /(history)/);
const live = own(decisions.points?.[3]?.text, /(live state)/);
const simulator = own(paragraph, /Two (simulator)s/);
const names = [simulator, simulator, own(paragraph, /(risk engine)/), own(paragraph, /(dashboard)/)];

export const argusDecisions: CaseRowObject[] = [
  caseObject("tp", <EventTape name={event} />),
  caseObject("fr", <FreshTag />),
  caseObject("sm", <AddingTape />),
  caseObject("rn", <ReconSheet history={history} live={live} />),
];

export const ArgusBuilt = caseObject("sr", <ServicePlates label={`${built.heading} ${paragraph}`} names={names} stream={own(paragraph, /to (Kafka)/)} />);
