import type { CSSProperties } from "react";
import { ageText, argusProvenanceCopy, formatUsd, isStale, priceText, STALE_AFTER_S, unrealisedUsd, type ArgusPosition } from "@/content/stretch/argus-provenance";

/**
 * One of Argus Risk's price ticks (things-objects.css), as it hangs on its stream: the symbol, the number it priced, the
 * price it came from and that price's age, with a ring for the time it has left. Whatever holds it gives it its tag,
 * `.tick`, and its stale mark.
 */
export function PriceTick({ tick }: { tick: ArgusPosition }) {
  const stale = isStale(tick.age);
  const left = Math.min(1, Math.max(0, 1 - tick.age / STALE_AFTER_S));
  return (
    <>
      <span className="tag__sym">{tick.symbol}</span>
      <b>{formatUsd(unrealisedUsd(tick))}</b>
      <span className="tag__src">
        <span>{priceText(tick)}</span>
        <span className="tag__dot" aria-hidden="true">
          ·
        </span>
        <i className="tag__age">{stale ? argusProvenanceCopy.stale : ageText(tick.age)}</i>
      </span>
      <svg className="tag__ring" viewBox="0 0 20 20" style={{ "--left": left.toFixed(2) } as CSSProperties} aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="7" />
        <circle className="tag__left" cx="10" cy="10" r="7" />
      </svg>
    </>
  );
}
