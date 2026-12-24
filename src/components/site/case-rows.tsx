import type { ReactNode } from "react";

/**
 * A product case study's decision row object (calm climb, board 8): the figure beside the
 * decision's words, laid by the scroll from --a (`data-asm="picture"`), shown only. A decision with
 * no object of its own is set as type across its row (case-calm.css). Each study lists its rows' objects in its own
 * file (threshold-rows.tsx, flowtime-rows.tsx).
 */
export const caseObject = (kind: string, object: ReactNode) => {
  function Row() {
    return (
      <figure className={`case-obj case-obj--${kind}`} data-asm="picture" data-picture="">
        {object}
      </figure>
    );
  }
  return Row;
};

/** A row's object, or none: the row is then set as type only. */
export type CaseRowObject = ReturnType<typeof caseObject> | null;
