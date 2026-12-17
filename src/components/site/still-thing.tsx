import type { CSSProperties, ReactNode } from "react";
import type { Thing } from "@/components/site/still-life-build";

/** Each thing's shadow on the ground, on one 280 × 30 sheet: a dark line where it touches and a soft one thrown to the lower right, with the light a dark room's floor takes under it. */
const SHADES: Record<Thing, { floor: readonly [cx: number, rx: number]; soft: ReactNode; touch: string }> = {
  book: { floor: [90, 130], soft: <path d="M12 13L26 20L178 6L214 9L60 27Z" opacity=".24" />, touch: "M8 12L23 17.6L164 3.5L166 7L24 20.5L8 14Z" },
  ticket: { floor: [52, 90], soft: <ellipse cx="62" cy="13" rx="58" ry="4.5" opacity=".22" />, touch: "M4 11L70 9.5L4 15Z" },
  calendar: { floor: [136, 180], soft: <ellipse cx="142" cy="13" rx="146" ry="5" opacity=".24" />, touch: "M4 11.5H262L270 14H6Z" },
  print: { floor: [96, 120], soft: <ellipse cx="106" cy="12.5" rx="84" ry="4.5" opacity=".2" />, touch: "M168 11L72 9.5L168 15Z" },
};

/**
 * One of Off the clock's things (calm climb): the thing itself, standing on the still life's ground line, its shadow, and
 * the words that come with it. The scroll sets each down (still-life-build.ts); the stylesheet says where, and how it leans.
 */
export function StillThing({ thing, words, style, children }: { thing: Thing; words?: ReactNode; style?: CSSProperties; children: ReactNode }) {
  const { floor, soft, touch } = SHADES[thing];
  return (
    <div className="still__item" data-item={thing}>
      <div className="still__shade" data-part={`${thing}-shade`} aria-hidden="true">
        <svg viewBox="0 0 280 30" focusable="false">
          <ellipse className="still__floor" cx={floor[0]} cy="14" rx={floor[1]} ry="15" fill="url(#sl-floor)" />
          <g fill="#14100a" filter="url(#sl-soft-2)">
            {soft}
          </g>
          <path d={touch} fill="#0a0703" opacity=".64" filter="url(#sl-soft-1)" />
        </svg>
      </div>
      <div className="still__thing" data-part={thing} data-thing={thing} data-picture="" style={style}>
        {children}
      </div>
      {words && (
        <div className="still__words" data-part={`${thing}-words`}>
          {words}
        </div>
      )}
    </div>
  );
}
