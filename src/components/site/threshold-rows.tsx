import { caseObject, type CaseRowObject } from "@/components/site/case-rows";
import { Deposit, Receipts, Stamps } from "@/components/site/threshold-deferred";

/*
 * Threshold's decisions under the calm variant (calm climb, board 8, runs 40 and 41), each beside its object in its own
 * row: the two receipts, the three stamps and the deposit in weeks. The fourth, the suggestions, has none: the site has
 * not ported Threshold's own suggestion logic, so it is set as type only.
 */
export const thresholdDecisions: CaseRowObject[] = [caseObject("rc", <Receipts />), caseObject("st", <Stamps />), caseObject("dp", <Deposit />), null];
