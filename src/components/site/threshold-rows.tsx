import type { ReactNode } from "react";
import { CalmOnly } from "@/components/parts/calm-only";
import { Deposit, Receipts, Stamps } from "@/components/site/threshold-deferred";

/*
 * Threshold's decisions under the calm variant (calm climb, board 8, run 40), each beside its object in its own row:
 * the two receipts, the three stamps and the deposit in weeks. The fourth, the suggestions, has none: the site has
 * not ported Threshold's own suggestion logic, and the board's three were picked by hand. Each figure is laid by the
 * scroll from --a (`data-asm="picture"`); only under the variant.
 */
const figure = (kind: string, object: ReactNode) => {
  function Row() {
    return (
      <CalmOnly>
        <figure className={`tro tro--${kind}`} data-asm="picture" data-picture="">
          {object}
        </figure>
      </CalmOnly>
    );
  }
  return Row;
};

export const thresholdDecisions: (() => ReactNode)[] = [figure("rc", <Receipts />), figure("st", <Stamps />), figure("dp", <Deposit />)];
