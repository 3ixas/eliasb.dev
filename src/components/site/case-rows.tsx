import type { ReactNode } from "react";
import { CalmOnly } from "@/components/parts/calm-only";

/**
 * A product case study's decision row object under the calm variant (calm climb, board 8): the figure beside the
 * decision's words, laid by the scroll from --a (`data-asm="picture"`), shown only under the variant. A decision with
 * no object of its own is set as type across its row (case-calm.css). Each study lists its rows' objects in its own
 * file (threshold-rows.tsx, flowtime-rows.tsx).
 */
export const caseObject = (kind: string, object: ReactNode) => {
  function Row() {
    return (
      <CalmOnly>
        <figure className={`case-obj case-obj--${kind}`} data-asm="picture" data-picture="">
          {object}
        </figure>
      </CalmOnly>
    );
  }
  return Row;
};

/** A row's object, or none: the row is then set as type only. */
export type CaseRowObject = ReturnType<typeof caseObject> | null;
