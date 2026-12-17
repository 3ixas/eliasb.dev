"use client";

import { ObjectArt } from "@/components/parts/object-art";
import { useCalmVariant } from "@/components/parts/calm";
import { newSeed, useVisit } from "@/components/parts/visit";
import { findKeys, receiptCopy } from "@/content/stretch/finds";

const grouped = new Intl.NumberFormat("en-GB");

/**
 * The visit's receipt (DESIGN.md "Finds"; Take D 4): a line above Say hello that keeps the visit's count, the paths the
 * engines priced, a drawn socket for each find with its object once found, the flags flipped, and New seed, which
 * runs every engine on the page again. It reads the visit's one shared state (visit.ts), so it agrees with the pass's
 * sockets and pins. The server and the first frame show a fresh visit; the stored one follows on hydration.
 */
export function Receipt() {
  const { paths, found, flags } = useVisit();
  // The calm climb has nothing to find, so its receipt counts the paths and the flags alone.
  const finds = useCalmVariant() <= 0;
  const { paths: priced, found: finding, flags: flipped, seed } = receiptCopy;
  return (
    <p className="frame receipt">
      <span className="receipt__part">{priced(grouped.format(paths))}</span>
      {finds && (
        <span className="receipt__part receipt__found" data-all={found.length === findKeys.length || undefined}>
          <span className="sockets" aria-hidden="true">
            {findKeys.map((key) => (
              <i key={key} data-on={found.includes(key) || undefined}>
                {found.includes(key) && <ObjectArt kind={key} />}
              </i>
            ))}
          </span>
          {finding(found.length)}
        </span>
      )}
      <span className="receipt__part">{flipped(grouped.format(flags))}</span>
      <span className="receipt__part">
        <button type="button" className="receipt__seed" onClick={newSeed}>
          {seed}
        </button>
      </span>
    </p>
  );
}
