import { caseObject, type CaseRowObject } from "@/components/site/case-rows";
import { Breaks, CardIndex, TimeCard, Unfinished } from "@/components/site/flowtime-deferred";

/*
 * Flowtime's decisions under the calm variant (calm climb, board 8, run 41), each beside its object in its own row: the
 * time card stamped at your arrival, the focus and the break on two rules, and the unfinished card. "Every state has a
 * name" has none: the words don't name the six states, so it is set as type only. How it's built has the card index.
 */
export const flowtimeDecisions: CaseRowObject[] = [caseObject("tc", <TimeCard />), caseObject("bk", <Breaks />), null, caseObject("ak", <Unfinished />)];

export const FlowtimeStore = caseObject("sx", <CardIndex />);
